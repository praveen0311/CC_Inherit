# ChainLegacy - Cross-Chain Digital Inheritance Protocol

## Problem Statement
Create cross-chain autonomous digital inheritance protocol mock UI with wallet integration supporting EVM, non-EVM (Solana), and Bitcoin wallets.

## Architecture
- **Frontend**: React + TailwindCSS + Shadcn UI + Reown AppKit
- **Backend**: FastAPI + MongoDB
- **Wallet**: Reown AppKit (Wagmi adapter for EVM, Solana adapter)

## What's Been Implemented (Apr 2026)
- [x] Dashboard with protocol stats, vault listing, oracle status
- [x] Create Vault 3-step wizard (Owner → Beneficiaries → Assets)
- [x] Vault Details with 5 tabs (Overview, Guardians, Oracles, Threshold Crypto, Executions)
- [x] Proof of Life check-in with deadman switch timer
- [x] Beneficiary Portal with claim info
- [x] Reown AppKit multi-wallet integration (EVM + Solana)
- [x] Wallet asset import into vault creation
- [x] Threshold cryptography visualization (Guardian, Protocol, Beneficiary, Recovery nodes)
- [x] Oracle verification system (Death Certificate, Activity, Guardian Consensus)
- [x] Code quality refactor: custom hooks, named constants, stable keys, dev-only logging

## Code Quality Fixes Applied (Apr 2026)
- Extracted custom hooks: useDashboard, useVaultData, useProofOfLife, useWalletBalances
- Named constants in constants/chains.js (chain IDs, token addresses, ABI)
- Stable React keys (chain-asset composites instead of array index)
- Console statements wrapped in NODE_ENV === 'development' checks
- useRef pattern for owner address effect to avoid stale closure

## Prioritized Backlog
### P0
- Get production WalletConnect Project ID from Reown

### P1
- Bitcoin wallet adapter full integration
- SPL token detection for Solana
- Transaction signing for on-chain vault deployment

### P2
- NFT detection alongside fungible tokens
- Multi-sig guardian approval flow
- Email notifications for deadman switch approaching
