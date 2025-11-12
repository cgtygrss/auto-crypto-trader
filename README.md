# 🤖 Auto Crypto Trader

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.8+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-8.19-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Solana](https://img.shields.io/badge/Solana-1.98-9945FF?style=for-the-badge&logo=solana&logoColor=white)

**Full-stack cryptocurrency trading automation platform with enterprise REST API and intelligent Python trading bot**

[Features](#-features) • [Architecture](#-architecture) • [Quick Start](#-quick-start) • [Documentation](#-documentation) • [API Reference](#-api-reference)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Quick Start](#-quick-start)
- [Project Structure](#-project-structure)
- [API Reference](#-api-reference)
- [Bot Usage](#-bot-usage)
- [Configuration](#-configuration)
- [Security](#-security)
- [Documentation](#-documentation)
- [Testing](#-testing)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

Auto Crypto Trader is a **production-ready cryptocurrency trading automation system** that combines a robust Node.js/TypeScript REST API backend with an intelligent Python trading bot client. The system implements industry-standard authentication patterns, clean architecture principles, and provides seamless Solana blockchain integration.

### 🎯 Key Highlights

- 🏗️ **Layered Architecture** - Clean separation of concerns across backend and client
- 🔐 **Enterprise Security** - Dual-token JWT system with automatic rotation
- 💰 **Blockchain Integration** - Native Solana support for real-time trading
- 🤖 **Intelligent Bot** - Python client with service-oriented architecture
- 📊 **Scalable Design** - MongoDB with connection pooling and retry logic
- 🎯 **RESTful API** - 18+ endpoints following REST best practices
- 📚 **Comprehensive Docs** - Detailed guides and examples
- 🧪 **Production Ready** - Automated testing, error handling, graceful shutdown

---

## ✨ Features

### 🔐 Advanced Authentication System

- **Dual-Token JWT** - Access tokens (15m) + Refresh tokens (7d)
- **Automatic Token Rotation** - Enhanced security through rotation
- **Token Invalidation** - Secure logout with database token removal
- **Role-Based Access Control** - Admin, Moderator, User roles
- **Rate Limiting** - Protection against brute force attacks
- **Session Management** - Secure token storage and handling

### 👥 User Management

- Complete CRUD operations with service layer pattern
- Advanced filtering and pagination
- User search and statistics
- Password and email management
- Role and status management
- Last login tracking

### 💰 Solana Blockchain Integration

- Real-time SOL balance checking
- Account information retrieval
- Token account management
- Transaction history tracking
- Blockchain statistics and supply data
- Address validation
- Multi-network support (mainnet, devnet, testnet)

### 🤖 Python Trading Bot

- **Service Layer Pattern** - Clean API client architecture
- **Automatic Token Management** - Handles refresh automatically
- **Error Handling** - Robust retry logic
- **Type Safety** - Type hints throughout
- **Easy Integration** - Simple class-based interface
- **Extensible Design** - Easy to add new trading strategies

### 🛡️ Enterprise Security

- Bcrypt password hashing (10 salt rounds)
- MongoDB injection protection
- Input validation and sanitization
- Secure HTTP headers
- CORS configuration
- Environment-based secrets management

---

## 🏗️ Architecture

### System Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Python Bot   │  │   Postman    │  │   Frontend   │      │
│  │ (Automated)  │  │   (Testing)  │  │  (Web/Mobile)│      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ HTTPS/REST API
                        │ JWT Bearer Tokens
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                 API SERVER (Node.js/TypeScript)              │
│                      Port: 3000 (Express.js)                 │
│                                                               │
│  Routes → Controllers → Services → Models                    │
│                                                               │
│  • Authentication (Dual-Token System)                        │
│  • User Management (CRUD, RBAC)                              │
│  • Solana Blockchain Integration                             │
│  • Rate Limiting & Security                                  │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                    DATA STORAGE LAYER                        │
│  ┌────────────────────────┐  ┌──────────────────────┐      │
│  │   MongoDB Atlas        │  │  Solana Blockchain   │      │
│  │  • users               │  │   Network: mainnet   │      │
│  │  • accounts            │  │   Read-only RPC      │      │
│  │  • coins               │  │                      │      │
│  └────────────────────────┘  └──────────────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

### Backend Layers (Node.js/TypeScript)

- **Routes Layer** - Clean endpoint definitions, middleware application
- **Controllers Layer** - HTTP request/response handling, validation
- **Services Layer** - Business logic, data operations
- **Models Layer** - Database schemas, validation, methods

### Frontend Client (Python Bot)

- **Service Layer** - API client classes (Auth, User, Solana)
- **Main Orchestrator** - Trading logic and strategy execution
- **Error Handling** - Automatic retry and token refresh

---

## 🛠️ Tech Stack

### Backend (API)

| Category | Technologies |
|----------|-------------|
| **Runtime** | Node.js 18+ |
| **Language** | TypeScript 5.9 |
| **Framework** | Express.js 4.21 |
| **Database** | MongoDB 8.19 (Mongoose ODM) |
| **Blockchain** | Solana Web3.js 1.98 |
| **Authentication** | JWT (jsonwebtoken 9.0) |
| **Security** | Bcrypt 6.0, Rate Limiting, CORS |
| **Development** | Nodemon, ts-node |

### Frontend (Bot)

| Category | Technologies |
|----------|-------------|
| **Language** | Python 3.8+ |
| **HTTP Client** | Requests |
| **Architecture** | Service Layer Pattern |
| **Type Safety** | Type Hints |

---

## 📦 Prerequisites

Before you begin, ensure you have:

- **Node.js** - v18 or higher
- **npm** - v9 or higher
- **Python** - v3.8 or higher
- **MongoDB** - Atlas account or local installation
- **Git** - For version control
- **Postman** (Optional) - For API testing

---

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/cagataygurses/auto-crypto-trader.git
cd auto-crypto-trader
```

### 2. Setup Backend API

```bash
cd API
npm install

# Configure environment
cp .env.example .env
# Edit .env with your MongoDB URI and secrets

# Start development server
npm run dev
```

Server starts at `http://localhost:3000` 🎉

### 3. Setup Python Bot

```bash
cd ../BOT

# Install dependencies
pip3 install requests

# Configure bot (optional)
# Edit main.py with your credentials

# Run the bot
python3 main.py
```

### 4. Verify Installation

```bash
# Test API health
curl http://localhost:3000/api/health

# Expected response:
# {
#   "success": true,
#   "message": "API is healthy",
#   "data": { ... }
# }
```

---

## 📁 Project Structure

```
auto-crypto-trader/
├── API/                                # Backend Server (Node.js/TypeScript)
│   ├── src/
│   │   ├── controllers/               # HTTP request handlers
│   │   │   ├── authController.ts      # Authentication endpoints
│   │   │   ├── userController.ts      # User management
│   │   │   └── solanaController.ts    # Blockchain queries
│   │   ├── services/                  # Business logic layer
│   │   │   ├── authService.ts         # Auth operations
│   │   │   ├── userService.ts         # User operations
│   │   │   └── solanaService.ts       # Blockchain integration
│   │   ├── db/                        # Database models
│   │   │   ├── users/user.ts          # User schema
│   │   │   ├── accounts/account.ts    # Account schema
│   │   │   └── coins/solana.ts        # Solana integration
│   │   ├── interfaces/                # TypeScript types
│   │   ├── middlewares/               # Auth, validation, etc.
│   │   ├── routes/                    # API endpoints
│   │   │   ├── authRoutes.ts
│   │   │   ├── userRoutes.ts
│   │   │   └── solanaRoutes.ts
│   │   └── index.ts                   # Server entry point
│   ├── postman_collection.json        # API documentation
│   ├── test_tokens.sh                 # Automated tests
│   ├── package.json
│   ├── tsconfig.json
│   ├── ARCHITECTURE.md                # Architecture docs
│   └── README.md                      # API documentation
│
├── BOT/                               # Python Trading Bot
│   ├── main.py                        # Bot entry point
│   ├── services/                      # API client services
│   │   ├── __init__.py
│   │   ├── auth.py                    # Authentication client
│   │   ├── users.py                   # User management client
│   │   └── solana.py                  # Blockchain client
│   └── .env                           # Bot configuration
│
├── ARCHITECTURE.md                    # System architecture
├── README.md                          # This file
└── .gitignore                         # Git ignore rules
```

---

## 🔌 API Reference

### Base URL

```
http://localhost:3000
```

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `POST` | `/api/auth/register` | Register new user | No |
| `POST` | `/api/auth/login` | Login user | No |
| `POST` | `/api/auth/refresh` | Refresh access token | No |
| `POST` | `/api/auth/logout` | Logout and invalidate token | Yes |

### User Management Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/api/users` | Get all users (paginated) | Admin |
| `POST` | `/api/users` | Create new user | Admin |
| `GET` | `/api/users/me` | Get current user | Yes |
| `GET` | `/api/users/:id` | Get user by ID | Owner/Admin |
| `PATCH` | `/api/users/:id` | Update user | Owner/Admin |
| `DELETE` | `/api/users/:id` | Delete user | Admin |
| `GET` | `/api/users/stats` | Get user statistics | Admin |
| `GET` | `/api/users/search` | Search users | Yes |

### Solana Blockchain Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/api/solana/info` | Get blockchain info | Yes |
| `GET` | `/api/solana/balance/:address` | Get SOL balance | Yes |
| `GET` | `/api/solana/account/:address` | Get account info | Yes |
| `GET` | `/api/solana/tokens/:address` | Get token accounts | Yes |
| `GET` | `/api/solana/transactions/:address` | Get transaction history | Yes |
| `GET` | `/api/solana/supply` | Get SOL supply data | Yes |
| `GET` | `/api/solana/validate/:address` | Validate Solana address | Yes |

### Response Format

**Success:**
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { /* response data */ }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

---

## 🤖 Bot Usage

### Basic Usage

```python
from services.auth import AuthAPI
from services.users import UserAPI
from services.solana import SolanaAPI

# Initialize services
BASE_URL = "http://localhost:3000"
auth = AuthAPI(base_url=BASE_URL)
user_api = UserAPI(base_url=BASE_URL)
solana_api = SolanaAPI(base_url=BASE_URL)

# Authenticate
auth.login("your@email.com", "password")

# Set tokens for other services
user_api.set_token(auth.get_access_token())
solana_api.set_token(auth.get_access_token())

# Use the services
users = user_api.get_all_users()
balance = solana_api.get_balance("SOLANA_ADDRESS")
```

### Advanced Example

```python
class TradingBot:
    def __init__(self):
        self.auth = AuthAPI(base_url="http://localhost:3000")
        self.solana = SolanaAPI(base_url="http://localhost:3000")
        
    def start(self):
        # Login
        self.auth.login("bot@example.com", "secure_password")
        
        # Set token
        self.solana.set_token(self.auth.get_access_token())
        
    def execute_trade(self, address):
        # Get balance
        balance = self.solana.get_balance(address)
        
        # Handle token expiration
        if not balance:
            self.auth.refresh_access_token()
            self.solana.set_token(self.auth.get_access_token())
            balance = self.solana.get_balance(address)
        
        # Your trading logic here
        print(f"Balance: {balance}")
        
    def stop(self):
        self.auth.logout()

# Run the bot
bot = TradingBot()
bot.start()
bot.execute_trade("SOLANA_ADDRESS")
bot.stop()
```

---

## ⚙️ Configuration

### Backend Environment Variables

Create `API/.env`:

```env
# Server
PORT=3000
NODE_ENV=development

# MongoDB
MONGO_URL=mongodb+srv://username:password@cluster.mongodb.net/auto-crypto-trader

# JWT - CHANGE IN PRODUCTION!
JWT_SECRET=your-super-secret-jwt-key-min-32-characters
JWT_REFRESH_SECRET=your-refresh-secret-different-from-jwt
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d

# CORS
CORS_ORIGIN=*

# Solana
SOLANA_NETWORK=mainnet-beta
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
```

### Bot Configuration

Edit `BOT/main.py`:

```python
BASE_URL = "http://localhost:3000"

# Your credentials
auth.login("your@email.com", "your_password")
```

---

## 🛡️ Security

### Implemented Security Measures

✅ **Dual-Token JWT System** - Access (15m) + Refresh (7d) tokens  
✅ **Token Rotation** - New refresh token on each refresh  
✅ **Token Invalidation** - Database-backed token revocation  
✅ **Password Hashing** - Bcrypt with 10 salt rounds  
✅ **Role-Based Access Control** - Admin, Moderator, User  
✅ **Rate Limiting** - 10-20 requests per 15 minutes on auth  
✅ **Input Validation** - Mongoose schema + custom validators  
✅ **MongoDB Injection Protection** - Parameterized queries  
✅ **CORS** - Configurable cross-origin resource sharing  
✅ **Secure Headers** - HTTP security headers via middleware

### Production Security Checklist

- [ ] Generate strong JWT secrets (32+ characters)
- [ ] Set `NODE_ENV=production`
- [ ] Configure specific CORS origins
- [ ] Enable HTTPS/TLS
- [ ] Set up MongoDB authentication
- [ ] Configure firewall rules
- [ ] Enable rate limiting
- [ ] Set up monitoring and logging
- [ ] Regular security audits
- [ ] Keep dependencies updated

---

## 📚 Documentation

### Main Documentation Files

| Document | Purpose | Location |
|----------|---------|----------|
| **API README** | Complete API documentation | `API/README.md` |
| **Architecture Guide** | System design & patterns | `API/ARCHITECTURE.md` |
| **Postman Collection** | API testing | `API/postman_collection.json` |
| **Main README** | Project overview | `README.md` (this file) |

### Quick Links

- 🔐 [Authentication Guide](API/README.md#-authentication)
- 🏗️ [Architecture Patterns](API/ARCHITECTURE.md)
- 🧪 [Testing Guide](#-testing)
- 🔧 [Development Guide](API/README.md#-development)
- 🐛 [Troubleshooting](#-troubleshooting)

---

## 🧪 Testing

### Backend API Testing

```bash
cd API

# Automated token authentication test
chmod +x test_tokens.sh
./test_tokens.sh

# Manual endpoint testing
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```

### Postman Testing

1. Import `API/postman_collection.json`
2. Set environment variable `BASE_URL=http://localhost:3000`
3. Run collection tests

### Bot Testing

```bash
cd BOT
python3 main.py
```

Expected output:
```
🔐 Logging in...
✅ Login successful! Welcome back Your Name
👤 Getting current user profile...
ID: 507f1f77bcf86cd799439011
Name: Your Name
...
✅ ALL OPERATIONS COMPLETED SUCCESSFULLY!
```

---

## 🐛 Troubleshooting

### Common Issues

#### Port Already in Use

```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

#### MongoDB Connection Failed

- Verify `MONGO_URL` in `.env`
- Check MongoDB Atlas IP whitelist
- Ensure correct credentials

#### JWT Token Invalid

- Check token format: `Bearer <token>`
- Verify `JWT_SECRET` matches
- Ensure token hasn't expired

#### Bot Connection Error

- Ensure API server is running
- Check `BASE_URL` configuration
- Verify credentials are correct

#### Python Module Not Found

```bash
pip3 install requests
```

For more troubleshooting, see [API README](API/README.md#-troubleshooting).

---

## 🤝 Contributing

We welcome contributions! Here's how:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'feat: Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Commit Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation
- `refactor:` - Code refactoring
- `test:` - Adding tests

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Cagatay Gurses**  
- GitHub: [@cagataygurses](https://github.com/cagataygurses)
- Email: cgtygrss@gmail.com

---

## 🙏 Acknowledgments

- [Express.js](https://expressjs.com/) - Fast web framework
- [TypeScript](https://www.typescriptlang.org/) - JavaScript with types
- [MongoDB](https://www.mongodb.com/) - Document database
- [Solana](https://solana.com/) - High-performance blockchain
- [JWT](https://jwt.io/) - JSON Web Tokens
- [Python](https://www.python.org/) - Bot implementation

---

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/cagataygurses/auto-crypto-trader/issues)
- **Discussions**: [GitHub Discussions](https://github.com/cagataygurses/auto-crypto-trader/discussions)

---

<div align="center">

**⭐ Star this repository if you find it helpful!**

Made with ❤️ by [Cagatay Gurses](https://github.com/cagataygurses)

**🚀 Your automated crypto trading journey starts here! 🚀**

</div>