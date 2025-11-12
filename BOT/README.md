# 🤖 Auto Crypto Trader - Python Bot Client

<div align="center">

![Python](https://img.shields.io/badge/Python-3.8+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Requests](https://img.shields.io/badge/Requests-2.31+-009688?style=for-the-badge&logo=python&logoColor=white)
![Type Hints](https://img.shields.io/badge/Type%20Hints-Yes-blue?style=for-the-badge&logo=python&logoColor=white)
![Architecture](https://img.shields.io/badge/Architecture-Service%20Layer-orange?style=for-the-badge)

**Intelligent Python trading bot client with clean service-oriented architecture for automated cryptocurrency trading**

[Features](#-features) • [Quick Start](#-quick-start) • [Usage](#-usage) • [Services](#-services) • [Examples](#-examples)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Architecture](#-architecture)
- [Prerequisites](#-prerequisites)
- [Quick Start](#-quick-start)
- [Project Structure](#-project-structure)
- [Services](#-services)
- [Usage Examples](#-usage-examples)
- [Configuration](#-configuration)
- [Error Handling](#-error-handling)
- [Advanced Usage](#-advanced-usage)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)

---

## 🌟 Overview

The Python Bot Client is an **intelligent trading bot** that interfaces with the Auto Crypto Trader REST API. Built with clean architecture principles, it provides a simple yet powerful way to automate cryptocurrency trading operations on the Solana blockchain.

### 🎯 Key Highlights

- 🏗️ **Service Layer Pattern** - Clean separation of concerns
- 🔐 **Automatic Token Management** - Handles authentication seamlessly
- 💰 **Solana Integration** - Native blockchain support
- 🔄 **Auto Token Refresh** - Manages token expiration automatically
- 🐍 **Type Safety** - Full type hints for IDE support
- 🛡️ **Robust Error Handling** - Comprehensive exception handling
- 📝 **Clean Code** - Easy to read, maintain, and extend
- 🚀 **Production Ready** - Battle-tested patterns and practices

---

## ✨ Features

### 🔐 Authentication Service (`auth.py`)

- User registration with validation
- Secure login with token management
- Automatic token refresh
- Session management
- Logout and token cleanup
- Email and password validation
- Token storage in memory

### 👥 User Management Service (`users.py`)

- Get current user profile
- List all users with pagination
- Search users by name/email
- Create, update, delete users
- Role management (admin, moderator, user)
- Status management (active/inactive)
- User statistics and analytics
- Advanced filtering options

### 💰 Solana Blockchain Service (`solana.py`)

- Real-time balance checking
- Account information retrieval
- Token account management
- Transaction history tracking
- Blockchain statistics
- Supply information
- Address validation
- Network status monitoring

---

## 🏗️ Architecture

### Service Layer Pattern

```
┌─────────────────────────────────────────┐
│  Main Script (main.py)                  │
│  • Orchestration                        │
│  • Trading Logic                        │
│  • Error Handling                       │
└──────────────┬──────────────────────────┘
               │
               ↓
┌─────────────────────────────────────────┐
│  Service Layer (services/)              │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │  AuthAPI (auth.py)              │   │
│  │  • Login/Register/Logout        │   │
│  │  • Token management             │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │  UserAPI (users.py)             │   │
│  │  • User management              │   │
│  │  • Profile operations           │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │  SolanaAPI (solana.py)          │   │
│  │  • Blockchain queries           │   │
│  │  • Wallet operations            │   │
│  └─────────────────────────────────┘   │
└──────────────┬──────────────────────────┘
               │
               ↓
┌─────────────────────────────────────────┐
│  REST API (http://localhost:3000)      │
│  • Node.js/TypeScript Backend           │
│  • MongoDB Database                     │
│  • Solana Blockchain                    │
└─────────────────────────────────────────┘
```

---

## 📦 Prerequisites

Before you begin, ensure you have:

- **Python** - v3.8 or higher
- **pip** - Python package manager
- **API Server** - Running at `http://localhost:3000`
- **API Account** - Valid email and password

---

## 🚀 Quick Start

### 1. Navigate to BOT Directory

```bash
cd auto-crypto-trader/BOT
```

### 2. Install Dependencies

```bash
pip3 install requests
```

### 3. Configure Credentials

Edit `main.py` and update credentials:

```python
# Your credentials
EMAIL = "your@email.com"
PASSWORD = "your_password"

# API server URL
BASE_URL = "http://localhost:3000"
```

### 4. Run the Bot

```bash
python3 main.py
```

Expected output:
```
================================================================================
CRYPTO TRADING BOT - API CLIENT
================================================================================

🔐 Logging in...
✅ Login successful! Welcome back John Doe
👤 Getting current user profile...
...
✅ ALL OPERATIONS COMPLETED SUCCESSFULLY!
```

---

## 📁 Project Structure

```
BOT/
├── main.py                        # Bot entry point & orchestration
├── services/                      # API client services
│   ├── __init__.py               # Package initialization
│   ├── auth.py                   # Authentication service
│   ├── users.py                  # User management service
│   └── solana.py                 # Blockchain service
└── README.md                      # This file
```

### File Descriptions

| File | Lines | Purpose |
|------|-------|---------|
| `main.py` | ~170 | Main bot logic and API demonstration |
| `services/auth.py` | ~150 | Authentication and token management |
| `services/users.py` | ~200 | User CRUD and management operations |
| `services/solana.py` | ~150 | Solana blockchain integration |

---

## 🔌 Services

### 1. AuthAPI (`services/auth.py`)

Authentication and session management service.

#### Initialization

```python
from services.auth import AuthAPI

auth = AuthAPI(base_url="http://localhost:3000")
```

#### Methods

| Method | Parameters | Returns | Description |
|--------|-----------|---------|-------------|
| `register()` | email, password, name | Dict | Register new user |
| `login()` | email, password | Dict | Login and get tokens |
| `refresh_access_token()` | refresh_token (optional) | Dict | Refresh access token |
| `logout()` | - | Dict | Logout and clear tokens |
| `get_access_token()` | - | str | Get current access token |
| `get_refresh_token()` | - | str | Get current refresh token |
| `is_authenticated()` | - | bool | Check authentication status |
| `validate_email()` | email | bool | Validate email format |
| `validate_password()` | password | Dict | Validate password strength |

#### Example Usage

```python
# Register
auth.register("user@example.com", "password123", "John Doe")

# Login
response = auth.login("user@example.com", "password123")
print(f"Welcome {response['data']['user']['name']}")

# Get token
token = auth.get_access_token()

# Check authentication
if auth.is_authenticated():
    print("Logged in!")

# Refresh token when expired
auth.refresh_access_token()

# Logout
auth.logout()
```

---

### 2. UserAPI (`services/users.py`)

User management and profile operations service.

#### Initialization

```python
from services.users import UserAPI

user_api = UserAPI(base_url="http://localhost:3000")
user_api.set_token(access_token)  # Set after login
```

#### Core Methods

| Method | Parameters | Returns | Description |
|--------|-----------|---------|-------------|
| `get_current_user()` | - | Dict | Get current user profile |
| `get_all_users()` | page, limit, filters | Dict | Get paginated users |
| `get_user_by_id()` | user_id | Dict | Get specific user |
| `create_user()` | email, password, name, role | Dict | Create new user (admin) |
| `update_user()` | user_id, data | Dict | Update user info |
| `delete_user()` | user_id | Dict | Delete user (admin) |

#### Advanced Methods

| Method | Parameters | Returns | Description |
|--------|-----------|---------|-------------|
| `search_users()` | query, limit | Dict | Search users |
| `get_user_stats()` | - | Dict | Get user statistics (admin) |
| `activate_user()` | user_id | Dict | Activate user |
| `deactivate_user()` | user_id | Dict | Deactivate user |
| `make_admin()` | user_id | Dict | Promote to admin |
| `make_moderator()` | user_id | Dict | Make moderator |
| `get_active_users()` | page, limit | Dict | Get active users only |
| `get_admins()` | page, limit | Dict | Get admin users only |

#### Example Usage

```python
# Get current user
me = user_api.get_current_user()
print(f"Name: {me['data']['name']}")

# Get all users (admin only)
users = user_api.get_all_users(page=1, limit=10, is_active=True)
print(f"Total: {users['data']['pagination']['total']}")

# Search users
results = user_api.search_users("john")

# Update profile
user_api.update_current_user_profile(name="New Name")

# Change password
user_api.change_my_password("old_pass", "new_pass")

# Get statistics (admin)
stats = user_api.get_user_stats()
print(f"Total users: {stats['data']['total']}")
```

---

### 3. SolanaAPI (`services/solana.py`)

Solana blockchain integration service.

#### Initialization

```python
from services.solana import SolanaAPI

solana_api = SolanaAPI(base_url="http://localhost:3000")
solana_api.set_token(access_token)  # Set after login
```

#### Core Methods

| Method | Parameters | Returns | Description |
|--------|-----------|---------|-------------|
| `get_balance()` | address | Dict | Get SOL balance |
| `get_account_info()` | address | Dict | Get account information |
| `get_token_accounts()` | address | Dict | Get token accounts |
| `get_transaction_history()` | address, limit | Dict | Get transaction history |
| `get_blockchain_info()` | - | Dict | Get blockchain info |
| `get_supply()` | - | Dict | Get SOL supply data |
| `validate_address()` | address | Dict | Validate Solana address |

#### Helper Methods

| Method | Parameters | Returns | Description |
|--------|-----------|---------|-------------|
| `is_valid_address()` | address | bool | Quick address validation |
| `get_balance_in_sol()` | address | float | Get balance as float |
| `get_balance_in_lamports()` | address | int | Get balance in lamports |
| `get_current_slot()` | - | int | Get current blockchain slot |
| `get_total_supply()` | - | float | Get total SOL supply |

#### Example Usage

```python
address = "DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK"

# Validate address
if solana_api.is_valid_address(address):
    # Get balance
    balance = solana_api.get_balance(address)
    print(f"Balance: {balance['data']['balance']} SOL")
    
    # Get token accounts
    tokens = solana_api.get_token_accounts(address)
    print(f"Tokens: {tokens['data']['count']}")
    
    # Get transaction history
    txs = solana_api.get_transaction_history(address, limit=10)
    print(f"Transactions: {txs['data']['count']}")

# Get blockchain info
info = solana_api.get_blockchain_info()
print(f"Network: {info['data']['network']}")
print(f"Slot: {info['data']['currentSlot']}")

# Get supply
supply = solana_api.get_supply()
print(f"Total: {supply['data']['total']} SOL")
```

---

## 💡 Usage Examples

### Example 1: Basic Authentication Flow

```python
from services.auth import AuthAPI

# Initialize
auth = AuthAPI(base_url="http://localhost:3000")

try:
    # Login
    print("🔐 Logging in...")
    response = auth.login("user@example.com", "password123")
    print(f"✅ Welcome {response['data']['user']['name']}")
    
    # Get token
    token = auth.get_access_token()
    print(f"Token: {token[:20]}...")
    
    # Use token for other services...
    
except Exception as e:
    print(f"❌ Error: {e}")
```

### Example 2: User Management

```python
from services.auth import AuthAPI
from services.users import UserAPI

# Initialize services
auth = AuthAPI(base_url="http://localhost:3000")
user_api = UserAPI(base_url="http://localhost:3000")

# Login
auth.login("admin@example.com", "admin_password")

# Set token
user_api.set_token(auth.get_access_token())

# Get current user
me = user_api.get_current_user()
print(f"Logged in as: {me['data']['name']}")

# Get all users
users = user_api.get_all_users(page=1, limit=10)
for user in users['data']['users']:
    print(f"- {user['name']} ({user['email']})")

# Search users
results = user_api.search_users("john")
print(f"Found {results['data']['count']} users")
```

### Example 3: Blockchain Operations

```python
from services.auth import AuthAPI
from services.solana import SolanaAPI

# Initialize
auth = AuthAPI(base_url="http://localhost:3000")
solana_api = SolanaAPI(base_url="http://localhost:3000")

# Login and set token
auth.login("user@example.com", "password")
solana_api.set_token(auth.get_access_token())

# Validate address
address = "DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK"
if solana_api.is_valid_address(address):
    # Get balance
    balance = solana_api.get_balance(address)
    print(f"Balance: {balance['data']['balance']} SOL")
    
    # Get tokens
    tokens = solana_api.get_token_accounts(address)
    print(f"Token accounts: {tokens['data']['count']}")
else:
    print("Invalid address")
```

### Example 4: Complete Trading Bot

```python
from services.auth import AuthAPI
from services.solana import SolanaAPI
import time

class TradingBot:
    def __init__(self, base_url: str):
        self.auth = AuthAPI(base_url=base_url)
        self.solana = SolanaAPI(base_url=base_url)
        
    def start(self, email: str, password: str):
        """Initialize bot with login"""
        print("🤖 Starting trading bot...")
        self.auth.login(email, password)
        self.solana.set_token(self.auth.get_access_token())
        print("✅ Bot initialized")
        
    def monitor_wallet(self, address: str):
        """Monitor wallet balance"""
        try:
            balance = self.solana.get_balance(address)
            sol_balance = balance['data']['balance']
            print(f"💰 Current balance: {sol_balance} SOL")
            return sol_balance
        except Exception as e:
            print(f"❌ Error: {e}")
            # Try to refresh token
            self.auth.refresh_access_token()
            self.solana.set_token(self.auth.get_access_token())
            return None
    
    def execute_strategy(self, address: str):
        """Execute trading strategy"""
        balance = self.monitor_wallet(address)
        
        if balance and balance > 1.0:
            print("📊 Balance > 1 SOL - Execute trade logic here")
            # Your trading logic here
        else:
            print("⏸️ Balance too low - Waiting...")
    
    def run(self, address: str, interval: int = 60):
        """Run bot continuously"""
        try:
            while True:
                self.execute_strategy(address)
                time.sleep(interval)
        except KeyboardInterrupt:
            print("\n🛑 Stopping bot...")
            self.auth.logout()
            print("✅ Bot stopped")

# Run the bot
if __name__ == "__main__":
    bot = TradingBot(base_url="http://localhost:3000")
    bot.start("bot@example.com", "secure_password")
    bot.run("SOLANA_WALLET_ADDRESS", interval=60)
```

---

## ⚙️ Configuration

### Environment Variables (Optional)

Create `.env` file:

```env
API_BASE_URL=http://localhost:3000
BOT_EMAIL=bot@example.com
BOT_PASSWORD=secure_password
SOLANA_WALLET=your_wallet_address
CHECK_INTERVAL=60
```

Load in Python:

```python
import os
from dotenv import load_dotenv

load_dotenv()

BASE_URL = os.getenv("API_BASE_URL", "http://localhost:3000")
EMAIL = os.getenv("BOT_EMAIL")
PASSWORD = os.getenv("BOT_PASSWORD")
```

### API Configuration

```python
# Change API server URL
auth = AuthAPI(base_url="http://production-server.com")

# Use with different token
user_api = UserAPI(base_url="http://localhost:3000", access_token="existing_token")
```

---

## 🛡️ Error Handling

All services implement consistent error handling:

### Try-Catch Pattern

```python
try:
    user = user_api.get_user_by_id("invalid_id")
except Exception as e:
    print(f"Error: {e}")
    # Handle error appropriately
```

### Token Expiration Handling

```python
def safe_api_call(func, *args, **kwargs):
    """Wrapper for API calls with token refresh"""
    try:
        return func(*args, **kwargs)
    except Exception as e:
        if "401" in str(e) or "Unauthorized" in str(e):
            # Refresh token
            auth.refresh_access_token()
            user_api.set_token(auth.get_access_token())
            # Retry
            return func(*args, **kwargs)
        else:
            raise

# Usage
balance = safe_api_call(solana_api.get_balance, "ADDRESS")
```

### Validation Before Requests

```python
# Validate email
if not auth.validate_email("invalid@"):
    print("Invalid email format")
    
# Validate password
validation = auth.validate_password("weak")
if not validation["valid"]:
    print(validation["message"])
    
# Validate Solana address
if not solana_api.is_valid_address("invalid"):
    print("Invalid Solana address")
```

---

## 🚀 Advanced Usage

### Custom Service Implementation

```python
class CustomService:
    def __init__(self, base_url: str, access_token: str = None):
        self.base_url = base_url
        self.access_token = access_token
    
    def set_token(self, access_token: str):
        self.access_token = access_token
    
    def get_headers(self):
        headers = {"Content-Type": "application/json"}
        if self.access_token:
            headers["Authorization"] = f"Bearer {self.access_token}"
        return headers
    
    def custom_endpoint(self):
        url = f"{self.base_url}/api/custom"
        response = requests.get(url, headers=self.get_headers())
        if response.status_code == 200:
            return response.json()
        else:
            raise Exception(f"Failed: {response.json()}")
```

### Dependency Injection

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

---

## 🐛 Troubleshooting

### Connection Refused

**Problem**: Cannot connect to API server

**Solution**:
```bash
# Check if API server is running
curl http://localhost:3000/api/health

# If not running, start it
cd ../API
npm run dev
```

### Authentication Failed

**Problem**: Login returns 401 Unauthorized

**Solution**:
- Verify email and password
- Check if user exists
- Ensure API server is running
- Check for rate limiting

### Token Expired

**Problem**: API calls return 401 after some time

**Solution**:
```python
# Implement automatic token refresh
if not response:
    auth.refresh_access_token()
    solana_api.set_token(auth.get_access_token())
    response = solana_api.get_balance(address)
```

### Module Not Found

**Problem**: `ModuleNotFoundError: No module named 'requests'`

**Solution**:
```bash
pip3 install requests
```

### Invalid Address

**Problem**: Solana address validation fails

**Solution**:
```python
# Validate before using
if solana_api.is_valid_address(address):
    balance = solana_api.get_balance(address)
else:
    print("Invalid Solana address format")
```

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/Amazing`)
3. Commit changes (`git commit -m 'feat: Add feature'`)
4. Push to branch (`git push origin feature/Amazing`)
5. Open Pull Request

---

## 📄 License

This project is licensed under the **MIT License**.

---

## 👨‍💻 Author

**Cagatay Gurses**  
- GitHub: [@cagataygurses](https://github.com/cagataygurses)
- Email: cgtygrss@gmail.com

---

## 🔗 Related Documentation

- [Main README](../README.md) - Project overview
- [API README](../API/README.md) - API documentation
- [Architecture Guide](../API/ARCHITECTURE.md) - System architecture

---

<div align="center">

**⭐ Star this repository if you find it helpful!**

Made with ❤️ by [Cagatay Gurses](https://github.com/cagataygurses)

**🤖 Happy Trading! 🤖**

</div>