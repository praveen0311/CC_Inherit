from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from enum import Enum


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")


class ChainType(str, Enum):
    ETHEREUM = "Ethereum"
    BITCOIN = "Bitcoin"
    SOLANA = "Solana"
    POLYGON = "Polygon"
    ARBITRUM = "Arbitrum"
    OPTIMISM = "Optimism"
    BASE = "Base"


class VaultStatus(str, Enum):
    ACTIVE = "Active"
    PENDING = "Pending"
    TRIGGERED = "Triggered"
    EXECUTED = "Executed"


class OracleType(str, Enum):
    DEATH_CERTIFICATE = "Death Certificate"
    ACTIVITY = "Activity Oracle"
    GUARDIAN_CONSENSUS = "Guardian Consensus"


class VerificationStatus(str, Enum):
    VERIFIED = "Verified"
    PENDING = "Pending"
    FAILED = "Failed"


class ExecutionStatus(str, Enum):
    SUCCESS = "Success"
    PENDING = "Pending"
    FAILED = "Failed"


class Beneficiary(BaseModel):
    name: str
    address: str
    percentage: float


class Asset(BaseModel):
    chain: ChainType
    asset_type: str
    amount: str
    token_address: Optional[str] = None


class Guardian(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    vault_id: str
    name: str
    email: str
    status: str = "Active"
    key_share_assigned: bool = True


class GuardianCreate(BaseModel):
    vault_id: str
    name: str
    email: str


class InheritanceVault(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    owner_name: str
    owner_address: str
    beneficiaries: List[Beneficiary]
    assets: List[Asset]
    timelock_days: int
    status: VaultStatus = VaultStatus.ACTIVE
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    guardian_threshold: str = "3/5"


class VaultCreate(BaseModel):
    owner_name: str
    owner_address: str
    beneficiaries: List[Beneficiary]
    assets: List[Asset]
    timelock_days: int
    guardian_threshold: str = "3/5"


class ProofOfLife(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    vault_id: str
    last_checkin: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    next_deadline: datetime
    status: str = "Active"


class CheckIn(BaseModel):
    vault_id: str


class OracleVerification(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    vault_id: str
    oracle_type: OracleType
    status: VerificationStatus
    verified_at: Optional[datetime] = None


class CrossChainExecution(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    vault_id: str
    chain: ChainType
    tx_hash: str
    status: ExecutionStatus
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class DashboardStats(BaseModel):
    total_vaults: int
    active_vaults: int
    total_value_usd: str
    last_checkin: Optional[datetime]
    guardians_active: int
    oracles_verified: int


@api_router.get("/")
async def root():
    return {"message": "Cross-Chain Digital Inheritance Protocol API"}


@api_router.post("/vaults", response_model=InheritanceVault)
async def create_vault(vault: VaultCreate):
    vault_dict = vault.model_dump()
    vault_obj = InheritanceVault(**vault_dict)
    
    doc = vault_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.vaults.insert_one(doc)
    
    pol = ProofOfLife(
        vault_id=vault_obj.id,
        next_deadline=datetime.now(timezone.utc) + timedelta(days=30)
    )
    pol_doc = pol.model_dump()
    pol_doc['last_checkin'] = pol_doc['last_checkin'].isoformat()
    pol_doc['next_deadline'] = pol_doc['next_deadline'].isoformat()
    await db.proof_of_life.insert_one(pol_doc)
    
    for oracle_type in [OracleType.DEATH_CERTIFICATE, OracleType.ACTIVITY, OracleType.GUARDIAN_CONSENSUS]:
        oracle = OracleVerification(
            vault_id=vault_obj.id,
            oracle_type=oracle_type,
            status=VerificationStatus.PENDING
        )
        oracle_doc = oracle.model_dump()
        await db.oracles.insert_one(oracle_doc)
    
    return vault_obj


@api_router.get("/vaults", response_model=List[InheritanceVault])
async def get_vaults():
    vaults = await db.vaults.find({}, {"_id": 0}).to_list(1000)
    for vault in vaults:
        if isinstance(vault['created_at'], str):
            vault['created_at'] = datetime.fromisoformat(vault['created_at'])
    return vaults


@api_router.get("/vaults/{vault_id}", response_model=InheritanceVault)
async def get_vault(vault_id: str):
    vault = await db.vaults.find_one({"id": vault_id}, {"_id": 0})
    if not vault:
        raise HTTPException(status_code=404, detail="Vault not found")
    if isinstance(vault['created_at'], str):
        vault['created_at'] = datetime.fromisoformat(vault['created_at'])
    return vault


@api_router.delete("/vaults/{vault_id}")
async def delete_vault(vault_id: str):
    result = await db.vaults.delete_one({"id": vault_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Vault not found")
    await db.proof_of_life.delete_many({"vault_id": vault_id})
    await db.guardians.delete_many({"vault_id": vault_id})
    await db.oracles.delete_many({"vault_id": vault_id})
    await db.executions.delete_many({"vault_id": vault_id})
    return {"message": "Vault deleted"}



@api_router.post("/proof-of-life/checkin")
async def checkin(checkin: CheckIn):
    pol = await db.proof_of_life.find_one({"vault_id": checkin.vault_id}, {"_id": 0})
    if not pol:
        raise HTTPException(status_code=404, detail="Proof of Life not found")
    
    update_data = {
        "last_checkin": datetime.now(timezone.utc).isoformat(),
        "next_deadline": (datetime.now(timezone.utc) + timedelta(days=30)).isoformat(),
        "status": "Active"
    }
    
    await db.proof_of_life.update_one(
        {"vault_id": checkin.vault_id},
        {"$set": update_data}
    )
    
    return {"message": "Check-in successful", "next_deadline": update_data["next_deadline"]}


@api_router.get("/proof-of-life/{vault_id}", response_model=ProofOfLife)
async def get_proof_of_life(vault_id: str):
    pol = await db.proof_of_life.find_one({"vault_id": vault_id}, {"_id": 0})
    if not pol:
        raise HTTPException(status_code=404, detail="Proof of Life not found")
    
    if isinstance(pol['last_checkin'], str):
        pol['last_checkin'] = datetime.fromisoformat(pol['last_checkin'])
    if isinstance(pol['next_deadline'], str):
        pol['next_deadline'] = datetime.fromisoformat(pol['next_deadline'])
    
    return pol


@api_router.post("/guardians", response_model=Guardian)
async def add_guardian(guardian: GuardianCreate):
    guardian_dict = guardian.model_dump()
    guardian_obj = Guardian(**guardian_dict)
    
    doc = guardian_obj.model_dump()
    await db.guardians.insert_one(doc)
    
    return guardian_obj


@api_router.get("/guardians/{vault_id}", response_model=List[Guardian])
async def get_guardians(vault_id: str):
    guardians = await db.guardians.find({"vault_id": vault_id}, {"_id": 0}).to_list(1000)
    return guardians


@api_router.get("/oracles/{vault_id}", response_model=List[OracleVerification])
async def get_oracles(vault_id: str):
    oracles = await db.oracles.find({"vault_id": vault_id}, {"_id": 0}).to_list(1000)
    for oracle in oracles:
        if oracle.get('verified_at') and isinstance(oracle['verified_at'], str):
            oracle['verified_at'] = datetime.fromisoformat(oracle['verified_at'])
    return oracles


@api_router.get("/executions/{vault_id}", response_model=List[CrossChainExecution])
async def get_executions(vault_id: str):
    executions = await db.executions.find({"vault_id": vault_id}, {"_id": 0}).to_list(1000)
    for execution in executions:
        if isinstance(execution['timestamp'], str):
            execution['timestamp'] = datetime.fromisoformat(execution['timestamp'])
    return executions


@api_router.get("/dashboard/stats", response_model=DashboardStats)
async def get_dashboard_stats():
    total_vaults = await db.vaults.count_documents({})
    active_vaults = await db.vaults.count_documents({"status": "Active"})
    guardians_active = await db.guardians.count_documents({"status": "Active"})
    oracles_verified = await db.oracles.count_documents({"status": "Verified"})
    
    latest_pol = await db.proof_of_life.find_one(
        {},
        {"_id": 0, "last_checkin": 1},
        sort=[("last_checkin", -1)]
    )
    
    last_checkin = None
    if latest_pol and latest_pol.get('last_checkin'):
        if isinstance(latest_pol['last_checkin'], str):
            last_checkin = datetime.fromisoformat(latest_pol['last_checkin'])
        else:
            last_checkin = latest_pol['last_checkin']
    
    return DashboardStats(
        total_vaults=total_vaults,
        active_vaults=active_vaults,
        total_value_usd="$2,450,000",
        last_checkin=last_checkin,
        guardians_active=guardians_active,
        oracles_verified=oracles_verified
    )


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
