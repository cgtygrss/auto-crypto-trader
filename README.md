<img src="docs/portfolio-cover.webp" alt="Concept illustration for Solana Toolkit" width="180" align="right" />

# Solana Toolkit

A TypeScript API and Python client for exploring Solana account data alongside authenticated user-management workflows.

**TypeScript · Express · MongoDB · Python · Solana Kit**

<br clear="all" />

## Capabilities

- Solana account balances, account details and token account queries.
- An Express API organized into routes, controllers, services and database models.
- Authentication and user-management endpoints.
- A Python client demonstrating authentication, user queries and blockchain operations.
- MongoDB persistence and a configurable Solana RPC connection.

## Architecture

`BOT/` contains the Python HTTP client. It communicates with the TypeScript service in `API/`, which reads account information from Solana RPC and stores application records in MongoDB.

## Local development

Install Node.js, npm, Python and MongoDB.

```sh
git clone https://github.com/cgtygrss/solana-toolkit.git
cd solana-toolkit/API
npm install
```

Create `API/.env` using your MongoDB connection and the authentication settings described in [API/README.md](API/README.md). The server reads `MONGO_URL`, defaults to port 8080 and uses Solana devnet unless configured otherwise. Set `PORT=3000` in the local API environment to match the bundled Python client example, or update its `BASE_URL` to your chosen port. The RPC endpoint can be overridden with `SOLANA_RPC_URL`.

```sh
npm start
```

The package uses Nodemon with ts-node for development. In another terminal, prepare a Python environment for the example client.

```sh
cd BOT
# From a fresh terminal opened at the repository root.
python3 -m venv .venv
source .venv/bin/activate
pip install requests
```

Review the API base URL and example authentication and user operations in [BOT/main.py](BOT/main.py) and [BOT/README.md](BOT/README.md) before running `python main.py` against your local API.

## Repository guide

| Path | Responsibility |
| --- | --- |
| [API/src/controllers/](API/src/controllers/) | HTTP handlers |
| [API/src/services/](API/src/services/) | Authentication, users and Solana queries |
| [API/src/db/](API/src/db/) | Application data models |
| [BOT/services/](BOT/services/) | Python API clients |
| [API/README.md](API/README.md) | API reference |
| [BOT/README.md](BOT/README.md) | Python client reference |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System architecture |
