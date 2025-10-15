# 🚀 Auto Crypto Trader API

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.21-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-8.19-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Solana](https://img.shields.io/badge/Solana-1.98-9945FF?style=for-the-badge&logo=solana&logoColor=white)

**A powerful REST API for automated cryptocurrency trading with Solana blockchain integration**

[Features](#-features) • [Quick Start](#-quick-start) • [API Documentation](#-api-documentation) • [Security](#-security) • [Contributing](#-contributing)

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
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

Auto Crypto Trader API is a production-ready Node.js/TypeScript REST API designed for cryptocurrency trading automation. It provides secure user authentication, Solana wallet management, and a robust foundation for building automated trading strategies.

### Key Highlights

- ✨ **Type-Safe** - Full TypeScript implementation with strict typing
- 🔐 **Secure** - JWT authentication, bcrypt password hashing, rate limiting
- 🚀 **Production-Ready** - Graceful shutdown, error handling, connection retry logic
- 💰 **Solana Integration** - Native Solana blockchain support for wallet management
- 📊 **Scalable** - MongoDB with connection pooling and optimized queries
- 🎯 **RESTful** - Clean API design following REST best practices

---

## ✨ Features

### 🔐 Authentication & Authorization
- JWT-based authentication with Bearer tokens
- Secure password hashing using bcrypt (10 salt rounds)
- Role-based access control (Admin, Moderator, User)
- Rate limiting on authentication endpoints (10 requests per 15 minutes)
- Automatic token generation and validation
- Session management with secure cookies

### 👥 User Management
- Complete CRUD operations for user accounts
- Pagination support for listing users
- User profile management
- Password change functionality
- Email verification system
- Active/inactive user status

### 💰 Solana Integration
- Wallet creation and management
- Balance checking in lamports and SOL
- Account information retrieval
- Owner-based account filtering
- Transaction history tracking

### 🛡️ Security Features
- Request compression for optimized bandwidth
- CORS configuration
- Input validation and sanitization
- MongoDB injection protection
- Secure HTTP headers
- Rate limiting middleware

### 🔧 Developer Experience
- Hot reload with nodemon
- Comprehensive error handling
- Consistent API response format
- Full TypeScript support
- Environment-based configuration
- Graceful shutdown handling

---

## 🛠️ Tech Stack

| Category | Technologies |
|----------|-------------|
| **Runtime** | Node.js 18+ |
| **Language** | TypeScript 5.9 |
| **Framework** | Express.js 4.21 |
| **Database** | MongoDB 8.19 (Mongoose ODM) |
| **Blockchain** | Solana Web3.js 1.98 |
| **Authentication** | JWT (jsonwebtoken 9.0) |
| **Security** | Bcrypt 6.0, Rate Limiting |
| **Development** | Nodemon, ts-node |

---

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** - v18 or higher ([Download](https://nodejs.org/))
- **npm** - v9 or higher (comes with Node.js)
- **MongoDB** - Atlas account or local installation ([Setup Guide](https://www.mongodb.com/cloud/atlas/register))
- **Git** - For version control ([Download](https://git-scm.com/))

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
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/auto-crypto-trader

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# Solana Configuration
SOLANA_NETWORK=devnet
SOLANA_RPC_URL=https://api.devnet.solana.com
```

### 4. Start the Server

```bash
# Development mode (hot reload)
npm run dev

# Production mode
npm run build
npm start
```

The server will start at `http://localhost:8080` 🎉

---

## ⚙️ Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PORT` | Server port number | `8080` | No |
| `NODE_ENV` | Environment mode | `development` | No |
| `MONGODB_URI` | MongoDB connection string | - | Yes |
| `JWT_SECRET` | Secret key for JWT signing | - | Yes |
| `JWT_EXPIRE` | JWT token expiration time | `7d` | No |
| `SOLANA_NETWORK` | Solana network (mainnet-beta/devnet/testnet) | `devnet` | No |
| `SOLANA_RPC_URL` | Solana RPC endpoint | - | No |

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

### How JWT Authentication Works

1. **Register/Login** - Receive JWT token
2. **Store Token** - Save token securely (localStorage/cookies)
3. **Send Token** - Include in Authorization header
4. **Token Validation** - Server validates on protected routes

### Using Authentication

#### Register a New User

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
  "statusCode": 201,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "user"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Login

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securePassword123"
  }'
```

#### Access Protected Endpoints

```bash
curl -X GET http://localhost:8080/api/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Token Sources

The API accepts tokens from three sources (in order of priority):

1. **Authorization Header** - `Authorization: Bearer <token>`
2. **Cookie** - `token=<token>`
3. **Query Parameter** - `?token=<token>`

### Role-Based Access Control

| Role | Permissions |
|------|-------------|
| `admin` | Full access to all endpoints |
| `moderator` | User management, limited admin access |
| `user` | Own profile and account management |

---

## 📁 Project Structure

```
API/
├── src/
│   ├── controllers/          # Request handlers
│   │   └── userController.ts # User business logic
│   ├── db/                   # Database models
│   │   ├── users/
│   │   │   ├── user.ts      # User model with bcrypt
│   │   │   └── account.ts   # Solana account model
│   │   └── coins/
│   │       └── solana.ts    # Solana integration
│   ├── interfaces/           # TypeScript interfaces
│   │   ├── users/
│   │   │   ├── IUser.ts     # User interfaces
│   │   │   └── IAccount.ts  # Account interfaces
│   │   └── coins/
│   │       └── ICoin.ts     # Coin interfaces
│   ├── middlewares/          # Express middlewares
│   │   ├── authentication.ts # JWT auth & RBAC
│   │   └── responseHandler.ts # Consistent responses
│   ├── routes/               # API routes
│   │   ├── index.ts         # Route aggregator
│   │   ├── authRoutes.ts    # Auth endpoints
│   │   ├── userRoutes.ts    # User endpoints
│   │   └── accountRoutes.ts # Account endpoints
│   └── index.ts             # App entry point
├── postman_collection.json   # Postman documentation
├── package.json             # Dependencies
├── tsconfig.json           # TypeScript config
├── nodemon.json            # Nodemon config
├── .env                    # Environment variables
├── .env.example           # Environment template
├── .gitignore             # Git ignore rules
└── README.md              # This file
```

### Key Files Explained

- **`src/index.ts`** - Express app setup, middleware registration, graceful shutdown
- **`src/middlewares/authentication.ts`** - JWT generation, verification, role checking
- **`src/db/users/user.ts`** - User schema with password hashing and validation
- **`src/controllers/userController.ts`** - User CRUD operations with pagination
- **`src/routes/index.ts`** - Central route mounting point

---

## 🛡️ Security

### Implemented Security Measures

- ✅ **Password Hashing** - Bcrypt with 10 salt rounds
- ✅ **JWT Tokens** - Secure token generation and validation
- ✅ **Rate Limiting** - 10 requests per 15 minutes on auth endpoints
- ✅ **CORS** - Configurable cross-origin resource sharing
- ✅ **Input Validation** - Mongoose schema validation
- ✅ **MongoDB Injection Protection** - Parameterized queries
- ✅ **Secure Headers** - HTTP security headers
- ✅ **Environment Variables** - Sensitive data in .env

### Best Practices

1. **Never commit `.env` files** - Use `.env.example` as template
2. **Use strong JWT secrets** - At least 32 random characters
3. **Regular updates** - Keep dependencies up to date
4. **HTTPS in production** - Always use SSL/TLS
5. **Monitor logs** - Track authentication failures
6. **Backup database** - Regular MongoDB backups

### Security Checklist

- [ ] Change default JWT_SECRET
- [ ] Use environment variables for all secrets
- [ ] Enable HTTPS in production
- [ ] Set up MongoDB access control
- [ ] Configure firewall rules
- [ ] Enable rate limiting globally
- [ ] Implement request logging
- [ ] Set up error monitoring (e.g., Sentry)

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

### Adding New Endpoints

1. **Create Interface** - Define types in `src/interfaces/`
2. **Create Model** - Add Mongoose schema in `src/db/`
3. **Create Controller** - Add business logic in `src/controllers/`
4. **Create Routes** - Define endpoints in `src/routes/`
5. **Register Routes** - Import in `src/routes/index.ts`
6. **Update Postman** - Add to `postman_collection.json`

### Development Workflow

```bash
# 1. Create new branch
git checkout -b feature/new-feature

# 2. Make changes and test
npm run dev

# 3. Build and verify
npm run build

# 4. Commit changes
git add .
git commit -m "feat: add new feature"

# 5. Push to repository
git push origin feature/new-feature
```

---

## 🐛 Troubleshooting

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
