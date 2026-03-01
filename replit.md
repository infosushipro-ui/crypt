# KRYPTX - Crypto Research Platform

A mobile-first PERN stack crypto research application with JWT authentication, admin panel, and wallet management. Dark-themed KRYPTX branding.

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI, Wouter, TanStack Query
- **Backend**: Express.js, Node.js, JWT (jsonwebtoken), bcryptjs
- **Database**: PostgreSQL with Drizzle ORM
- **Auth**: JWT-based with bcrypt password hashing, role-based (user/admin)

## Features

- Dark-themed KRYPTX branded landing page
- User signup/login with JWT authentication (email + username must be unique)
- Role-based access control (user vs admin)
- User dashboard with bottom sticky navbar (Home, Market, Trade, Asset)
- Research page showing BTC, ETH, USDT, USDC, DOGE coins
- Coin detail pages with wallet addresses and supported networks
- Admin panel at /admin with its own login form and sidebar navigation:
  - Dashboard overview
  - Change username
  - Change password
  - Manage wallet addresses per coin
  - View wallet change history
- Forgot password with token-based reset

## Database Schema

- **users**: id, username, email, password (hashed), role, resetToken, resetTokenExpiry, createdAt
- **wallets**: id, coinName, walletAddress, networks (text array), updatedAt
- **wallet_change_logs**: id, coinName, oldAddress, newAddress, changedAt

## Project Structure

```
client/src/
  lib/auth.tsx            - Auth context provider
  pages/landing.tsx       - KRYPTX branded landing page (dark theme)
  pages/dashboard.tsx     - User dashboard with bottom navbar
  pages/login.tsx         - User login page
  pages/signup.tsx        - User signup page
  pages/forgot-password.tsx - Password reset flow
  pages/research.tsx      - Coin listing page
  pages/coin-detail.tsx   - Individual coin wallet details
  pages/admin.tsx         - Admin login + panel (dashboard, wallets, settings)

server/
  auth.ts                - JWT middleware, password hashing
  db.ts                  - Database connection
  routes.ts              - All API endpoints
  seed.ts                - Database seeding (admin user + wallet data)
  storage.ts             - Database storage layer

shared/
  schema.ts              - Drizzle schema + Zod validation
```

## Routes

- `/` - Landing page (redirects to /dashboard if logged in)
- `/dashboard` - User dashboard with bottom nav (Home, Market, Trade, Asset)
- `/login` - User login
- `/signup` - User signup
- `/forgot-password` - Password reset
- `/research` - Coin listing
- `/research/:coin` - Coin detail
- `/admin` - Admin login + admin dashboard

## Admin Credentials (seeded)
- Email: admin@cryptoapp.com
- Password: admin123

## Environment Variables
- DATABASE_URL - PostgreSQL connection string
- SESSION_SECRET - JWT signing secret (required)
