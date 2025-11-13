# 🏗️ Auto Crypto Trader - System Architecture

> **Full-stack cryptocurrency trading platform with enterprise REST API for Solana token monitoring and whale tracking**

**Last Updated**: November 13, 2024  
**Version**: 4.0  
**Architecture Pattern**: Layered Backend with Real-time Blockchain Monitoring

---

## 📚 Table of Contents

1. [System Overview](#system-overview)
2. [Architecture Layers](#architecture-layers)
3. [Token Monitoring System](#token-monitoring-system)
4. [Authentication Architecture](#authentication-architecture)
5. [Data Flow Examples](#data-flow-examples)
6. [Project Structure](#project-structure)
7. [Security Architecture](#security-architecture)
8. [API Patterns](#api-patterns)
9. [Caching Strategy](#caching-strategy)
10. [Design Patterns](#design-patterns)

---

## System Overview

### High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                       CLIENT LAYER                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Postman    │  │   Frontend   │  │  Mobile App  │          │
│  │   (Testing)  │  │  (React/Vue) │  │              │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            │ HTTPS/REST API
                            │ JWT Bearer Tokens
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API SERVER (Node.js)                        │
│                      Port: 3000 (Express.js)                     │
│                      TypeScript + Express                        │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    APPLICATION LAYERS                            │
│                                                                   │
│  Routes → Controllers → Services → External APIs                 │
│                                                                   │
│  Core Features:                                                   │
│  ✅ User Authentication & Authorization (JWT)                    │
│  ✅ Token Transaction Monitoring (Real-time)                     │
│  ✅ Whale Wallet Detection & Tracking                            │
│  ✅ Top Buyers/Sellers Analytics                                 │
│  ✅ Rate Limiting & Caching (5 min TTL)                          │
│  ✅ Multi-RPC Fallback System                                    │
│                                                                   │
│  Token System:                                                    │
│  • Access Token: 7 days                                          │
│  • Refresh Token: 30 days (with rotation)                        │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                ┌───────────┴────────────┐
                ▼                        ▼
┌──────────────────────────┐  ┌──────────────────────────────────┐
│   MongoDB Atlas          │  │   Solana Blockchain (Mainnet)    │
│   • users collection     │  │   • Helius RPC (Primary)         │
│   • refresh tokens       │  │   • Solana RPC (Fallback #1)     │
│                          │  │   • Serum RPC (Fallback #2)      │
│   Features:              │  │                                   │
│   • User profiles        │  │   Features:                       │
│   • Role-based access    │  │   • Transaction parsing          │
│   • Token blacklist      │  │   • Account balance queries      │
│                          │  │   • Token transfer tracking      │
└──────────────────────────┘  └──────────────────────────────────┘
```

---

## Architecture Layers

### Backend API (Node.js/TypeScript)

```
┌─────────────────────────────────────────────────────────────────┐
│  ROUTES LAYER (API Endpoints)                                    │
│  • /api/auth/* - Authentication & authorization                  │
│  • /api/users/* - User management (CRUD + RBAC)                  │
│  • /api/token-monitor/* - Solana token monitoring                │
│    └─ /transactions/:tokenMint - Get token transfers             │
│    └─ /whales/:tokenMint - Get whale wallets                     │
│    └─ /top-buyers/:tokenMint - Get biggest buyers                │
│    └─ /top-sellers/:tokenMint - Get biggest sellers              │
├─────────────────────────────────────────────────────────────────┤
│  MIDDLEWARE LAYER                                                 │
│  • authentication.ts - JWT token verification                     │
│  • authorization.ts - Role-based access control                   │
│  • rateLimiter.ts - Request rate limiting                         │
│  • responseFormatter.ts - Standardized API responses              │
│  • errorHandler.ts - Global error handling                        │
│  • asyncHandler.ts - Async/await error wrapper                    │
├─────────────────────────────────────────────────────────────────┤
│  CONTROLLERS LAYER (HTTP Request Handlers)                        │
│  • authController.ts                                              │
│    └─ register, login, logout, refresh, forgotPassword           │
│  • userController.ts                                              │
│    └─ getAll, getMe, getById, update, delete, changePassword     │
│  • tokenMonitorController.ts                                      │
│    └─ getTransactions, getWhales, getTopBuyers, getTopSellers    │
├─────────────────────────────────────────────────────────────────┤
│  SERVICES LAYER (Business Logic)                                  │
│  • authService.ts                                                 │
│    └─ User registration, JWT generation, token refresh           │
│  • userService.ts                                                 │
│    └─ User CRUD operations, role management                       │
│  • tokenMonitorService.ts ⭐ NEW                                 │
│    └─ Solana blockchain integration                              │
│    └─ Transaction parsing & analysis                             │
│    └─ Whale wallet detection                                     │
│    └─ Top traders identification                                 │
├─────────────────────────────────────────────────────────────────┤
│  MODELS LAYER (Database Schemas)                                  │
│  • User.ts - MongoDB schema with methods                          │
│    └─ Fields: username, email, password (hashed), role, status   │
│    └─ Methods: comparePassword, generateToken                     │
├─────────────────────────────────────────────────────────────────┤
│  INTERFACES LAYER (TypeScript Types)                              │
│  • User/user.ts - User-related types                              │
│  • Token/token.ts ⭐ NEW - Blockchain token types                │
│    └─ TokenTransfer: signature, date, wallet, type, amounts      │
│    └─ WhaleWallet: address, buy/sell amounts, net position       │
└─────────────────────────────────────────────────────────────────┘
```

---

## Token Monitoring System

### Solana Blockchain Integration Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    TOKEN MONITOR SERVICE                          │
│                  (tokenMonitorService.ts)                         │
│                                                                   │
│  Core Functions:                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ 1. getTokenTransactions(tokenMint, limit)                  │ │
│  │    • Fetches token transfer signatures from Solana         │ │
│  │    • Parses transactions in batches (5 at a time)          │ │
│  │    • Extracts: wallet, type (BUY/SELL), amounts, price     │ │
│  │    • Caches results for 5 minutes                          │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ 2. getWhaleWallets(tokenMint, minAmount, limit)            │ │
│  │    • Aggregates transactions by wallet address             │ │
│  │    • Calculates: total buys, sells, net position           │ │
│  │    • Filters by minimum transaction amount                 │ │
│  │    • Tracks first/last seen dates                          │ │
│  │    • Sorts by net position (highest holders first)         │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ 3. getTopBuyers(tokenMint, limit)                          │ │
│  │    • Filters BUY transactions only                         │ │
│  │    • Sorts by token amount (descending)                    │ │
│  │    • Returns top N buyers with full details                │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ 4. getTopSellers(tokenMint, limit)                         │ │
│  │    • Filters SELL transactions only                        │ │
│  │    • Sorts by token amount (descending)                    │ │
│  │    • Returns top N sellers with full details               │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### RPC Connection Management

```
┌─────────────────────────────────────────────────────────────────┐
│                   MULTI-RPC FALLBACK SYSTEM                       │
│                                                                   │
│  Primary RPC:                                                     │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Helius RPC (mainnet.helius-rpc.com)                      │   │
│  │ • Enhanced transaction data                               │   │
│  │ • Higher rate limits with API key                        │   │
│  │ • Faster response times                                   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
│  Fallback #1:                                                     │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Solana Mainnet (api.mainnet-beta.solana.com)            │   │
│  │ • Official Solana RPC                                     │   │
│  │ • Free tier available                                     │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
│  Fallback #2:                                                     │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Serum API (solana-api.projectserum.com)                 │   │
│  │ • Community-maintained RPC                                │   │
│  │ • Additional reliability layer                            │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
│  Auto-Failover Logic:                                             │
│  • Detects connection failures                                    │
│  • Automatically switches to next RPC                             │
│  • Retries with exponential backoff                               │
│  • Returns to primary when available                              │
└─────────────────────────────────────────────────────────────────┘
```

### Transaction Parsing Flow

```
┌──────────────────────────────────────────────────────────────────┐
│  TRANSACTION PARSING PIPELINE                                     │
│                                                                    │
│  Input: Solana Transaction Signature                              │
│         ↓                                                          │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ 1. Fetch Transaction from Blockchain                     │   │
│  │    • getParsedTransaction(signature)                      │   │
│  │    • maxSupportedTransactionVersion: 0                    │   │
│  └──────────────────────────────────────────────────────────┘   │
│         ↓                                                          │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ 2. Extract Token Balances                                │   │
│  │    • preTokenBalances (before transaction)                │   │
│  │    • postTokenBalances (after transaction)                │   │
│  │    • Filter by target token mint address                 │   │
│  └──────────────────────────────────────────────────────────┘   │
│         ↓                                                          │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ 3. Calculate Changes                                      │   │
│  │    • tokenChange = postAmount - preAmount                │   │
│  │    • solChange = |postBalance - preBalance|              │   │
│  │    • Determine type: BUY (positive) or SELL (negative)   │   │
│  └──────────────────────────────────────────────────────────┘   │
│         ↓                                                          │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ 4. Format Result                                          │   │
│  │    TokenTransfer {                                        │   │
│  │      signature: string                                    │   │
│  │      date: "DD.MM.YYYY HH:MM:SS"                         │   │
│  │      wallet: string (owner address)                       │   │
│  │      type: "BUY" | "SELL"                                │   │
│  │      tokenAmount: number                                  │   │
│  │      solAmount: number                                    │   │
│  │      price: number (SOL per token)                        │   │
│  │    }                                                       │   │
│  └──────────────────────────────────────────────────────────┘   │
│         ↓                                                          │
│  Output: Parsed Transaction Data                                  │
└──────────────────────────────────────────────────────────────────┘
```

### Whale Detection Algorithm

```
┌──────────────────────────────────────────────────────────────────┐
│  WHALE WALLET DETECTION ALGORITHM                                 │
│                                                                    │
│  Step 1: Aggregate Transactions by Wallet                         │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ For each transaction:                                     │   │
│  │   • Group by wallet address                               │   │
│  │   • Sum total buy amounts                                 │   │
│  │   • Sum total sell amounts                                │   │
│  │   • Count total transactions                              │   │
│  │   • Track first & last seen dates                         │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                    │
│  Step 2: Calculate Metrics                                        │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ For each wallet:                                          │   │
│  │   • netPosition = totalBuyAmount - totalSellAmount       │   │
│  │   • activityScore = transactionCount                      │   │
│  │   • holdingPeriod = lastSeen - firstSeen                 │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                    │
│  Step 3: Filter & Rank                                            │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Filter criteria:                                          │   │
│  │   • totalBuyAmount >= minAmount (default: 1000)          │   │
│  │   • OR totalSellAmount >= minAmount                       │   │
│  │                                                            │   │
│  │ Sort by:                                                   │   │
│  │   • netPosition (descending) - highest holders first     │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                    │
│  Output: WhaleWallet[]                                            │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ {                                                          │   │
│  │   address: string,                                        │   │
│  │   totalBuyAmount: number,                                 │   │
│  │   totalSellAmount: number,                                │   │
│  │   netPosition: number,                                    │   │
│  │   transactionCount: number,                               │   │
│  │   firstSeenDate: "DD.MM.YYYY HH:MM:SS",                  │   │
│  │   lastSeenDate: "DD.MM.YYYY HH:MM:SS"                    │   │
│  │ }                                                          │   │
│  └──────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────┘
```

---

## Authentication Architecture

### JWT Token System Flow

```
┌──────────────────────────────────────────────────────────────┐
│                  1. USER REGISTRATION/LOGIN                   │
└───────────────────────┬──────────────────────────────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  Client: POST /api/auth/login │
        │  Body: { email, password }    │
        └───────────────┬───────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  Server validates credentials │
        │  • Check email exists          │
        │  • Compare password hash       │
        └───────────────┬───────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  Generate Tokens:             │
        │  • accessToken (7 days)       │
        │  • refreshToken (30 days)     │
        │                               │
        │  Store refresh token in DB    │
        └───────────────┬───────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  Return Response:             │
        │  {                            │
        │    success: true,             │
        │    data: {                    │
        │      user: {...},             │
        │      token: "eyJhbG..."       │
        │    }                          │
        │  }                            │
        └───────────────┬───────────────┘
                        │
        Client stores token (localStorage/memory)
                        │
┌───────────────────────┴───────────────────────────────────────┐
│                  2. AUTHENTICATED API REQUEST                  │
└───────────────────────┬───────────────────────────────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  Client Request:              │
        │  GET /api/token-monitor/...   │
        │  Header:                       │
        │  Authorization: Bearer <token>│
        └───────────────┬───────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  authentication middleware    │
        │  • Extract token from header  │
        │  • Verify JWT signature       │
        │  • Check expiration           │
        │  • Decode user data           │
        └───────────────┬───────────────┘
                        │
            ┌───────────┴───────────┐
            │                       │
            ▼                       ▼
    ┌───────────┐          ┌────────────┐
    │  Valid    │          │  Invalid   │
    │  Proceed  │          │  Return    │
    │  to route │          │  401       │
    └───────────┘          └────────────┘
```

### Role-Based Access Control (RBAC)

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER ROLES & PERMISSIONS                       │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ ADMIN Role                                                 │ │
│  │ ✅ All user operations (create, read, update, delete)      │ │
│  │ ✅ Change user roles                                        │ │
│  │ ✅ Activate/deactivate users                               │ │
│  │ ✅ View all system data                                     │ │
│  │ ✅ Access token monitoring                                  │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ USER Role (Default)                                        │ │
│  │ ✅ View own profile                                         │ │
│  │ ✅ Update own profile                                       │ │
│  │ ✅ Change own password                                      │ │
│  │ ✅ Access token monitoring (authenticated)                  │ │
│  │ ❌ Cannot modify other users                               │ │
│  │ ❌ Cannot access admin endpoints                           │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
│  Authorization Middleware Flow:                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ 1. Check if user is authenticated (valid JWT)             │ │
│  │ 2. Extract user role from decoded token                   │ │
│  │ 3. Check if role has permission for route                 │ │
│  │ 4. For user-specific operations:                          │ │
│  │    • Verify requesting user owns the resource             │ │
│  │    • OR user is admin                                     │ │
│  │ 5. Allow/Deny request                                     │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Flow Examples

### Example 1: Token Transaction Monitoring Flow

```
┌──────────────────────────────────────────────────────────────────┐
│  CLIENT: Get Token Transactions                                   │
└──────┬───────────────────────────────────────────────────────────┘
       │
       │ GET /api/token-monitor/transactions/TOKEN_MINT?limit=10
       │ Authorization: Bearer <access_token>
       ▼
┌─────────────────────────────────────────────────────────────────┐
│  AUTHENTICATION MIDDLEWARE                                       │
│  • Verify JWT token                                              │
│  • Decode user data                                              │
│  • Attach user to request                                        │
└──────┬──────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│  TOKEN MONITOR CONTROLLER                                        │
│  • Extract tokenMint from params                                 │
│  • Extract limit from query                                      │
│  • Call tokenMonitorService.getTokenTransactions()               │
└──────┬──────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│  TOKEN MONITOR SERVICE                                           │
│  1. Check cache: cache.get(`tx:${tokenMint}:${limit}`)          │
│     └─ If found: return cached data                              │
│                                                                   │
│  2. Rate limiter: delay if > 5 requests/second                   │
│                                                                   │
│  3. Connect to Solana RPC (with fallback)                        │
│     └─ getConnectionWithFallback()                               │
│                                                                   │
│  4. Fetch transaction signatures                                 │
│     └─ connection.getSignaturesForAddress(tokenMint)             │
│                                                                   │
│  5. Process in batches (5 at a time)                             │
│     For each batch:                                              │
│       • getParsedTransaction(signature)                          │
│       • parseTransaction(tx, tokenMint)                          │
│       • Extract: wallet, type, amounts, price                    │
│       • Format date: "DD.MM.YYYY HH:MM:SS"                       │
│                                                                   │
│  6. Cache results (TTL: 5 minutes)                               │
│     └─ cache.set(`tx:${tokenMint}:${limit}`, transfers)         │
│                                                                   │
│  7. Return TokenTransfer[]                                       │
└──────┬──────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│  RESPONSE FORMATTER MIDDLEWARE                                   │
│  • Wrap data in standard format                                  │
│  • Add metadata (count, tokenMint)                               │
└──────┬──────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│  CLIENT RECEIVES RESPONSE                                        │
│  {                                                                │
│    "success": true,                                              │
│    "statusCode": 200,                                            │
│    "message": "Token transactions retrieved successfully",       │
│    "data": {                                                     │
│      "tokenMint": "DezXA...",                                    │
│      "count": 10,                                                │
│      "transactions": [                                           │
│        {                                                          │
│          "signature": "5x7...",                                  │
│          "date": "13.11.2025 21:56:05",                         │
│          "wallet": "3tA5B...",                                   │
│          "type": "BUY",                                          │
│          "tokenAmount": 1000.5,                                  │
│          "solAmount": 0.5,                                       │
│          "price": 0.0005                                         │
│        }                                                          │
│      ]                                                            │
│    }                                                              │
│  }                                                                │
└─────────────────────────────────────────────────────────────────┘
```

### Example 2: Whale Wallet Detection Flow

```
┌──────────────────────────────────────────────────────────────────┐
│  CLIENT: Get Whale Wallets                                        │
└──────┬───────────────────────────────────────────────────────────┘
       │
       │ GET /api/token-monitor/whales/TOKEN_MINT
       │     ?minAmount=10000&limit=20
       │ Authorization: Bearer <access_token>
       ▼
┌─────────────────────────────────────────────────────────────────┐
│  AUTHENTICATION → CONTROLLER → SERVICE                           │
└──────┬──────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│  TOKEN MONITOR SERVICE - getWhaleWallets()                       │
│                                                                   │
│  1. Check cache: cache.get(`whales:${tokenMint}:${minAmount}`) │
│                                                                   │
│  2. Fetch all transactions (up to 100)                           │
│     └─ getTokenTransactionsOptimized(tokenMint, 100)             │
│                                                                   │
│  3. Aggregate by wallet address                                  │
│     walletMap = new Map()                                        │
│     For each transaction:                                        │
│       • Get/Create wallet entry                                  │
│       • If BUY: add to totalBuyAmount                            │
│       • If SELL: add to totalSellAmount                          │
│       • Increment transactionCount                               │
│       • Update firstSeenDate (earliest)                          │
│       • Update lastSeenDate (latest)                             │
│                                                                   │
│  4. Calculate net positions                                      │
│     netPosition = totalBuyAmount - totalSellAmount               │
│                                                                   │
│  5. Filter whales                                                │
│     Keep wallets where:                                          │
│       totalBuyAmount >= minAmount OR                             │
│       totalSellAmount >= minAmount                               │
│                                                                   │
│  6. Sort by net position (descending)                            │
│     Highest holders appear first                                 │
│                                                                   │
│  7. Cache results (TTL: 5 minutes)                               │
│                                                                   │
│  8. Return WhaleWallet[]                                         │
└──────┬──────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│  CLIENT RECEIVES RESPONSE                                        │
│  {                                                                │
│    "success": true,                                              │
│    "statusCode": 200,                                            │
│    "message": "Whale wallets retrieved successfully",            │
│    "data": {                                                     │
│      "tokenMint": "DezXA...",                                    │
│      "minAmount": 10000,                                         │
│      "count": 5,                                                 │
│      "whales": [                                                 │
│        {                                                          │
│          "address": "ABC123...",                                 │
│          "totalBuyAmount": 50000,                                │
│          "totalSellAmount": 10000,                               │
│          "netPosition": 40000,                                   │
│          "transactionCount": 15,                                 │
│          "firstSeenDate": "13.11.2025 10:00:00",                │
│          "lastSeenDate": "13.11.2025 21:55:00"                  │
│        }                                                          │
│      ]                                                            │
│    }                                                              │
│  }                                                                │
└─────────────────────────────────────────────────────────────────┘
```

---

## Project Structure

### Complete System Structure

```
auto-crypto-trader/
├── API/                                # Backend Server
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.ts            # MongoDB connection
│   │   │   └── env.ts                  # Environment variables loader
│   │   │
│   │   ├── controllers/
│   │   │   ├── authController.ts      # Authentication endpoints
│   │   │   ├── userController.ts      # User management endpoints
│   │   │   └── tokenMonitorController.ts ⭐ # Token monitoring endpoints
│   │   │
│   │   ├── services/
│   │   │   ├── authService.ts         # Auth business logic
│   │   │   ├── userService.ts         # User business logic
│   │   │   └── tokenMonitorService.ts ⭐ # Solana integration
│   │   │       ├── getTokenTransactions()
│   │   │       ├── getWhaleWallets()
│   │   │       ├── getTopBuyers()
│   │   │       └── getTopSellers()
│   │   │
│   │   ├── models/
│   │   │   └── User.ts                # MongoDB User schema
│   │   │
│   │   ├── interfaces/
│   │   │   ├── User/
│   │   │   │   └── user.ts            # User types
│   │   │   └── Token/ ⭐
│   │   │       └── token.ts           # TokenTransfer, WhaleWallet types
│   │   │
│   │   ├── middlewares/
│   │   │   ├── authentication.ts      # JWT verification
│   │   │   ├── authorization.ts       # RBAC
│   │   │   ├── asyncHandler.ts        # Error wrapper
│   │   │   ├── errorHandler.ts        # Global error handler
│   │   │   ├── rateLimiter.ts         # Rate limiting
│   │   │   └── responseFormatter.ts   # Standard responses
│   │   │
│   │   ├── routes/
│   │   │   ├── authRoutes.ts          # /api/auth/*
│   │   │   ├── userRoutes.ts          # /api/users/*
│   │   │   └── tokenMonitorRoutes.ts ⭐ # /api/token-monitor/*
│   │   │
│   │   └── index.ts                   # Server entry point
│   │
│   ├── .env                           # Environment variables
│   ├── .env.example                   # Environment template
│   ├── package.json
│   ├── tsconfig.json
│   ├── README.md                      # API documentation
│   └── ARCHITECTURE.md               # This file
│
└── postman_collection.json           # API testing collection
```

### Key Files & Their Responsibilities

#### Services Layer (Business Logic)

**`tokenMonitorService.ts`** (350+ lines) ⭐ NEW
```typescript
// Core Solana blockchain integration
- RPC connection management with fallback
- Rate limiting (5 requests/second)
- Transaction fetching & parsing
- Whale wallet detection algorithm
- Top traders identification
- Caching strategy (5-minute TTL)
- Date formatting (DD.MM.YYYY HH:MM:SS)
```

**`authService.ts`** (200+ lines)
```typescript
// User authentication
- Registration with validation
- Login with JWT generation
- Token refresh with rotation
- Password reset functionality
```

**`userService.ts`** (250+ lines)
```typescript
// User management
- CRUD operations
- Role management (user/admin)
- User activation/deactivation
- Profile updates
```

#### Controllers Layer (HTTP Handlers)

**`tokenMonitorController.ts`** (100+ lines) ⭐ NEW
```typescript
// Token monitoring endpoints
- getTokenTransactionsController()
- getWhaleWalletsController()
- getTopBuyersController()
- getTopSellersController()
```

#### Models Layer (Database)

**`User.ts`** (150+ lines)
```typescript
// MongoDB schema
- Fields: email, password, role, status
- Methods: comparePassword(), generateToken()
- Hooks: password hashing on save
```

#### Interfaces Layer (TypeScript Types)

**`token.ts`** ⭐ NEW
```typescript
export interface TokenTransfer {
  signature: string;
  date: string;              // "DD.MM.YYYY HH:MM:SS"
  wallet: string;
  type: 'BUY' | 'SELL';
  tokenAmount: number;
  solAmount: number;
  price: number;
}

export interface WhaleWallet {
  address: string;
  totalBuyAmount: number;
  totalSellAmount: number;
  netPosition: number;
  transactionCount: number;
  firstSeenDate: string;     // "DD.MM.YYYY HH:MM:SS"
  lastSeenDate: string;      // "DD.MM.YYYY HH:MM:SS"
}
```

---

## Security Architecture

### Security Layers

```
┌─────────────────────────────────────────────────────────────────┐
│  LAYER 1: NETWORK SECURITY                                       │
│  ✅ HTTPS/TLS encryption                                         │
│  ✅ CORS configuration                                           │
│  ✅ Rate limiting (per IP)                                       │
│  ✅ Request size limits                                          │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  LAYER 2: AUTHENTICATION                                         │
│  ✅ JWT token-based authentication                               │
│  ✅ Access token: 7 days                                         │
│  ✅ Refresh token: 30 days (with rotation)                       │
│  ✅ Secure password hashing (bcrypt, 10 rounds)                  │
│  ✅ Email validation                                             │
│  ✅ Password strength requirements                               │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  LAYER 3: AUTHORIZATION                                          │
│  ✅ Role-based access control (RBAC)                             │
│  ✅ Resource ownership validation                                │
│  ✅ Admin-only endpoints protection                              │
│  ✅ User self-modification checks                                │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  LAYER 4: DATA PROTECTION                                        │
│  ✅ Input validation & sanitization                              │
│  ✅ MongoDB injection prevention                                 │
│  ✅ XSS protection                                               │
│  ✅ Sensitive data filtering (no password exposure)              │
│  ✅ Environment variable isolation                               │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  LAYER 5: API PROTECTION                                         │
│  ✅ Rate limiting (Solana RPC: 5 req/sec)                        │
│  ✅ Request throttling                                           │
│  ✅ Error message sanitization                                   │
│  ✅ Logging & monitoring                                         │
└─────────────────────────────────────────────────────────────────┘
```

### Environment Variables Security

```bash
# .env file (NEVER commit to git)

# Server
PORT=3000
NODE_ENV=production

# Database (use secure connection string)
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/db

# JWT Secrets (generate with crypto.randomBytes(64))
JWT_SECRET=<64-character-random-hex>
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=<64-character-random-hex>
JWT_REFRESH_EXPIRE=30d

# Solana & Helius (keep API key secure)
HELIUS_API_KEY=<your-helius-api-key>
HELIUS_RPC_URL=https://mainnet.helius-rpc.com/?api-key=<key>
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com

# Rate Limiting
MAX_REQUESTS_PER_SECOND=5
CACHE_TTL=300

# CORS
CORS_ORIGIN=https://your-frontend-domain.com
```

---

## API Patterns

### RESTful Endpoint Design

```
BASE URL: http://localhost:3000/api

Authentication Endpoints:
POST   /auth/register          - Create new account
POST   /auth/login             - Authenticate user
POST   /auth/refresh           - Refresh access token
POST   /auth/logout            - Invalidate tokens
POST   /auth/forgot-password   - Request password reset
POST   /auth/reset-password    - Reset password with token

User Management Endpoints:
GET    /users                  - List all users (paginated, admin)
GET    /users/me               - Get current user profile
GET    /users/:id              - Get user by ID
PATCH  /users/:id              - Update user
DELETE /users/:id              - Delete user (admin)
PATCH  /users/:id/password     - Change password
PATCH  /users/:id/status       - Activate/deactivate (admin)
PATCH  /users/:id/role         - Update role (admin)

Token Monitoring Endpoints: ⭐ NEW
GET    /token-monitor/transactions/:tokenMint
       Query params: ?limit=10
       Response: TokenTransfer[]
       
GET    /token-monitor/whales/:tokenMint
       Query params: ?minAmount=1000&limit=100
       Response: WhaleWallet[]
       
GET    /token-monitor/top-buyers/:tokenMint
       Query params: ?limit=20
       Response: TokenTransfer[] (BUY only)
       
GET    /token-monitor/top-sellers/:tokenMint
       Query params: ?limit=20
       Response: TokenTransfer[] (SELL only)
```

### Standard API Response Format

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

### Error Response Format

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

---

## Caching Strategy

### NodeCache Implementation

```
┌─────────────────────────────────────────────────────────────────┐
│                    CACHING ARCHITECTURE                           │
│                                                                   │
│  Cache Engine: NodeCache (in-memory)                             │
│  Default TTL: 300 seconds (5 minutes)                            │
│                                                                   │
│  Cached Endpoints:                                                │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ Token Transactions                                         │ │
│  │ Key: `tx:${tokenMint}:${limit}`                           │ │
│  │ TTL: 300s                                                  │ │
│  │ Why: Blockchain queries are expensive                     │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ Whale Wallets                                              │ │
│  │ Key: `whales:${tokenMint}:${minAmount}:${limit}`         │ │
│  │ TTL: 300s                                                  │ │
│  │ Why: Complex aggregation logic                            │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ Top Buyers                                                 │ │
│  │ Key: `buyers:${tokenMint}:${limit}`                       │ │
│  │ TTL: 300s                                                  │ │
│  │ Why: Sorting large datasets                               │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ Top Sellers                                                │ │
│  │ Key: `sellers:${tokenMint}:${limit}`                      │ │
│  │ TTL: 300s                                                  │ │
│  │ Why: Sorting large datasets                               │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
│  Cache Invalidation:                                              │
│  • Automatic expiration after TTL                                 │
│  • Manual clear on server restart                                 │
│  • No cache for real-time critical operations                     │
└─────────────────────────────────────────────────────────────────┘
```

### Cache Flow

```
Request → Check Cache → Cache Hit? 
                           ├─ Yes → Return cached data (fast)
                           └─ No  → Fetch from Solana
                                   → Process data
                                   → Store in cache
                                   → Return data
```

---

## Design Patterns

### 1. Service Layer Pattern

```
Controllers (HTTP) → Services (Business Logic) → External APIs
                                               → Database
```

**Benefits:**
- Separation of concerns
- Reusable business logic
- Easy to test
- Clean code organization

### 2. Middleware Chain Pattern

```
Request → Authentication → Authorization → Controller → Response
            ↓                  ↓              ↓
        Verify JWT       Check Role      Execute Logic
```

### 3. Repository Pattern (MongoDB Models)

```
Service → Model → MongoDB
           ↓
        Schema + Methods
```

### 4. Factory Pattern (RPC Connections)

```typescript
const getConnection = (): Connection => {
  const endpoint = RPC_ENDPOINTS[currentEndpointIndex];
  return new Connection(endpoint, { commitment: 'confirmed' });
};
```

### 5. Strategy Pattern (Transaction Parsing)

```typescript
const parseTransaction = (tx, tokenMint): TokenTransfer | null => {
  // Different parsing strategies based on transaction type
  // Handles various Solana transaction formats
};
```

### 6. Observer Pattern (Rate Limiting)

```typescript
const rateLimiter = async () => {
  // Monitors request count
  // Delays requests if limit exceeded
  // Resets counter periodically
};
```

---

## Performance Optimizations

### 1. Batch Processing

```typescript
// Process transactions in batches of 5
for (let i = 0; i < signatures.length; i += BATCH_SIZE) {
  const batch = signatures.slice(i, i + BATCH_SIZE);
  const txPromises = batch.map(sig => getParsedTransaction(sig));
  const results = await Promise.allSettled(txPromises);
}
```

### 2. Rate Limiting

```typescript
// Limit to 5 requests per second
const MAX_REQUESTS_PER_SECOND = 5;
let requestCount = 0;
let lastResetTime = Date.now();

const rateLimiter = async () => {
  if (requestCount >= MAX_REQUESTS_PER_SECOND) {
    await delay(1000 - (Date.now() - lastResetTime));
  }
  requestCount++;
};
```

### 3. Connection Pooling

```typescript
// Reuse Solana RPC connections
let currentEndpointIndex = 0;
const getConnection = (): Connection => {
  return new Connection(RPC_ENDPOINTS[currentEndpointIndex]);
};
```

### 4. Lazy Loading

```typescript
// Only fetch data when requested
// Don't preload all transactions
```

### 5. Data Aggregation

```typescript
// Aggregate whale data in-memory
// Avoid multiple database queries
const walletMap = new Map<string, WhaleWallet>();
```

---

## Deployment Architecture

### Production Environment

```
┌─────────────────────────────────────────────────────────────────┐
│                      PRODUCTION STACK                             │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ Load Balancer (e.g., Nginx)                               │ │
│  │ • SSL/TLS termination                                      │ │
│  │ • Request distribution                                     │ │
│  └────────────────────┬───────────────────────────────────────┘ │
│                       │                                           │
│         ┌─────────────┴─────────────┐                            │
│         ▼                           ▼                            │
│  ┌──────────────┐           ┌──────────────┐                    │
│  │ API Server 1 │           │ API Server 2 │                    │
│  │ (Node.js)    │           │ (Node.js)    │                    │
│  │ Port: 3000   │           │ Port: 3000   │                    │
│  └──────┬───────┘           └──────┬───────┘                    │
│         │                          │                             │
│         └──────────┬───────────────┘                            │
│                    │                                              │
│                    ▼                                              │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ MongoDB Atlas (Cluster)                                    │ │
│  │ • Primary + Secondaries                                    │ │
│  │ • Automatic backups                                        │ │
│  │ • Built-in failover                                        │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ Monitoring & Logging                                       │ │
│  │ • PM2 for process management                               │ │
│  │ • Winston for logging                                      │ │
│  │ • New Relic / DataDog (optional)                          │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### Deployment Checklist

```
✅ Environment variables configured
✅ MongoDB connection string (production)
✅ JWT secrets generated (64-char random)
✅ CORS origins whitelisted
✅ HTTPS/SSL certificates installed
✅ Rate limiting configured
✅ Error logging enabled
✅ Health check endpoint implemented
✅ Database backups scheduled
✅ Load balancer configured
✅ PM2 ecosystem file created
✅ Firewall rules configured
✅ API documentation published
```

---

## Monitoring & Logging

### Log Levels

```
ERROR   - Critical failures
WARN    - Degraded performance, fallback usage
INFO    - Normal operations, key events
DEBUG   - Detailed information (development only)
```

### Key Metrics to Monitor

```
1. API Performance
   • Average response time
   • Request throughput (req/min)
   • Error rate (%)
   • Cache hit rate (%)

2. Blockchain Integration
   • RPC connection success rate
   • Transaction parsing success rate
   • Average blockchain query time
   • Fallback RPC usage frequency

3. System Health
   • CPU usage
   • Memory usage
   • Database connection pool
   • Active user sessions

4. Business Metrics
   • User registrations (daily)
   • Active users (daily/monthly)
   • API endpoint usage distribution
   • Token monitoring queries (per token)
```

---

## Future Enhancements

### Roadmap

```
Phase 1 (Current): ✅ COMPLETED
├─ User authentication & authorization
├─ Token transaction monitoring
├─ Whale wallet detection
└─ Top buyers/sellers analytics

Phase 2 (Next):
├─ WebSocket support for real-time updates
├─ Price alerts & notifications
├─ Historical data analysis
└─ Advanced filtering & search

Phase 3 (Future):
├─ Machine learning price predictions
├─ Automated trading strategies
├─ Portfolio management
├─ Multi-chain support (Ethereum, BSC)
└─ Mobile app (React Native)

Phase 4 (Advanced):
├─ Social features (follow traders)
├─ Trading signals marketplace
├─ Copy trading functionality
└─ Advanced charting & analytics
```

---

## Testing Strategy

### Test Pyramid

```
┌────────────────────────────────────┐
│     E2E Tests (Postman)            │  ← API integration tests
├────────────────────────────────────┤
│     Integration Tests              │  ← Service + DB tests
├────────────────────────────────────┤
│     Unit Tests                     │  ← Pure logic tests
└────────────────────────────────────┘
```

### Test Coverage Goals

```
Unit Tests:        80%+
Integration Tests: 60%+
E2E Tests:         Critical paths covered
```

---

## Conclusion

This architecture provides a **complete, production-ready solution** for Solana token monitoring and whale tracking:

🎯 **Backend** - Enterprise-grade Node.js/TypeScript API  
🔐 **Security** - JWT authentication with RBAC  
📊 **Blockchain** - Real-time Solana integration with multi-RPC fallback  
🐋 **Analytics** - Advanced whale detection & top trader identification  
⚡ **Performance** - Intelligent caching & rate limiting  
📈 **Scalable** - Clean architecture, easy to extend  

**System Status: Production Ready! 🚀**

---

**Version**: 4.0  
**Last Updated**: November 13, 2024  
**Author**: Çağatay Gürses ([@cgtygrss](https://github.com/cgtygrss))  
**Repository**: [auto-crypto-trader](https://github.com/cgtygrss/auto-crypto-trader)  
**License**: MIT