# KRYPTX - Crypto Research Platform

A mobile-first PERN stack crypto research application with JWT authentication, role-based access control, wallet management, user balance system, and customer support chat.

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI, Wouter, TanStack Query
- **Backend**: Express.js, Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **Auth**: JWT (jsonwebtoken) + bcryptjs password hashing

## Features

- Dark-themed KRYPTX branded UI (mobile-first)
- User signup/login with JWT authentication
- Role-based access control (user / admin)
- User dashboard with balance card, service grid, and bottom navigation
- Research pages for 5 coins: BTC, ETH, USDT, USDC, DOGE
- Wallet address management (admin-controlled)
- Customer support chat between users and admin
- Admin panel with user management, balance setting, message center
- Account settings (change username, password, email)
- Forgot/reset password flow

## Environment Variables (.env)

Create a `.env` file in the project root with the following variables:

```env
# PostgreSQL database connection string
DATABASE_URL=postgresql://username:password@localhost:5432/kryptx

# Secret key used for signing JWT tokens (use any strong random string)
SESSION_SECRET=your_secret_key_here
```

### How to generate a strong SESSION_SECRET

You can generate a random secret using Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### DATABASE_URL format

```
postgresql://USERNAME:PASSWORD@HOST:PORT/DATABASE_NAME
```

Example for local PostgreSQL:
```
postgresql://postgres:mypassword@localhost:5432/kryptx
```

## Database Setup

### Option 1: Automatic (recommended)

The app automatically creates tables and seeds data on first run using Drizzle ORM.

```bash
npm install
npm run db:push
npm run dev
```

### Option 2: Manual with PostgreSQL

```bash
createdb kryptx
psql -U your_username -d kryptx -f database-setup.sql
```

### Option 3: Manual with MySQL

See `database-setup-mysql.sql` for the MySQL equivalent commands.

## Database Tables

| Table | Description |
|-------|-------------|
| `users` | User accounts with username, email, hashed password, role, balance |
| `wallets` | Coin wallet addresses (BTC, ETH, USDT, USDC, DOGE) with supported networks |
| `wallet_change_logs` | History of wallet address changes |
| `messages` | Customer support chat messages between users and admin |

## Default Admin Credentials

After setup, an admin account is automatically seeded:

- **Email**: admin@cryptoapp.com
- **Password**: admin123

## Running Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/SultanMehmoodRubnawaz/Crypto-Saud.git
   cd Crypto-Saud
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create your `.env` file (see Environment Variables section above)

4. Set up the database:
   ```bash
   npm run db:push
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

6. Open `http://localhost:5000` in your browser

## API Endpoints

### Auth
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login (returns JWT token)
- `GET /api/auth/me` - Get current user info
- `PUT /api/auth/change-username` - Change username
- `PUT /api/auth/change-password` - Change password
- `PUT /api/auth/change-email` - Change email
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password with token

### Wallets
- `GET /api/wallets` - Get all wallet addresses
- `GET /api/wallets/:coin` - Get wallet for specific coin

### Messages (Customer Support)
- `POST /api/messages/send` - Send a message
- `GET /api/messages/my-conversation` - Get user's chat history

### Admin Only
- `GET /api/admin/users` - List all users
- `PUT /api/admin/users/balance` - Set a user's balance
- `PUT /api/admin/wallets/:coin` - Update wallet address
- `GET /api/admin/wallet-logs` - View wallet change history
- `GET /api/admin/conversations` - View all user conversations
- `GET /api/messages/conversation/:userId` - View specific user's chat

## App Routes

| Route | Description |
|-------|-------------|
| `/` | Landing page |
| `/login` | User login (blocks admin accounts) |
| `/signup` | User registration |
| `/dashboard` | User dashboard |
| `/research` | Coin listing |
| `/research/:coin` | Coin detail with wallet address |
| `/forgot-password` | Password reset |
| `/admin` | Admin login and panel |

## Project Structure

```
client/src/
  lib/auth.tsx              - Auth context provider
  pages/landing.tsx         - Landing page
  pages/dashboard.tsx       - User dashboard
  pages/login.tsx           - User login
  pages/signup.tsx          - User signup
  pages/admin.tsx           - Admin panel
  pages/research.tsx        - Coin listing
  pages/coin-detail.tsx     - Coin details
  pages/forgot-password.tsx - Password reset

server/
  auth.ts                   - JWT middleware
  db.ts                     - Database connection
  routes.ts                 - API endpoints
  seed.ts                   - Database seeding
  storage.ts                - Storage layer

shared/
  schema.ts                 - Drizzle schema + Zod validation
```
