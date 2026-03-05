# Sushi Pro - Crypto Platform

A mobile-first PERN stack crypto application with JWT authentication, admin panel, wallet management, multi-coin balance system, real-time market charts, trading/betting game, coin swap/transfer, KYC verification, and customer support chat. Dark-themed Sushi Pro branding.

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI, Wouter, TanStack Query
- **Backend**: Express.js, Node.js, JWT (jsonwebtoken), bcryptjs
- **Database**: PostgreSQL with Drizzle ORM
- **Auth**: JWT-based (7-day expiry) with bcrypt password hashing, role-based (user/admin), separate token storage for admin/client sessions
- **Market Data**: CoinGecko free API for real-time prices, OHLC candlestick data, and exchange rates

## Features

- Dark-themed Sushi Pro branded landing page
- KYC verification system: users submit identity details (full name, CNIC, date of birth, address, phone), status shown in profile dropdown (Not Verified / Pending / Verified), admin can review and approve/reject
- User signup/login with JWT authentication (email + username must be unique)
- User approval system: new signups get "pending" status, admin must approve before user can access the platform; rejected users are deleted from the database entirely
- Pending users see a beautiful waiting page with status indicators, auto-polls every 5s for approval
- Backend enforces approval: all user-facing API routes require "approved" accountStatus (returns 403 for pending users)
- Role-based access control: admin can't use client login, clients can't use admin login
- Separate session tokens: admin and client sessions stored independently (admin_token / token in localStorage), allowing simultaneous login in same browser without conflicts
- Logged-in users redirected away from login/signup/forgot-password pages to their dashboard
- Real-time balance polling: user balances auto-refresh every 10s (admin balance changes appear without page reload)
- User dashboard with bottom sticky navbar (Home, Market, Trade, Transfer, Asset — 5 tabs)
- Asset tab: shows all 5 coins (BTC, ETH, USDT, USDC, DOGE) with user balances, live CoinGecko USD prices + 24h change %, USD equivalent per coin, total portfolio value card, user profile section, sign out button
- Multi-coin balance system: BTC, ETH, USDT, USDC, DOGE (per-coin balances, admin-managed)
- Service grid: Recharge (links to /recharge coin list), Withdraw (links to Transfer tab), Loan, Smart Contract, NFT, Customer Support
- Withdraw flow: Transfer tab → Withdraw → coin list (only coins with balance selectable) → enter wallet address + network (manual text) + amount → 3s loading → always shows error "contact customer support"
- Coin swap: Transfer tab → Swap → select from/to coins, enter amount, real-time CoinGecko rate + network fees (BTC=0.0005, ETH=0.005, USDT=1, USDC=1, DOGE=2), execute swap
- Profile dropdown with Account Settings (change username, password, email)
- Customer Support chat: users message admin, admin sees conversations with unread badges; client sees unread badge on Customer Support icon (auto-refresh every 5s without page reload)
- Recharge flow: /recharge shows coin list → /recharge/:coin shows wallet address + supported networks + payment verification section (upload screenshot proof, optional amount/note, sends email with attachments to admin via Hostinger SMTP)
- Market tab: coin list → click to see real-time price, 24h change, and candlestick chart (1D/7D/30D/90D)
- Admin panel at /admin with sidebar navigation:
  - Dashboard overview
  - User Approvals (view pending signups, approve or reject with notification badge)
  - Manage Users (view users, set per-coin balances with coin selector, delete user with cascade confirmation)
  - User History (view all users with trade stats, click to see detailed trade history per user with stats cards, filtering by result/coin/date, sorting, pagination)
  - Messages (user conversations with unread notification badges)
  - Manage Trades (view pending trades with coin info, Win/Loss buttons)
  - Change username / Change password
  - Manage wallets: edit address + free-text network input (add/remove any network name)
  - View wallet change history
- Forgot password with token-based reset
- Trade/betting game system:
  - Users choose Buy More or Sell Less prediction
  - Select coin to bet with (BTC, ETH, USDT, USDC, DOGE)
  - 8 duration options: 30s(20%), 60s(25%), 90s(30%), 120s(35%), 180s(40%), 240s(45%), 360s(50%), 480s(55%)
  - Per-coin balance deducted when placing trade; on win: bet returned + profitPercent% profit; on loss: only profitPercent% of bet is lost (remainder refunded)
  - Real-time CoinGecko OHLC candlestick chart on trade waiting screen (auto-refreshes every 30s)
  - Demo candlestick result chart: green upward candles on win, red downward candles on loss (generated data with trend line overlay)
  - Admin decides win/loss for each trade with ability to set custom win/loss % per trade
  - Minimum bet amount configurable from admin Trade Settings panel
  - Auto-loss if admin doesn't decide before expiry
  - Server-side 5s interval auto-expires trades
  - Countdown timer with circular progress indicator on user side
  - Admin sees pending trades with notification badge (auto-dismisses on viewing trades tab)
  - Admin sees pending trades with Win/Loss buttons, 5s auto-refresh without page reload

## Database Schema

- **users**: id, username, email, password (hashed), role, balance (legacy numeric), accountStatus (pending/approved), resetToken, resetTokenExpiry, createdAt
- **user_balances**: id, userId, coinName (BTC/ETH/USDT/USDC/DOGE), balance (numeric 18,8)
- **transfer_logs**: id, userId, fromCoin, toCoin, fromAmount, toAmount, rate, fee, createdAt
- **wallets**: id, coinName, walletAddress, networks (text array), updatedAt
- **wallet_change_logs**: id, coinName, oldAddress, newAddress, changedAt
- **messages**: id, senderId, receiverId, content, isRead, createdAt
- **trades**: id, userId, tradeType (buy/sell), coinName, duration, profitPercent, betAmount (18,8), status (pending/win/loss), adminDecision (win/loss), resultAmount (18,8), expiresAt, createdAt, resolvedAt
- **platform_settings**: id, key (unique), value — stores global config like min_bet_amount

## Project Structure

```
client/src/
  lib/auth.tsx              - Auth context provider (separate admin/client tokens, 10s balance polling, 401 auto-logout)
  pages/landing.tsx         - Sushi Pro branded landing page (dark theme)
  pages/dashboard.tsx       - User dashboard with bottom navbar, multi-coin balances, service grid, market charts, trade with coin selection + real-time CoinGecko candlestick chart, profile dropdown, settings modal, chat dialog
  pages/login.tsx           - User login page (blocks admin accounts)
  pages/signup.tsx          - User signup page
  pages/forgot-password.tsx - Password reset flow
  pages/recharge.tsx        - Coin listing for recharge
  pages/recharge-detail.tsx - Coin wallet address + networks detail
  pages/admin.tsx           - Admin login + panel (dashboard, users with per-coin balance management, messages, trades with coin info, wallets with network input, settings)

server/
  auth.ts                   - JWT middleware, password hashing
  db.ts                     - Database connection
  routes.ts                 - All API endpoints (auth, balances, transfers, exchange-rate, trades, admin)
  seed.ts                   - Database seeding (admin user + wallet data)
  storage.ts                - Database storage layer (includes per-coin balance, transfer, trade methods)

shared/
  schema.ts                 - Drizzle schema (8 tables) + Zod validation schemas + types
```

## Routes

- `/` - Landing page (redirects to /dashboard if logged in)
- `/dashboard` - User dashboard (redirects admin to /admin)
- `/login` - User login (blocks admin accounts)
- `/signup` - User signup
- `/forgot-password` - Password reset
- `/recharge` - Coin listing for recharge
- `/recharge/:coin` - Coin detail with wallet address + networks
- `/admin` - Admin login + admin dashboard (redirects regular users to /dashboard)

## API Endpoints

- POST /api/auth/signup, /api/auth/login - returns user with balances array
- GET /api/auth/me - returns user with balances array
- PUT /api/auth/change-username, /api/auth/change-password, /api/auth/change-email
- GET /api/balances - get current user's all coin balances
- GET /api/exchange-rate?from=X&to=Y - get real-time rate + fee between two coins
- POST /api/transfers - swap coins (fromCoin, toCoin, amount) with CoinGecko rates + network fees
- GET /api/wallets, /api/wallets/:coin
- PUT /api/admin/wallets/:coin (admin only)
- GET /api/admin/wallet-logs (admin only)
- GET /api/admin/users (admin only - list non-admin users with balances)
- GET /api/admin/pending-users (admin only - list users with pending accountStatus)
- PUT /api/admin/users/:id/approve (admin only - approve pending user)
- DELETE /api/admin/users/:id/reject (admin only - reject and delete pending user)
- PUT /api/admin/users/balance (admin only - set user per-coin balance: userId, coinName, balance)
- POST /api/messages/send, GET /api/messages/my-conversation
- GET /api/messages/conversation/:userId, GET /api/admin/conversations
- POST /api/payment-verification (multipart form: screenshots[], coinName, amount?, transactionNote? — sends email to admin)
- POST /api/trades (create trade with coinName - deducts per-coin balance)
- GET /api/trades/active (get user's current/latest trade)
- GET /api/admin/trades (admin - list pending trades with coin info)
- PUT /api/admin/trades/:id/decide (admin - set win/loss decision)

## Admin Credentials (seeded)
- Email: admin@cryptoapp.com
- Password: admin123

## Environment Variables
- DATABASE_URL - PostgreSQL connection string
- SESSION_SECRET - JWT signing secret (required)
- ADMIN_EMAIL - Admin email for receiving payment verification screenshots
- SMTP_HOST - SMTP server host (e.g. smtp.hostinger.com)
- SMTP_PORT - SMTP port (465 for SSL, 587 for TLS)
- SMTP_USER - SMTP authentication username/email
- SMTP_PASS - SMTP authentication password
