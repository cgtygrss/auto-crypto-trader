import requests
from typing import Optional, Dict, Any, List


class UserAPI:
    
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
    
    def get_all_users(self,
                     page: int = 1,
                     limit: int = 10,
                     role: Optional[str] = None,
                     is_active: Optional[bool] = None,
                     is_email_verified: Optional[bool] = None,
                     search: Optional[str] = None,
                     sort_by: Optional[str] = None,
                     order: str = 'desc') -> Dict[str, Any]:
        url = f"{self.base_url}/api/users"
        
        params = {
            "page": page,
            "limit": limit,
            "order": order
        }
        
        if role:
            params["role"] = role
        if is_active is not None:
            params["isActive"] = str(is_active).lower()
        if is_email_verified is not None:
            params["isEmailVerified"] = str(is_email_verified).lower()
        if search:
            params["search"] = search
        if sort_by:
            params["sortBy"] = sort_by
        
        response = requests.get(url, headers=self.get_headers(), params=params)
        
        if response.status_code == 200:
            return response.json()
        else:
            raise Exception(f"Failed to get users: {response.json()}")
    
    def create_user(self,
                   email: str,
                   password: str,
                   name: str,
                   role: Optional[str] = None) -> Dict[str, Any]:
        url = f"{self.base_url}/api/users"
        payload = {
            "email": email,
            "password": password,
            "name": name
        }
        
        if role:
            payload["role"] = role
        
        response = requests.post(url, headers=self.get_headers(), json=payload)
        
        if response.status_code == 201:
            return response.json()
        else:
            raise Exception(f"Failed to create user: {response.json()}")
    
    def get_user_by_id(self, user_id: str) -> Dict[str, Any]:
        url = f"{self.base_url}/api/users/{user_id}"
        response = requests.get(url, headers=self.get_headers())
        
        if response.status_code == 200:
            return response.json()
        elif response.status_code == 404:
            raise Exception("User not found")
        else:
            raise Exception(f"Failed to get user: {response.json()}")
    
    def update_user(self,
                   user_id: str,
                   name: Optional[str] = None,
                   email: Optional[str] = None,
                   role: Optional[str] = None,
                   is_active: Optional[bool] = None,
                   is_email_verified: Optional[bool] = None) -> Dict[str, Any]:
        url = f"{self.base_url}/api/users/{user_id}"
        payload = {}
        
        if name is not None:
            payload["name"] = name
        if email is not None:
            payload["email"] = email
        if role is not None:
            payload["role"] = role
        if is_active is not None:
            payload["isActive"] = is_active
        if is_email_verified is not None:
            payload["isEmailVerified"] = is_email_verified
        
        response = requests.put(url, headers=self.get_headers(), json=payload)
        
        if response.status_code == 200:
            return response.json()
        elif response.status_code == 404:
            raise Exception("User not found")
        else:
            raise Exception(f"Failed to update user: {response.json()}")
    
    def delete_user(self, user_id: str) -> Dict[str, Any]:
        url = f"{self.base_url}/api/users/{user_id}"
        response = requests.delete(url, headers=self.get_headers())
        
        if response.status_code == 200:
            return response.json()
        elif response.status_code == 404:
            raise Exception("User not found")
        else:
            raise Exception(f"Failed to delete user: {response.json()}")
    
    def get_current_user(self) -> Dict[str, Any]:
        url = f"{self.base_url}/api/users/me"
        response = requests.get(url, headers=self.get_headers())
        
        if response.status_code == 200:
            return response.json()
        else:
            raise Exception(f"Failed to get current user: {response.json()}")
    
    def update_current_user_profile(self,
                                    name: Optional[str] = None,
                                    email: Optional[str] = None,
                                    current_password: Optional[str] = None,
                                    new_password: Optional[str] = None) -> Dict[str, Any]:
        url = f"{self.base_url}/api/users/me"
        payload = {}
        
        if name is not None:
            payload["name"] = name
        if email is not None:
            payload["email"] = email
        if current_password is not None:
            payload["currentPassword"] = current_password
        if new_password is not None:
            payload["newPassword"] = new_password
        
        response = requests.patch(url, headers=self.get_headers(), json=payload)
        
        if response.status_code == 200:
            return response.json()
        else:
            raise Exception(f"Failed to update profile: {response.json()}")
    
    def get_user_stats(self) -> Dict[str, Any]:
        url = f"{self.base_url}/api/users/stats"
        response = requests.get(url, headers=self.get_headers())
        
        if response.status_code == 200:
            return response.json()
        else:
            raise Exception(f"Failed to get user stats: {response.json()}")
    
    def search_users(self, query: str, limit: int = 10) -> Dict[str, Any]:
        url = f"{self.base_url}/api/users/search"
        params = {
            "q": query,
            "limit": limit
        }
        
        response = requests.get(url, headers=self.get_headers(), params=params)
        
        if response.status_code == 200:
            return response.json()
        else:
            raise Exception(f"Failed to search users: {response.json()}")
    
    def toggle_user_status(self, user_id: str, is_active: bool) -> Dict[str, Any]:
        url = f"{self.base_url}/api/users/{user_id}/status"
        payload = {"isActive": is_active}
        
        response = requests.patch(url, headers=self.get_headers(), json=payload)
        
        if response.status_code == 200:
            return response.json()
        elif response.status_code == 404:
            raise Exception("User not found")
        else:
            raise Exception(f"Failed to toggle user status: {response.json()}")
    
    def update_user_role(self, user_id: str, role: str) -> Dict[str, Any]:
        url = f"{self.base_url}/api/users/{user_id}/role"
        payload = {"role": role}
        
        response = requests.patch(url, headers=self.get_headers(), json=payload)
        
        if response.status_code == 200:
            return response.json()
        elif response.status_code == 404:
            raise Exception("User not found")
        else:
            raise Exception(f"Failed to update user role: {response.json()}")
    
    def activate_user(self, user_id: str) -> Dict[str, Any]:
        return self.toggle_user_status(user_id, True)
    
    def deactivate_user(self, user_id: str) -> Dict[str, Any]:
        return self.toggle_user_status(user_id, False)
    
    def make_admin(self, user_id: str) -> Dict[str, Any]:
        return self.update_user_role(user_id, "admin")
    
    def make_moderator(self, user_id: str) -> Dict[str, Any]:
        return self.update_user_role(user_id, "moderator")
    
    def make_regular_user(self, user_id: str) -> Dict[str, Any]:
        return self.update_user_role(user_id, "user")
    
    def get_active_users(self, page: int = 1, limit: int = 10) -> Dict[str, Any]:
        return self.get_all_users(page=page, limit=limit, is_active=True)
    
    def get_admins(self, page: int = 1, limit: int = 10) -> Dict[str, Any]:
        return self.get_all_users(page=page, limit=limit, role="admin")
    
    def get_verified_users(self, page: int = 1, limit: int = 10) -> Dict[str, Any]:
        return self.get_all_users(page=page, limit=limit, is_email_verified=True)