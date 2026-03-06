# Sushi Pro - Crypto Trading Platform

A mobile-first full-stack crypto trading platform built with the PERN stack (PostgreSQL, Express, React, Node.js). Features JWT authentication, role-based access control (user/admin), multi-coin wallet management, real-time market data with candlestick charts, a trading/betting game system with admin-controlled outcomes, coin swap/transfer with live exchange rates, and integrated customer support chat. Dark-themed Sushi Pro branding throughout.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, TypeScript, Tailwind CSS, Shadcn UI, Wouter (routing), TanStack Query v5 |
| **Backend** | Express.js, Node.js, JWT (jsonwebtoken), bcryptjs |
| **Database** | PostgreSQL with Drizzle ORM |
| **Authentication** | JWT-based with bcrypt password hashing, role-based (user / admin) |
| **Market Data** | CoinGecko free API (real-time prices, OHLC candlestick data, exchange rates) |
| **Build Tool** | Vite |

---

## Features

### User Dashboard
- Mobile-first dark-themed UI with bottom sticky navbar (5 tabs: Home, Market, Trade, Transfer, Asset)
- Multi-coin balance display showing BTC, ETH, USDT, USDC, DOGE with individual balances
- Service grid: Recharge, Withdraw, Loan, Smart Contract, NFT, Customer Support

### Authentication & Accounts
- User signup and login with JWT tokens stored in localStorage
- Role-based access: regular users cannot access admin panel, admin cannot use client login
- Account settings: change username, change password, change email
- Forgot/reset password flow with token-based reset

### Recharge (Deposit)
- Coin listing page showing all 5 supported coins
- Each coin page displays the admin-configured wallet address and supported networks
- Users send crypto to the displayed address to recharge

### Withdraw
- Select from coins that have a balance
- Enter external wallet address (manual text input)
- Enter network name manually (e.g., ERC-20, TRC-20, BEP-20)
- Enter withdrawal amount
- Simulated 3-second processing, then displays an error message directing users to contact customer support

### Coin Swap / Transfer
- Convert between any of the 5 supported coins
- Real-time exchange rates fetched from CoinGecko API
- Network fees applied per coin:
  - BTC: 0.0005 BTC
  - ETH: 0.005 ETH
  - USDT: 1 USDT
  - USDC: 1 USDC
  - DOGE: 2 DOGE
- Shows rate, fee, and estimated receive amount before confirming

### Market Data
- Live coin prices and 24-hour change percentages from CoinGecko
- Interactive candlestick charts with multiple timeframes: 1 Day, 7 Days, 30 Days, 90 Days
- Canvas-rendered OHLC charts for each coin

### Trading / Betting Game
- Users choose a prediction: **Buy More** (price goes up) or **Sell Less** (price goes down)
- Select which coin to bet with (BTC, ETH, USDT, USDC, DOGE)
- 8 duration options with increasing profit percentages:
  - 30s (20%), 60s (25%), 90s (30%), 120s (35%), 180s (40%), 240s (45%), 360s (50%), 480s (55%)
- Per-coin balance is deducted when placing a trade
- On win: bet amount + profit percentage returned to coin balance
- On loss: bet amount is forfeited
- Demo candlestick chart displayed during countdown (green upward candles for buy, red downward for sell)
- Result screen shows win/loss with animated demo candle chart
- Countdown timer with circular progress indicator
- Admin decides win/loss outcome for each trade
- Auto-loss if admin doesn't decide before trade expiry
- Server-side 5-second interval auto-expires pending trades

### Customer Support Chat
- Real-time messaging between users and admin
- Unread message badges on admin conversation list
- Message history preserved per user

### Admin Panel (`/admin`)
- Separate admin login (blocks regular user accounts)
- Sidebar navigation with sections:
  - **Dashboard**: Overview
  - **Manage Users**: View all users with per-coin balances, set individual coin balances
  - **Messages**: View all user conversations, reply to messages, unread badges
  - **Manage Trades**: View pending trades with coin info, set Win/Loss outcome per trade, 5-second auto-refresh
  - **Manage Wallets**: Edit wallet addresses per coin, free-text network input (add/remove networks)
  - **Wallet Logs**: View history of wallet address changes
  - **Change Username / Password**: Admin account settings

---

## Supported Coins

| Coin | Symbol | Icon |
|------|--------|------|
| Bitcoin | BTC | Orange |
| Ethereum | ETH | Blue |
| Tether | USDT | Green |
| USD Coin | USDC | Blue |
| Dogecoin | DOGE | Gold |

---

## Database Schema

| Table | Description |
|-------|-------------|
| `users` | User accounts: id, username, email, password (hashed), role, balance (legacy), resetToken, resetTokenExpiry, createdAt |
| `user_balances` | Per-coin balances: id, userId, coinName (BTC/ETH/USDT/USDC/DOGE), balance (numeric 18,8) |
| `transfer_logs` | Coin swap history: id, userId, fromCoin, toCoin, fromAmount, toAmount, rate, fee, createdAt |
| `wallets` | Admin-managed wallet addresses: id, coinName, walletAddress, networks (text array), updatedAt |
| `wallet_change_logs` | Wallet address change history: id, coinName, oldAddress, newAddress, changedAt |
| `messages` | Chat messages: id, senderId, receiverId, content, isRead, createdAt |
| `trades` | Trading/betting records: id, userId, tradeType, coinName, duration, profitPercent, betAmount, status, adminDecision, resultAmount, expiresAt, createdAt, resolvedAt |

---

## Environment Variables

Create a `.env` file in the project root:

```env
# PostgreSQL database connection string
DATABASE_URL=postgresql://username:password@localhost:5432/kryptx

# Secret key for signing JWT tokens (use a strong random string)
SESSION_SECRET=your_secret_key_here
```

### Generate a strong SESSION_SECRET

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### DATABASE_URL format

```
postgresql://USERNAME:PASSWORD@HOST:PORT/DATABASE_NAME
```

Example:
```
postgresql://postgres:mypassword@localhost:5432/kryptx
```

---

## Deployment / Setup Guide

### 1. Environment Variables (Required)

You must set the following environment variables before the app will work. On Replit, go to **Tools → Secrets**. On other platforms, use a `.env` file or your hosting provider's env config.

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `DATABASE_URL` | Yes | PostgreSQL (NeonDB or any Postgres) connection string | `postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/dbname?sslmode=require` |
| `SESSION_SECRET` | Yes | Random secret string for signing JWT tokens. Must be long and random. | `a1b2c3d4e5f6...` (64+ chars) |
| `SMTP_HOST` | Yes | SMTP server host for sending emails (payment verification) | `smtp.hostinger.com` |
| `SMTP_PORT` | Yes | SMTP port number | `465` (SSL) or `587` (TLS) |
| `SMTP_USER` | Yes | SMTP login email/username | `noreply@yourdomain.com` |
| `SMTP_PASS` | Yes | SMTP login password | Your email password |

### 2. Database Setup (NeonDB Recommended)

1. Create a free PostgreSQL database on [NeonDB](https://neon.tech) (or any PostgreSQL provider)
2. Copy the connection string — it looks like:
   ```
   postgresql://username:password@ep-something.us-east-2.aws.neon.tech/dbname?sslmode=require
   ```
3. Set it as the `DATABASE_URL` environment variable
4. Run the schema push:
   ```bash
   npm run db:push
   ```
   This creates all tables and seeds the admin account automatically.

### 3. Generate SESSION_SECRET

Run this command to generate a secure random secret:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```
Copy the output and set it as the `SESSION_SECRET` environment variable.

### 4. SMTP Setup (For Payment Verification Emails)

The app sends email notifications to the admin when users submit payment verification screenshots. You need a working SMTP provider:

- **Hostinger**: Use `smtp.hostinger.com`, port `465`, with your Hostinger email credentials
- **Gmail**: Use `smtp.gmail.com`, port `587`, with an App Password (not your regular password)
- **Other**: Any SMTP provider will work

### 5. Installation & Run

```bash
git clone <your-repository-url>
cd crypt
npm install
npm run db:push
npm run dev
```

The app runs on `http://localhost:5000`

### 6. Admin Account

An admin account is automatically created on first run. Check `server/seed.ts` for the default credentials. Access the admin panel at `/admin`.

---

## App Routes

| Route | Description | Access |
|-------|-------------|--------|
| `/` | Landing page (redirects to /dashboard if logged in) | Public |
| `/login` | User login (blocks admin accounts) | Public |
| `/signup` | User registration | Public |
| `/forgot-password` | Password reset request | Public |
| `/dashboard` | User dashboard with 5-tab navigation | User only |
| `/recharge` | Coin listing for deposits | User only |
| `/recharge/:coin` | Coin wallet address and network details | User only |
| `/admin` | Admin login and management panel | Admin only |

---

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user (returns JWT + balances) |
| POST | `/api/auth/login` | Login (returns JWT + balances) |
| GET | `/api/auth/me` | Get current user info with balances |
| PUT | `/api/auth/change-username` | Change username |
| PUT | `/api/auth/change-password` | Change password |
| PUT | `/api/auth/change-email` | Change email |
| POST | `/api/auth/forgot-password` | Request password reset token |
| POST | `/api/auth/reset-password` | Reset password with token |

### Balances & Transfers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/balances` | Get current user's all coin balances |
| GET | `/api/exchange-rate?from=X&to=Y` | Get real-time exchange rate + network fee |
| POST | `/api/transfers` | Swap coins (fromCoin, toCoin, amount) |

### Wallets
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/wallets` | Get all wallet addresses |
| GET | `/api/wallets/:coin` | Get wallet for specific coin |

### Messages (Customer Support)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/messages/send` | Send a message |
| GET | `/api/messages/my-conversation` | Get user's chat history |

### Trades
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/trades` | Create a new trade (deducts per-coin balance) |
| GET | `/api/trades/active` | Get user's current/latest trade |

### Admin Only
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/users` | List all non-admin users with balances |
| PUT | `/api/admin/users/balance` | Set a user's per-coin balance (userId, coinName, balance) |
| PUT | `/api/admin/wallets/:coin` | Update wallet address and networks |
| GET | `/api/admin/wallet-logs` | View wallet change history |
| GET | `/api/admin/conversations` | View all user conversations |
| GET | `/api/messages/conversation/:userId` | View specific user's chat |
| GET | `/api/admin/trades` | List pending trades with coin info |
| PUT | `/api/admin/trades/:id/decide` | Set win/loss decision for a trade |

---

## Project Structure

```
client/src/
  lib/
    auth.tsx                  - Auth context provider (JWT, user state, balances)
    queryClient.ts            - TanStack Query client configuration
  pages/
    landing.tsx               - Sushi Pro branded landing page (dark theme)
    login.tsx                 - User login page (blocks admin accounts)
    signup.tsx                - User registration page
    forgot-password.tsx       - Password reset flow
    dashboard.tsx             - User dashboard (HomeTab, MarketTab, TradeTab, TransferTab, AssetTab)
    recharge.tsx              - Coin listing for deposits
    recharge-detail.tsx       - Coin wallet address + network details
    admin.tsx                 - Admin login + full management panel
  components/ui/              - Shadcn UI components
  hooks/
    use-toast.ts              - Toast notification hook

server/
  index.ts                    - Server entry point
  auth.ts                     - JWT middleware, password hashing, token generation
  db.ts                       - PostgreSQL database connection (Drizzle)
  routes.ts                   - All API endpoints (auth, balances, transfers, trades, admin)
  seed.ts                     - Database seeding (admin user + wallet addresses)
  storage.ts                  - Database storage layer (CRUD for all tables)
  vite.ts                     - Vite dev server integration

shared/
  schema.ts                   - Drizzle schema (7 tables) + Zod validation schemas + TypeScript types

database-setup-mysql.sql      - SQL file with all tables + seed data
```

---

## Scripts

| Script | Command | Description |
|--------|---------|-------------|
| `dev` | `npm run dev` | Start development server (Express + Vite) on port 5000 |
| `build` | `npm run build` | Build for production |
| `start` | `npm start` | Start production server |
| `db:push` | `npm run db:push` | Push Drizzle schema to database |

---

## License

MIT
