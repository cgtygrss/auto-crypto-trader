import requests
import logging
from typing import List, Dict

logger = logging.getLogger(__name__)

class TraderServiceAPI:
    def __init__(self, base_url: str):
        self.base_url = base_url
        self.token = None

    def set_token(self, token: str):
        self.token = token

    def get_profitable_traders(self, limit: int = 1000) -> List[str]:
        """
        Fetch profitable traders from the Node.js API.
        Returns a list of wallet addresses.
        """
        if not self.token:
            logger.warning("No auth token set for TraderServiceAPI")
            # Proceeding might fail if endpoint is protected
            
        headers = {
            'Authorization': f'Bearer {self.token}'
        } if self.token else {}

        try:
            response = requests.get(
                f"{self.base_url}/api/traders/profitable",
                params={'limit': limit},
                headers=headers
            )
            response.raise_for_status()
            
            data = response.json()
            if data['success']:
                traders = data['data']
                # Extract addresses
                return [t['address'] for t in traders]
            else:
                logger.error(f"API returned error: {data.get('error')}")
                return []
                
        except Exception as e:
            logger.error(f"Failed to fetch traders: {e}")
            return []
