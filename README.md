# Crypto C2C Exchange API

A backend API for a **Cryptocurrency Customer-to-Customer (C2C) Exchange Platform** built with **Node.js**, **Express**, **Sequelize ORM**, and **MySQL**.

Users can post buy/sell ads for cryptocurrencies, trade with each other, and transfer coins internally.

---

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **ORM**: Sequelize
- **Database**: MySQL
- **Auth**: *(not yet implemented — passwords stored as hashed placeholders)*

---

## Getting Started

### 1. Clone & Install

```bash
git clone <repository-url>
cd VRThailand
npm install
```

### 2. Configure Environment

Create a `.env` file in the project root (or edit the existing one):

```env
DB_HOST=localhost
DB_USER=root
DB_PASS=your_mysql_password
DB_NAME=crypto_c2c
DB_PORT=3306
PORT=3000
```

### 3. Create the Database

Log into MySQL and create the database:

```sql
CREATE DATABASE crypto_c2c;
```

### 4. Sync & Seed the Database

Start the server once to auto-create all tables via Sequelize sync:

```bash
npm start
```

Then seed initial data (Users, Currencies, Wallets):

```bash
npm run seed
```

> **Note:** The seeder uses `sync({ force: true })`, which **drops and recreates** all tables. Run it only on a fresh or development database.

### 5. Start the Server

```bash
npm start
# or
node index.js
```

The server will run at `http://localhost:3000`.

---

## API Endpoints

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/`      | Returns API status and timestamp |

### Ads

| Method | Endpoint    | Description |
|--------|-------------|-------------|
| `GET`  | `/api/ads`  | Get all ads (includes User & Currency data) |
| `POST` | `/api/ads`  | Create a new buy/sell ad |

#### `GET /api/ads`

Returns all advertisements with the creator's info and currency details.

**Response:**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "id": 1,
      "type": "sell",
      "price": "1500000.00000000",
      "amount": "0.50000000",
      "status": "active",
      "user": { "id": 1, "name": "Alice", "email": "alice@example.com" },
      "currency": { "id": 1, "code": "BTC", "name": "Bitcoin", "type": "crypto" }
    }
  ]
}
```

#### `POST /api/ads`

Create a new advertisement to buy or sell crypto.

**Request Body:**
```json
{
  "userId": 1,
  "currencyId": 1,
  "type": "sell",
  "price": 1500000,
  "amount": 0.5
}
```

| Field        | Type    | Required | Description |
|--------------|---------|----------|-------------|
| `userId`     | integer | ✅       | ID of the user creating the ad |
| `currencyId` | integer | ✅       | ID of the cryptocurrency |
| `type`       | string  | ✅       | `"buy"` or `"sell"` |
| `price`      | number  | ✅       | Price per 1 unit in fiat |
| `amount`     | number  | ✅       | Amount of crypto to trade |

### Transfers

| Method | Endpoint                    | Description |
|--------|-----------------------------|-------------|
| `POST` | `/api/transfers/internal`   | Transfer coins between users on-platform |

#### `POST /api/transfers/internal`

Transfer cryptocurrency from one user to another within the platform. This endpoint:
- Validates sender has sufficient balance
- Deducts from sender's wallet
- Credits receiver's wallet
- Creates a Transfer record
- All within a **database transaction** (atomic — all or nothing)

**Request Body:**
```json
{
  "senderId": 1,
  "receiverId": 2,
  "currencyId": 1,
  "amount": 0.1
}
```

| Field        | Type    | Required | Description |
|--------------|---------|----------|-------------|
| `senderId`   | integer | ✅       | ID of the sending user |
| `receiverId` | integer | ✅       | ID of the receiving user |
| `currencyId` | integer | ✅       | ID of the currency to transfer |
| `amount`     | number  | ✅       | Amount to transfer (must be > 0) |

**Response:**
```json
{
  "success": true,
  "message": "Successfully transferred 0.1 BTC from Alice to Bob",
  "data": {
    "transfer": { "id": 1, "senderId": 1, "receiverId": 2, "amount": "0.10000000", "type": "internal" },
    "senderNewBalance": 0.9,
    "receiverNewBalance": 1.1
  }
}
```

---

## Database Models & Relationships

### Models

| Model      | Key Fields | Description |
|------------|------------|-------------|
| **User**     | `id`, `name`, `email`, `password` | Platform user account |
| **Currency** | `id`, `code`, `name`, `type` (fiat/crypto) | Supported currencies (BTC, ETH, XRP, DOGE, THB, USD) |
| **Wallet**   | `id`, `userId`, `currencyId`, `balance` | One wallet per user per currency |
| **Ad**       | `id`, `userId`, `currencyId`, `type`, `price`, `amount`, `status` | Buy/sell advertisement |
| **Transfer** | `id`, `senderId`, `receiverId`, `currencyId`, `amount`, `type` | On-platform or external transfer record |

### Relationships (One-to-Many)

```
┌──────────┐       1:N        ┌──────────┐
│   User   │ ──────────────── │  Wallet  │   A user has many wallets
└──────────┘                  └──────────┘
      │                             ▲
      │ 1:N                    N:1  │
      ▼                             │
┌──────────┐                  ┌──────────┐
│    Ad    │                  │ Currency │   A currency has many wallets & ads
└──────────┘ ─── N:1 ──────▶ └──────────┘
                                    │
┌──────────┐                   1:N  │
│ Transfer │ ◀──────────────────────┘   A currency has many transfers
└──────────┘
      ▲
 N:1  │  N:1
      │
┌──────────┐
│   User   │   A user has many sent & received transfers
└──────────┘
```

| Relationship | Type | Foreign Key | Description |
|---|---|---|---|
| User → Wallet | One-to-Many | `wallets.userId` | Each user owns multiple wallets |
| User → Ad | One-to-Many | `ads.userId` | Each user can create multiple ads |
| User → Transfer (sender) | One-to-Many | `transfers.senderId` | Each user can send multiple transfers |
| User → Transfer (receiver) | One-to-Many | `transfers.receiverId` | Each user can receive multiple transfers |
| Currency → Wallet | One-to-Many | `wallets.currencyId` | Each currency appears in many wallets |
| Currency → Ad | One-to-Many | `ads.currencyId` | Each currency can have many ads |
| Currency → Transfer | One-to-Many | `transfers.currencyId` | Each currency can have many transfers |

---

## Project Structure

```
VRThailand/
├── config/
│   └── database.js          # Sequelize MySQL connection
├── controllers/
│   ├── AdController.js      # getAllAds, createAd
│   └── TransferController.js # internalTransfer
├── models/
│   ├── index.js             # Model registry & associations
│   ├── User.js
│   ├── Currency.js
│   ├── Wallet.js
│   ├── Ad.js
│   └── Transfer.js
├── routes/
│   └── api.js               # API route definitions
├── seeders/
│   └── seed.js              # Initial data population
├── .env                     # Environment variables
├── index.js                 # Express entry point
├── package.json
└── README.md
```

---

## Seed Data

The seeder (`npm run seed`) populates:

- **3 Users**: Alice, Bob, Charlie
- **6 Currencies**: BTC, ETH, XRP, DOGE (crypto) + THB, USD (fiat)
- **18 Wallets**: One per user per currency
  - Fiat wallets start with `100,000`
  - Crypto wallets start with `1.0`

---

## License

ISC
