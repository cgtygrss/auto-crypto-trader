# 🤖 Auto Crypto Trader

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.8+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-8.19-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Solana](https://img.shields.io/badge/Solana-1.98-9945FF?style=for-the-badge&logo=solana&logoColor=white)

**Full-stack cryptocurrency trading automation platform with enterprise REST API and intelligent Python trading bot**

[Quick Start](#-quick-start) • [Documentation](#-documentation) • [Architecture](#-architecture)

</div>

---

## 🌟 Overview

Auto Crypto Trader is a **production-ready cryptocurrency trading automation system** consisting of two main components:

1. **REST API Backend** (`/API`) - Node.js/TypeScript server with MongoDB
2. **Python Trading Bot** (`/BOT`) - Automated trading client

### 🎯 Key Features

- 🔐 **Enterprise Security** - Dual-token JWT authentication with automatic rotation
- 💰 **Solana Integration** - Native blockchain support for wallet operations
- 🏗️ **Clean Architecture** - Layered design with service-oriented pattern
- 🤖 **Intelligent Bot** - Python client with automatic token management
- 📊 **Production Ready** - Error handling, rate limiting, graceful shutdown

---

## 🚀 Quick Start

### 1. Clone Repository

```bash
git clone https://github.com/cgtygrss/auto-crypto-trader.git
cd auto-crypto-trader
```

### 2. Setup API Server

```bash
cd API
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

Server runs at `http://localhost:3000` 🎉

### 3. Setup Python Bot

```bash
cd ../BOT
pip3 install requests
python3 main.py
```

---

## 📁 Project Structure

```
auto-crypto-trader/
├── API/                           # Backend REST API
│   ├── src/                       # TypeScript source code
│   │   ├── controllers/          # HTTP handlers
│   │   ├── services/             # Business logic
│   │   ├── db/                   # Database models
│   │   ├── routes/               # API endpoints
│   │   └── middlewares/          # Auth, validation
│   ├── README.md                 # API documentation
│   └── ARCHITECTURE.md           # Architecture details
│
├── BOT/                          # Python Trading Bot
│   ├── services/                 # API client services
│   │   ├── auth.py              # Authentication
│   │   ├── users.py             # User management
│   │   └── solana.py            # Blockchain
│   ├── main.py                  # Bot entry point
│   └── README.md                # Bot documentation
│
└── README.md                     # This file
```

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────┐
│         Python Bot Client               │
│  • Authentication                       │
│  • User Management                      │
│  • Blockchain Operations                │
└──────────────┬──────────────────────────┘
               │
               │ REST API (HTTP/JSON)
               │ JWT Authentication
               ▼
┌─────────────────────────────────────────┐
│      Node.js/TypeScript API Server      │
│  • Dual-Token Authentication            │
│  • User Management                      │
│  • Solana Integration                   │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│          Data Storage Layer             │
│  • MongoDB (Users, Accounts)            │
│  • Solana Blockchain (Wallets)          │
└─────────────────────────────────────────┘
```

---

## 📚 Documentation

Each component has its own detailed documentation:

### 📖 Available Docs

| Document | Description | Location |
|----------|-------------|----------|
| **API Documentation** | Complete REST API guide | [`API/README.md`](API/README.md) |
| **Architecture Guide** | System design & patterns | [`API/ARCHITECTURE.md`](API/ARCHITECTURE.md) |
| **Bot Documentation** | Python client guide | [`BOT/README.md`](BOT/README.md) |
| **Postman Collection** | API testing collection | [`API/postman_collection.json`](API/postman_collection.json) |

### 🔗 Quick Links

- **Setup API Server** → See [`API/README.md`](API/README.md)
- **Setup Python Bot** → See [`BOT/README.md`](BOT/README.md)
- **Architecture Details** → See [`API/ARCHITECTURE.md`](API/ARCHITECTURE.md)

---

## 🛠️ Tech Stack

### Backend (API)
- **Runtime**: Node.js 18+
- **Language**: TypeScript 5.9
- **Framework**: Express.js 4.21
- **Database**: MongoDB 8.19
- **Blockchain**: Solana Web3.js 1.98
- **Auth**: JWT (Dual-Token)

### Frontend (Bot)
- **Language**: Python 3.8+
- **HTTP Client**: Requests
- **Architecture**: Service Layer Pattern

---

## 🔐 Security Features

✅ Dual-token JWT authentication  
✅ Automatic token rotation  
✅ Password hashing (Bcrypt)  
✅ Role-based access control  
✅ Rate limiting  
✅ Input validation  
✅ MongoDB injection protection  

---

## 📄 License

This project is licensed under the **MIT License**.

---

## 👨‍💻 Author

**Cagatay Gurses**  
- GitHub: [@cgtygrss](https://github.com/cgtygrss)
- Email: cgtygrss@gmail.com

---

## 🙏 Acknowledgments

- [Express.js](https://expressjs.com/) - Web framework
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [MongoDB](https://www.mongodb.com/) - Database
- [Solana](https://solana.com/) - Blockchain
- [Python](https://www.python.org/) - Bot client

---

<div align="center">

**⭐ Star this repository if you find it helpful!**

Made with ❤️ by [Cagatay Gurses](https://github.com/cgtygrss)

</div>