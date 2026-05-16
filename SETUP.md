# CertChain — Setup Guide for Windows (Node.js 20)

## Prerequisites
- Node.js 20.x  (you already have this)
- MongoDB Community — https://www.mongodb.com/try/download/community
- Git (optional)

---

## STEP 1 — Start MongoDB
Open a terminal and run:
```
mongod
```
If MongoDB is installed as a Windows Service it starts automatically.
Keep this running OR use MongoDB Compass to start it.

---

## STEP 2 — Install all dependencies

Open PowerShell in the `certchain` folder and run:

```powershell
cd certchain\blockchain
npm install --legacy-peer-deps

cd ..\backend
npm install

cd ..\frontend
npm install
```

---

## STEP 3 — Start Hardhat blockchain (Terminal 1)

```powershell
cd certchain\blockchain
npx hardhat node
```

Leave this terminal OPEN. You will see:
```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

---

## STEP 4 — Deploy the smart contract (Terminal 2)

Open a NEW terminal:
```powershell
cd certchain\blockchain
npx hardhat run scripts/deploy.js --network localhost
```

You should see:
```
Deployer  : 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
Contract  : 0x5FbDB2315678afecb367f032d93F642f64180aa3
contract.json saved to backend/src/config/
contract.json saved to frontend/src/config/
Total certs on chain: 0 (expected 0)
```

---

## STEP 5 — Seed the database (run ONCE only)

```powershell
cd certchain\backend
npm run seed
```

Output:
```
Admin     -> admin@certchain.com     / Admin@123
Institute -> institute@certchain.com / Institute@123
```

---

## STEP 6 — Start the backend (Terminal 3)

```powershell
cd certchain\backend
npm run dev
```

You should see:
```
Server  : http://localhost:5000
MongoDB : localhost
Blockchain connected
```

---

## STEP 7 — Start the frontend (Terminal 4)

```powershell
cd certchain\frontend
npm start
```

Browser opens automatically at: http://localhost:3000

---

## Login Credentials

| Role      | Email                      | Password       |
|-----------|----------------------------|----------------|
| Admin     | admin@certchain.com        | Admin@123      |
| Institute | institute@certchain.com    | Institute@123  |

---

## App Pages

| URL                         | Access   | Description               |
|-----------------------------|----------|---------------------------|
| http://localhost:3000       | Public   | Landing page              |
| http://localhost:3000/verify| Public   | Verify any certificate    |
| http://localhost:3000/login | Public   | Admin/Institute login     |
| http://localhost:3000/dashboard | Login | Dashboard with stats     |
| http://localhost:3000/issue | Login    | Issue new certificate     |
| http://localhost:3000/certificates | Login | All certificates      |
| http://localhost:3000/users | Admin    | User management           |

---

## Summary — All 4 Terminals

```
Terminal 1:  cd certchain\blockchain  &&  npx hardhat node
Terminal 2:  cd certchain\blockchain  &&  npx hardhat run scripts/deploy.js --network localhost
Terminal 3:  cd certchain\backend     &&  npm run dev
Terminal 4:  cd certchain\frontend    &&  npm start
```

Terminal 2 only needs to run ONCE per session. Terminals 1, 3, 4 stay open.

---

## Troubleshooting

| Error                          | Fix                                              |
|--------------------------------|--------------------------------------------------|
| MongoDB connection failed      | Run `mongod` or start MongoDB service            |
| contract.json not found        | Run Step 4 (deploy) first                        |
| Cannot connect to network      | Make sure Terminal 1 (hardhat node) is running   |
| Port already in use            | Kill the process using that port                 |
| npm ERR ERESOLVE               | Add `--legacy-peer-deps` to the npm install cmd  |
| Blockchain issuance failed     | Make sure Hardhat node is still running          |

---

## Important Notes

- Every time you RESTART the Hardhat node, you must re-run Step 4 (deploy).
- The seed command (Step 5) only needs to run once ever.
- The private key in backend/.env is Hardhat's default test key — safe for local dev only.
- Never use real ETH private keys in .env files.
