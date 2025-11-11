# 🚀 Auto Crypto Trader API

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.21-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-8.19-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Solana](https://img.shields.io/badge/Solana-1.98-9945FF?style=for-the-badge&logo=solana&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=json-web-tokens&logoColor=white)

**Enterprise-grade REST API for automated cryptocurrency trading with advanced authentication and Solana blockchain integration**

[Features](#-features) • [Quick Start](#-quick-start) • [API Docs](#-api-documentation) • [Architecture](#-architecture) • [Security](#-security)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Usage](#-usage)
- [API Documentation](#-api-documentation)
- [Authentication](#-authentication)
- [Project Structure](#-project-structure)
- [Security](#-security)
- [Development](#-development)
- [Testing](#-testing)
- [Additional Documentation](#-additional-documentation)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

Auto Crypto Trader API is an **enterprise-grade**, production-ready Node.js/TypeScript REST API designed for cryptocurrency trading automation. It implements industry-standard authentication patterns, clean architecture principles, and provides secure user management with Solana blockchain integration.

### 🎯 Key Highlights

- ✨ **Type-Safe** - Full TypeScript with strict typing and interfaces
- 🔐 **Enterprise Authentication** - Access tokens + Refresh tokens with automatic rotation
- 🏗️ **Clean Architecture** - Controller → Service → Model pattern for maintainability
- 🚀 **Production-Ready** - Graceful shutdown, error handling, retry logic
- 💰 **Solana Integration** - Native blockchain support for wallet management
- 📊 **Scalable** - MongoDB with connection pooling and optimized queries
- 🎯 **RESTful** - Clean API design following REST best practices
- 🧪 **Well-Documented** - Comprehensive guides and examples

---

## ✨ Features

### 🔐 Advanced Authentication & Authorization
- **Access Token System** - Short-lived tokens (15 minutes) for API requests
- **Refresh Token System** - Long-lived tokens (7 days) for token renewal
- **Automatic Token Rotation** - Enhanced security through token refresh
- **Token Invalidation** - Secure logout with database token removal
- JWT-based authentication with Bearer tokens
- Secure password hashing using bcrypt (10 salt rounds)
- Role-based access control (Admin, Moderator, User)
- Rate limiting on auth endpoints (10-20 requests per 15 minutes)
- Session management with secure cookies
- Email verification system (ready for implementation)

### 👥 Advanced User Management
- Complete CRUD operations with service layer pattern
- Advanced filtering and pagination
- User search functionality
- User statistics and analytics
- Password change with validation
- Email update functionality
- Role management (Admin only)
- User status toggle (active/inactive)
- Profile management
- Last login tracking

### 💰 Solana Blockchain Integration
- Balance checking (lamports and SOL)
- Account information retrieval
- Token account management
- Transaction history tracking
- Blockchain statistics
- Supply information
- Address validation
- Multiple network support (mainnet, devnet, testnet)

### 🛡️ Enterprise Security Features
- Request compression for bandwidth optimization
- CORS configuration with origin control
- Input validation and sanitization
- MongoDB injection protection
- Secure HTTP headers (x-powered-by disabled)
- Rate limiting middleware
- Password strength validation
- Email format validation
- Protected routes with middleware chain

### 🏗️ Clean Architecture
- **Routes** - Clean endpoint definitions
- **Controllers** - HTTP request/response handling
- **Services** - Business logic and data operations
- **Models** - Database schemas and validation
- **Interfaces** - TypeScript type definitions
- **Middleware** - Reusable authentication and validation

### 🔧 Developer Experience
- Hot reload with nodemon for fast development
- Comprehensive error handling with custom responses
- Consistent API response format
- Full TypeScript support with strict mode
- Environment-based configuration
- Graceful shutdown handling
- Automated test scripts
- Extensive documentation (13+ guides)

---

## 🛠️ Tech Stack

| Category | Technologies |
|----------|-------------|
| **Runtime** | Node.js 18+ |
| **Language** | TypeScript 5.9 |
| **Framework** | Express.js 4.21 |
| **Database** | MongoDB 8.19 (Mongoose ODM) |
| **Blockchain** | Solana Web3.js 1.98 |
| **Authentication** | JWT (jsonwebtoken 9.0), Access + Refresh Tokens |
| **Security** | Bcrypt 6.0, Rate Limiting, CORS |
| **Development** | Nodemon, ts-node, TypeScript Strict Mode |
| **Architecture** | Layered (Routes → Controllers → Services → Models) |

---

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** - v18 or higher ([Download](https://nodejs.org/))
- **npm** - v9 or higher (comes with Node.js)
- **MongoDB** - Atlas account or local installation ([Setup Guide](https://www.mongodb.com/cloud/atlas/register))
- **Git** - For version control ([Download](https://git-scm.com/))
- **Postman** (Optional) - For API testing ([Download](https://www.postman.com/downloads/))

---

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/cgtygrss/auto-crypto-trader.git
cd auto-crypto-trader/API
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Server Configuration
PORT=8080
NODE_ENV=development

# MongoDB Configuration
MONGO_URL=mongodb+srv://username:password@cluster.mongodb.net/auto-crypto-trader?retryWrites=true&w=majority

# JWT Configuration - CHANGE THESE IN PRODUCTION!
JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long
JWT_REFRESH_SECRET=your-refresh-secret-different-from-jwt-secret
ACCESS_TOKEN_EXPIRY=15m    # Access token expires in 15 minutes
REFRESH_TOKEN_EXPIRY=7d    # Refresh token expires in 7 days
JWT_EXPIRY=1h              # Legacy token expiry (backward compatibility)

# CORS Configuration
CORS_ORIGIN=*              # In production: specific origins only

# Solana Configuration
SOLANA_NETWORK=mainnet-beta
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
# For testing, use devnet:
# SOLANA_NETWORK=devnet
# SOLANA_RPC_URL=https://api.devnet.solana.com
```

> **🔒 Security Note**: Generate strong random secrets for production:
> ```bash
> node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
> ```

### 4. Start the Server

```bash
# Development mode (hot reload)
npm run dev

# Production mode
npm start
```

Server will start at `http://localhost:8080`

### 5. Verify Installation

```bash
# Check server is running
curl http://localhost:8080

# Expected response:
# {
#   "success": true,
#   "data": {
#     "message": "Welcome to Auto Crypto Trader API",
#     "version": "1.0.0",
#     "endpoints": {...}
#   }
# }
```
npm run build
npm start
```

The server will start at `http://localhost:8080` 🎉

---

## ⚙️ Configuration

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PORT` | Server port number | `8080` | No |
| `NODE_ENV` | Environment mode | `development` | No |
| `MONGO_URL` | MongoDB connection string | - | Yes |
| `JWT_SECRET` | Secret key for access token signing | - | Yes |
| `JWT_REFRESH_SECRET` | Secret key for refresh token signing | - | Yes |
| `ACCESS_TOKEN_EXPIRY` | Access token expiration time | `15m` | No |
| `REFRESH_TOKEN_EXPIRY` | Refresh token expiration time | `7d` | No |
| `JWT_EXPIRY` | Legacy token expiration (backward compatibility) | `1h` | No |
| `CORS_ORIGIN` | Allowed CORS origins | `*` | No |
| `SOLANA_NETWORK` | Solana network (mainnet-beta/devnet/testnet) | `mainnet-beta` | No |
| `SOLANA_RPC_URL` | Solana RPC endpoint | - | No |

### Token Configuration

The API uses a dual-token system for enhanced security:

- **Access Token**: Short-lived (15 minutes) for API requests
- **Refresh Token**: Long-lived (7 days) for obtaining new access tokens

### Database Connection

The API includes automatic MongoDB connection retry logic:
- **Retry Attempts**: 5
- **Retry Delay**: 5 seconds
- **Connection Pooling**: Enabled
- **Auto Reconnect**: Yes
- **Server Selection Timeout**: 5 seconds
- **Socket Timeout**: 45 seconds

---

## 💻 Usage

### Starting the Development Server

```bash
npm run dev
```

This starts the server with:
- Hot reloading via nodemon
- TypeScript compilation
- Detailed error logging
- Auto-restart on file changes

### Building for Production

```bash
npm run build
```

Compiles TypeScript to JavaScript in the `dist/` folder.

### Running in Production

```bash
npm start
```

Starts the compiled JavaScript server.

---

## 📚 API Documentation

### Base URL

```
http://localhost:8080
```

### Postman Collection

Import the complete API documentation into Postman:

**File**: [`postman_collection.json`](./postman_collection.json)

1. Open Postman
2. Click **Import** → **Upload Files**
3. Select `postman_collection.json`
4. All endpoints ready to test! 🎯

### Quick API Reference

#### 🔐 Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `POST` | `/api/auth/register` | Register new user, returns access + refresh tokens | No |
| `POST` | `/api/auth/login` | Login user, returns access + refresh tokens | No |
| `POST` | `/api/auth/refresh` | Refresh access token using refresh token | No |
| `POST` | `/api/auth/logout` | Logout and invalidate refresh token | Yes |
| `GET` | `/api/auth/me` | Get current user profile | Yes |
| `POST` | `/api/auth/change-password` | Change user password | Yes |

#### 👥 User Management Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/api/users` | Get all users (paginated, filterable) | Admin |
| `POST` | `/api/users` | Create new user | Admin |
| `GET` | `/api/users/me` | Get current user profile | Yes |
| `GET` | `/api/users/:id` | Get user by ID | Owner/Admin |
| `PATCH` | `/api/users/:id` | Update user | Owner/Admin |
| `DELETE` | `/api/users/:id` | Delete user | Admin |
| `POST` | `/api/users/change-password` | Change password | Yes |
| `POST` | `/api/users/change-email` | Change email | Yes |
| `GET` | `/api/users/stats` | Get user statistics | Admin |
| `GET` | `/api/users/search` | Search users | Admin |
| `PATCH` | `/api/users/:id/status` | Toggle user active status | Admin |
| `PATCH` | `/api/users/:id/role` | Update user role | Admin |

#### 💰 Solana Blockchain Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/api/solana/blockchain` | Get blockchain information | No |
| `GET` | `/api/solana/balance/:address` | Get SOL balance for address | Yes |
| `GET` | `/api/solana/account/:address` | Get account information | Yes |
| `GET` | `/api/solana/tokens/:address` | Get token accounts for address | Yes |
| `GET` | `/api/solana/transactions/:address` | Get transaction history | Yes |
| `GET` | `/api/solana/supply` | Get total SOL supply | Yes |
| `POST` | `/api/solana/validate` | Validate Solana address | Yes |

#### 🏦 Account Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/api/accounts` | Get all accounts | Yes |
| `GET` | `/api/accounts/:owner` | Get account by owner | Yes |
| `GET` | `/api/accounts/:owner/balance` | Get account balance | Yes |
| `POST` | `/api/accounts` | Create account | Yes |

#### 🏥 Health Check

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/api/health` | API health status | No |
| `GET` | `/` | Welcome message + available endpoints | No |

### Database Connection

The API includes automatic MongoDB connection retry logic:
- **Retry Attempts**: 5
- **Retry Delay**: 5 seconds
- **Connection Pooling**: Enabled
- **Auto Reconnect**: Yes

---

## 💻 Usage

### Starting the Development Server

```bash
npm run dev
```

This starts the server with:
- Hot reloading via nodemon
- TypeScript compilation
- Detailed error logging
- Auto-restart on file changes

### Building for Production

```bash
npm run build
```

Compiles TypeScript to JavaScript in the `dist/` folder.

### Running in Production

```bash
npm start
```

Starts the compiled JavaScript server.

---

## 📚 API Documentation

### Base URL

```
http://localhost:8080
```

### Postman Collection

Import the complete API documentation into Postman:

**File**: [`postman_collection.json`](./postman_collection.json)

1. Open Postman
2. Click **Import** → **Upload Files**
3. Select `postman_collection.json`
4. All 18 endpoints ready to test! 🎯

### Quick API Reference

#### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `POST` | `/api/auth/register` | Register new user | No |
| `POST` | `/api/auth/login` | Login user | No |
| `POST` | `/api/auth/logout` | Logout user | Yes |
| `GET` | `/api/auth/me` | Get current user | Yes |
| `POST` | `/api/auth/change-password` | Change password | Yes |

#### User Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/api/users` | Get all users (paginated) | Admin |
| `GET` | `/api/users/me` | Get current user profile | Yes |
| `GET` | `/api/users/:id` | Get user by ID | Owner/Admin |
| `PUT` | `/api/users/:id` | Update user | Owner/Admin |
| `DELETE` | `/api/users/:id` | Delete user | Admin |

#### Solana Account Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/api/accounts` | Get all accounts | Yes |
| `GET` | `/api/accounts/:owner` | Get account by owner | Yes |
| `GET` | `/api/accounts/:owner/balance` | Get account balance | Yes |
| `POST` | `/api/accounts` | Create account | Yes |
| `PUT` | `/api/accounts/:id` | Update account | Yes |
| `DELETE` | `/api/accounts/:id` | Delete account | Yes |

#### Health Check

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/` | API information | No |
| `GET` | `/api/health` | Health status | No |

### Response Format

All API responses follow this consistent structure:

**Success Response:**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Operation successful",
  "data": {
    // Response data here
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "statusCode": 400,
  "message": "Error description",
  "error": {
    "code": "ERROR_CODE",
    "details": "Detailed error information"
  }
}
```

---

## 🔐 Authentication

### Dual Token System

This API implements an **industry-standard dual-token authentication system** for enhanced security:

- **Access Token** (Short-lived: 15 minutes)
  - Used for API requests
  - Stored in memory or localStorage
  - Expires quickly to minimize security risks

- **Refresh Token** (Long-lived: 7 days)
  - Used to obtain new access tokens
  - Stored securely (httpOnly cookies recommended)
  - Automatically rotated on each refresh

### Authentication Flow

```
1. Login/Register
   ↓
2. Receive accessToken + refreshToken
   ↓
3. Use accessToken for API requests
   ↓
4. Access token expires (15 minutes)
   ↓
5. Use refreshToken to get new tokens
   ↓
6. Repeat steps 3-5
   ↓
7. After 7 days OR logout → Login again
```

### Quick Start Examples

#### 1. Register a New User

```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securePassword123",
    "name": "John Doe"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "user"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### 2. Login

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securePassword123"
  }'
```

**Response:** Same as registration (includes both tokens)

#### 3. Access Protected Endpoints

```bash
curl -X GET http://localhost:8080/api/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### 4. Refresh Expired Access Token

```bash
curl -X POST http://localhost:8080/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "YOUR_REFRESH_TOKEN"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "NEW_ACCESS_TOKEN",
    "refreshToken": "NEW_REFRESH_TOKEN"
  }
}
```

#### 5. Logout (Invalidate Refresh Token)

```bash
curl -X POST http://localhost:8080/api/auth/logout \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Token Sources

The API accepts access tokens from three sources (in order of priority):

1. **Authorization Header** - `Authorization: Bearer <token>` (Recommended)
2. **x-access-token Header** - `x-access-token: <token>`
3. **Cookie** - `token=<token>`
4. **Query Parameter** - `?token=<token>` (Not recommended for production)

### Role-Based Access Control (RBAC)

| Role | Permissions |
|------|-------------|
| `admin` | Full access to all endpoints, user management, system configuration |
| `moderator` | User management (read/update), limited admin access |
| `user` | Own profile and account management only |

### Security Features

✅ **Access Token** - 15-minute expiry for security  
✅ **Refresh Token** - 7-day expiry for convenience  
✅ **Token Rotation** - New refresh token on each refresh  
✅ **Token Invalidation** - Logout removes refresh token from database  
✅ **Rate Limiting** - 10-20 requests per 15 minutes on auth endpoints  
✅ **Password Hashing** - Bcrypt with 10 salt rounds  
✅ **Input Validation** - Email format and password strength checks  

### Client Implementation Example

```javascript
// Store tokens after login
localStorage.setItem('accessToken', data.accessToken);
localStorage.setItem('refreshToken', data.refreshToken);

// Make authenticated request
const response = await fetch('/api/users/me', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
  }
});

// Handle 401 (token expired)
if (response.status === 401) {
  // Refresh token
  const refreshResponse = await fetch('/api/auth/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      refreshToken: localStorage.getItem('refreshToken') 
    })
  });
  
  const tokens = await refreshResponse.json();
  localStorage.setItem('accessToken', tokens.data.accessToken);
  localStorage.setItem('refreshToken', tokens.data.refreshToken);
  
  // Retry original request
}
```

---

## 📁 Project Structure

This project follows a **clean layered architecture** pattern for maintainability and scalability:

```
API/
├── src/
│   ├── controllers/          # 🎮 HTTP Request Handlers
│   │   ├── authController.ts # Authentication request handling
│   │   ├── userController.ts # User management request handling
│   │   └── solanaController.ts # Blockchain request handling
│   │
│   ├── services/             # 💼 Business Logic Layer
│   │   ├── authService.ts    # Auth business logic & validation
│   │   ├── userService.ts    # User management business logic
│   │   └── solanaService.ts  # Solana blockchain interactions
│   │
│   ├── db/                   # 🗄️ Database Models (Data Layer)
│   │   ├── users/
│   │   │   ├── user.ts       # User model with bcrypt & JWT methods
│   │   │   └── account.ts    # Solana account model
│   │   ├── coins/
│   │   │   └── solana.ts     # Solana blockchain integration
│   │   └── tokens/           # Token-related models
│   │
│   ├── interfaces/           # 📝 TypeScript Type Definitions
│   │   ├── users/
│   │   │   ├── IUser.ts      # User model interface
│   │   │   └── IAccount.ts   # Account model interface
│   │   └── coins/
│   │       └── ICoin.ts      # Coin model interface
│   │
│   ├── middlewares/          # 🛡️ Express Middleware
│   │   ├── authentication.ts # JWT generation, verification, RBAC
│   │   └── responseHandler.ts # Standardized response formatting
│   │
│   ├── routes/               # 🛣️ API Route Definitions
│   │   ├── index.ts          # Route aggregator (mounts all routes)
│   │   ├── authRoutes.ts     # Auth endpoints (clean definitions)
│   │   ├── userRoutes.ts     # User management endpoints
│   │   ├── solanaRoutes.ts   # Blockchain endpoints
│   │   └── accountRoutes.ts  # Account endpoints
│   │
│   └── index.ts              # 🚀 Application Entry Point
│
├── postman_collection.json   # 📮 Postman API documentation
├── test_tokens.sh            # 🧪 Automated token testing script
├── package.json              # 📦 Dependencies & scripts
├── tsconfig.json             # ⚙️ TypeScript configuration
├── nodemon.json              # 🔄 Development hot reload config
├── .env                      # 🔐 Environment variables (gitignored)
├── .env.example              # 📋 Environment template
├── .gitignore                # 🚫 Git ignore rules
├── ARCHITECTURE.md           # 📐 Architecture documentation
└── README.md                 # 📖 This file
```

### Layered Architecture Pattern

The application follows a **3-layer architecture** for separation of concerns:

```
┌─────────────────────────────────────────────────┐
│  Routes Layer (authRoutes.ts)                   │
│  - HTTP endpoint definitions                    │
│  - Request routing & middleware application     │
└───────────────────┬─────────────────────────────┘
                    │
                    ↓
┌─────────────────────────────────────────────────┐
│  Controllers Layer (authController.ts)          │
│  - Request/Response handling                    │
│  - Input validation                             │
│  - HTTP status codes                            │
└───────────────────┬─────────────────────────────┘
                    │
                    ↓
┌─────────────────────────────────────────────────┐
│  Services Layer (authService.ts)                │
│  - Business logic                               │
│  - Data validation                              │
│  - External API calls                           │
└───────────────────┬─────────────────────────────┘
                    │
                    ↓
┌─────────────────────────────────────────────────┐
│  Models Layer (user.ts)                         │
│  - Data schemas                                 │
│  - Database operations                          │
│  - Data validation                              │
└─────────────────────────────────────────────────┘
```

### Key Files Explained

- **`src/index.ts`** - Express app setup, middleware registration, database connection, graceful shutdown handling

- **`src/routes/index.ts`** - Central route mounting point, aggregates all route modules

- **`src/routes/authRoutes.ts`** - Clean route definitions for authentication (35 lines)

- **`src/controllers/authController.ts`** - HTTP request/response handlers, delegates to authService

- **`src/services/authService.ts`** - Authentication business logic (register, login, refresh, logout, etc.)

- **`src/middlewares/authentication.ts`** - JWT token generation (access + refresh), verification, role-based access control

- **`src/db/users/user.ts`** - User schema with password hashing, token generation methods, and validation

- **`src/controllers/userController.ts`** - User CRUD operations with pagination and filtering

- **`src/services/userService.ts`** - User management business logic

- **`src/controllers/solanaController.ts`** - Blockchain interaction handlers

- **`src/services/solanaService.ts`** - Solana Web3.js integration and blockchain queries

### Architecture Benefits

✅ **Separation of Concerns** - Each layer has a single responsibility  
✅ **Testability** - Business logic isolated from HTTP concerns  
✅ **Reusability** - Services can be called from multiple controllers  
✅ **Maintainability** - Changes are localized to specific layers  
✅ **Scalability** - Easy to add new features following the same pattern

---

## 🛡️ Security

### Implemented Security Measures

#### Authentication & Authorization
- ✅ **Dual-Token JWT System** - Separate access (15m) and refresh (7d) tokens
- ✅ **Token Rotation** - New refresh token generated on each refresh
- ✅ **Token Invalidation** - Refresh tokens stored in DB for revocation
- ✅ **Password Hashing** - Bcrypt with 10 salt rounds
- ✅ **Role-Based Access Control (RBAC)** - Admin, Moderator, User roles
- ✅ **Rate Limiting** - 10-20 requests per 15 minutes on auth endpoints

#### Data Protection
- ✅ **Input Validation** - Mongoose schema validation & custom validators
- ✅ **MongoDB Injection Protection** - Parameterized queries via Mongoose
- ✅ **Email Validation** - RFC-compliant email format checking
- ✅ **Password Strength** - Minimum 6 characters requirement
- ✅ **Environment Variables** - All sensitive data in .env (gitignored)

#### Network Security
- ✅ **CORS** - Configurable cross-origin resource sharing
- ✅ **Secure Headers** - HTTP security headers via middleware
- ✅ **Connection Pooling** - MongoDB connection reuse with 5 retry attempts

### Token Security Best Practices

#### Access Tokens (Short-lived)
- **Expiry**: 15 minutes
- **Storage**: Memory or sessionStorage (never localStorage for production)
- **Purpose**: API request authentication
- **Risk**: Limited damage if stolen (expires quickly)

#### Refresh Tokens (Long-lived)
- **Expiry**: 7 days
- **Storage**: httpOnly cookies (recommended) or secure storage
- **Purpose**: Obtaining new access tokens
- **Risk**: Mitigated by rotation and database invalidation

### Production Security Checklist

#### Environment Setup
- [ ] Change default `JWT_SECRET` to 32+ random characters
- [ ] Change default `JWT_REFRESH_SECRET` to 32+ random characters (different from JWT_SECRET)
- [ ] Set `NODE_ENV=production`
- [ ] Use environment variables for all secrets
- [ ] Never commit `.env` files (use `.env.example` as template)

#### Network & Infrastructure
- [ ] Enable HTTPS/TLS in production (Let's Encrypt)
- [ ] Set up MongoDB authentication and access control
- [ ] Configure firewall rules (whitelist only necessary IPs)
- [ ] Enable CORS only for trusted domains
- [ ] Use reverse proxy (nginx/Apache) with rate limiting

#### Monitoring & Maintenance
- [ ] Implement request logging (Morgan, Winston, or similar)
- [ ] Set up error monitoring (Sentry, LogRocket, etc.)
- [ ] Enable MongoDB audit logs
- [ ] Track authentication failures and suspicious activity
- [ ] Regular dependency updates (`npm audit fix`)
- [ ] Regular MongoDB backups (automated daily)

#### Token Management
- [ ] Store refresh tokens in httpOnly cookies
- [ ] Implement token blacklist for immediate revocation
- [ ] Monitor for unusual token refresh patterns
- [ ] Consider IP-based token validation
- [ ] Implement device tracking for multi-device logout

### Security Response Headers

The API includes the following security headers:

```javascript
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

### Vulnerability Reporting

If you discover a security vulnerability, please email: **security@yourapp.com**

**Do NOT** create a public GitHub issue for security vulnerabilities.

---

## 🔧 Development

### Available Scripts

```bash
# Start development server with hot reload
npm run dev

# Build TypeScript to JavaScript
npm run build

# Start production server
npm start

# Run tests (when implemented)
npm test

# Lint code (when ESLint is configured)
npm run lint
```

### Adding New Features (Layered Architecture Pattern)

Follow this workflow to maintain consistency across the codebase:

#### 1. Define Types (`src/interfaces/`)
```typescript
// src/interfaces/posts/IPost.ts
export interface IPost {
  title: string;
  content: string;
  author: string;
}
```

#### 2. Create Model (`src/db/`)
```typescript
// src/db/posts/post.ts
import mongoose from 'mongoose';
import { IPost } from '../../interfaces/posts/IPost';

const postSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  author: { type: String, required: true }
});

export default mongoose.model<IPost>('Post', postSchema);
```

#### 3. Create Service (`src/services/`)
```typescript
// src/services/postService.ts
import Post from '../db/posts/post';

export const createPost = async (data) => {
  const post = new Post(data);
  return await post.save();
};

export const getPost = async (id: string) => {
  return await Post.findById(id);
};
```

#### 4. Create Controller (`src/controllers/`)
```typescript
// src/controllers/postController.ts
import { Request, Response } from 'express';
import * as postService from '../services/postService';

export const createPost = async (req: Request, res: Response) => {
  try {
    const post = await postService.createPost(req.body);
    res.status(201).json({ success: true, data: post });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
```

#### 5. Create Routes (`src/routes/`)
```typescript
// src/routes/postRoutes.ts
import express from 'express';
import * as postController from '../controllers/postController';
import { authenticate, authorize } from '../middlewares/authentication';

const router = express.Router();

router.post('/', authenticate, authorize(['user']), postController.createPost);
router.get('/:id', authenticate, postController.getPost);

export default router;
```

#### 6. Register Routes (`src/routes/index.ts`)
```typescript
import postRoutes from './postRoutes';

router.use('/posts', postRoutes);
```

#### 7. Update Documentation
- Add endpoint to `postman_collection.json`
- Update `README.md` API Endpoints section
- Add JSDoc comments to service methods

### Development Workflow

```bash
# 1. Create new feature branch
git checkout -b feature/new-feature

# 2. Start development server
npm run dev

# 3. Make changes following layered architecture
# Interface → Model → Service → Controller → Routes

# 4. Test endpoints (see Testing section below)
./test_tokens.sh  # For auth testing

# 5. Build and verify compilation
npm run build

# 6. Commit with conventional commits
git add .
git commit -m "feat: add new feature"

# 7. Push to repository
git push origin feature/new-feature
```

### Code Style Guidelines

- **TypeScript**: Use strict mode, explicit types
- **Naming**: camelCase for functions/variables, PascalCase for classes/interfaces
- **Exports**: Use named exports for services/controllers
- **Error Handling**: Always use try-catch in controllers
- **Async/Await**: Prefer over promises
- **Comments**: Add JSDoc for public methods

---

## 🧪 Testing

### Automated Token Testing

A bash script is provided for testing the complete authentication flow:

```bash
# Make script executable (first time only)
chmod +x test_tokens.sh

# Run automated tests
./test_tokens.sh
```

The script tests:
- ✅ User registration with tokens
- ✅ User login with tokens
- ✅ Token refresh and rotation
- ✅ Protected endpoint access with access token
- ✅ Logout and token invalidation

### Manual Testing with cURL

#### Test Registration
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "testpass123",
    "name": "Test User"
  }'
```

#### Test Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "testpass123"
  }'
```

#### Test Protected Endpoint
```bash
# Save token from login response
ACCESS_TOKEN="your_access_token_here"

curl -X GET http://localhost:8080/api/auth/me \
  -H "Authorization: Bearer $ACCESS_TOKEN"
```

#### Test Token Refresh
```bash
REFRESH_TOKEN="your_refresh_token_here"

curl -X POST http://localhost:8080/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken": "'$REFRESH_TOKEN'"}'
```

#### Test Logout
```bash
curl -X POST http://localhost:8080/api/auth/logout \
  -H "Authorization: Bearer $ACCESS_TOKEN"
```

### Testing with Postman

1. **Import Collection**: Import `postman_collection.json`
2. **Set Base URL**: Create environment variable `BASE_URL=http://localhost:8080`
3. **Auto Token Management**: Add pre-request script (see `POSTMAN_TOKEN_UPDATE.md`)
4. **Test Endpoints**: All requests automatically include tokens

#### Postman Pre-Request Script (Auto Token Refresh)

Add this to Collection or Environment level:

```javascript
// Auto-refresh token if expired
const accessToken = pm.environment.get('access_token');
const refreshToken = pm.environment.get('refresh_token');

if (!accessToken || isTokenExpired(accessToken)) {
    if (refreshToken) {
        refreshAccessToken(refreshToken);
    }
}

function isTokenExpired(token) {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return Date.now() >= payload.exp * 1000;
}

function refreshAccessToken(refreshToken) {
    pm.sendRequest({
        url: pm.environment.get('BASE_URL') + '/api/auth/refresh',
        method: 'POST',
        header: { 'Content-Type': 'application/json' },
        body: { mode: 'raw', raw: JSON.stringify({ refreshToken }) }
    }, (err, response) => {
        if (!err) {
            const data = response.json().data;
            pm.environment.set('access_token', data.accessToken);
            pm.environment.set('refresh_token', data.refreshToken);
        }
    });
}
```

### Expected Test Results

All endpoints should return standardized responses:

**Success Response:**
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { /* result data */ }
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

### Common Test Scenarios

| Scenario | Expected Result |
|----------|----------------|
| Register with valid data | 201 Created + tokens |
| Register with existing email | 400 Bad Request |
| Login with correct credentials | 200 OK + tokens |
| Login with wrong password | 401 Unauthorized |
| Access protected route without token | 401 Unauthorized |
| Access protected route with valid token | 200 OK + data |
| Access protected route with expired token | 401 Unauthorized |
| Refresh with valid refresh token | 200 OK + new tokens |
| Refresh with invalid refresh token | 401 Unauthorized |
| Logout with valid token | 200 OK |

---

## � Additional Documentation

Comprehensive documentation files are available in the project root:

### Architecture & Implementation
- **`ARCHITECTURE.md`** - Complete system architecture with diagrams and design patterns
- **`AUTH_REFACTOR_SUMMARY.md`** - Details of authentication architecture refactoring
- **`COMPLETE_SUMMARY.md`** - Comprehensive project overview and implementation details

### Token System Documentation
- **`TOKEN_AUTHENTICATION_GUIDE.md`** - Complete guide for implementing token authentication in clients
- **`TOKEN_IMPLEMENTATION_SUMMARY.md`** - Technical details of the dual-token system
- **`README_TOKEN_IMPLEMENTATION.md`** - Quick reference for token implementation

### Postman Integration
- **`POSTMAN_TOKEN_UPDATE.md`** - Postman pre-request scripts for automatic token management
- **`postman_collection.json`** - Complete API collection with all endpoints

### Testing & Configuration
- **`test_tokens.sh`** - Automated bash script for testing authentication flow
- **`.env.example`** - Environment variables template with descriptions

### Quick Links

| Document | Purpose | Use When |
|----------|---------|----------|
| `TOKEN_AUTHENTICATION_GUIDE.md` | Complete token system guide | Integrating with frontend |
| `ARCHITECTURE.md` | System design & patterns | Understanding project structure |
| `POSTMAN_TOKEN_UPDATE.md` | Postman automation | Testing with Postman |
| `test_tokens.sh` | Automated tests | Quick validation |
| `.env.example` | Configuration template | Setting up environment |

---

## �🐛 Troubleshooting

### Common Issues

#### Port Already in Use

**Problem**: `Error: listen EADDRINUSE: address already in use :::8080`

**Solution**:
```bash
# Find and kill process on port 8080
lsof -ti:8080 | xargs kill -9

# Or change PORT in .env
PORT=3000
```

#### MongoDB Connection Failed

**Problem**: `MongooseServerSelectionError: Could not connect to any servers`

**Solution**:
- Check `MONGODB_URI` in `.env`
- Verify MongoDB Atlas IP whitelist
- Ensure correct username/password
- Check network connectivity

#### JWT Token Invalid

**Problem**: `JsonWebTokenError: invalid token`

**Solution**:
- Verify token format: `Bearer <token>`
- Check JWT_SECRET matches
- Ensure token hasn't expired
- Clear cookies and re-login

#### Module Not Found

**Problem**: `Cannot find module 'express'`

**Solution**:
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Debugging Tips

1. **Enable detailed logging**:
   ```typescript
   // Add to src/index.ts
   app.use((req, res, next) => {
     console.log(`${req.method} ${req.path}`, req.body);
     next();
   });
   ```

2. **Check MongoDB connection**:
   ```bash
   mongosh "YOUR_MONGODB_URI"
   ```

3. **Test JWT token**:
   ```bash
   # Decode token at https://jwt.io
   ```

---

## 🤝 Contributing

We welcome contributions! Here's how you can help:

### Contribution Guidelines

1. **Fork the repository**
2. **Create a feature branch** - `git checkout -b feature/AmazingFeature`
3. **Commit your changes** - `git commit -m 'feat: Add AmazingFeature'`
4. **Push to the branch** - `git push origin feature/AmazingFeature`
5. **Open a Pull Request**

### Commit Message Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting)
- `refactor:` - Code refactoring
- `test:` - Adding tests
- `chore:` - Maintenance tasks

### Code Style

- Use TypeScript for all new code
- Follow existing code structure
- Add JSDoc comments for functions
- Update README for new features
- Add tests for new functionality

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Cagatay Gurses** ([@cgtygrss](https://github.com/cgtygrss))

---

## 🙏 Acknowledgments

- [Express.js](https://expressjs.com/) - Fast, unopinionated web framework
- [TypeScript](https://www.typescriptlang.org/) - JavaScript with types
- [MongoDB](https://www.mongodb.com/) - Document database
- [Solana](https://solana.com/) - High-performance blockchain
- [JWT](https://jwt.io/) - JSON Web Tokens

---

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/cgtygrss/auto-crypto-trader/issues)
- **Discussions**: [GitHub Discussions](https://github.com/cgtygrss/auto-crypto-trader/discussions)

---

<div align="center">

**⭐ Star this repository if you find it helpful!**

Made with ❤️ by [Cagatay Gurses](https://github.com/cgtygrss)

</div>
