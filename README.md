# ✈️ Shayan Safwan — Enterprise Back Office System v2.0

## 🏗️ Architecture: MVC Pattern

```
Model      → MongoDB Schemas (Mongoose)
View       → React Frontend + REST API responses
Controller → Express Controllers with business logic
```

## 📋 Prerequisites
- Node.js >= 16.0.0
- MongoDB >= 5.0 (local or Atlas)
- npm >= 8.0.0

## 🚀 Quick Start (5 Steps)

### Step 1 — Clone / Extract project
```bash
cd shayansafwanairint
```

### Step 2 — Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and other values
```

### Step 3 — Seed Database
```bash
npm run seed
```

### Step 4 — Start Backend
```bash
npm run dev        # Development (auto-reload)
# OR
npm start          # Production
```

### Step 5 — Start Frontend
```bash
cd ../frontend
npm install
npm start
```

## 🔑 Login Credentials
| Role       | Email                       | Password     |
|------------|-----------------------------|--------------|
| Admin      | admin@shayansafwanairint.com       | Admin@123    |
| Sales      | sales@shayansafwanairint.com       | Sales@123    |
| Accountant | accounts@shayansafwanairint.com    | Accounts@123 |
| Staff      | staff@shayansafwanairint.com       | Staff@123    |

## 🐳 Docker (One Command)
```bash
docker-compose up -d
# API     → http://localhost:5000
# Frontend→ http://localhost:3000
# MongoDB UI → http://localhost:8081
```

## 📡 API Endpoints (Base: /api/v1)
```
POST   /auth/login
POST   /auth/register
GET    /auth/me
GET    /tickets          ?page&limit&search&startDate&endDate&airline&status
POST   /tickets
PUT    /tickets/:id
DELETE /tickets/:id
GET    /tickets/stats
GET    /customers        ?page&limit&search&customerType
POST   /customers
PUT    /customers/:id
DELETE /customers/:id
GET    /ledgers          ?customer&startDate&endDate&transactionType
POST   /ledgers
GET    /ledgers/customer/:id
GET    /vouchers         ?voucherType&status&startDate&endDate
POST   /vouchers
GET    /reports/daily-sales
GET    /reports/ledger-summary
GET    /reports/income-statement
GET    /reports/customer-outstanding
GET    /reports/trial-balance
GET    /financial-years
POST   /financial-years
PUT    /financial-years/:id/activate
PUT    /financial-years/:id/close
```

## 📁 MVC Folder Structure
```
backend/src/
├── config/         ← App config, DB connection, constants
├── models/         ← Mongoose schemas (M)
├── controllers/    ← Business logic (C)
├── routes/         ← Express routers (V)
├── middleware/     ← Auth, error, validation
├── services/       ← Email, PDF, Excel
├── utils/          ← ApiResponse, ApiError, helpers
└── validators/     ← Joi schemas
```
