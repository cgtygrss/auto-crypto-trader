import requests
from typing import Optional, Dict, Any, List


class UserAPI:
    """Client for User Management API endpoints"""
    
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
    
    # ==================== USER CRUD ENDPOINTS ====================
    
    def get_all_users(self,
                     page: int = 1,
                     limit: int = 10,
                     role: Optional[str] = None,
                     is_active: Optional[bool] = None,
                     is_email_verified: Optional[bool] = None,
                     search: Optional[str] = None,
                     sort_by: Optional[str] = None,
                     order: str = 'desc') -> Dict[str, Any]:
        """
        Get all users with filtering and pagination
        GET /api/users
        
        Args:
            page: Page number (default: 1)
            limit: Number of users per page (default: 10)
            role: Filter by role ('user', 'admin', 'moderator')
            is_active: Filter by active status
            is_email_verified: Filter by email verification status
            search: Search by name or email
            sort_by: Sort field (e.g., 'createdAt', 'name', 'email')
            order: Sort order ('asc' or 'desc')
            
        Access: Admin only
        """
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
        """
        Create a new user
        POST /api/users
        
        Args:
            email: User email
            password: User password
            name: User name
            role: User role ('user', 'admin', 'moderator')
            
        Access: Admin only
        """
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
        """
        Get user by ID
        GET /api/users/:id
        
        Args:
            user_id: User ID
            
        Access: Owner or Admin
        """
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
        """
        Update user
        PUT /api/users/:id
        
        Args:
            user_id: User ID
            name: New name
            email: New email
            role: New role
            is_active: Active status
            is_email_verified: Email verification status
            
        Access: Owner or Admin
        """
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
        """
        Delete user
        DELETE /api/users/:id
        
        Args:
            user_id: User ID
            
        Access: Admin only
        """
        url = f"{self.base_url}/api/users/{user_id}"
        response = requests.delete(url, headers=self.get_headers())
        
        if response.status_code == 200:
            return response.json()
        elif response.status_code == 404:
            raise Exception("User not found")
        else:
            raise Exception(f"Failed to delete user: {response.json()}")
    
    # ==================== CURRENT USER ENDPOINTS ====================
    
    def get_current_user(self) -> Dict[str, Any]:
        """
        Get current user profile
        GET /api/users/me
        
        Access: Private (authenticated user)
        """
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
        """
        Update current user profile (name, email, password)
        PATCH /api/users/me
        
        Args:
            name: New name
            email: New email
            current_password: Current password (required for password change)
            new_password: New password
            
        Access: Private (authenticated user)
        """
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
    
    # ==================== ADMIN ENDPOINTS ====================
    
    def get_user_stats(self) -> Dict[str, Any]:
        """
        Get user statistics (total, active, verified, by role)
        GET /api/users/stats
        
        Access: Admin only
        """
        url = f"{self.base_url}/api/users/stats"
        response = requests.get(url, headers=self.get_headers())
        
        if response.status_code == 200:
            return response.json()
        else:
            raise Exception(f"Failed to get user stats: {response.json()}")
    
    def search_users(self, query: str, limit: int = 10) -> Dict[str, Any]:
        """
        Search users by name or email
        GET /api/users/search
        
        Args:
            query: Search query
            limit: Maximum number of results (default: 10)
            
        Access: Admin only
        """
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
        """
        Toggle user active status (activate/deactivate)
        PATCH /api/users/:id/status
        
        Args:
            user_id: User ID
            is_active: True to activate, False to deactivate
            
        Access: Admin only
        """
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
        """
        Update user role
        PATCH /api/users/:id/role
        
        Args:
            user_id: User ID
            role: New role ('user', 'admin', 'moderator')
            
        Access: Admin only
        """
        url = f"{self.base_url}/api/users/{user_id}/role"
        payload = {"role": role}
        
        response = requests.patch(url, headers=self.get_headers(), json=payload)
        
        if response.status_code == 200:
            return response.json()
        elif response.status_code == 404:
            raise Exception("User not found")
        else:
            raise Exception(f"Failed to update user role: {response.json()}")
    
    # ==================== CONVENIENCE METHODS ====================
    
    def activate_user(self, user_id: str) -> Dict[str, Any]:
        """Activate a user (convenience method)"""
        return self.toggle_user_status(user_id, True)
    
    def deactivate_user(self, user_id: str) -> Dict[str, Any]:
        """Deactivate a user (convenience method)"""
        return self.toggle_user_status(user_id, False)
    
    def make_admin(self, user_id: str) -> Dict[str, Any]:
        """Make user an admin (convenience method)"""
        return self.update_user_role(user_id, "admin")
    
    def make_moderator(self, user_id: str) -> Dict[str, Any]:
        """Make user a moderator (convenience method)"""
        return self.update_user_role(user_id, "moderator")
    
    def make_regular_user(self, user_id: str) -> Dict[str, Any]:
        """Make user a regular user (convenience method)"""
        return self.update_user_role(user_id, "user")
    
    def get_active_users(self, page: int = 1, limit: int = 10) -> Dict[str, Any]:
        """Get only active users (convenience method)"""
        return self.get_all_users(page=page, limit=limit, is_active=True)
    
    def get_admins(self, page: int = 1, limit: int = 10) -> Dict[str, Any]:
        """Get only admin users (convenience method)"""
        return self.get_all_users(page=page, limit=limit, role="admin")
    
    def get_verified_users(self, page: int = 1, limit: int = 10) -> Dict[str, Any]:
        """Get only verified users (convenience method)"""
        return self.get_all_users(page=page, limit=limit, is_email_verified=True)
    
    def change_my_password(self, current_password: str, new_password: str) -> Dict[str, Any]:
        """Change current user's password (convenience method)"""
        return self.update_current_user_profile(
            current_password=current_password,
            new_password=new_password
        )
    
    def change_my_email(self, new_email: str) -> Dict[str, Any]:
        """Change current user's email (convenience method)"""
        return self.update_current_user_profile(email=new_email)
    
    def change_my_name(self, new_name: str) -> Dict[str, Any]:
        """Change current user's name (convenience method)"""
        return self.update_current_user_profile(name=new_name)