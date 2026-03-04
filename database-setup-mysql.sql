-- 1. Users table
-- account_status: 'pending' (default for new signups), 'approved' (admin approved), deleted on reject
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  balance DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  account_status TEXT NOT NULL DEFAULT 'pending',
  reset_token TEXT,
  reset_token_expiry TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Wallets table
CREATE TABLE IF NOT EXISTS wallets (
  id SERIAL PRIMARY KEY,
  coin_name TEXT NOT NULL UNIQUE,
  wallet_address TEXT NOT NULL,
  networks TEXT[] NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Wallet change logs table
CREATE TABLE IF NOT EXISTS wallet_change_logs (
  id SERIAL PRIMARY KEY,
  coin_name TEXT NOT NULL,
  old_address TEXT NOT NULL,
  new_address TEXT NOT NULL,
  changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Messages table
CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  sender_id INT NOT NULL,
  receiver_id INT NOT NULL,
  content TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. User balances table (multi-coin)
CREATE TABLE IF NOT EXISTS user_balances (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  coin_name TEXT NOT NULL,
  balance DECIMAL(18, 8) NOT NULL DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 6. Transfer logs table
CREATE TABLE IF NOT EXISTS transfer_logs (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  from_coin TEXT NOT NULL,
  to_coin TEXT NOT NULL,
  from_amount DECIMAL(18, 8) NOT NULL,
  to_amount DECIMAL(18, 8) NOT NULL,
  rate DECIMAL(18, 8) NOT NULL,
  fee DECIMAL(18, 8) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 7. Trades table
-- Trade durations: 30s, 60s, 90s, 120s, 180s, 240s, 360s, 480s
-- Profit percentages: 20%, 25%, 30%, 35%, 40%, 45%, 50%, 55%
-- Default outcome is LOSS unless admin explicitly sets admin_decision to 'win'
-- Timer is exact: server sets expires_at = NOW() + duration seconds
-- Auto-expire runs every 1 second to resolve expired trades immediately
CREATE TABLE IF NOT EXISTS trades (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  trade_type TEXT NOT NULL,
  coin_name TEXT NOT NULL DEFAULT 'USDT',
  duration INT NOT NULL,
  profit_percent INT NOT NULL,
  bet_amount DECIMAL(18, 8) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  admin_decision TEXT,
  result_amount DECIMAL(18, 8),
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 8. Platform settings table
CREATE TABLE IF NOT EXISTS platform_settings (
  id SERIAL PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  value TEXT NOT NULL
);

-- 9. KYC requests table
CREATE TABLE IF NOT EXISTS kyc_requests (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  full_name TEXT NOT NULL,
  cnic TEXT NOT NULL,
  date_of_birth TEXT NOT NULL,
  address TEXT NOT NULL,
  phone TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  admin_note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 10. Seed admin user (password: admin123, account_status: approved)
INSERT INTO users (username, email, password, role, balance, account_status)
VALUES (
  'admin',
  'admin@cryptoapp.com',
  '$2b$10$xdUnTo/YffYA9fwv9gd9VOe2vaim20iZC1ry2YXZNWv85aCaTgbtu',
  'admin',
  0.00,
  'approved'
)
ON CONFLICT (username) DO NOTHING;

-- 11. Seed wallet addresses
INSERT INTO wallets (coin_name, wallet_address, networks) VALUES
  ('BTC', 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh', ARRAY['Bitcoin Network']),
  ('ETH', '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18', ARRAY['ERC-20']),
  ('USDT', '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18', ARRAY['ERC-20', 'TRC-20', 'BEP-20']),
  ('USDC', '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18', ARRAY['ERC-20']),
  ('DOGE', 'D7Y55g3e8sFq7LPvGfn8dWq5G5bJFQ2vRe', ARRAY['Dogecoin Network'])
ON CONFLICT (coin_name) DO NOTHING;

-- 12. Seed default platform settings
INSERT INTO platform_settings (key, value) VALUES
  ('min_bet_amount', '1')
ON CONFLICT (key) DO NOTHING;
