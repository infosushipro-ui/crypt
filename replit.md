# KRYPTX - Crypto Platform

A mobile-first PERN stack crypto application with JWT authentication, admin panel, wallet management, user balance system, real-time market charts, and customer support chat. Dark-themed KRYPTX branding.

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI, Wouter, TanStack Query
- **Backend**: Express.js, Node.js, JWT (jsonwebtoken), bcryptjs
- **Database**: PostgreSQL with Drizzle ORM
- **Auth**: JWT-based with bcrypt password hashing, role-based (user/admin)
- **Market Data**: CoinGecko free API for real-time prices and OHLC candlestick data

## Features

- Dark-themed KRYPTX branded landing page
- User signup/login with JWT authentication (email + username must be unique)
- Role-based access control: admin can't use client login, clients can't use admin login
- User dashboard with bottom sticky navbar (Home, Market, Trade, Asset)
- User balance displayed on dashboard (admin-managed)
- Service grid: Recharge (links to /recharge coin list), Withdraw, Loan, Smart Contract, NFT, Customer Support
- Profile dropdown with Account Settings (change username, password, email)
- Customer Support chat: users message admin, admin sees conversations with unread badges
- Recharge flow: /recharge shows coin list → /recharge/:coin shows wallet address + supported networks
- Market tab: coin list → click to see real-time price, 24h change, and candlestick chart (1D/7D/30D/90D)
- Admin panel at /admin with sidebar navigation:
  - Dashboard overview
  - Manage Users (view users, set balances)
  - Messages (user conversations with unread notification badges)
  - Change username / Change password
  - Manage wallets: edit address + free-text network input (add/remove any network name)
  - View wallet change history
- Forgot password with token-based reset

## Database Schema

- **users**: id, username, email, password (hashed), role, balance (numeric), resetToken, resetTokenExpiry, createdAt
- **wallets**: id, coinName, walletAddress, networks (text array), updatedAt
- **wallet_change_logs**: id, coinName, oldAddress, newAddress, changedAt
- **messages**: id, senderId, receiverId, content, isRead, createdAt

## Project Structure

```
client/src/
  lib/auth.tsx              - Auth context provider (includes balance in user type)
  pages/landing.tsx         - KRYPTX branded landing page (dark theme)
  pages/dashboard.tsx       - User dashboard with bottom navbar, balance card, service grid, market charts, profile dropdown, settings modal, chat dialog
  pages/login.tsx           - User login page (blocks admin accounts)
  pages/signup.tsx          - User signup page
  pages/forgot-password.tsx - Password reset flow
  pages/recharge.tsx        - Coin listing for recharge
  pages/recharge-detail.tsx - Coin wallet address + networks detail
  pages/admin.tsx           - Admin login + panel (dashboard, users, messages, wallets with network input, settings)

server/
  auth.ts                   - JWT middleware, password hashing
  db.ts                     - Database connection
  routes.ts                 - All API endpoints
  seed.ts                   - Database seeding (admin user + wallet data)
  storage.ts                - Database storage layer

shared/
  schema.ts                 - Drizzle schema + Zod validation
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

- POST /api/auth/signup, /api/auth/login - returns user with balance
- GET /api/auth/me - returns user with balance
- PUT /api/auth/change-username, /api/auth/change-password, /api/auth/change-email
- GET /api/wallets, /api/wallets/:coin
- PUT /api/admin/wallets/:coin (admin only)
- GET /api/admin/wallet-logs (admin only)
- GET /api/admin/users (admin only - list non-admin users)
- PUT /api/admin/users/balance (admin only - set user balance)
- POST /api/messages/send, GET /api/messages/my-conversation
- GET /api/messages/conversation/:userId, GET /api/admin/conversations

## Admin Credentials (seeded)
- Email: admin@cryptoapp.com
- Password: admin123

## Environment Variables
- DATABASE_URL - PostgreSQL connection string
- SESSION_SECRET - JWT signing secret (required)
