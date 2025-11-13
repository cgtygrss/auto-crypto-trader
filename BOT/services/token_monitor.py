import requests
from typing import Optional, List, Dict

class TokenMonitorAPI:
    
    def __init__(self, base_url: str, access_token: Optional[str] = None):
        self.base_url = base_url
        self.access_token = access_token
    
    def set_token(self, access_token: str):
        """Set the access token for authentication"""
        self.access_token = access_token
    
    def get_headers(self):
        """Get headers with authentication"""
        headers = {"Content-Type": "application/json"}
        if self.access_token:
            headers["Authorization"] = f"Bearer {self.access_token}"
        return headers
    
    def get_token_transactions(self, token_mint: str, limit: int = 100) -> Dict:

        url = f"{self.base_url}/api/token-monitor/transactions/{token_mint}"
        params = {"limit": limit}
        
        try:
            response = requests.get(url, headers=self.get_headers(), params=params)
            
            if response.status_code == 200:
                return response.json()
            else:
                error_data = response.json()
                raise Exception(f"Failed: {error_data.get('message', 'Unknown error')}")
                
        except requests.exceptions.RequestException as e:
            raise Exception(f"Network error: {str(e)}")
    
    def get_whale_wallets(self, token_mint: str, min_amount: float = 1000, limit: int = 1000) -> Dict:
        """
        Get whale wallets for a token
        
        Args:
            token_mint: Token mint address
            min_amount: Minimum token amount to be considered a whale
            limit: Maximum number of transactions to analyze
            
        Returns:
            dict: Whale wallet data
        """
        url = f"{self.base_url}/api/token-monitor/whales/{token_mint}"
        params = {"minAmount": min_amount, "limit": limit}
        
        try:
            response = requests.get(url, headers=self.get_headers(), params=params)
            
            if response.status_code == 200:
                return response.json()
            else:
                error_data = response.json()
                raise Exception(f"Failed: {error_data.get('message', 'Unknown error')}")
                
        except requests.exceptions.RequestException as e:
            raise Exception(f"Network error: {str(e)}")
    
    def get_top_buyers(self, token_mint: str, limit: int = 20) -> Dict:
        """
        Get top buyers for a token
        
        Args:
            token_mint: Token mint address
            limit: Number of top buyers
            
        Returns:
            dict: Top buyer data
        """
        url = f"{self.base_url}/api/token-monitor/top-buyers/{token_mint}"
        params = {"limit": limit}
        
        try:
            response = requests.get(url, headers=self.get_headers(), params=params)
            
            if response.status_code == 200:
                return response.json()
            else:
                error_data = response.json()
                raise Exception(f"Failed: {error_data.get('message', 'Unknown error')}")
                
        except requests.exceptions.RequestException as e:
            raise Exception(f"Network error: {str(e)}")
    
    def get_top_sellers(self, token_mint: str, limit: int = 20) -> Dict:
        """
        Get top sellers for a token
        
        Args:
            token_mint: Token mint address
            limit: Number of top sellers
            
        Returns:
            dict: Top seller data
        """
        url = f"{self.base_url}/api/token-monitor/top-sellers/{token_mint}"
        params = {"limit": limit}
        
        try:
            response = requests.get(url, headers=self.get_headers(), params=params)
            
            if response.status_code == 200:
                return response.json()
            else:
                error_data = response.json()
                raise Exception(f"Failed: {error_data.get('message', 'Unknown error')}")
                
        except requests.exceptions.RequestException as e:
            raise Exception(f"Network error: {str(e)}")
    
    def print_whale_summary(self, whales: List[Dict]):
        """Print formatted whale wallet summary"""
        print("\n" + "="*100)
        print("🐋 WHALE WALLETS")
        print("="*100)
        
        for i, whale in enumerate(whales[:10], 1):
            print(f"\n#{i} Wallet: {whale['address'][:8]}...{whale['address'][-8:]}")
            print(f"   💰 Total Buy:  {whale['totalBuyAmount']:,.2f} tokens")
            print(f"   📉 Total Sell: {whale['totalSellAmount']:,.2f} tokens")
            print(f"   📊 Net Position: {whale['netPosition']:,.2f} tokens")
            print(f"   📝 Transactions: {whale['transactionCount']}")