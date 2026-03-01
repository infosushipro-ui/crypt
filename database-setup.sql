-- KRYPTX Database Setup (PostgreSQL)
-- Run this file to create all tables in a local PostgreSQL database
-- Usage: psql -U your_username -d your_database -f database-setup.sql

-- 1. Users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  balance NUMERIC(12, 2) NOT NULL DEFAULT 0,
  reset_token TEXT,
  reset_token_expiry TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 2. Wallets table
CREATE TABLE IF NOT EXISTS wallets (
  id SERIAL PRIMARY KEY,
  coin_name TEXT NOT NULL UNIQUE,
  wallet_address TEXT NOT NULL,
  networks TEXT[] NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 3. Wallet change logs table
CREATE TABLE IF NOT EXISTS wallet_change_logs (
  id SERIAL PRIMARY KEY,
  coin_name TEXT NOT NULL,
  old_address TEXT NOT NULL,
  new_address TEXT NOT NULL,
  changed_at TIMESTAMP DEFAULT NOW()
);

-- 4. Messages table (customer support chat)
CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  sender_id INTEGER NOT NULL,
  receiver_id INTEGER NOT NULL,
  content TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 5. Trades table (trading/betting game)
CREATE TABLE IF NOT EXISTS trades (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  trade_type TEXT NOT NULL,
  duration INTEGER NOT NULL,
  profit_percent INTEGER NOT NULL,
  bet_amount NUMERIC(12, 2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  admin_decision TEXT,
  result_amount NUMERIC(12, 2),
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  resolved_at TIMESTAMP
);

-- 6. Seed admin user (password: admin123, hashed with bcryptjs)
INSERT INTO users (username, email, password, role, balance)
VALUES (
  'admin',
  'admin@cryptoapp.com',
  '$2b$10$xdUnTo/YffYA9fwv9gd9VOe2vaim20iZC1ry2YXZNWv85aCaTgbtu',
  'admin',
  0
) ON CONFLICT (email) DO NOTHING;

-- 7. Seed wallet addresses
INSERT INTO wallets (coin_name, wallet_address, networks) VALUES
  ('BTC', 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh', ARRAY['Bitcoin Network']),
  ('ETH', '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18', ARRAY['ERC-20']),
  ('USDT', '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18', ARRAY['ERC-20', 'TRC-20', 'BEP-20']),
  ('USDC', '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18', ARRAY['ERC-20']),
  ('DOGE', 'D7Y55g3e8sFq7LPvGfn8dWq5G5bJFQ2vRe', ARRAY['Dogecoin Network'])
ON CONFLICT (coin_name) DO NOTHING;
