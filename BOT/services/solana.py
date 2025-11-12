import requests
from typing import Optional, Dict, Any, List


class SolanaAPI:
    """Client for Solana blockchain API endpoints"""
    
    def __init__(self, base_url: str = "http://localhost:3000", access_token: Optional[str] = None):
        self.base_url = base_url
        self.access_token = access_token
        
    def set_token(self, access_token: str):
        """Set authentication token"""
        self.access_token = access_token
        
    def get_headers(self) -> Dict[str, str]:
        """Get headers with authorization token"""
        headers = {"Content-Type": "application/json"}
        if self.access_token:
            headers["Authorization"] = f"Bearer {self.access_token}"
        return headers
    
    # ==================== ACCOUNT ENDPOINTS ====================
    
    def get_balance(self, address: str) -> Dict[str, Any]:
        """
        Get balance for a Solana address
        GET /api/solana/balance/:address
        
        Args:
            address: Solana wallet address
            
        Returns:
            Balance information in SOL and lamports
        """
        url = f"{self.base_url}/api/solana/balance/{address}"
        response = requests.get(url, headers=self.get_headers())
        
        if response.status_code == 200:
            return response.json()
        else:
            raise Exception(f"Failed to get balance: {response.json()}")
    
    def get_account_info(self, address: str) -> Dict[str, Any]:
        """
        Get account information for a Solana address
        GET /api/solana/account/:address
        
        Args:
            address: Solana wallet address
            
        Returns:
            Account information including owner, executable status, etc.
        """
        url = f"{self.base_url}/api/solana/account/{address}"
        response = requests.get(url, headers=self.get_headers())
        
        if response.status_code == 200:
            return response.json()
        elif response.status_code == 404:
            raise Exception("Account not found")
        else:
            raise Exception(f"Failed to get account info: {response.json()}")
    
    def get_token_accounts(self, address: str) -> Dict[str, Any]:
        """
        Get all token accounts for a Solana address
        GET /api/solana/tokens/:address
        
        Args:
            address: Solana wallet address
            
        Returns:
            List of token accounts with balances
        """
        url = f"{self.base_url}/api/solana/tokens/{address}"
        response = requests.get(url, headers=self.get_headers())
        
        if response.status_code == 200:
            return response.json()
        else:
            raise Exception(f"Failed to get token accounts: {response.json()}")
    
    def get_transaction_history(self, address: str, limit: int = 10) -> Dict[str, Any]:
        """
        Get transaction history for a Solana address
        GET /api/solana/transactions/:address
        
        Args:
            address: Solana wallet address
            limit: Number of transactions to retrieve (1-100, default: 10)
            
        Returns:
            List of recent transactions
        """
        if limit < 1 or limit > 100:
            raise ValueError("Limit must be between 1 and 100")
        
        url = f"{self.base_url}/api/solana/transactions/{address}"
        params = {"limit": limit}
        
        response = requests.get(url, headers=self.get_headers(), params=params)
        
        if response.status_code == 200:
            return response.json()
        else:
            raise Exception(f"Failed to get transaction history: {response.json()}")
    
    # ==================== BLOCKCHAIN INFO ENDPOINTS ====================
    
    def get_blockchain_info(self) -> Dict[str, Any]:
        """
        Get current blockchain information
        GET /api/solana/info
        
        Returns:
            Network info, current slot, version, blockhash, and performance metrics
        """
        url = f"{self.base_url}/api/solana/info"
        response = requests.get(url, headers=self.get_headers())
        
        if response.status_code == 200:
            return response.json()
        else:
            raise Exception(f"Failed to get blockchain info: {response.json()}")
    
    def get_supply(self) -> Dict[str, Any]:
        """
        Get SOL supply information
        GET /api/solana/supply
        
        Returns:
            Total, circulating, and non-circulating supply
        """
        url = f"{self.base_url}/api/solana/supply"
        response = requests.get(url, headers=self.get_headers())
        
        if response.status_code == 200:
            return response.json()
        else:
            raise Exception(f"Failed to get supply info: {response.json()}")
    
    # ==================== VALIDATION ENDPOINTS ====================
    
    def validate_address(self, address: str) -> Dict[str, Any]:
        """
        Validate a Solana address
        GET /api/solana/validate/:address
        
        Args:
            address: Solana address to validate
            
        Returns:
            Validation result (isValid: boolean)
        """
        url = f"{self.base_url}/api/solana/validate/{address}"
        response = requests.get(url, headers=self.get_headers())
        
        if response.status_code == 200:
            return response.json()
        else:
            raise Exception(f"Failed to validate address: {response.json()}")
    
    # ==================== HELPER METHODS ====================
    
    def is_valid_address(self, address: str) -> bool:
        """
        Check if a Solana address is valid
        
        Args:
            address: Solana address to validate
            
        Returns:
            True if valid, False otherwise
        """
        try:
            result = self.validate_address(address)
            return result['data']['isValid']
        except Exception:
            return False
    
    def get_balance_in_sol(self, address: str) -> float:
        """
        Get balance in SOL (convenience method)
        
        Args:
            address: Solana wallet address
            
        Returns:
            Balance as float in SOL
        """
        result = self.get_balance(address)
        return result['data']['balance']
    
    def get_balance_in_lamports(self, address: str) -> int:
        """
        Get balance in lamports (convenience method)
        
        Args:
            address: Solana wallet address
            
        Returns:
            Balance as integer in lamports
        """
        result = self.get_balance(address)
        return result['data']['lamports']
    
    def get_all_tokens(self, address: str) -> List[Dict[str, Any]]:
        """
        Get list of all token accounts (convenience method)
        
        Args:
            address: Solana wallet address
            
        Returns:
            List of token accounts
        """
        result = self.get_token_accounts(address)
        return result['data']['tokenAccounts']
    
    def get_recent_transactions(self, address: str, limit: int = 5) -> List[Dict[str, Any]]:
        """
        Get recent transactions (convenience method)
        
        Args:
            address: Solana wallet address
            limit: Number of transactions (default: 5)
            
        Returns:
            List of transactions
        """
        result = self.get_transaction_history(address, limit)
        return result['data']['transactions']
    
    def get_network_status(self) -> Dict[str, Any]:
        """
        Get current network status (convenience method)
        
        Returns:
            Network name and RPC endpoint
        """
        result = self.get_blockchain_info()
        return {
            'network': result['data']['network'],
            'rpcEndpoint': result['data']['rpcEndpoint']
        }
    
    def get_current_slot(self) -> int:
        """
        Get current blockchain slot (convenience method)
        
        Returns:
            Current slot number
        """
        result = self.get_blockchain_info()
        return result['data']['currentSlot']
    
    def get_total_supply(self) -> float:
        """
        Get total SOL supply (convenience method)
        
        Returns:
            Total supply in SOL
        """
        result = self.get_supply()
        return result['data']['total']
    
    def get_circulating_supply(self) -> float:
        """
        Get circulating SOL supply (convenience method)
        
        Returns:
            Circulating supply in SOL
        """
        result = self.get_supply()
        return result['data']['circulating']