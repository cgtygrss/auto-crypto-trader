# Auto Crypto Trader API

A robust, production-ready RESTful API for cryptocurrency trading automation built with Node.js, Express, TypeScript, and MongoDB.

## 🚀 Features

- ✅ **TypeScript** - Full type safety
- ✅ **JWT Authentication** - Secure token-based auth
- ✅ **Role-Based Access Control** - Admin, User roles
- ✅ **MongoDB** - NoSQL database with Mongoose
- ✅ **Password Hashing** - Bcrypt encryption
- ✅ **Rate Limiting** - API request throttling
- ✅ **Error Handling** - Centralized error management
- ✅ **Validation** - Request data validation
- ✅ **CORS** - Cross-origin resource sharing
- ✅ **Compression** - Response compression
- ✅ **Graceful Shutdown** - Proper cleanup on exit
- ✅ **Environment Variables** - Secure configuration
- ✅ **Solana Integration** - Web3 blockchain support

## 📋 Prerequisites

- Node.js >= 16.x
- MongoDB >= 5.x
- npm or yarn

## 🛠️ Installation

1. Clone the repository:
```bash
git clone https://github.com/cgtygrss/auto-crypto-trader.git
cd auto-crypto-trader/API
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```env
PORT=8080
NODE_ENV=development
MONGO_URL=mongodb://localhost:27017/auto-crypto-trader
JWT_SECRET=your-super-secret-key-min-32-characters
JWT_EXPIRY=24h
CORS_ORIGIN=*
```

5. Start MongoDB:
```bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

6. Run the server:
```bash
# Development mode with hot reload
npm start

# Production mode
npm run build
npm run serve
```

## 📁 Project Structure

```
API/
├── src/
│   └── index.ts              # Application entry point
├── controllers/
│   └── userController.ts     # User business logic
├── db/
│   ├── users/
│   │   ├── user.ts          # User model
│   │   └── account.ts       # Solana account model
│   └── coins/
│       └── solana.ts        # Solana coin model
├── interfaces/
│   ├── users/
│   │   ├── IUser.ts         # User interface
│   │   └── IAccount.ts      # Account interface
│   └── coins/
│       └── ICoin.ts         # Coin interface
├── middlewares/
│   ├── authentication.ts     # Auth middleware
│   └── responseHandler.ts    # Response formatting
├── routes/
│   ├── index.ts             # Routes aggregator
│   ├── authRoutes.ts        # Auth endpoints
│   ├── userRoutes.ts        # User endpoints
│   └── accountRoutes.ts     # Account endpoints
├── .env.example             # Environment template
├── package.json             # Dependencies
├── tsconfig.json            # TypeScript config
└── nodemon.json             # Nodemon config
```

## 🔗 API Endpoints

### Authentication
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| POST | `/api/auth/logout` | Logout user | Yes |
| GET | `/api/auth/me` | Get current user | Yes |
| POST | `/api/auth/change-password` | Change password | Yes |

### Users
| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/api/users` | Get all users | Yes | Admin |
| GET | `/api/users/me` | Get current profile | Yes | Any |
| GET | `/api/users/:id` | Get user by ID | Yes | Owner/Admin |
| PUT | `/api/users/:id` | Update user | Yes | Owner/Admin |
| DELETE | `/api/users/:id` | Delete user | Yes | Admin |

### Accounts (Solana)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/accounts` | Get all accounts | Yes |
| GET | `/api/accounts/:owner` | Get by owner | Yes |
| POST | `/api/accounts` | Create account | Yes |
| PUT | `/api/accounts/:id` | Update account | Yes |
| DELETE | `/api/accounts/:id` | Delete account | Yes |

### Health
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | API info | No |
| GET | `/api/health` | Health check | No |

## 🔐 Authentication

### Register
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "name": "John Doe"
  }'
```

### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### Use Token
```bash
curl -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  http://localhost:8080/api/users/me
```

## 🎯 Optimization Features

### 1. **Performance**
- ✅ Response compression (gzip)
- ✅ MongoDB connection pooling
- ✅ Lean queries for better performance
- ✅ Indexed database fields
- ✅ Pagination support

### 2. **Security**
- ✅ Password hashing with bcrypt (10 rounds)
- ✅ JWT token authentication
- ✅ Rate limiting per IP
- ✅ CORS configuration
- ✅ HTTP security headers
- ✅ Input validation
- ✅ SQL injection prevention (NoSQL)

### 3. **Reliability**
- ✅ Graceful shutdown handling
- ✅ Database connection retry logic
- ✅ Error handling middleware
- ✅ Unhandled rejection catching
- ✅ Process signal handling (SIGTERM, SIGINT)

### 4. **Code Quality**
- ✅ TypeScript strict mode
- ✅ Consistent error responses
- ✅ Modular architecture
- ✅ Separation of concerns
- ✅ DRY principles
- ✅ Comprehensive comments

### 5. **Developer Experience**
- ✅ Hot reload with nodemon
- ✅ Environment variables
- ✅ Clear project structure
- ✅ Detailed documentation
- ✅ Type safety

## 📊 Response Format

All API responses follow a consistent format:

### Success Response
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "statusCode": 400,
  "message": "Bad request",
  "error": { ... }
}
```

## 🧪 Testing

```bash
# Test health endpoint
curl http://localhost:8080/api/health

# Test registration
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123","name":"Test"}'

# Test login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}'
```

## 🐛 Error Handling

The API handles errors gracefully with appropriate HTTP status codes:

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `8080` |
| `NODE_ENV` | Environment | `development` |
| `MONGO_URL` | MongoDB connection | `mongodb://localhost:27017/auto-crypto-trader` |
| `JWT_SECRET` | JWT secret key | Required |
| `JWT_EXPIRY` | Token expiration | `24h` |
| `CORS_ORIGIN` | CORS origin | `*` |

## 🚧 Roadmap

- [ ] Redis caching
- [ ] WebSocket support
- [ ] Email verification
- [ ] Password reset
- [ ] Two-factor authentication
- [ ] API documentation (Swagger)
- [ ] Unit tests
- [ ] Integration tests
- [ ] Docker support
- [ ] CI/CD pipeline

## 📄 License

ISC

## 👤 Author

**cgtygrss**

- GitHub: [@cgtygrss](https://github.com/cgtygrss)

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

---

Made with ❤️ by cgtygrss
