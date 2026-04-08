import requests
import sys
import json
from datetime import datetime

class DigitalInheritanceAPITester:
    def __init__(self, base_url="https://chain-legacy.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.created_vault_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, dict) and len(str(response_data)) < 500:
                        print(f"   Response: {response_data}")
                    elif isinstance(response_data, list):
                        print(f"   Response: List with {len(response_data)} items")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API", "GET", "", 200)

    def test_dashboard_stats(self):
        """Test dashboard stats endpoint"""
        return self.run_test("Dashboard Stats", "GET", "dashboard/stats", 200)

    def test_create_vault(self):
        """Test vault creation"""
        vault_data = {
            "owner_name": "Test Owner",
            "owner_address": "0x1234567890123456789012345678901234567890",
            "beneficiaries": [
                {
                    "name": "Test Beneficiary",
                    "address": "0x0987654321098765432109876543210987654321",
                    "percentage": 100.0
                }
            ],
            "assets": [
                {
                    "chain": "Ethereum",
                    "asset_type": "ETH",
                    "amount": "1.5",
                    "token_address": ""
                }
            ],
            "timelock_days": 90,
            "guardian_threshold": "3/5"
        }
        
        success, response = self.run_test("Create Vault", "POST", "vaults", 200, vault_data)
        if success and response.get('id'):
            self.created_vault_id = response['id']
            print(f"   Created vault ID: {self.created_vault_id}")
        return success, response

    def test_get_vaults(self):
        """Test getting all vaults"""
        return self.run_test("Get All Vaults", "GET", "vaults", 200)

    def test_get_vault_by_id(self):
        """Test getting specific vault by ID"""
        if not self.created_vault_id:
            print("❌ Skipping - No vault ID available")
            return False, {}
        return self.run_test("Get Vault by ID", "GET", f"vaults/{self.created_vault_id}", 200)

    def test_add_guardian(self):
        """Test adding a guardian"""
        if not self.created_vault_id:
            print("❌ Skipping - No vault ID available")
            return False, {}
        
        guardian_data = {
            "vault_id": self.created_vault_id,
            "name": "Test Guardian",
            "email": "guardian@test.com"
        }
        return self.run_test("Add Guardian", "POST", "guardians", 200, guardian_data)

    def test_get_guardians(self):
        """Test getting guardians for a vault"""
        if not self.created_vault_id:
            print("❌ Skipping - No vault ID available")
            return False, {}
        return self.run_test("Get Guardians", "GET", f"guardians/{self.created_vault_id}", 200)

    def test_get_oracles(self):
        """Test getting oracles for a vault"""
        if not self.created_vault_id:
            print("❌ Skipping - No vault ID available")
            return False, {}
        return self.run_test("Get Oracles", "GET", f"oracles/{self.created_vault_id}", 200)

    def test_get_executions(self):
        """Test getting executions for a vault"""
        if not self.created_vault_id:
            print("❌ Skipping - No vault ID available")
            return False, {}
        return self.run_test("Get Executions", "GET", f"executions/{self.created_vault_id}", 200)

    def test_proof_of_life_checkin(self):
        """Test proof of life check-in"""
        if not self.created_vault_id:
            print("❌ Skipping - No vault ID available")
            return False, {}
        
        checkin_data = {
            "vault_id": self.created_vault_id
        }
        return self.run_test("Proof of Life Check-in", "POST", "proof-of-life/checkin", 200, checkin_data)

    def test_get_proof_of_life(self):
        """Test getting proof of life data"""
        if not self.created_vault_id:
            print("❌ Skipping - No vault ID available")
            return False, {}
        return self.run_test("Get Proof of Life", "GET", f"proof-of-life/{self.created_vault_id}", 200)

def main():
    print("🚀 Starting Digital Inheritance Protocol API Tests")
    print("=" * 60)
    
    tester = DigitalInheritanceAPITester()
    
    # Test sequence
    test_functions = [
        tester.test_root_endpoint,
        tester.test_dashboard_stats,
        tester.test_create_vault,
        tester.test_get_vaults,
        tester.test_get_vault_by_id,
        tester.test_add_guardian,
        tester.test_get_guardians,
        tester.test_get_oracles,
        tester.test_get_executions,
        tester.test_proof_of_life_checkin,
        tester.test_get_proof_of_life,
    ]
    
    for test_func in test_functions:
        try:
            test_func()
        except Exception as e:
            print(f"❌ Test {test_func.__name__} failed with exception: {str(e)}")
    
    # Print results
    print("\n" + "=" * 60)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())