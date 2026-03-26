# CryptoCorp

![Solidity](https://img.shields.io/badge/Solidity-0.8.28-363636?logo=solidity)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=next.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb)
[![Vercel](https://img.shields.io/badge/Frontend-Vercel-000000?logo=vercel)](https://crypto-corp.vercel.app)
[![Render](https://img.shields.io/badge/Backend-Render-46E3B7?logo=render)](https://crypto-corp.onrender.com)
[![Network](https://img.shields.io/badge/Network-Polygon%20Amoy-8247E5?logo=polygon)](https://amoy.polygonscan.com)
[![Uptime Robot status](https://img.shields.io/uptimerobot/status/m802644808-4a9ee0e7c4638465ac3de58c?label=API&up_message=online&down_message=offline)](https://stats.uptimerobot.com/LoBQ6WJfl3)

## 1. Project Overview
CryptoCorp is a full-stack Web3 application that combines ERC20 token vesting, ERC721 membership NFTs, and wallet-based authentication.
The project is split into a Foundry contracts package, an Express + MongoDB backend, and a Next.js frontend.
Signup creates an on-chain vesting schedule and NFT membership record, while the dashboard supports vesting analytics and token claim flows.

## Live Demo
| Service | URL |
|---|---|
| Frontend | https://crypto-corp.vercel.app |
| Backend API | https://crypto-corp.onrender.com/api |
| Network | Polygon Amoy Testnet (Chain ID: 80002) |

## Deployed Contracts (Polygon Amoy Testnet)
| Contract | Address | Explorer |
|---|---|---|
| OrganizationToken (CCT) | 0xDBCDC1f2Fc5143995976E65A832024160CB783BD | [View](https://amoy.polygonscan.com/address/0xDBCDC1f2Fc5143995976E65A832024160CB783BD) |
| OrganizationNFT | 0x0e2dcf40F946332c9D79E888aF248d99000D7Bbb | [View](https://amoy.polygonscan.com/address/0x0e2dcf40F946332c9D79E888aF248d99000D7Bbb) |
| VestingContract | 0xE4e3DA755ce93fb4135bC027fd19E76FDDF1E36D | [View](https://amoy.polygonscan.com/address/0xE4e3DA755ce93fb4135bC027fd19E76FDDF1E36D) |

## 2. Architecture Diagram
```text
+---------------------------+                    +---------------------------+
|        Frontend           |                    |         Backend           |
|  Next.js 16 + TypeScript  |  HTTP /api         |   Express + Mongoose      |
|  MetaMask + ethers v6     +------------------->|   ethers v6 + Indexer     |
+------------+--------------+                    +------+--------------------+
             |                                           |
             | RPC                                       | MongoDB writes
             v                                           v
+---------------------------+                    +---------------------------+
|       Anvil Chain         |                    |         MongoDB           |
|  Token + NFT + Vesting    |<-------------------+  Users + Vesting Events   |
|  (Foundry deployment)     |  event listener    |  analytics source         |
+------------+--------------+                    +---------------------------+
             |
             | metadata URI (ipfs://...)
             v
+---------------------------+
|       Pinata / IPFS       |
|   NFT metadata storage    |
+---------------------------+
```

## 3. Prerequisites
- Node.js 20+
- npm 10+
- MongoDB (local or remote)
- Foundry (`forge`, `cast`, `anvil`)
- MetaMask (browser extension)
- Pinata account/API keys

Install Foundry if needed:
```bash
curl -L https://foundry.paradigm.xyz | bash
foundryup
```

## 4. Environment Variables
### Backend (`backend/.env`)
| Variable | Required | Description |
|---|---|---|
| `PORT` | Yes | Backend server port |
| `MONGO_URI` | Yes | MongoDB connection string |
| `PRIVATE_KEY` | Yes | Deployer/admin key used by backend signer |
| `RPC_URL` | Yes | JSON-RPC endpoint (Anvil local) |
| `TOKEN_ADDRESS` | Yes | Deployed `OrganizationToken` contract address |
| `NFT_ADDRESS` | Yes | Deployed `OrganizationNFT` contract address |
| `VESTING_ADDRESS` | Yes | Deployed `VestingContract` contract address |
| `PINATA_API_KEY` | Yes | Pinata API key |
| `PINATA_SECRET_KEY` | Yes | Pinata secret key |

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/cryptocorp
PRIVATE_KEY=your_deployer_private_key
RPC_URL=http://127.0.0.1:8545
TOKEN_ADDRESS=
NFT_ADDRESS=
VESTING_ADDRESS=
PINATA_API_KEY=
PINATA_SECRET_KEY=
```

### Frontend (`frontend/.env.local`)
| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | Backend API base URL |
| `NEXT_PUBLIC_RPC_URL` | Yes | RPC URL used by frontend reads |
| `NEXT_PUBLIC_TOKEN_ADDRESS` | Yes | `OrganizationToken` address |
| `NEXT_PUBLIC_NFT_ADDRESS` | Yes | `OrganizationNFT` address |
| `NEXT_PUBLIC_VESTING_ADDRESS` | Yes | `VestingContract` address |
| `NEXT_PUBLIC_CHAIN_ID` | Yes | Expected wallet network chain ID |

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_RPC_URL=http://127.0.0.1:8545
NEXT_PUBLIC_TOKEN_ADDRESS=
NEXT_PUBLIC_NFT_ADDRESS=
NEXT_PUBLIC_VESTING_ADDRESS=
NEXT_PUBLIC_CHAIN_ID=31337
```

## 5. Installation & Setup
1. Clone the repository and move into the root folder.
```bash
git clone <your-repo-url>
cd CryptoCorp
```

2. Install smart contract dependencies.
```bash
cd contracts
forge install
cd ..
```

3. Install backend dependencies.
```bash
cd backend
npm install
cd ..
```

4. Install frontend dependencies.
```bash
cd frontend
npm install
cd ..
```

5. Create environment files.
```bash
cp backend/.env.example backend/.env 2>/dev/null || true
cp frontend/.env.local.example frontend/.env.local 2>/dev/null || true
```

6. Fill `backend/.env` and `frontend/.env.local` with the values above.

## 6. Running Locally (Exact Command Order)
1. Start local blockchain:
```bash
anvil
```

2. Deploy contracts in a new terminal:
```bash
cd contracts
forge script script/Deploy.s.sol --rpc-url http://127.0.0.1:8545 --broadcast
```

3. Copy deployed addresses from deploy output into:
- `backend/.env`
- `frontend/.env.local`

4. Start MongoDB (if running locally):
```bash
mongod
```

5. Start backend API in a new terminal:
```bash
cd backend && npm run dev
```

6. Start frontend app in a new terminal:
```bash
cd frontend && npm run dev
```

7. Open the app:
```text
http://localhost:3000
```

## 7. Smart Contract Deployment
From the `contracts` directory:
```bash
forge script script/Deploy.s.sol --rpc-url http://127.0.0.1:8545 --broadcast
```

What deployment does:
- Deploys `OrganizationToken` with total supply `1,000,000 * 10^18`
- Deploys `OrganizationNFT`
- Deploys `VestingContract` with token address
- Approves vesting contract to transfer deployer-owned token supply

## 8. Testing Smart Contracts
Run contract tests:
```bash
cd contracts
forge test -v
```

Time-warp local chain to test vesting unlock manually:
```bash
cast rpc anvil_increaseTime 86401 --rpc-url http://127.0.0.1:8545
cast rpc anvil_mine --rpc-url http://127.0.0.1:8545
```

## MetaMask Setup
Steps to add Anvil local network to MetaMask:
1. Open MetaMask -> Add Network -> Add manually
  - Network Name: Anvil Local
  - RPC URL: http://127.0.0.1:8545
  - Chain ID: 31337
  - Currency Symbol: ETH
2. Import test account:
  - Go to MetaMask -> Import Account
  - Paste Anvil private key #0:
    0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
  - This is the deployer/admin account with 10,000 test ETH

## 9. API Endpoints
Base URL: `http://localhost:5000/api`

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/signup` | Save user, upload metadata to IPFS, mint NFT, create vesting schedule |
| `POST` | `/login` | Find existing user by wallet address |
| `GET` | `/vesting/:wallet` | Fetch indexed vesting schedule for a wallet |
| `GET` | `/analytics/total-vested` | Aggregate total vested amount across indexed events |

### `POST /signup`
```bash
curl -X POST http://localhost:5000/api/signup \
  -H "Content-Type: application/json" \
  -d '{
    "wallet": "0xYourWalletAddress",
    "name": "Alice",
    "email": "alice@example.com",
    "vestingAmount": 100
  }'
```

### `POST /login`
```bash
curl -X POST http://localhost:5000/api/login \
  -H "Content-Type: application/json" \
  -d '{
    "wallet": "0xYourWalletAddress"
  }'
```

### `GET /vesting/:wallet`
```bash
curl http://localhost:5000/api/vesting/0xYourWalletAddress
```

### `GET /analytics/total-vested`
```bash
curl http://localhost:5000/api/analytics/total-vested
```

## 10. Frontend Pages
| Route | Description |
|---|---|
| `/` | Wallet login/signup page with MetaMask connect |
| `/dashboard` | User profile, NFT metadata, token balance, vesting table, analytics, claim action |

## 11. How It Works
### Signup Flow
1. User connects wallet in frontend.
2. Frontend calls `POST /api/signup` with wallet + profile fields.
3. Backend writes user record in MongoDB.
4. Backend uploads NFT metadata JSON to Pinata (IPFS) and stores hash.
5. Backend mints member NFT to the user wallet.
6. Backend creates a vesting schedule (1,000 CCT, 1 day lock).
7. `ScheduleCreated` event is indexed and persisted for analytics/query APIs.

### Claim Flow
1. User opens dashboard and connects wallet.
2. Frontend reads schedule and latest block timestamp from chain.
3. Claim button is enabled only after release time and if unclaimed.
4. User submits `claim()` transaction from wallet.
5. UI tracks transaction state: submitting -> pending -> confirmed/failed.
6. On success, vesting status and balances refresh.

## Design Decisions
- Backend handles NFT mint + vesting schedule - keeps admin key server-side only
- Vesting supports multiple schedules per address - extensible for future use
- claim() aggregates all unlocked schedules in one tx - gas efficient
- IPFS used for NFT metadata only - sensitive user data (email) stays in MongoDB
- Frontend reads vesting state directly from chain - not from MongoDB - ensures accuracy
- Block timestamp used for unlock check - not real clock - works with time-warped testnets

## 12. Security Considerations
- Rate limiting on signup: `5 requests / 15 minutes / IP`.
- `PRIVATE_KEY` is loaded from environment variables only (never hardcoded).
- Email is not stored on IPFS metadata (privacy-first handling of PII).
- Vesting `claim()` is protected by `nonReentrant` (`ReentrancyGuard`).
- Vesting claim logic follows checks-effects-interactions.
- Token transfers in vesting use `SafeERC20` wrappers.
- Admin-only contract functions are restricted with `onlyOwner`.
- Frontend network guard blocks transactions on wrong chain IDs.

## 13. Project Structure
```text
CryptoCorp/
├── contracts/
│   ├── src/
│   │   ├── OrganizationToken.sol
│   │   ├── OrganizationNFT.sol
│   │   └── VestingContract.sol
│   ├── script/
│   │   └── Deploy.s.sol
│   └── test/
│       └── CryptoCorp.t.sol
├── backend/
│   ├── config/
│   │   └── db.js
│   └── src/
│       ├── controllers/
│       ├── indexer/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       ├── app.js
│       └── server.js
└── frontend/
    └── src/
        ├── app/
        ├── components/
        ├── hooks/
        └── lib/
```

## Future Improvements
- Pagination for vesting schedules table
- Retry mechanism for failed blockchain transactions
- Email notifications on vesting unlock
- Multi-token vesting support
- Admin dashboard for managing schedules
- Gasless meta-transactions for claim

## Troubleshooting
| Issue | Fix |
|---|---|
| Nonce too low error | Restart Anvil + redeploy contracts + clear MongoDB |
| NFT mint reverted | Check NFT_ADDRESS in .env matches deployed address |
| Vesting shows empty on dashboard | Anvil restarted - redeploy contracts + re-signup |
| MongoDB connection failed | Run: sudo service mongod start |
| MetaMask wrong network warning | Switch to Chain ID 31337 in MetaMask |
| Request failed 500 on signup | Check backend .env has correct contract addresses |
| CCT Balance shows 0 | Expected - tokens are locked in vesting contract until claim |
