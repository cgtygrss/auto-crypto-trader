# 🏗️ Auto Crypto Trader API - System Architecture

> **Enterprise-grade REST API with dual-token authentication, layered architecture, and Solana blockchain integration**

**Last Updated**: October 15, 2025  
**Version**: 2.0  
**Architecture Pattern**: Layered (3-tier) with Service Layer

---

## 📚 Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [System Layers](#system-layers)
3. [Authentication Architecture](#authentication-architecture)
4. [Data Flow Examples](#data-flow-examples)
5. [File Structure](#file-structure)
6. [Middleware Pipeline](#middleware-pipeline)
7. [Design Patterns](#design-patterns)
8. [Security Architecture](#security-architecture)
9. [Database Schema](#database-schema)
10. [API Patterns](#api-patterns)

---

## Architecture Overview

### High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Postman    │  │   Frontend   │  │  Mobile App  │          │
│  │   Testing    │  │  React/Vue   │  │   iOS/Android│          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            │ HTTPS/REST API
                            │ JWT Bearer Tokens
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API GATEWAY LAYER                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              Express.js Application                       │  │
│  │  Port: 8080 (configurable)                               │  │
│  │  CORS, Compression, Security Headers                     │  │
│  └──────────────────────────────────────────────────────────┘  │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼

                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    APPLICATION LAYERS                            │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  ROUTES LAYER (API Endpoints)                           │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │   │
│  │  │ authRoutes   │  │ userRoutes   │  │solanaRoutes  │ │   │
│  │  │              │  │              │  │              │ │   │
│  │  │ /register    │  │ /users       │  │ /balance     │ │   │
│  │  │ /login       │  │ /users/:id   │  │ /account     │ │   │
│  │  │ /refresh ⭐  │  │ /create      │  │ /transactions│ │   │
│  │  │ /logout      │  │ /update      │  │ /tokens      │ │   │
│  │  │ /me          │  │ /delete      │  │ /supply      │ │   │
│  │  │ /change-pwd  │  │ /stats       │  │ /validate    │ │   │
│  │  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘ │   │
│  └─────────┼──────────────────┼──────────────────┼─────────┘   │
│            │                  │                  │               │
│            │ Delegates        │ Delegates        │ Delegates     │
│            ▼                  ▼                  ▼               │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  CONTROLLER LAYER (HTTP Request Handlers)               │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │   │
│  │  │authController│  │userController│  │solanaCtrl    │ │   │
│  │  │              │  │              │  │              │ │   │
│  │  │ register()   │  │ getAllUsers()│  │ getBalance() │ │   │
│  │  │ login()      │  │ getUserById()│  │ getAccount() │ │   │
│  │  │ refreshToken│  │ createUser() │  │ getTxs()     │ │   │
│  │  │ logout()     │  │ updateUser() │  │ getTokens()  │ │   │
│  │  │ getMe()      │  │ deleteUser() │  │ getSupply()  │ │   │
│  │  │ changePwd()  │  │ searchUsers()│  │ validate()   │ │   │
│  │  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘ │   │
│  └─────────┼──────────────────┼──────────────────┼─────────┘   │
│            │                  │                  │               │
│            │ Calls            │ Calls            │ Calls         │
│            ▼                  ▼                  ▼               │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  SERVICE LAYER (Business Logic) ⭐ NEW                  │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │   │
│  │  │ authService  │  │ userService  │  │solanaService │ │   │
│  │  │              │  │              │  │              │ │   │
│  │  │ Business     │  │ Business     │  │ Business     │ │   │
│  │  │ Logic:       │  │ Logic:       │  │ Logic:       │ │   │
│  │  │              │  │              │  │              │ │   │
│  │  │ • Token Gen  │  │ • CRUD Ops   │  │ • Web3 Calls │ │   │
│  │  │ • Token      │  │ • Filtering  │  │ • RPC Calls  │ │   │
│  │  │   Rotation ⭐│  │ • Pagination │  │ • Balance    │ │   │
│  │  │ • Validation │  │ • Search     │  │ • Tx History │ │   │
│  │  │ • Password   │  │ • Stats      │  │ • Validation │ │   │
│  │  │   Hashing    │  │              │  │              │ │   │
│  │  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘ │   │
│  └─────────┼──────────────────┼──────────────────┼─────────┘   │
│            │                  │                  │               │
│            │ Uses             │ Uses             │ Uses          │
│            ▼                  ▼                  ▼               │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  MODEL LAYER (Data Access)                              │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │   │
│  │  │  User Model  │  │Account Model │  │   Solana     │ │   │
│  │  │              │  │              │  │   Web3.js    │ │   │
│  │  │ • Schema     │  │ • Schema     │  │   Client     │ │   │
│  │  │ • Methods    │  │ • Methods    │  │              │ │   │
│  │  │ • Validation │  │ • Validation │  │ • RPC Calls  │ │   │
│  │  │ • Indexes    │  │ • Relations  │  │ • mainnet-   │ │   │
│  │  │              │  │              │  │   beta       │ │   │
│  │  └──────┬───────┘  └──────┬───────┘  └──────────────┘ │   │
│  └─────────┼──────────────────┼─────────────────────────────┘   │
└────────────┼──────────────────┼─────────────────────────────────┘
             │                  │
             │ Persist          │ Persist
             ▼                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                    DATA STORAGE LAYER                            │
│  ┌────────────────────────────────┐  ┌────────────────────────┐│
│  │      MongoDB Atlas Cloud       │  │   Solana Blockchain    ││
│  │                                │  │                        ││
│  │  Collections:                  │  │  Network: mainnet-beta ││
│  │  • users (with refresh tokens) │  │  Read-only access      ││
│  │  • accounts (wallet addresses) │  │  Public RPC endpoint   ││
│  │  • coins (Solana metadata)     │  │                        ││
│  │                                │  │                        ││
│  │  Features:                     │  │                        ││
│  │  • Connection pooling          │  │                        ││
│  │  • Retry logic (5 attempts)    │  │                        ││
│  │  • Auto-reconnect              │  │                        ││
│  └────────────────────────────────┘  └────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

### Key Architectural Highlights

🎯 **Layered Architecture** - Clean separation of concerns  
🔐 **Dual-Token Authentication** - Access (15m) + Refresh (7d) tokens with rotation  
💼 **Service Layer Pattern** - Business logic isolated from HTTP layer  
🏗️ **Controller Pattern** - Consistent request/response handling  
📊 **MongoDB + Blockchain** - Dual data sources for user data and blockchain state  
🔄 **Token Rotation** - Security through automatic refresh token renewal  
🛡️ **Middleware Pipeline** - CORS, Rate Limiting, Authentication, Authorization  

---

## System Layers

---

## System Layers

### 1. Routes Layer (`src/routes/`)

**Responsibility**: Define API endpoints and apply middleware

```typescript
// Example: authRoutes.ts (35 lines - clean!)
router.post('/register', rateLimit(10, 15), authController.register);
router.post('/login', rateLimit(10, 15), authController.login);
router.post('/refresh', rateLimit(20, 15), authController.refreshToken);
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.getCurrentUser);
router.post('/change-password', authenticate, authController.changePassword);
```

**Key Features**:
- Clean route definitions (no inline logic)
- Middleware application (rate limiting, auth)
- HTTP method mapping
- Path parameter definition

### 2. Controller Layer (`src/controllers/`)

**Responsibility**: Handle HTTP requests and responses

```typescript
// Example: authController.ts
export const login = async (req: Request, res: Response) => {
  try {
    // 1. Extract input
    const { email, password } = req.body;
    
    // 2. Validate input (basic)
    if (!email || !password) {
      return res.sendError('Email and password required', 400);
    }
    
    // 3. Call service
    const result = await authService.login(email, password);
    
    // 4. Send response
    res.sendSuccess(result, 'Login successful');
  } catch (error) {
    // 5. Error handling
    res.sendError(error.message, 401);
  }
};
```

**Key Features**:
- Input extraction and basic validation
- Service layer delegation
- Response formatting
- Error handling

### 3. Service Layer (`src/services/`)

**Responsibility**: Business logic and data orchestration

```typescript
// Example: authService.ts
export const login = async (email: string, password: string) => {
  // 1. Detailed validation
  validateEmail(email);
  validatePassword(password);
  
  // 2. Business logic
  const user = await User.findByCredentials(email, password);
  if (!user) {
    throw new Error('Invalid credentials');
  }
  
  // 3. Token generation (dual-token)
  const { accessToken, refreshToken } = user.generateTokens();
  
  // 4. Save refresh token to database
  user.refreshToken = refreshToken;
  await user.save();
  
  // 5. Return data
  return {
    user: {
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role
    },
    accessToken,
    refreshToken
  };
};
```

**Key Features**:
- Detailed validation
- Business rules implementation
- Multi-model coordination
- Token management
- Data transformation

### 4. Model Layer (`src/db/`)

**Responsibility**: Data structure and database operations

```typescript
// Example: User model (user.ts)
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['user', 'moderator', 'admin'], default: 'user' },
  refreshToken: { type: String },  // ⭐ For token validation
  createdAt: { type: Date, default: Date.now }
});

// Instance methods
userSchema.methods.generateAccessToken = function() {
  return generateAccessToken(this._id, this.role);
};

userSchema.methods.generateRefreshToken = function() {
  return generateRefreshToken(this._id);
};

userSchema.methods.generateTokens = function() {
  return {
    accessToken: this.generateAccessToken(),
    refreshToken: this.generateRefreshToken()
  };
};

// Static methods
userSchema.statics.findByCredentials = async function(email, password) {
  const user = await this.findOne({ email });
  if (!user) return null;
  
  const isMatch = await bcrypt.compare(password, user.password);
  return isMatch ? user : null;
};
```

**Key Features**:
- Schema definition
- Data validation
- Instance methods (token generation)
- Static methods (queries)
- Middleware hooks (password hashing)

---

## Authentication Architecture

### Dual-Token System ⭐

```
┌─────────────────────────────────────────────────────────────┐
│                    TOKEN ARCHITECTURE                        │
│                                                               │
│  ┌──────────────────────┐    ┌──────────────────────────┐  │
│  │   ACCESS TOKEN       │    │   REFRESH TOKEN          │  │
│  │                      │    │                          │  │
│  │  Expiry: 15 minutes  │    │  Expiry: 7 days          │  │
│  │  Use: API requests   │    │  Use: Token refresh      │  │
│  │  Storage: Memory     │    │  Storage: DB + httpOnly  │  │
│  │  Secret: JWT_SECRET  │    │  Secret: JWT_REFRESH_    │  │
│  │                      │    │          SECRET          │  │
│  │  Payload:            │    │  Payload:                │  │
│  │  • userId            │    │  • userId                │  │
│  │  • role              │    │  • (no role)             │  │
│  │  • exp (15m)         │    │  • exp (7d)              │  │
│  └──────────────────────┘    └──────────────────────────┘  │
│             │                            │                   │
│             │                            │                   │
│    Used in Authorization           Stored in database       │
│         header                      for validation          │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

### Authentication Flow

```
┌──────────────────────────────────────────────────────────────┐
│                    1. REGISTRATION/LOGIN                      │
└───────────────────────┬──────────────────────────────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  POST /api/auth/register      │
        │  POST /api/auth/login         │
        └───────────────┬───────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  Validate credentials         │
        │  Generate access token (15m)  │
        │  Generate refresh token (7d)  │
        │  Save refresh token to DB     │
        └───────────────┬───────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  Response:                    │
        │  {                            │
        │    accessToken: "...",        │
        │    refreshToken: "..."        │
        │  }                            │
        └───────────────┬───────────────┘
                        │
┌───────────────────────┴───────────────────────────────────────┐
│                    2. API REQUEST                              │
└───────────────────────┬───────────────────────────────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  GET /api/auth/me             │
        │  Authorization: Bearer TOKEN  │
        └───────────────┬───────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  Verify access token          │
        │  Check expiry                 │
        │  Extract user ID & role       │
        └───────────────┬───────────────┘
                        │
            ┌───────────┴───────────┐
            │                       │
            ▼                       ▼
    ┌───────────┐          ┌────────────┐
    │  Valid    │          │  Invalid/  │
    │  Return   │          │  Expired   │
    │  Data     │          │  Return    │
    └───────────┘          │  401       │
                           └────────────┘
                                   │
┌──────────────────────────────────┴────────────────────────────┐
│                    3. TOKEN REFRESH ⭐                         │
└───────────────────────┬───────────────────────────────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  POST /api/auth/refresh       │
        │  Body: { refreshToken }       │
        └───────────────┬───────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  Verify refresh token         │
        │  Check token in database      │
        │  Verify not expired           │
        └───────────────┬───────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  Generate NEW access token    │
        │  Generate NEW refresh token   │
        │  Update refresh token in DB   │ ⭐ TOKEN ROTATION
        │  Invalidate old refresh token │
        └───────────────┬───────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  Response:                    │
        │  {                            │
        │    accessToken: "NEW...",     │
        │    refreshToken: "NEW..."     │
        │  }                            │
        └───────────────┬───────────────┘
                        │
┌───────────────────────┴───────────────────────────────────────┐
│                    4. LOGOUT                                   │
└───────────────────────┬───────────────────────────────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  POST /api/auth/logout        │
        │  Authorization: Bearer TOKEN  │
        └───────────────┬───────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  Remove refresh token from DB │
        │  Invalidate current session   │
        └───────────────┬───────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  User must login again        │
        └───────────────────────────────┘
```

### Role-Based Access Control (RBAC)

```
┌─────────────────────────────────────────────────────────────┐
│                      AUTHORIZATION FLOW                      │
│                                                               │
│  Request with Access Token                                   │
│           │                                                   │
│           ▼                                                   │
│  ┌────────────────────┐                                     │
│  │  authenticate()    │ ← Verify token, extract user       │
│  │  middleware        │                                     │
│  └────────┬───────────┘                                     │
│           │                                                   │
│           ▼                                                   │
│  ┌────────────────────┐                                     │
│  │  authorize()       │ ← Check user role                  │
│  │  middleware        │                                     │
│  └────────┬───────────┘                                     │
│           │                                                   │
│     ┌─────┴─────┐                                           │
│     │           │                                           │
│     ▼           ▼                                           │
│  Allowed    Forbidden                                       │
│  Continue   Return 403                                      │
│                                                               │
└─────────────────────────────────────────────────────────────┘

Role Hierarchy:
- admin     : Full access (all endpoints)
- moderator : User management (read/update users)
- user      : Own profile only (read/update self)
```

---

## Data Flow Examples

---

## Data Flow Examples

### Example 1: User Login (Complete Flow)

```
┌──────────────┐
│   CLIENT     │
└──────┬───────┘
       │
       │ POST /api/auth/login
       │ { email, password }
       ▼
┌─────────────────────────────────────────┐
│  MIDDLEWARE PIPELINE                    │
│  1. CORS ✓                              │
│  2. Response Handler ✓                  │
│  3. Rate Limiting (10 req/15min) ✓     │
└──────┬──────────────────────────────────┘
       │
       ▼
┌──────────────┐
│authRoutes.ts │  router.post('/login', authController.login)
└──────┬───────┘
       │
       ▼
┌───────────────────┐
│authController.ts  │  login(req, res)
└──────┬────────────┘
       │ 1. Extract: email, password
       │ 2. Basic validation
       │ 3. Call service ↓
       ▼
┌──────────────────┐
│ authService.ts   │  login(email, password)
└──────┬───────────┘
       │ 1. validateEmail(email)
       │ 2. validatePassword(password)
       │ 3. User.findByCredentials() ↓
       ▼
┌──────────────────┐
│ User Model       │  findByCredentials(email, password)
└──────┬───────────┘
       │ 1. Find user by email
       │ 2. Compare password with bcrypt
       │ 3. Return user object ↑
       ▼
┌──────────────────┐
│ authService.ts   │  (continued)
└──────┬───────────┘
       │ 4. user.generateTokens()
       │    - accessToken (15m, with role)
       │    - refreshToken (7d, userId only)
       │ 5. user.refreshToken = refreshToken
       │ 6. user.save() → MongoDB
       │ 7. Return { user, accessToken, refreshToken } ↑
       ▼
┌───────────────────┐
│authController.ts  │  (continued)
└──────┬────────────┘
       │ 8. res.sendSuccess(result, 'Login successful')
       ▼
┌──────────────┐
│   CLIENT     │  Receives:
└──────────────┘  {
                    "success": true,
                    "message": "Login successful",
                    "data": {
                      "user": { id, email, name, role },
                      "accessToken": "eyJhbG...",
                      "refreshToken": "eyJhbG..."
                    }
                  }
```

### Example 2: Token Refresh (Token Rotation)

```
CLIENT has:
- Expired access token
- Valid refresh token

    │ POST /api/auth/refresh
    │ { refreshToken: "..." }
    ▼
┌──────────────────┐
│authController.ts │  refreshToken(req, res)
└──────┬───────────┘
       │ 1. Extract refreshToken from body
       │ 2. Call service ↓
       ▼
┌──────────────────┐
│ authService.ts   │  refreshToken(refreshToken)
└──────┬───────────┘
       │ 1. verifyRefreshToken(refreshToken)
       │    - Verify JWT signature
       │    - Check expiry
       │    - Extract userId
       │ 2. User.findById(userId) ↓
       ▼
┌──────────────────┐
│ User Model       │
└──────┬───────────┘
       │ Find user by ID
       │ Return user ↑
       ▼
┌──────────────────┐
│ authService.ts   │  (continued)
└──────┬───────────┘
       │ 3. Verify refreshToken === user.refreshToken (DB check)
       │ 4. Generate NEW tokens:
       │    - newAccessToken (15m)
       │    - newRefreshToken (7d)
       │ 5. user.refreshToken = newRefreshToken  ⭐ TOKEN ROTATION
       │ 6. user.save() → MongoDB
       │ 7. Return { accessToken, refreshToken } ↑
       ▼
CLIENT receives:
{
  "success": true,
  "data": {
    "accessToken": "NEW_TOKEN...",
    "refreshToken": "NEW_REFRESH_TOKEN..."
  }
}

OLD refresh token is now INVALID (security++)
```

### Example 3: Protected Endpoint Access

```
CLIENT Request:
GET /api/users
Authorization: Bearer <accessToken>

    ▼
┌──────────────────────────────────┐
│ authenticate() middleware        │
└──────┬───────────────────────────┘
       │ 1. Extract token from header
       │ 2. verifyAccessToken(token)
       │ 3. Decode: { userId, role, exp }
       │ 4. Check expiry
       │ 5. User.findById(userId)
       │ 6. Attach user to req.user
       ▼
┌──────────────────────────────────┐
│ authorize(['admin', 'moderator'])│
└──────┬───────────────────────────┘
       │ 1. Check req.user.role
       │ 2. Verify role in allowed list
       ▼
┌──────────────────────────────────┐
│ userController.getAllUsers()     │
└──────┬───────────────────────────┘
       │ Call userService
       ▼
┌──────────────────────────────────┐
│ userService.getAllUsers()        │
└──────┬───────────────────────────┘
       │ Business logic
       │ Filtering, pagination
       ▼
┌──────────────────────────────────┐
│ User.find().limit().skip()       │
└──────┬───────────────────────────┘
       │ MongoDB query
       ▼
CLIENT receives:
{
  "success": true,
  "data": {
    "users": [...],
    "total": 50,
    "page": 1,
    "limit": 10
  }
}
```

---

## File Structure

### Complete Project Structure

```
auto-crypto-trader/
├── API/
│   ├── src/
│   │   ├── index.ts                     # 🚀 Entry point & server setup
│   │   │
│   │   ├── controllers/                 # 🎮 HTTP Request Handlers
│   │   │   ├── authController.ts       # Register, Login, Refresh, Logout
│   │   │   ├── userController.ts       # User CRUD operations
│   │   │   └── solanaController.ts     # Blockchain interactions
│   │   │
│   │   ├── services/                    # 💼 Business Logic Layer ⭐
│   │   │   ├── authService.ts          # 8 methods (register, login, refresh, etc.)
│   │   │   ├── userService.ts          # User management logic
│   │   │   └── solanaService.ts        # Solana Web3.js integration
│   │   │
│   │   ├── db/                          # 🗄️ Database Models
│   │   │   ├── users/
│   │   │   │   ├── user.ts             # User schema + methods
│   │   │   │   └── account.ts          # Solana account schema
│   │   │   ├── coins/
│   │   │   │   └── solana.ts           # Solana metadata
│   │   │   └── tokens/                 # (Future: token models)
│   │   │
│   │   ├── interfaces/                  # 📝 TypeScript Interfaces
│   │   │   ├── users/
│   │   │   │   ├── IUser.ts            # User interface
│   │   │   │   └── IAccount.ts         # Account interface
│   │   │   └── coins/
│   │   │       └── ICoin.ts            # Coin interface
│   │   │
│   │   ├── middlewares/                 # 🛡️ Express Middleware
│   │   │   ├── authentication.ts       # JWT functions + RBAC
│   │   │   └── responseHandler.ts      # Standardized responses
│   │   │
│   │   └── routes/                      # 🛣️ API Route Definitions
│   │       ├── index.ts                # Route aggregator
│   │       ├── authRoutes.ts          # 6 auth endpoints (35 lines)
│   │       ├── userRoutes.ts          # 12 user endpoints
│   │       ├── accountRoutes.ts       # 4 account endpoints
│   │       └── solanaRoutes.ts        # 7 blockchain endpoints
│   │
│   ├── postman_collection.json         # 📮 Postman API tests
│   ├── test_tokens.sh                  # 🧪 Automated auth testing
│   │
│   ├── ARCHITECTURE.md                 # 📐 This file
│   ├── README.md                       # 📖 Main documentation
│   ├── AUTH_REFACTOR_SUMMARY.md       # 📋 Auth refactoring details
│   ├── TOKEN_AUTHENTICATION_GUIDE.md  # 🔐 Token implementation guide
│   │
│   ├── package.json                    # 📦 Dependencies
│   ├── tsconfig.json                   # ⚙️ TypeScript config
│   ├── nodemon.json                    # 🔄 Development config
│   ├── .env                            # 🔐 Environment variables (gitignored)
│   ├── .env.example                    # 📋 Environment template
│   └── .gitignore                      # 🚫 Git ignore rules
│
└── BOT/                                # 🤖 (Future: Trading bot)
```

### Key Files Deep Dive

#### `src/index.ts` - Application Entry Point
```typescript
// Server setup
const app = express();
const PORT = process.env.PORT || 8080;

// Middleware registration
app.use(cors());
app.use(compression());
app.use(express.json());
app.use(responseHandler);

// Route mounting
app.use('/api', routes);

// Database connection
connectDB();

// Graceful shutdown
process.on('SIGTERM', () => { /* cleanup */ });
```

#### `src/routes/authRoutes.ts` - Clean Route Definitions (35 lines)
```typescript
// Before refactor: 277 lines (logic in routes)
// After refactor: 35 lines (clean definitions)

router.post('/register', rateLimit(10, 15), authController.register);
router.post('/login', rateLimit(10, 15), authController.login);
router.post('/refresh', rateLimit(20, 15), authController.refreshToken);
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.getCurrentUser);
router.post('/change-password', authenticate, authController.changePassword);
```

#### `src/controllers/authController.ts` - HTTP Layer (206 lines)
```typescript
// Request handling, input validation, response formatting
export const register = async (req: Request, res: Response) => { /* ... */ };
export const login = async (req: Request, res: Response) => { /* ... */ };
export const refreshToken = async (req: Request, res: Response) => { /* ... */ };
export const logout = async (req: Request, res: Response) => { /* ... */ };
export const getCurrentUser = async (req: Request, res: Response) => { /* ... */ };
export const changePassword = async (req: Request, res: Response) => { /* ... */ };
```

#### `src/services/authService.ts` - Business Logic (205 lines)
```typescript
// All authentication business logic
export const register = async (email, password, name) => { /* ... */ };
export const login = async (email, password) => { /* ... */ };
export const refreshToken = async (refreshToken) => { /* ... */ };
export const logout = async (userId) => { /* ... */ };
export const getCurrentUser = async (userId) => { /* ... */ };
export const changePassword = async (userId, oldPassword, newPassword) => { /* ... */ };
export const validateEmail = (email) => { /* ... */ };
export const validatePassword = (password) => { /* ... */ };
```

#### `src/middlewares/authentication.ts` - JWT & RBAC
```typescript
// Token generation
export const generateAccessToken = (userId, role) => { /* JWT with 15m expiry */ };
export const generateRefreshToken = (userId) => { /* JWT with 7d expiry */ };
export const generateTokens = (userId, role) => { /* Both tokens */ };

// Token verification
export const verifyAccessToken = (token) => { /* Verify & decode */ };
export const verifyRefreshToken = (token) => { /* Verify & decode */ };

// Middleware
export const authenticate = async (req, res, next) => { /* Verify token */ };
export const authorize = (roles) => (req, res, next) => { /* Check role */ };
```

---

## Middleware Pipeline

### Request Processing Pipeline

```
    HTTP Request
        │
        ▼
┌───────────────────────────────────────┐
│  1. CORS Middleware                   │
│     - Origin validation               │
│     - Methods: GET, POST, PUT, DELETE │
│     - Headers: Content-Type, Auth     │
└───────────────┬───────────────────────┘
                │
                ▼
┌───────────────────────────────────────┐
│  2. Compression                       │
│     - Gzip response compression       │
│     - Reduces bandwidth               │
└───────────────┬───────────────────────┘
                │
                ▼
┌───────────────────────────────────────┐
│  3. Body Parser                       │
│     - JSON parsing                    │
│     - URL-encoded parsing             │
└───────────────┬───────────────────────┘
                │
                ▼
┌───────────────────────────────────────┐
│  4. Response Handler Middleware ⭐    │
│     - Adds res.sendSuccess()          │
│     - Adds res.sendError()            │
│     - Standardizes all responses      │
└───────────────┬───────────────────────┘
                │
                ▼
┌───────────────────────────────────────┐
│  5. Rate Limiting (if route has it)   │
│     - Auth endpoints: 10-20 req/15min │
│     - Prevents brute force            │
│     - Returns 429 if exceeded         │
└───────────────┬───────────────────────┘
                │
                ▼
┌───────────────────────────────────────┐
│  6. Authentication (if protected)     │
│     - Extract token from header       │
│     - Verify token signature          │
│     - Check expiry                    │
│     - Load user from DB               │
│     - Attach req.user                 │
│     - Returns 401 if invalid          │
└───────────────┬───────────────────────┘
                │
                ▼
┌───────────────────────────────────────┐
│  7. Authorization (if role required)  │
│     - Check req.user.role             │
│     - Verify against allowed roles    │
│     - Returns 403 if forbidden        │
└───────────────┬───────────────────────┘
                │
                ▼
┌───────────────────────────────────────┐
│  8. Controller (Business Logic)       │
│     - Process request                 │
│     - Call services                   │
│     - Format response                 │
└───────────────┬───────────────────────┘
                │
                ▼
    HTTP Response
```

### Response Handler Middleware

All responses follow this standard format:

**Success Response:**
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Response data
  }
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

---

## Design Patterns

---

## Design Patterns

### 1. Layered Architecture Pattern

**Description**: Separates application into distinct layers with clear responsibilities

```
Presentation Layer  → Controllers (HTTP handling)
Business Layer      → Services (Business logic)
Data Access Layer   → Models (Database operations)
```

**Benefits**:
- ✅ Separation of concerns
- ✅ Easy to test each layer
- ✅ Changes isolated to specific layers
- ✅ Multiple controllers can use same service

### 2. Service Layer Pattern ⭐

**Description**: Business logic extracted into reusable service modules

**Example**:
```typescript
// Multiple places can use authService
import * as authService from '../services/authService';

// In controller
const result = await authService.login(email, password);

// In another service
const user = await authService.getCurrentUser(userId);

// In scheduled job
await authService.cleanupExpiredTokens();
```

### 3. Repository Pattern (via Mongoose)

**Description**: Models encapsulate database operations

```typescript
// User model provides data access methods
User.findByCredentials(email, password)
User.findById(userId)
User.updateOne({ _id }, { $set: data })
```

### 4. Middleware Pattern

**Description**: Chain of responsibility for request processing

```typescript
router.post('/protected',
  authenticate,           // Check token
  authorize(['admin']),   // Check role
  controller.action       // Handle request
);
```

### 5. Dependency Injection (Manual)

**Description**: Services depend on abstractions, not implementations

```typescript
// Service doesn't know about HTTP
export const createUser = async (data) => {
  // Can be called from controller, CLI, scheduled job, etc.
};
```

### 6. Token Rotation Pattern ⭐

**Description**: Enhanced security through automatic token renewal

```typescript
// On refresh:
1. Validate old refresh token
2. Generate NEW access token
3. Generate NEW refresh token  ← Security!
4. Invalidate old refresh token
5. Return both new tokens
```

---

## Security Architecture

### Defense in Depth

```
┌─────────────────────────────────────────────────────────┐
│  Layer 1: Network Security                              │
│  • CORS (origin validation)                             │
│  • HTTPS (TLS encryption in production)                 │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│  Layer 2: Rate Limiting                                 │
│  • 10-20 requests per 15 minutes (auth endpoints)       │
│  • Prevents brute force attacks                         │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│  Layer 3: Authentication                                │
│  • Access tokens (15 minutes)                           │
│  • Refresh tokens (7 days)                              │
│  • JWT signature verification                           │
│  • Token expiry validation                              │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│  Layer 4: Authorization                                 │
│  • Role-based access control (RBAC)                     │
│  • User, Moderator, Admin roles                         │
│  • Per-endpoint role validation                         │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│  Layer 5: Input Validation                              │
│  • Email format validation                              │
│  • Password strength requirements                       │
│  • Mongoose schema validation                           │
│  • SQL/NoSQL injection prevention                       │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│  Layer 6: Data Protection                               │
│  • Password hashing (bcrypt, 10 rounds)                 │
│  • Refresh token storage in database                    │
│  • Environment variables for secrets                    │
│  • No sensitive data in logs                            │
└─────────────────────────────────────────────────────────┘
```

### Token Security Strategy

```
┌──────────────────────────────────────────────────────────┐
│                   TOKEN SECURITY                          │
│                                                            │
│  Access Token (Short-lived)                               │
│  ┌────────────────────────────────────────────────────┐  │
│  │ • Expiry: 15 minutes                               │  │
│  │ • Contains: userId, role, expiry                   │  │
│  │ • Secret: JWT_SECRET (server-side only)            │  │
│  │ • Storage: Client memory/sessionStorage            │  │
│  │ • Risk: If stolen, limited damage (expires soon)   │  │
│  └────────────────────────────────────────────────────┘  │
│                                                            │
│  Refresh Token (Long-lived)                               │
│  ┌────────────────────────────────────────────────────┐  │
│  │ • Expiry: 7 days                                   │  │
│  │ • Contains: userId, expiry (no role)               │  │
│  │ • Secret: JWT_REFRESH_SECRET (different secret)    │  │
│  │ • Storage: httpOnly cookies OR secure storage      │  │
│  │ • Database: Stored in users collection             │  │
│  │ • Validation: DB lookup on every refresh           │  │
│  │ • Rotation: New token on every refresh ⭐          │  │
│  │ • Invalidation: Removed on logout                  │  │
│  │ • Risk: Mitigated by rotation & DB validation      │  │
│  └────────────────────────────────────────────────────┘  │
│                                                            │
│  Security Features:                                        │
│  ✅ Separate secrets for access and refresh tokens        │
│  ✅ Short access token lifetime (15m)                     │
│  ✅ Refresh token rotation on every use                   │
│  ✅ Database validation prevents token replay              │
│  ✅ Logout invalidates all user tokens                    │
│  ✅ No sensitive data in tokens (only IDs)                │
└──────────────────────────────────────────────────────────┘
```

---

## Database Schema

### MongoDB Collections

#### Users Collection
```typescript
{
  _id: ObjectId,
  email: String (unique, required, indexed),
  password: String (hashed with bcrypt, required),
  name: String (required),
  role: String (enum: ['user', 'moderator', 'admin'], default: 'user'),
  refreshToken: String (nullable, for token validation), ⭐
  createdAt: Date (default: now),
  updatedAt: Date (auto-updated)
}

Indexes:
- email (unique)
- role
- createdAt

Methods:
- generateAccessToken() → String
- generateRefreshToken() → String
- generateTokens() → { accessToken, refreshToken }
- comparePassword(password) → Boolean

Static Methods:
- findByCredentials(email, password) → User | null
```

#### Accounts Collection
```typescript
{
  _id: ObjectId,
  userId: ObjectId (ref: 'User', required),
  walletAddress: String (Solana address, unique, required),
  network: String (enum: ['mainnet', 'devnet', 'testnet']),
  createdAt: Date,
  updatedAt: Date
}

Indexes:
- userId
- walletAddress (unique)
```

#### Coins Collection
```typescript
{
  _id: ObjectId,
  symbol: String (e.g., 'SOL', required),
  name: String (e.g., 'Solana', required),
  network: String,
  rpcEndpoint: String,
  metadata: Object (flexible structure),
  createdAt: Date,
  updatedAt: Date
}
```

### Data Relationships

```
User (1) ──< (Many) Account
  │
  └─ refreshToken (stored for validation)

Account (Many) ──> (1) Coin (via symbol)

User ──> Solana Blockchain (read-only, via Web3.js)
```

---

## API Patterns

### RESTful API Design

```
Resource-based URLs:
/api/users              (collection)
/api/users/:id          (specific resource)
/api/auth/login         (action)
/api/solana/balance     (blockchain query)

HTTP Methods:
GET     - Read resources
POST    - Create resources
PUT     - Update resources
DELETE  - Delete resources

Status Codes:
200 - OK (success)
201 - Created (resource created)
400 - Bad Request (validation error)
401 - Unauthorized (auth required)
403 - Forbidden (insufficient permissions)
404 - Not Found
429 - Too Many Requests (rate limited)
500 - Internal Server Error
```

### Endpoint Naming Conventions

```
✅ Good:
/api/auth/login
/api/users
/api/users/:id
/api/solana/balance
/api/auth/refresh

❌ Bad:
/api/userLogin
/api/get-users
/api/user_by_id
/api/getSolanaBalance
```

### Request/Response Patterns

#### Standard Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Actual response data
  }
}
```

#### Standard Error Response
```json
{
  "success": false,
  "message": "Error description for user",
  "error": "Detailed technical error message"
}
```

#### Pagination Pattern
```json
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "total": 100,
      "page": 1,
      "limit": 10,
      "pages": 10
    }
  }
}
```

### Authentication Header Pattern

```
Authorization: Bearer <access_token>

Alternative (less preferred):
x-access-token: <access_token>
Cookie: token=<access_token>
Query: ?token=<access_token>
```

---

## Key Principles & Best Practices

### 1. Separation of Concerns
```
Routes    → Define endpoints
Controllers → Handle HTTP
Services  → Business logic
Models    → Data structure
```
Each layer has ONE responsibility.

### 2. Single Responsibility Principle
Each file, function, and class should have ONE reason to change.

### 3. Dependency Direction
```
Routes → Controllers → Services → Models
(Higher level depends on lower level, never reverse)
```

### 4. Don't Repeat Yourself (DRY)
Business logic lives in services, reused by multiple controllers.

### 5. Error Handling Strategy
```
Service throws error
    ↓
Controller catches error
    ↓
Formats error response
    ↓
Sends to client
```

### 6. Security First
- Always validate input
- Never trust client data
- Use parameterized queries
- Hash passwords
- Rotate tokens
- Rate limit sensitive endpoints

### 7. Type Safety
- Use TypeScript interfaces
- Explicit types for function parameters
- Type checking at compile time

---

## Adding New Features

### Step-by-Step Guide

#### 1. Define Interface (`src/interfaces/`)
```typescript
// src/interfaces/posts/IPost.ts
export interface IPost {
  title: string;
  content: string;
  authorId: string;
  createdAt: Date;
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
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IPost>('Post', postSchema);
```

#### 3. Create Service (`src/services/`)
```typescript
// src/services/postService.ts
import Post from '../db/posts/post';

export const createPost = async (data: any) => {
  const post = new Post(data);
  return await post.save();
};

export const getPost = async (id: string) => {
  const post = await Post.findById(id).populate('authorId');
  if (!post) throw new Error('Post not found');
  return post;
};

export const getAllPosts = async (page: number, limit: number) => {
  const posts = await Post.find()
    .populate('authorId', 'name email')
    .skip((page - 1) * limit)
    .limit(limit);
  
  const total = await Post.countDocuments();
  
  return { posts, total, page, limit };
};
```

#### 4. Create Controller (`src/controllers/`)
```typescript
// src/controllers/postController.ts
import { Request, Response } from 'express';
import * as postService from '../services/postService';

export const createPost = async (req: Request, res: Response) => {
  try {
    const post = await postService.createPost({
      ...req.body,
      authorId: req.user._id  // From authenticate middleware
    });
    res.sendSuccess(post, 'Post created successfully', 201);
  } catch (error) {
    res.sendError(error.message, 400);
  }
};

export const getPost = async (req: Request, res: Response) => {
  try {
    const post = await postService.getPost(req.params.id);
    res.sendSuccess(post);
  } catch (error) {
    res.sendError(error.message, 404);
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

router.post('/', 
  authenticate, 
  authorize(['user', 'admin']), 
  postController.createPost
);

router.get('/:id', postController.getPost);

router.get('/', postController.getAllPosts);

export default router;
```

#### 6. Register Routes (`src/routes/index.ts`)
```typescript
import postRoutes from './postRoutes';

router.use('/posts', postRoutes);
```

#### 7. Update Documentation
- Add endpoints to `README.md`
- Add to `postman_collection.json`
- Update this `ARCHITECTURE.md` if needed

---

## Benefits of This Architecture

### ✅ Maintainability
- Clear structure makes code easy to navigate
- Each file has a single, clear purpose
- Changes are localized to specific layers

### ✅ Testability
- Services can be tested without HTTP
- Controllers can be tested with mocked services
- Models can be tested in isolation

### ✅ Scalability
- Easy to add new features following the same pattern
- Services can be moved to microservices if needed
- Database can be swapped without changing business logic

### ✅ Readability
- New developers can understand structure quickly
- Consistent patterns across all features
- Self-documenting code structure

### ✅ Reusability
- Services can be called from anywhere
- Same service used by multiple controllers
- Business logic not tied to HTTP

### ✅ Professional
- Industry-standard architecture
- Follows best practices
- Production-ready patterns

---

## Architecture Evolution

### Before Refactoring
```
authRoutes.ts: 277 lines
- Routes with inline business logic
- Password hashing in routes
- Token generation in routes
- No service layer
- Difficult to test
- Code duplication
```

### After Refactoring ⭐
```
authRoutes.ts: 35 lines (clean route definitions)
authController.ts: 206 lines (HTTP handling)
authService.ts: 205 lines (business logic)

✅ Separation of concerns
✅ Reusable business logic
✅ Testable services
✅ Consistent with other routes
✅ Dual-token authentication
✅ Token rotation
```

---

## Conclusion

This architecture provides a **solid foundation** for building scalable, maintainable applications. The layered approach with service layer pattern ensures:

🎯 **Clear Structure** - Everyone knows where code belongs  
🔐 **Security** - Dual-token authentication with rotation  
💼 **Business Logic Isolation** - Services are reusable  
🧪 **Testability** - Each layer can be tested independently  
📈 **Scalability** - Easy to add features and scale up  
🏗️ **Professional** - Industry-standard patterns  

**Your API is now enterprise-ready! 🚀**

---

**Last Updated**: October 15, 2025  
**Author**: Cagatay Gurses ([@cgtygrss](https://github.com/cgtygrss))  
**Repository**: [auto-crypto-trader](https://github.com/cgtygrss/auto-crypto-trader)
