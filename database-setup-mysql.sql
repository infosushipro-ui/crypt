-- KRYPTX Database Setup (MySQL)
-- Run this file to create all tables in a local MySQL database
-- Usage: mysql -u your_username -p your_database < database-setup-mysql.sql

-- 1. Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'user',
  balance DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  reset_token TEXT,
  reset_token_expiry DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Wallets table
CREATE TABLE IF NOT EXISTS wallets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  coin_name VARCHAR(50) NOT NULL UNIQUE,
  wallet_address TEXT NOT NULL,
  networks JSON NOT NULL,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. Wallet change logs table
CREATE TABLE IF NOT EXISTS wallet_change_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  coin_name VARCHAR(50) NOT NULL,
  old_address TEXT NOT NULL,
  new_address TEXT NOT NULL,
  changed_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 4. Messages table (customer support chat)
CREATE TABLE IF NOT EXISTS messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sender_id INT NOT NULL,
  receiver_id INT NOT NULL,
  content TEXT NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 5. Trades table (trading/betting game)
CREATE TABLE IF NOT EXISTS trades (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  trade_type VARCHAR(50) NOT NULL,
  duration INT NOT NULL,
  profit_percent INT NOT NULL,
  bet_amount DECIMAL(12, 2) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  admin_decision VARCHAR(50),
  result_amount DECIMAL(12, 2),
  expires_at DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  resolved_at DATETIME,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 6. Seed admin user (password: admin123, hashed with bcryptjs)
INSERT IGNORE INTO users (username, email, password, role, balance)
VALUES (
  'admin',
  'admin@cryptoapp.com',
  '$2b$10$xdUnTo/YffYA9fwv9gd9VOe2vaim20iZC1ry2YXZNWv85aCaTgbtu',
  'admin',
  0.00
);

-- 7. Seed wallet addresses
INSERT IGNORE INTO wallets (coin_name, wallet_address, networks) VALUES
  ('BTC', 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh', '["Bitcoin Network"]'),
  ('ETH', '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18', '["ERC-20"]'),
  ('USDT', '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18', '["ERC-20", "TRC-20", "BEP-20"]'),
  ('USDC', '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18', '["ERC-20"]'),
  ('DOGE', 'D7Y55g3e8sFq7LPvGfn8dWq5G5bJFQ2vRe', '["Dogecoin Network"]');
