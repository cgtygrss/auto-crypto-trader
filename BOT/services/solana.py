import requests
from typing import Optional, Dict, Any, List


class SolanaAPI:
    
    def __init__(self, base_url: str = "http://localhost:3000", access_token: Optional[str] = None):
        self.base_url = base_url
        self.access_token = access_token
        
    def set_token(self, access_token: str):
        self.access_token = access_token
        
    def get_headers(self) -> Dict[str, str]:
        headers = {"Content-Type": "application/json"}
        if self.access_token:
            headers["Authorization"] = f"Bearer {self.access_token}"
        return headers
    
    def get_balance(self, address: str) -> Dict[str, Any]:
        url = f"{self.base_url}/api/solana/balance/{address}"
        response = requests.get(url, headers=self.get_headers())
        
        if response.status_code == 200:
            return response.json()
        else:
            raise Exception(f"Failed to get balance: {response.json()}")
    
    def get_account_info(self, address: str) -> Dict[str, Any]:
        url = f"{self.base_url}/api/solana/account/{address}"
        response = requests.get(url, headers=self.get_headers())
        
        if response.status_code == 200:
            return response.json()
        elif response.status_code == 404:
            raise Exception("Account not found")
        else:
            raise Exception(f"Failed to get account info: {response.json()}")
    
    def get_token_accounts(self, address: str) -> Dict[str, Any]:
        url = f"{self.base_url}/api/solana/tokens/{address}"
        response = requests.get(url, headers=self.get_headers())
        
        if response.status_code == 200:
            return response.json()
        else:
            raise Exception(f"Failed to get token accounts: {response.json()}")
    
    def get_transaction_history(self, address: str, limit: int = 10) -> Dict[str, Any]:
        if limit < 1 or limit > 100:
            raise ValueError("Limit must be between 1 and 100")
        
        url = f"{self.base_url}/api/solana/transactions/{address}"
        params = {"limit": limit}
        
        response = requests.get(url, headers=self.get_headers(), params=params)
        
        if response.status_code == 200:
            return response.json()
        else:
            raise Exception(f"Failed to get transaction history: {response.json()}")
    
    def get_blockchain_info(self) -> Dict[str, Any]:
        url = f"{self.base_url}/api/solana/info"
        response = requests.get(url, headers=self.get_headers())
        
        if response.status_code == 200:
            return response.json()
        else:
            raise Exception(f"Failed to get blockchain info: {response.json()}")
    
    def get_supply(self) -> Dict[str, Any]:
        url = f"{self.base_url}/api/solana/supply"
        response = requests.get(url, headers=self.get_headers())
        
        if response.status_code == 200:
            return response.json()
        else:
            raise Exception(f"Failed to get supply info: {response.json()}")
    
    def validate_address(self, address: str) -> Dict[str, Any]:
        url = f"{self.base_url}/api/solana/validate/{address}"
        response = requests.get(url, headers=self.get_headers())
        
        if response.status_code == 200:
            return response.json()
        else:
            raise Exception(f"Failed to validate address: {response.json()}")
    
    def is_valid_address(self, address: str) -> bool:
        try:
            result = self.validate_address(address)
            return result['data']['isValid']
        except Exception:
            return False
    
    def get_balance_in_sol(self, address: str) -> float:
        result = self.get_balance(address)
        return result['data']['balance']
    
    def get_balance_in_lamports(self, address: str) -> int:
        result = self.get_balance(address)
        return result['data']['lamports']
    
    def get_all_tokens(self, address: str) -> List[Dict[str, Any]]:
        result = self.get_token_accounts(address)
        return result['data']['tokenAccounts']
    
    def get_recent_transactions(self, address: str, limit: int = 5) -> List[Dict[str, Any]]:
        result = self.get_transaction_history(address, limit)
        return result['data']['transactions']
    
    def get_network_status(self) -> Dict[str, Any]:
        result = self.get_blockchain_info()
        return {
            'network': result['data']['network'],
            'rpcEndpoint': result['data']['rpcEndpoint']
        }
    
    def get_current_slot(self) -> int:
        result = self.get_blockchain_info()
        return result['data']['currentSlot']
    
    def get_total_supply(self) -> float:
        result = self.get_supply()
        return result['data']['total']
    
    def get_circulating_supply(self) -> float:
        result = self.get_supply()
        return result['data']['circulating']