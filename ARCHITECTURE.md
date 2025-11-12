# 🏗️ Auto Crypto Trader - System Architecture

> **Full-stack cryptocurrency trading platform with enterprise REST API and Python trading bot client**

**Last Updated**: November 12, 2024  
**Version**: 3.0  
**Architecture Pattern**: Layered Backend + Service-Oriented Python Client

---

## 📚 Table of Contents

1. [System Overview](#system-overview)
2. [Architecture Layers](#architecture-layers)
3. [Python Bot Client](#python-bot-client)
4. [Authentication Architecture](#authentication-architecture)
5. [Data Flow Examples](#data-flow-examples)
6. [Project Structure](#project-structure)
7. [Security Architecture](#security-architecture)
8. [API Patterns](#api-patterns)
9. [Client Integration](#client-integration)
10. [Design Patterns](#design-patterns)

---

## System Overview

### High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                       CLIENT LAYER                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ Python Bot   │  │   Postman    │  │   Frontend   │          │
│  │ (Automated)  │  │   (Testing)  │  │  (Web/Mobile)│          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            │ HTTPS/REST API
                            │ JWT Bearer Tokens
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API SERVER (Node.js)                        │
│                      Port: 3000 (Express.js)                     │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    APPLICATION LAYERS                            │
│                                                                   │
│  Routes → Controllers → Services → Models                        │
│                                                                   │
│  Authentication (Dual-Token System):                             │
│  • Access Token: 15 minutes                                      │
│  • Refresh Token: 7 days (with rotation)                         │
│                                                                   │
│  Features:                                                        │
│  • User Management (CRUD, RBAC)                                  │
│  • Solana Blockchain Integration                                 │
│  • Account Management                                            │
│  • Rate Limiting & Security                                      │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    DATA STORAGE LAYER                            │
│  ┌────────────────────────────────┐  ┌────────────────────────┐│
│  │      MongoDB Atlas             │  │   Solana Blockchain    ││
│  │  • users                       │  │   Network: mainnet     ││
│  │  • accounts                    │  │   Read-only RPC        ││
│  │  • coins                       │  │                        ││
│  └────────────────────────────────┘  └────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

---

## Architecture Layers

### Backend API (Node.js/TypeScript)

```
┌─────────────────────────────────────────────────────────────────┐
│  ROUTES LAYER                                                    │
│  • authRoutes.ts - Authentication endpoints                      │
│  • userRoutes.ts - User management endpoints                     │
│  • solanaRoutes.ts - Blockchain endpoints                        │
├─────────────────────────────────────────────────────────────────┤
│  CONTROLLERS LAYER                                               │
│  • authController.ts - HTTP request handling                     │
│  • userController.ts - User CRUD operations                      │
│  • solanaController.ts - Blockchain queries                      │
├─────────────────────────────────────────────────────────────────┤
│  SERVICES LAYER                                                  │
│  • authService.ts - Authentication business logic                │
│  • userService.ts - User management logic                        │
│  • solanaService.ts - Blockchain integration                     │
├─────────────────────────────────────────────────────────────────┤
│  MODELS LAYER                                                    │
│  • User model - MongoDB schema + methods                         │
│  • Account model - Wallet address management                     │
│  • Coin model - Blockchain metadata                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## Python Bot Client

### Client Architecture

```
BOT/
├── main.py                  # 🚀 Entry point & orchestration
├── services/                # 📦 API client services
│   ├── auth.py             # Authentication API client
│   ├── users.py            # User management API client
│   └── solana.py           # Solana blockchain API client
└── .env                    # Configuration (gitignored)
```

### Service Layer Pattern (Python)

```
┌─────────────────────────────────────────────────────────────────┐
│                    AuthAPI (services/auth.py)                    │
│                                                                   │
│  Methods:                                                         │
│  • register(email, password, name) → tokens                      │
│  • login(email, password) → tokens                               │
│  • refresh_access_token(refresh_token) → new tokens              │
│  • logout() → success                                            │
│  • get_access_token() → token string                             │
│  • is_authenticated() → boolean                                  │
│  • validate_email(email) → boolean                               │
│  • validate_password(password) → dict                            │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                   UserAPI (services/users.py)                    │
│                                                                   │
│  Methods:                                                         │
│  • get_all_users(page, limit, filters) → users list             │
│  • get_current_user() → user profile                             │
│  • get_user_by_id(user_id) → user                                │
│  • create_user(data) → new user                                  │
│  • update_user(user_id, data) → updated user                     │
│  • delete_user(user_id) → success                                │
│  • search_users(query) → users list                              │
│  • get_user_stats() → statistics                                 │
│  • activate_user(user_id) → success                              │
│  • make_admin(user_id) → success                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                 SolanaAPI (services/solana.py)                   │
│                                                                   │
│  Methods:                                                         │
│  • get_balance(address) → SOL balance                            │
│  • get_account_info(address) → account data                      │
│  • get_token_accounts(address) → token list                      │
│  • get_transaction_history(address, limit) → transactions        │
│  • get_blockchain_info() → network info                          │
│  • get_supply() → SOL supply data                                │
│  • validate_address(address) → validation result                 │
│  • is_valid_address(address) → boolean                           │
└─────────────────────────────────────────────────────────────────┘
```

---

## Authentication Architecture

### Dual-Token System Flow

```
┌──────────────────────────────────────────────────────────────┐
│                  1. LOGIN/REGISTER                            │
└───────────────────────┬──────────────────────────────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  Python Client: auth.login()  │
        │  API: POST /api/auth/login    │
        └───────────────┬───────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  Returns:                     │
        │  • accessToken (15m)          │
        │  • refreshToken (7d)          │
        │  • user data                  │
        └───────────────┬───────────────┘
                        │
        Client stores both tokens
                        │
┌───────────────────────┴───────────────────────────────────────┐
│                  2. API REQUEST                                │
└───────────────────────┬───────────────────────────────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  Python Client:               │
        │  user_api.set_token(token)    │
        │  user_api.get_current_user()  │
        └───────────────┬───────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  API: GET /api/users/me       │
        │  Header: Bearer <accessToken> │
        └───────────────┬───────────────┘
                        │
            ┌───────────┴───────────┐
            │                       │
            ▼                       ▼
    ┌───────────┐          ┌────────────┐
    │  Valid    │          │  Expired   │
    │  Return   │          │  Return    │
    │  Data     │          │  401       │
    └───────────┘          └────────────┘
                                   │
┌──────────────────────────────────┴────────────────────────────┐
│                  3. TOKEN REFRESH                              │
└───────────────────────┬───────────────────────────────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  Python Client:               │
        │  auth.refresh_access_token()  │
        └───────────────┬───────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  API: POST /api/auth/refresh  │
        │  Body: { refreshToken }       │
        └───────────────┬───────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  Returns:                     │
        │  • NEW accessToken            │
        │  • NEW refreshToken           │
        │  (Token Rotation!)            │
        └───────────────┬───────────────┘
                        │
        Client updates both tokens
```

### Python Client Token Management

```python
from services.auth import AuthAPI

# Initialize
auth = AuthAPI(base_url="http://localhost:3000")

# Login
response = auth.login("user@example.com", "password123")
# Tokens automatically stored in auth.access_token, auth.refresh_token

# Use with other services
from services.users import UserAPI
user_api = UserAPI(base_url="http://localhost:3000")
user_api.set_token(auth.get_access_token())

# When token expires, refresh
auth.refresh_access_token()
user_api.set_token(auth.get_access_token())  # Update token

# Logout
auth.logout()  # Clears tokens and invalidates refresh token
```

---

## Data Flow Examples

### Example 1: Complete User Flow (Python Client)

```
┌──────────────┐
│ Python Bot   │
└──────┬───────┘
       │
       │ 1. auth.login(email, password)
       ▼
┌─────────────────────────────────────────┐
│  API: POST /api/auth/login              │
│  • Validate credentials                 │
│  • Generate tokens                      │
│  • Store refresh token in DB            │
└──────┬──────────────────────────────────┘
       │
       │ Returns: { accessToken, refreshToken, user }
       ▼
┌──────────────┐
│ Python Bot   │  Stores tokens
└──────┬───────┘
       │
       │ 2. user_api.set_token(access_token)
       │ 3. user_api.get_all_users()
       ▼
┌─────────────────────────────────────────┐
│  API: GET /api/users                    │
│  Header: Authorization: Bearer <token>  │
│  • Authenticate middleware              │
│  • Authorize middleware (admin check)   │
│  • Fetch users from DB                  │
└──────┬──────────────────────────────────┘
       │
       │ Returns: { users[], pagination }
       ▼
┌──────────────┐
│ Python Bot   │  Process data
└──────┬───────┘
       │
       │ 4. solana_api.set_token(access_token)
       │ 5. solana_api.get_balance(address)
       ▼
┌─────────────────────────────────────────┐
│  API: GET /api/solana/balance/:address  │
│  • Authenticate                         │
│  • Query Solana blockchain              │
│  • Return balance data                  │
└──────┬──────────────────────────────────┘
       │
       │ Returns: { balance, lamports }
       ▼
┌──────────────┐
│ Python Bot   │  Execute trading logic
└──────────────┘
```

---

## Project Structure

### Complete System Structure

```
auto-crypto-trader/
├── API/                                # Backend Server (Node.js)
│   ├── src/
│   │   ├── controllers/               # HTTP handlers
│   │   ├── services/                  # Business logic
│   │   ├── db/                        # Models
│   │   ├── interfaces/                # TypeScript types
│   │   ├── middlewares/               # Auth, RBAC, etc.
│   │   ├── routes/                    # API endpoints
│   │   └── index.ts                   # Server entry
│   │
│   ├── postman_collection.json        # API tests
│   ├── ARCHITECTURE.md                # This file
│   ├── README.md                      # API documentation
│   └── package.json
│
└── BOT/                               # Python Trading Bot
    ├── main.py                        # Bot entry point
    ├── services/                      # API client services
    │   ├── __init__.py
    │   ├── auth.py                    # AuthAPI client
    │   ├── users.py                   # UserAPI client
    │   └── solana.py                  # SolanaAPI client
    │
    └── .env                           # Bot configuration
```

### Python Client Files

#### `main.py` - Bot Entry Point (170 lines)
```python
from services.auth import AuthAPI
from services.users import UserAPI
from services.solana import SolanaAPI

def main():
    # Initialize APIs
    auth_api = AuthAPI(base_url="http://localhost:3000")
    user_api = UserAPI(base_url="http://localhost:3000")
    solana_api = SolanaAPI(base_url="http://localhost:3000")
    
    # Login
    auth_api.login("user@example.com", "password")
    
    # Set tokens for other services
    token = auth_api.get_access_token()
    user_api.set_token(token)
    solana_api.set_token(token)
    
    # Use services...
```

#### `services/auth.py` - Authentication Client (150+ lines)
```python
class AuthAPI:
    def login(self, email, password):
        # POST /api/auth/login
        # Store tokens automatically
        
    def refresh_access_token(self):
        # POST /api/auth/refresh
        # Update tokens automatically
        
    def logout(self):
        # POST /api/auth/logout
        # Clear tokens
```

#### `services/users.py` - User Management Client (200+ lines)
```python
class UserAPI:
    def get_all_users(self, page=1, limit=10, **filters):
        # GET /api/users with pagination
        
    def get_current_user(self):
        # GET /api/users/me
        
    # 20+ user management methods
```

#### `services/solana.py` - Blockchain Client (150+ lines)
```python
class SolanaAPI:
    def get_balance(self, address):
        # GET /api/solana/balance/:address
        
    def get_blockchain_info(self):
        # GET /api/solana/info
        
    # 10+ blockchain methods
```

---

## Security Architecture

### Token Security (Python Client)

```python
# Secure token storage
class AuthAPI:
    def __init__(self):
        self.access_token: Optional[str] = None   # Memory only
        self.refresh_token: Optional[str] = None  # Memory only
    
    def get_headers(self):
        headers = {"Content-Type": "application/json"}
        if self.access_token:
            headers["Authorization"] = f"Bearer {self.access_token}"
        return headers
    
    def clear_tokens(self):
        # Call on logout or error
        self.access_token = None
        self.refresh_token = None
```

### Error Handling Pattern

```python
# All services use consistent error handling
class UserAPI:
    def get_user_by_id(self, user_id: str):
        response = requests.get(url, headers=self.get_headers())
        
        if response.status_code == 200:
            return response.json()
        elif response.status_code == 404:
            raise Exception("User not found")
        else:
            raise Exception(f"Failed: {response.json()}")
```

---

## API Patterns

### RESTful Endpoint Design

```
Authentication:
POST   /api/auth/register      - Create account
POST   /api/auth/login         - Authenticate
POST   /api/auth/refresh       - Refresh tokens
POST   /api/auth/logout        - End session
GET    /api/auth/me            - Get profile

Users:
GET    /api/users              - List users (paginated)
POST   /api/users              - Create user (admin)
GET    /api/users/:id          - Get user
PUT    /api/users/:id          - Update user
DELETE /api/users/:id          - Delete user (admin)

Solana:
GET    /api/solana/balance/:address      - Get balance
GET    /api/solana/account/:address      - Get account
GET    /api/solana/tokens/:address       - Get tokens
GET    /api/solana/transactions/:address - Get history
GET    /api/solana/info                  - Blockchain info
GET    /api/solana/supply                - Supply data
POST   /api/solana/validate               - Validate address
```

### Python Client Usage Patterns

```python
# Pattern 1: Single operation
auth = AuthAPI()
auth.login("user@example.com", "password")
user = auth.get_current_user()

# Pattern 2: Chained operations
user_api = UserAPI()
user_api.set_token(auth.get_access_token())
users = user_api.get_all_users(page=1, limit=10)

# Pattern 3: Error handling
try:
    user = user_api.get_user_by_id("invalid_id")
except Exception as e:
    print(f"Error: {e}")
    # Retry logic or fallback

# Pattern 4: Token refresh
if not auth.is_authenticated():
    auth.refresh_access_token()
    user_api.set_token(auth.get_access_token())
```

---

## Client Integration

### Quick Start Integration

```python
# Step 1: Install dependencies
# pip3 install requests

# Step 2: Import services
from services.auth import AuthAPI
from services.users import UserAPI
from services.solana import SolanaAPI

# Step 3: Initialize
BASE_URL = "http://localhost:3000"
auth = AuthAPI(base_url=BASE_URL)
user_api = UserAPI(base_url=BASE_URL)
solana_api = SolanaAPI(base_url=BASE_URL)

# Step 4: Authenticate
auth.login("your@email.com", "password")

# Step 5: Set tokens
user_api.set_token(auth.get_access_token())
solana_api.set_token(auth.get_access_token())

# Step 6: Use services
users = user_api.get_all_users()
balance = solana_api.get_balance("SOL_ADDRESS")
```

### Advanced Integration Example

```python
class TradingBot:
    def __init__(self):
        self.auth = AuthAPI(base_url="http://localhost:3000")
        self.user_api = UserAPI(base_url="http://localhost:3000")
        self.solana_api = SolanaAPI(base_url="http://localhost:3000")
        
    def start(self):
        # Login
        self.auth.login("bot@example.com", "secure_password")
        
        # Set tokens
        token = self.auth.get_access_token()
        self.user_api.set_token(token)
        self.solana_api.set_token(token)
        
    def execute_trade(self, address):
        # Get balance
        balance = self.solana_api.get_balance(address)
        
        # Check if token expired
        if not balance:
            self.auth.refresh_access_token()
            token = self.auth.get_access_token()
            self.solana_api.set_token(token)
            balance = self.solana_api.get_balance(address)
        
        # Trading logic...
        
    def stop(self):
        self.auth.logout()
```

---

## Design Patterns

### Service Layer Pattern (Python Client)

```
┌─────────────────────────────────────────┐
│  API Client Service (e.g., AuthAPI)    │
│                                         │
│  Responsibilities:                      │
│  • HTTP request construction            │
│  • Token management                     │
│  • Request/response handling            │
│  • Error handling                       │
│  • Data transformation                  │
└─────────────────────────────────────────┘
```

### Dependency Injection Pattern

```python
class TradingBot:
    def __init__(self, 
                 auth_service=None, 
                 user_service=None, 
                 solana_service=None):
        # Allow injecting mock services for testing
        self.auth = auth_service or AuthAPI()
        self.user_api = user_service or UserAPI()
        self.solana_api = solana_service or SolanaAPI()
```

### Factory Pattern

```python
class APIClientFactory:
    @staticmethod
    def create_client(service_type: str, base_url: str):
        if service_type == "auth":
            return AuthAPI(base_url)
        elif service_type == "user":
            return UserAPI(base_url)
        elif service_type == "solana":
            return SolanaAPI(base_url)
        else:
            raise ValueError(f"Unknown service type: {service_type}")
```

---

## Benefits of This Architecture

### ✅ Backend (API Server)
- Clean separation of concerns
- Testable business logic
- Scalable architecture
- Production-ready security

### ✅ Frontend (Python Bot)
- Simple API client interface
- Automatic token management
- Consistent error handling
- Easy to extend

### ✅ Integration
- Type-safe TypeScript backend
- Clean Python client
- RESTful API design
- Comprehensive documentation

---

## Conclusion

This architecture provides a **complete full-stack solution** for cryptocurrency trading automation:

🎯 **Backend** - Enterprise-grade Node.js API  
🤖 **Client** - Clean Python bot with service layer  
🔐 **Security** - Dual-token authentication with rotation  
📊 **Blockchain** - Native Solana integration  
📈 **Scalable** - Easy to extend and maintain  

**Your system is production-ready! 🚀**

---

**Last Updated**: November 12, 2024  
**Author**: Cagatay Gurses ([@cagataygurses](https://github.com/cagataygurses))  
**Repository**: [auto-crypto-trader](https://github.com/cagataygurses/auto-crypto-trader)
