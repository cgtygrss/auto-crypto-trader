import requests
from typing import Optional, Dict, Any


class AuthAPI:
    
    def __init__(self, base_url: str = "http://localhost:3000"):
        self.base_url = base_url
        self.access_token: Optional[str] = None
        self.refresh_token: Optional[str] = None
        
    def get_headers(self) -> Dict[str, str]:
        headers = {"Content-Type": "application/json"}
        if self.access_token:
            headers["Authorization"] = f"Bearer {self.access_token}"
        return headers
    
    def register(self, email: str, password: str, name: Optional[str] = None) -> Dict[str, Any]:
        url = f"{self.base_url}/api/auth/register"
        payload = {
            "email": email,
            "password": password
        }
        
        if name:
            payload["name"] = name
        
        response = requests.post(url, json=payload)
        
        if response.status_code == 201:
            data = response.json()
            self.access_token = data['data']['accessToken']
            self.refresh_token = data['data']['refreshToken']
            print(f"✅ Registration successful! Welcome {data['data']['user']['name']}")
            return data
        else:
            error_msg = response.json().get('message', 'Registration failed')
            raise Exception(f"Registration failed: {error_msg}")
    
    def login(self, email: str, password: str) -> Dict[str, Any]:
        url = f"{self.base_url}/api/auth/login"
        payload = {
            "email": email,
            "password": password
        }
        
        response = requests.post(url, json=payload)
        
        if response.status_code == 200:
            data = response.json()
            self.access_token = data['data']['accessToken']
            self.refresh_token = data['data']['refreshToken']
            print(f"✅ Login successful! Welcome back {data['data']['user']['name']}")
            return data
        else:
            error_msg = response.json().get('message', 'Login failed')
            raise Exception(f"Login failed: {error_msg}")
    
    def refresh_access_token(self, refresh_token: Optional[str] = None) -> Dict[str, Any]:
        url = f"{self.base_url}/api/auth/refresh"
        
        token_to_use = refresh_token or self.refresh_token
        
        if not token_to_use:
            raise Exception("No refresh token available")
        
        payload = {
            "refreshToken": token_to_use
        }
        
        response = requests.post(url, json=payload)
        
        if response.status_code == 200:
            data = response.json()
            self.access_token = data['data']['accessToken']
            self.refresh_token = data['data']['refreshToken']
            print("✅ Token refreshed successfully!")
            return data
        else:
            error_msg = response.json().get('message', 'Token refresh failed')
            raise Exception(f"Token refresh failed: {error_msg}")
    
    def logout(self) -> Dict[str, Any]:
        url = f"{self.base_url}/api/auth/logout"
        
        if not self.access_token:
            raise Exception("Not authenticated. Please login first.")
        
        response = requests.post(url, headers=self.get_headers())
        
        if response.status_code == 200:
            data = response.json()
            self.access_token = None
            self.refresh_token = None
            print("✅ Logged out successfully!")
            return data
        else:
            error_msg = response.json().get('message', 'Logout failed')
            raise Exception(f"Logout failed: {error_msg}")
    
    def is_authenticated(self) -> bool:
        return self.access_token is not None
    
    def get_access_token(self) -> Optional[str]:
        return self.access_token
    
    def get_refresh_token(self) -> Optional[str]:
        return self.refresh_token
    
    def set_tokens(self, access_token: str, refresh_token: str):
        self.access_token = access_token
        self.refresh_token = refresh_token
    
    def clear_tokens(self):
        self.access_token = None
        self.refresh_token = None
    
    def validate_email(self, email: str) -> bool:
        import re
        pattern = r'^[^\s@]+@[^\s@]+\.[^\s@]+$'
        return re.match(pattern, email) is not None
    
    def validate_password(self, password: str) -> Dict[str, Any]:
        if not password:
            return {"valid": False, "message": "Password is required"}
        
        if len(password) < 6:
            return {"valid": False, "message": "Password must be at least 6 characters"}
        
        return {"valid": True}