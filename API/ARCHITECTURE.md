# 🏗️ Project Architecture Overview

## Current Architecture Pattern

Your API now follows a clean, layered architecture:

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT                                │
│              (Postman, Frontend, Mobile App)                 │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │ HTTP Request
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    ROUTES LAYER                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ authRoutes   │  │ userRoutes   │  │solanaRoutes  │      │
│  │              │  │              │  │              │      │
│  │ - /register  │  │ - /users     │  │ - /balance   │      │
│  │ - /login     │  │ - /users/:id │  │ - /tokens    │      │
│  │ - /refresh   │  │ - /create    │  │ - /tx        │      │
│  │ - /logout    │  │ - /delete    │  │              │      │
│  │ - /me        │  │              │  │              │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
└─────────┼──────────────────┼──────────────────┼─────────────┘
          │                  │                  │
          │ Calls            │ Calls            │ Calls
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────┐
│                 CONTROLLER LAYER                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │authController│  │userController│  │solanaCtrl    │      │
│  │              │  │              │  │              │      │
│  │ - register() │  │ - getAllUsers│  │ - getBalance │      │
│  │ - login()    │  │ - getUserById│  │ - getTokens  │      │
│  │ - refresh()  │  │ - createUser │  │ - getTx      │      │
│  │ - logout()   │  │ - updateUser │  │              │      │
│  │              │  │ - deleteUser │  │              │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
└─────────┼──────────────────┼──────────────────┼─────────────┘
          │                  │                  │
          │ Uses             │ Uses             │ Uses
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────┐
│                  SERVICE LAYER                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ authService  │  │ userService  │  │solanaService │      │
│  │              │  │              │  │              │      │
│  │ Business     │  │ Business     │  │ Business     │      │
│  │ Logic for    │  │ Logic for    │  │ Logic for    │      │
│  │ Auth         │  │ Users        │  │ Blockchain   │      │
│  │              │  │              │  │              │      │
│  │ - Token Gen  │  │ - CRUD Ops   │  │ - Web3 Calls │      │
│  │ - Validation │  │ - Search     │  │ - RPC Calls  │      │
│  │ - Password   │  │ - Stats      │  │ - Data Parse │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
└─────────┼──────────────────┼──────────────────┼─────────────┘
          │                  │                  │
          │ Interacts        │ Interacts        │ Interacts
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────┐
│                    MODEL LAYER                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  User Model  │  │Account Model │  │ (External)   │      │
│  │              │  │              │  │              │      │
│  │ MongoDB      │  │ MongoDB      │  │ Solana RPC   │      │
│  │ Schema       │  │ Schema       │  │ Blockchain   │      │
│  │              │  │              │  │              │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
              ┌─────────────────────────┐
              │      DATABASE           │
              │  ┌─────────────────┐    │
              │  │  MongoDB Atlas  │    │
              │  │                 │    │
              │  │  Collections:   │    │
              │  │  - users        │    │
              │  │  - accounts     │    │
              │  └─────────────────┘    │
              └─────────────────────────┘
```

## Middleware Flow

```
                    Incoming Request
                           │
                           ▼
              ┌────────────────────────┐
              │   CORS Middleware      │
              └────────────┬───────────┘
                           │
                           ▼
              ┌────────────────────────┐
              │ Response Handler       │
              └────────────┬───────────┘
                           │
                           ▼
              ┌────────────────────────┐
              │  Rate Limiting         │
              │  (if configured)       │
              └────────────┬───────────┘
                           │
                           ▼
              ┌────────────────────────┐
              │  Authentication        │
              │  (if route protected)  │
              └────────────┬───────────┘
                           │
                           ▼
              ┌────────────────────────┐
              │  Authorization         │
              │  (if role required)    │
              └────────────┬───────────┘
                           │
                           ▼
              ┌────────────────────────┐
              │   Route Handler        │
              │   (Controller)         │
              └────────────────────────┘
```

## File Structure

```
API/
├── src/
│   ├── index.ts                     # Entry point
│   │
│   ├── routes/                      # Route definitions
│   │   ├── index.ts                 # Main router
│   │   ├── authRoutes.ts           # Auth endpoints
│   │   ├── userRoutes.ts           # User endpoints
│   │   ├── accountRoutes.ts        # Account endpoints
│   │   └── solanaRoutes.ts         # Solana endpoints
│   │
│   ├── controllers/                 # HTTP layer
│   │   ├── authController.ts       # Auth request handlers
│   │   ├── userController.ts       # User request handlers
│   │   └── solanaController.ts     # Solana request handlers
│   │
│   ├── services/                    # Business logic
│   │   ├── authService.ts          # Auth business logic
│   │   ├── userService.ts          # User business logic
│   │   └── solanaService.ts        # Solana business logic
│   │
│   ├── db/                          # Database models
│   │   ├── users/
│   │   │   ├── user.ts             # User model
│   │   │   └── account.ts          # Account model
│   │   ├── coins/
│   │   │   └── solana.ts           # Solana data
│   │   └── tokens/                 # Token models
│   │
│   ├── interfaces/                  # TypeScript interfaces
│   │   ├── users/
│   │   │   ├── IUser.ts
│   │   │   └── IAccount.ts
│   │   └── coins/
│   │       └── ICoin.ts
│   │
│   └── middlewares/                 # Middleware functions
│       ├── authentication.ts        # Auth middleware
│       └── responseHandler.ts       # Response middleware
│
├── .env                             # Environment variables
├── .env.example                     # Env template
├── package.json                     # Dependencies
├── tsconfig.json                    # TypeScript config
└── nodemon.json                     # Dev config
```

## Data Flow Example: Login Request

```
1. Client sends POST to /api/auth/login
   ↓
2. Express receives request
   ↓
3. Middleware chain:
   - CORS ✓
   - Response Handler ✓
   - Rate Limiting ✓
   ↓
4. Router matches: POST /api/auth/login
   ↓
5. Calls: authController.login(req, res)
   ↓
6. Controller validates input
   ↓
7. Calls: authService.login(email, password)
   ↓
8. Service:
   - Finds user in database
   - Validates password
   - Generates tokens
   - Saves refresh token
   ↓
9. Returns data to Controller
   ↓
10. Controller formats response
   ↓
11. Sends JSON response to client:
    {
      "success": true,
      "data": {
        "user": {...},
        "accessToken": "...",
        "refreshToken": "..."
      }
    }
```

## Key Principles

### 1. Separation of Concerns
- **Routes**: Define endpoints
- **Controllers**: Handle HTTP
- **Services**: Business logic
- **Models**: Data structure

### 2. Single Responsibility
Each layer does ONE thing well

### 3. Dependency Direction
```
Routes → Controllers → Services → Models
(Higher level depends on lower level)
```

### 4. Error Handling
```
Service throws error
    ↓
Controller catches error
    ↓
Formats error response
    ↓
Sends to client
```

## Benefits

✅ **Maintainable**: Easy to find and fix bugs  
✅ **Testable**: Each layer can be tested independently  
✅ **Scalable**: Easy to add new features  
✅ **Readable**: Clear structure for new developers  
✅ **Reusable**: Services can be used anywhere  
✅ **Professional**: Industry-standard architecture  

## Common Patterns

### Adding a New Feature

1. **Add Model** (if needed)
   - Define schema in `db/`

2. **Add Service Method**
   - Business logic in `services/`

3. **Add Controller Method**
   - HTTP handling in `controllers/`

4. **Add Route**
   - Endpoint definition in `routes/`

### Example: Add "Forgot Password"

```typescript
// 1. Service (authService.ts)
async forgotPassword(email: string) {
    // Business logic
}

// 2. Controller (authController.ts)
async forgotPassword(req: Request, res: Response) {
    const result = await authService.forgotPassword(req.body.email);
    res.sendSuccess(result, 'Email sent');
}

// 3. Route (authRoutes.ts)
router.post('/forgot-password', authController.forgotPassword);
```

---

**Your API follows enterprise-grade architecture! 🏗️**
