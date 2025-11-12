# 🚀 Auto Crypto Trader - REST API

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.21-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-8.19-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Solana](https://img.shields.io/badge/Solana-1.98-9945FF?style=for-the-badge&logo=solana&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=json-web-tokens&logoColor=white)

**Enterprise-grade REST API for automated cryptocurrency trading with dual-token authentication and Solana blockchain integration**

[Features](#-features) • [Quick Start](#-quick-start) • [API Docs](#-api-documentation) • [Architecture](#-architecture) • [Security](#-security)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Quick Start](#-quick-start)
- [Configuration](#-configuration)
- [API Documentation](#-api-documentation)
- [Authentication](#-authentication)
- [Project Structure](#-project-structure)
- [Security](#-security)
- [Development](#-development)
- [Testing](#-testing)
- [Python Bot Client](#-python-bot-client)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

Auto Crypto Trader API is an **enterprise-grade**, production-ready REST API built with Node.js and TypeScript for cryptocurrency trading automation. It implements industry-standard dual-token JWT authentication, clean layered architecture, and provides seamless Solana blockchain integration.

### 🎯 Key Highlights

- ✨ **Type-Safe** - Full TypeScript with strict mode and comprehensive interfaces
- 🔐 **Enterprise Security** - Dual-token JWT system with automatic rotation
- 🏗️ **Clean Architecture** - Routes → Controllers → Services → Models pattern
- 🚀 **Production-Ready** - Graceful shutdown, error handling, connection retry
- 💰 **Solana Integration** - Native blockchain support for wallet operations
- 📊 **Scalable** - MongoDB with connection pooling and retry logic
- 🎯 **RESTful Design** - 20+ endpoints following REST best practices
- 🧪 **Well-Tested** - Automated test scripts and Postman collection

---

## ✨ Features

### 🔐 Advanced Authentication & Authorization

- **Dual-Token JWT System** - Access (15m) + Refresh (7d) tokens
- **Automatic Token Rotation** - New refresh token on each renewal
- **Token Invalidation** - Database-backed token revocation
- **Secure Password Hashing** - Bcrypt with 10 salt rounds
- **Role-Based Access Control** - Admin, Moderator, User roles
- **Rate Limiting** - 10-20 requests per 15 minutes on auth endpoints
- **Session Management** - Secure token storage in MongoDB

### 👥 Advanced User Management

- Complete CRUD operations with service layer pattern
- Advanced filtering and pagination support
- User search functionality with query parameters
- User statistics and analytics dashboard
- Password change with current password verification
- Email update functionality
- Role management (Admin only)
- User status toggle (active/inactive)
- Profile management with validation
- Last login tracking

### 💰 Solana Blockchain Integration

- Real-time SOL balance checking
- Account information retrieval
- Token account management
- Transaction history tracking
- Blockchain statistics and network info
- Total supply information
- Address validation with format checking
- Multi-network support (mainnet, devnet, testnet)

### 🛡️ Enterprise Security Features

- Request compression for bandwidth optimization
- CORS configuration with origin control
- Input validation and sanitization
- MongoDB injection protection
- Secure HTTP headers configuration
- Rate limiting middleware
- Password strength validation
- Email format validation with RFC compliance
- Protected routes with middleware chain

### 🏗️ Clean Layered Architecture

- **Routes Layer** - Clean endpoint definitions with middleware
- **Controllers Layer** - HTTP request/response handling
- **Services Layer** - Business logic and data operations
- **Models Layer** - Database schemas with validation
- **Interfaces Layer** - TypeScript type definitions
- **Middleware Layer** - Reusable authentication and validation

---

## 🛠️ Tech Stack

| Category | Technologies |
|----------|-------------|
| **Runtime** | Node.js 18+ |
| **Language** | TypeScript 5.9 (Strict Mode) |
| **Framework** | Express.js 4.21 |
| **Database** | MongoDB 8.19 (Mongoose ODM) |
| **Blockchain** | Solana Web3.js 1.98 |
| **Authentication** | JWT (jsonwebtoken 9.0) |
| **Security** | Bcrypt 6.0, Rate Limiting, CORS |
| **Compression** | Compression middleware |
| **Development** | Nodemon, ts-node, TypeScript |
| **Architecture** | Layered (4-tier separation) |

---

## 📦 Prerequisites

Before you begin, ensure you have:

- **Node.js** - v18 or higher ([Download](https://nodejs.org/))
- **npm** - v9 or higher (comes with Node.js)
- **MongoDB** - Atlas account or local installation ([Setup](https://www.mongodb.com/cloud/atlas/register))
- **Git** - For version control ([Download](https://git-scm.com/))
- **Postman** (Optional) - For API testing ([Download](https://www.postman.com/downloads/))

---

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/cagataygurses/auto-crypto-trader.git
cd auto-crypto-trader/API
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create `.env` file:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# MongoDB Configuration
MONGO_URL=mongodb+srv://username:password@cluster.mongodb.net/auto-crypto-trader

# JWT Configuration - CHANGE IN PRODUCTION!
JWT_SECRET=your-super-secret-jwt-key-min-32-characters
JWT_REFRESH_SECRET=your-refresh-secret-different-from-jwt
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d

# CORS Configuration
CORS_ORIGIN=*

# Solana Configuration
SOLANA_NETWORK=mainnet-beta
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
```

> **🔒 Security Note**: Generate strong secrets for production:
> ```bash
> node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
> ```

### 4. Start the Server

```bash
# Development mode (hot reload)
npm run dev

# Production mode
npm run build
npm start
```

Server starts at `http://localhost:3000` 🎉

### 5. Verify Installation

```bash
curl http://localhost:3000/api/health

# Expected response:
# {
#   "success": true,
#   "message": "API is healthy",
#   "data": {...}
# }
```

---

## ⚙️ Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PORT` | Server port | `3000` | No |
| `NODE_ENV` | Environment mode | `development` | No |
| `MONGO_URL` | MongoDB connection URI | - | Yes |
| `JWT_SECRET` | Access token secret | - | Yes |
| `JWT_REFRESH_SECRET` | Refresh token secret | - | Yes |
| `ACCESS_TOKEN_EXPIRY` | Access token lifetime | `15m` | No |
| `REFRESH_TOKEN_EXPIRY` | Refresh token lifetime | `7d` | No |
| `CORS_ORIGIN` | Allowed CORS origins | `*` | No |
| `SOLANA_NETWORK` | Solana network | `mainnet-beta` | No |
| `SOLANA_RPC_URL` | Solana RPC endpoint | - | No |

### Token Configuration

The API uses a **dual-token system** for security:

- **Access Token** (15 minutes) - For API requests
- **Refresh Token** (7 days) - For obtaining new access tokens

### Database Configuration

Automatic MongoDB connection with retry logic:

- **Retry Attempts**: 5
- **Retry Delay**: 5 seconds
- **Connection Pooling**: Enabled
- **Auto Reconnect**: Yes
- **Timeout**: 5 seconds

---

## 📚 API Documentation

### Base URL

```
http://localhost:3000
```

### Postman Collection

Import the complete API documentation:

**File**: `postman_collection.json`

1. Open Postman
2. Import → Upload Files
3. Select `postman_collection.json`
4. All endpoints ready to test! 🎯

### API Endpoints

#### 🔐 Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/auth/register` | Register new user | No |
| `POST` | `/api/auth/login` | Login user | No |
| `POST` | `/api/auth/refresh` | Refresh access token | No |
| `POST` | `/api/auth/logout` | Logout and invalidate token | Yes |

#### 👥 User Management

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/users` | Get all users (paginated) | Admin |
| `POST` | `/api/users` | Create new user | Admin |
| `GET` | `/api/users/me` | Get current user | Yes |
| `GET` | `/api/users/:id` | Get user by ID | Owner/Admin |
| `PATCH` | `/api/users/:id` | Update user | Owner/Admin |
| `DELETE` | `/api/users/:id` | Delete user | Admin |
| `GET` | `/api/users/stats` | Get user statistics | Admin |
| `GET` | `/api/users/search` | Search users | Admin |
| `PATCH` | `/api/users/:id/status` | Toggle user status | Admin |
| `PATCH` | `/api/users/:id/role` | Update user role | Admin |

#### 💰 Solana Blockchain

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/solana/info` | Get blockchain info | Yes |
| `GET` | `/api/solana/balance/:address` | Get SOL balance | Yes |
| `GET` | `/api/solana/account/:address` | Get account info | Yes |
| `GET` | `/api/solana/tokens/:address` | Get token accounts | Yes |
| `GET` | `/api/solana/transactions/:address` | Get transaction history | Yes |
| `GET` | `/api/solana/supply` | Get SOL supply | Yes |
| `GET` | `/api/solana/validate/:address` | Validate address | Yes |

#### 🏥 Health Check

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/health` | API health status | No |
| `GET` | `/` | Welcome message | No |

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

## 🔐 Authentication

### Dual-Token System

This API implements a **dual-token JWT system** for enhanced security:

```
┌─────────────────────────────────────────────┐
│  Access Token (Short-lived: 15 minutes)     │
│  • Used for API requests                    │
│  • Stored in memory/sessionStorage          │
│  • Quick expiry minimizes security risk     │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  Refresh Token (Long-lived: 7 days)         │
│  • Used to obtain new access tokens         │
│  • Stored in httpOnly cookies (recommended) │
│  • Automatically rotated on each refresh    │
│  • Can be revoked in database               │
└─────────────────────────────────────────────┘
```

### Authentication Flow

```
1. Login/Register
   ↓
2. Receive accessToken + refreshToken
   ↓
3. Use accessToken for API requests
   ↓
4. When access token expires (15m)
   ↓
5. Use refreshToken to get new tokens
   ↓
6. Receive NEW accessToken + NEW refreshToken
   ↓
7. Repeat steps 3-6
   ↓
8. After 7 days OR logout → Login again
```

### Quick Examples

#### Register

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securePass123",
    "name": "John Doe"
  }'
```

#### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securePass123"
  }'
```

#### Use Access Token

```bash
curl -X GET http://localhost:3000/api/users/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Refresh Token

```bash
curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "YOUR_REFRESH_TOKEN"
  }'
```

#### Logout

```bash
curl -X POST http://localhost:3000/api/auth/logout \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Role-Based Access Control

| Role | Permissions |
|------|-------------|
| `admin` | Full access, user management, system config |
| `moderator` | User management (read/update) |
| `user` | Own profile and account management |

---

## 📁 Project Structure

```
API/
├── src/
│   ├── controllers/               # HTTP request handlers
│   │   ├── authController.ts      # Authentication
│   │   ├── userController.ts      # User management
│   │   └── solanaController.ts    # Blockchain
│   │
│   ├── services/                  # Business logic
│   │   ├── authService.ts
│   │   ├── userService.ts
│   │   └── solanaService.ts
│   │
│   ├── db/                        # Database models
│   │   ├── users/user.ts
│   │   ├── accounts/account.ts
│   │   └── coins/solana.ts
│   │
│   ├── interfaces/                # TypeScript types
│   │   ├── users/IUser.ts
│   │   └── coins/ICoin.ts
│   │
│   ├── middlewares/               # Middleware
│   │   ├── authentication.ts
│   │   └── responseHandler.ts
│   │
│   ├── routes/                    # API routes
│   │   ├── index.ts
│   │   ├── authRoutes.ts
│   │   ├── userRoutes.ts
│   │   └── solanaRoutes.ts
│   │
│   └── index.ts                   # Server entry
│
├── postman_collection.json        # API docs
├── test_tokens.sh                 # Test script
├── package.json
├── tsconfig.json
├── ARCHITECTURE.md
└── README.md
```

### Layered Architecture

```
┌─────────────────────────────────────┐
│  Routes (authRoutes.ts)             │
│  → HTTP endpoint definitions        │
└──────────────┬──────────────────────┘
               ↓
┌─────────────────────────────────────┐
│  Controllers (authController.ts)    │
│  → Request/Response handling        │
└──────────────┬──────────────────────┘
               ↓
┌─────────────────────────────────────┐
│  Services (authService.ts)          │
│  → Business logic                   │
└──────────────┬──────────────────────┘
               ↓
┌─────────────────────────────────────┐
│  Models (user.ts)                   │
│  → Database operations              │
└─────────────────────────────────────┘
```

---

## 🛡️ Security

### Implemented Security

✅ **Dual-Token JWT** - Access (15m) + Refresh (7d)  
✅ **Token Rotation** - New refresh token on each refresh  
✅ **Token Invalidation** - Database-backed revocation  
✅ **Password Hashing** - Bcrypt with 10 salt rounds  
✅ **RBAC** - Role-based access control  
✅ **Rate Limiting** - 10-20 req/15min on auth  
✅ **Input Validation** - Mongoose + custom validators  
✅ **MongoDB Injection Protection** - Parameterized queries  
✅ **CORS** - Configurable cross-origin sharing  
✅ **Secure Headers** - HTTP security headers

### Production Checklist

- [ ] Generate strong JWT secrets (32+ chars)
- [ ] Set `NODE_ENV=production`
- [ ] Configure specific CORS origins
- [ ] Enable HTTPS/TLS
- [ ] Set up MongoDB authentication
- [ ] Configure firewall rules
- [ ] Enable rate limiting
- [ ] Set up monitoring
- [ ] Regular security audits
- [ ] Keep dependencies updated

---

## 🔧 Development

### Available Scripts

```bash
# Development with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

### Adding New Features

Follow the layered architecture pattern:

1. **Define Interface** (`src/interfaces/`)
2. **Create Model** (`src/db/`)
3. **Create Service** (`src/services/`)
4. **Create Controller** (`src/controllers/`)
5. **Create Routes** (`src/routes/`)
6. **Update Documentation**

---

## 🧪 Testing

### Automated Testing

```bash
# Make executable (first time)
chmod +x test_tokens.sh

# Run tests
./test_tokens.sh
```

Tests:
- ✅ User registration
- ✅ User login
- ✅ Token refresh
- ✅ Protected endpoints
- ✅ Logout

### Manual Testing

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123","name":"Test"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'

# Get profile
curl -X GET http://localhost:3000/api/users/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Postman Testing

1. Import `postman_collection.json`
2. Set `BASE_URL=http://localhost:3000`
3. Run collection tests

---

## 🐍 Python Bot Client

This API is designed to work with the Python trading bot client located in `../BOT/`.

### Python Client Example

```python
from services.auth import AuthAPI
from services.users import UserAPI
from services.solana import SolanaAPI

# Initialize
auth = AuthAPI(base_url="http://localhost:3000")
user_api = UserAPI(base_url="http://localhost:3000")
solana_api = SolanaAPI(base_url="http://localhost:3000")

# Login
auth.login("user@example.com", "password")

# Set tokens
user_api.set_token(auth.get_access_token())
solana_api.set_token(auth.get_access_token())

# Use services
users = user_api.get_all_users()
balance = solana_api.get_balance("SOL_ADDRESS")
```

See `../BOT/README.md` for complete Python client documentation.

---

## 🐛 Troubleshooting

### Port Already in Use

```bash
lsof -ti:3000 | xargs kill -9
```

### MongoDB Connection Failed

- Check `MONGO_URL` in `.env`
- Verify MongoDB Atlas IP whitelist
- Confirm username/password

### JWT Token Invalid

- Check token format: `Bearer <token>`
- Verify `JWT_SECRET` matches
- Ensure token hasn't expired

### Module Not Found

```bash
rm -rf node_modules package-lock.json
npm install
```

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/Amazing`)
3. Commit changes (`git commit -m 'feat: Add feature'`)
4. Push to branch (`git push origin feature/Amazing`)
5. Open Pull Request

### Commit Convention

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation
- `refactor:` - Code refactoring
- `test:` - Adding tests

---

## 📄 License

This project is licensed under the **MIT License**.

---

## 👨‍💻 Author

**Cagatay Gurses**  
- GitHub: [@cagataygurses](https://github.com/cagataygurses)
- Email: cgtygrss@gmail.com

---

## 🙏 Acknowledgments

- [Express.js](https://expressjs.com/)
- [TypeScript](https://www.typescriptlang.org/)
- [MongoDB](https://www.mongodb.com/)
- [Solana](https://solana.com/)
- [JWT](https://jwt.io/)

---

<div align="center">

**⭐ Star this repository if you find it helpful!**

Made with ❤️ by [Cagatay Gurses](https://github.com/cagataygurses)

</div>