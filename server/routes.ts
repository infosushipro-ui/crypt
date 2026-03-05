import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { authenticateToken, requireAdmin, generateToken, hashPassword, comparePassword, requireApprovedFactory } from "./auth";
import { loginSchema, signupSchema, updateWalletSchema, changePasswordSchema, changeUsernameSchema, changeEmailSchema, forgotPasswordSchema, resetPasswordSchema, sendMessageSchema, updateBalanceSchema, createTradeSchema, adminDecideTradeSchema, transferSchema, updatePlatformSettingSchema, submitKycSchema, reviewKycSchema } from "@shared/schema";
import { seedDatabase } from "./seed";
import crypto from "crypto";
import multer from "multer";
import nodemailer from "nodemailer";
import path from "path";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await seedDatabase();

  const requireApproved = requireApprovedFactory((id) => storage.getUser(id));

  app.post("/api/auth/signup", async (req, res) => {
    try {
      const parsed = signupSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.errors[0].message });
      }

      const { username, email, password } = parsed.data;

      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already registered" });
      }

      const existingUsername = await storage.getUserByUsername(username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already taken" });
      }

      const hashedPassword = await hashPassword(password);
      const user = await storage.createUser({
        username,
        email,
        password: hashedPassword,
        role: "user",
      });

      await storage.initUserBalances(user.id);

      const token = generateToken(user.id, user.role);
      const balances = await storage.getUserBalances(user.id);
      return res.json({ token, user: { id: user.id, username: user.username, email: user.email, role: user.role, balance: user.balance, accountStatus: user.accountStatus, balances } });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.errors[0].message });
      }

      const { email, password } = parsed.data;
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const valid = await comparePassword(password, user.password);
      if (!valid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      await storage.initUserBalances(user.id);
      const token = generateToken(user.id, user.role);
      const balances = await storage.getUserBalances(user.id);
      return res.json({ token, user: { id: user.id, username: user.username, email: user.email, role: user.role, balance: user.balance, accountStatus: user.accountStatus, balances } });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req, res) => {
    try {
      const user = await storage.getUser(req.user!.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      await storage.initUserBalances(user.id);
      const balances = await storage.getUserBalances(user.id);
      return res.json({ id: user.id, username: user.username, email: user.email, role: user.role, balance: user.balance, accountStatus: user.accountStatus, balances });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const parsed = forgotPasswordSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.errors[0].message });
      }

      const user = await storage.getUserByEmail(parsed.data.email);
      if (!user) {
        return res.json({ message: "If that email exists, a reset link has been generated" });
      }

      const token = crypto.randomBytes(32).toString("hex");
      const expiry = new Date(Date.now() + 3600000);
      await storage.setResetToken(user.id, token, expiry);

      return res.json({ message: "If that email exists, a reset link has been generated", resetToken: token });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/auth/reset-password", async (req, res) => {
    try {
      const parsed = resetPasswordSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.errors[0].message });
      }

      const user = await storage.getUserByResetToken(parsed.data.token);
      if (!user || !user.resetTokenExpiry || user.resetTokenExpiry < new Date()) {
        return res.status(400).json({ message: "Invalid or expired reset token" });
      }

      const hashedPassword = await hashPassword(parsed.data.newPassword);
      await storage.updateUserPassword(user.id, hashedPassword);
      await storage.clearResetToken(user.id);

      return res.json({ message: "Password reset successfully" });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/auth/change-password", authenticateToken, requireApproved, async (req, res) => {
    try {
      const parsed = changePasswordSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.errors[0].message });
      }

      const user = await storage.getUser(req.user!.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const valid = await comparePassword(parsed.data.currentPassword, user.password);
      if (!valid) {
        return res.status(401).json({ message: "Current password is incorrect" });
      }

      const hashedPassword = await hashPassword(parsed.data.newPassword);
      await storage.updateUserPassword(user.id, hashedPassword);

      return res.json({ message: "Password changed successfully" });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/auth/change-username", authenticateToken, requireApproved, async (req, res) => {
    try {
      const parsed = changeUsernameSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.errors[0].message });
      }

      const existing = await storage.getUserByUsername(parsed.data.newUsername);
      if (existing) {
        return res.status(400).json({ message: "Username already taken" });
      }

      await storage.updateUsername(req.user!.userId, parsed.data.newUsername);
      const user = await storage.getUser(req.user!.userId);

      return res.json({ message: "Username changed successfully", user: { id: user!.id, username: user!.username, email: user!.email, role: user!.role, balance: user!.balance } });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/auth/change-email", authenticateToken, requireApproved, async (req, res) => {
    try {
      const parsed = changeEmailSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.errors[0].message });
      }

      const user = await storage.getUser(req.user!.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const valid = await comparePassword(parsed.data.currentPassword, user.password);
      if (!valid) {
        return res.status(401).json({ message: "Current password is incorrect" });
      }

      const existingEmail = await storage.getUserByEmail(parsed.data.newEmail);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already in use" });
      }

      await storage.updateEmail(user.id, parsed.data.newEmail);
      const updated = await storage.getUser(user.id);

      return res.json({ message: "Email changed successfully", user: { id: updated!.id, username: updated!.username, email: updated!.email, role: updated!.role, balance: updated!.balance } });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/wallets", async (_req, res) => {
    try {
      const allWallets = await storage.getAllWallets();
      return res.json(allWallets);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/wallets/:coin", async (req, res) => {
    try {
      const wallet = await storage.getWalletByCoin(req.params.coin.toUpperCase());
      if (!wallet) {
        return res.status(404).json({ message: "Coin not found" });
      }
      return res.json(wallet);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/wallets/:coin", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const parsed = updateWalletSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.errors[0].message });
      }

      const coinName = req.params.coin.toUpperCase();
      const existing = await storage.getWalletByCoin(coinName);
      if (!existing) {
        return res.status(404).json({ message: "Coin not found" });
      }

      if (existing.walletAddress !== parsed.data.walletAddress) {
        await storage.createWalletChangeLog(coinName, existing.walletAddress, parsed.data.walletAddress);
      }

      const wallet = await storage.updateWallet(coinName, parsed.data.walletAddress, parsed.data.networks);
      return res.json(wallet);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/wallet-logs", authenticateToken, requireAdmin, async (_req, res) => {
    try {
      const logs = await storage.getWalletChangeLogs();
      return res.json(logs);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      const allowed = [".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp"];
      const ext = path.extname(file.originalname).toLowerCase();
      if (allowed.includes(ext)) {
        cb(null, true);
      } else {
        cb(new Error("Only image files are allowed (jpg, png, gif, webp, bmp)"));
      }
    },
  });

  const VALID_COINS = ["BTC", "ETH", "USDT", "USDC", "DOGE"];

  app.post("/api/payment-verification", authenticateToken, requireApproved, (req, res, next) => {
    upload.array("screenshots", 5)(req, res, (err) => {
      if (err) {
        const msg = err instanceof multer.MulterError
          ? (err.code === "LIMIT_FILE_SIZE" ? "File too large. Maximum 10MB per file." : err.message)
          : err.message || "File upload failed";
        return res.status(400).json({ message: msg });
      }
      next();
    });
  }, async (req, res) => {
    try {
      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        return res.status(400).json({ message: "Please upload at least one screenshot" });
      }

      const { coinName, amount, transactionNote } = req.body;
      if (!coinName || !VALID_COINS.includes(coinName.toUpperCase())) {
        return res.status(400).json({ message: "Invalid coin. Supported: " + VALID_COINS.join(", ") });
      }

      const user = await storage.getUser(req.user!.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const smtpHost = process.env.SMTP_HOST;
      const smtpPort = parseInt(process.env.SMTP_PORT || "465");
      const smtpUser = process.env.SMTP_USER;
      const smtpPass = process.env.SMTP_PASS;
      const adminEmail = process.env.ADMIN_EMAIL;

      if (!smtpHost || !smtpUser || !smtpPass || !adminEmail) {
        return res.status(500).json({ message: "Email service is not configured. Please contact support." });
      }

      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

      const attachments = files.map((file, i) => ({
        filename: `payment_proof_${i + 1}${path.extname(file.originalname)}`,
        content: file.buffer,
        contentType: file.mimetype,
      }));

      const safeCoin = esc(coinName);
      const safeUsername = esc(user.username);
      const safeEmail = esc(user.email);
      const safeAmount = amount ? esc(String(amount)) : "";
      const safeNote = transactionNote ? esc(String(transactionNote)) : "";

      await transporter.sendMail({
        from: `"Sushi Pro" <${smtpUser}>`,
        to: adminEmail,
        subject: `Payment Verification - ${safeCoin} - ${safeUsername}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a1628; color: #fff; padding: 24px; border-radius: 12px;">
            <h2 style="color: #22d3ee; margin-bottom: 20px;">Payment Verification Request</h2>
            <table style="width: 100%; border-collapse: collapse;">
              <tr><td style="padding: 8px 0; color: #8899aa;">User</td><td style="padding: 8px 0; font-weight: bold;">${safeUsername} (${safeEmail})</td></tr>
              <tr><td style="padding: 8px 0; color: #8899aa;">User ID</td><td style="padding: 8px 0;">${user.id}</td></tr>
              <tr><td style="padding: 8px 0; color: #8899aa;">Coin</td><td style="padding: 8px 0; font-weight: bold;">${safeCoin}</td></tr>
              ${safeAmount ? `<tr><td style="padding: 8px 0; color: #8899aa;">Amount</td><td style="padding: 8px 0;">${safeAmount} ${safeCoin}</td></tr>` : ""}
              ${safeNote ? `<tr><td style="padding: 8px 0; color: #8899aa;">Note</td><td style="padding: 8px 0;">${safeNote}</td></tr>` : ""}
              <tr><td style="padding: 8px 0; color: #8899aa;">Screenshots</td><td style="padding: 8px 0;">${files.length} file(s) attached</td></tr>
              <tr><td style="padding: 8px 0; color: #8899aa;">Date</td><td style="padding: 8px 0;">${new Date().toLocaleString()}</td></tr>
            </table>
            <p style="margin-top: 20px; color: #8899aa; font-size: 12px;">This is an automated email from Sushi Pro platform.</p>
          </div>
        `,
        attachments,
      });

      return res.json({ message: "Payment verification submitted successfully. Admin will review your payment." });
    } catch (error: any) {
      console.error("Payment verification email error:", error.message);
      return res.status(500).json({ message: "Failed to send verification. Please try again or contact support." });
    }
  });

  app.post("/api/messages/send", authenticateToken, requireApproved, async (req, res) => {
    try {
      const parsed = sendMessageSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.errors[0].message });
      }

      const admin = await storage.getAdminUser();
      if (!admin) {
        return res.status(500).json({ message: "No admin available" });
      }

      const senderId = req.user!.userId;
      const receiverId = senderId === admin.id ? Number(req.body.receiverId) : admin.id;

      const msg = await storage.sendMessage(senderId, receiverId, parsed.data.content);
      return res.json(msg);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/messages/conversation/:userId", authenticateToken, requireApproved, async (req, res) => {
    try {
      const currentUserId = req.user!.userId;
      const otherUserId = Number(req.params.userId);
      const conv = await storage.getConversation(currentUserId, otherUserId);
      await storage.markMessagesAsRead(otherUserId, currentUserId);
      return res.json(conv);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/messages/my-conversation", authenticateToken, requireApproved, async (req, res) => {
    try {
      const admin = await storage.getAdminUser();
      if (!admin) {
        return res.status(500).json({ message: "No admin available" });
      }
      const conv = await storage.getConversation(req.user!.userId, admin.id);
      await storage.markMessagesAsRead(admin.id, req.user!.userId);
      return res.json({ messages: conv, adminId: admin.id });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/messages/unread-count", authenticateToken, requireApproved, async (req, res) => {
    try {
      const count = await storage.getUnreadCountForUser(req.user!.userId);
      return res.json({ count });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/conversations", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const conversations = await storage.getUserConversationsForAdmin(req.user!.userId);
      return res.json(conversations);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/users", authenticateToken, requireAdmin, async (_req, res) => {
    try {
      const allUsers = await storage.getAllUsers();
      const safeUsers = await Promise.all(
        allUsers
          .filter((u) => u.role !== "admin")
          .map(async (u) => {
            await storage.initUserBalances(u.id);
            const balances = await storage.getUserBalances(u.id);
            return { id: u.id, username: u.username, email: u.email, balance: u.balance, balances, createdAt: u.createdAt };
          })
      );
      return res.json(safeUsers);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/user-history", authenticateToken, requireAdmin, async (_req, res) => {
    try {
      const allUsers = await storage.getAllUsers();
      const usersWithStats = await Promise.all(
        allUsers
          .filter((u) => u.role !== "admin")
          .map(async (u) => {
            await storage.initUserBalances(u.id);
            const balances = await storage.getUserBalances(u.id);
            const stats = await storage.getTradeStatsForUser(u.id);
            return {
              id: u.id,
              username: u.username,
              email: u.email,
              balance: u.balance,
              balances,
              createdAt: u.createdAt,
              ...stats,
            };
          })
      );
      return res.json(usersWithStats);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/user-history/:id/trades", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const userId = Number(req.params.id);
      const user = await storage.getUser(userId);
      if (!user) return res.status(404).json({ message: "User not found" });
      const userTrades = await storage.getTradesForUser(userId);
      const stats = await storage.getTradeStatsForUser(userId);
      return res.json({
        user: { id: user.id, username: user.username, email: user.email },
        trades: userTrades,
        stats,
      });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/pending-users", authenticateToken, requireAdmin, async (_req, res) => {
    try {
      const pending = await storage.getPendingUsers();
      const safeUsers = pending.map((u) => ({
        id: u.id,
        username: u.username,
        email: u.email,
        createdAt: u.createdAt,
      }));
      return res.json(safeUsers);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/users/:id/approve", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const userId = Number(req.params.id);
      const user = await storage.getUser(userId);
      if (!user) return res.status(404).json({ message: "User not found" });
      if (user.role === "admin") return res.status(400).json({ message: "Cannot modify admin" });
      if (user.accountStatus !== "pending") return res.status(400).json({ message: "User is not pending approval" });
      await storage.approveUser(userId);
      return res.json({ message: "User approved" });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/admin/users/:id/reject", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const userId = Number(req.params.id);
      const user = await storage.getUser(userId);
      if (!user) return res.status(404).json({ message: "User not found" });
      if (user.role === "admin") return res.status(400).json({ message: "Cannot delete admin" });
      if (user.accountStatus !== "pending") return res.status(400).json({ message: "User is not pending" });
      await storage.deleteUser(userId);
      return res.json({ message: "User rejected and removed" });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/admin/users/:id", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const userId = Number(req.params.id);
      const user = await storage.getUser(userId);
      if (!user) return res.status(404).json({ message: "User not found" });
      if (user.role === "admin") return res.status(400).json({ message: "Cannot delete admin users" });
      await storage.deleteUser(userId);
      return res.json({ message: `User "${user.username}" and all related data deleted successfully` });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/users/balance", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const parsed = updateBalanceSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.errors[0].message });
      }

      const user = await storage.getUser(parsed.data.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (user.role === "admin") {
        return res.status(400).json({ message: "Cannot modify admin balance" });
      }

      await storage.setUserBalance(parsed.data.userId, parsed.data.coinName, parsed.data.balance);
      return res.json({ message: "Balance updated successfully" });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/balances", authenticateToken, requireApproved, async (req, res) => {
    try {
      await storage.initUserBalances(req.user!.userId);
      const balances = await storage.getUserBalances(req.user!.userId);
      return res.json(balances);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  const COINGECKO_IDS: Record<string, string> = {
    BTC: "bitcoin", ETH: "ethereum", USDT: "tether", USDC: "usd-coin", DOGE: "dogecoin",
  };

  const NETWORK_FEES: Record<string, number> = {
    BTC: 0.0005, ETH: 0.005, USDT: 1, USDC: 1, DOGE: 2,
  };

  let priceCache: { data: Record<string, { usd: number }>; ts: number } = { data: {}, ts: 0 };
  const PRICE_CACHE_TTL = 15000;

  async function fetchAllPrices(): Promise<Record<string, { usd: number }>> {
    if (Date.now() - priceCache.ts < PRICE_CACHE_TTL && Object.keys(priceCache.data).length > 0) {
      return priceCache.data;
    }
    const ids = Object.values(COINGECKO_IDS).join(",");
    const response = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`);
    if (!response.ok) {
      if (Object.keys(priceCache.data).length > 0) return priceCache.data;
      throw new Error("Unable to fetch exchange rates");
    }
    const data = await response.json() as Record<string, { usd: number }>;
    priceCache = { data, ts: Date.now() };
    return data;
  }

  app.get("/api/exchange-rate", authenticateToken, requireApproved, async (req, res) => {
    try {
      const from = (req.query.from as string || "").toUpperCase();
      const to = (req.query.to as string || "").toUpperCase();
      if (!COINGECKO_IDS[from] || !COINGECKO_IDS[to]) {
        return res.status(400).json({ message: "Invalid coin" });
      }
      const data = await fetchAllPrices();
      const fromUsd = data[COINGECKO_IDS[from]]?.usd || 0;
      const toUsd = data[COINGECKO_IDS[to]]?.usd || 0;
      if (!fromUsd || !toUsd) {
        return res.status(500).json({ message: "Unable to fetch exchange rates" });
      }
      const rate = fromUsd / toUsd;
      const fee = NETWORK_FEES[from] || 0;
      return res.json({ from, to, rate, fromUsd, toUsd, fee, feeCoin: from });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/transfers", authenticateToken, requireApproved, async (req, res) => {
    try {
      const parsed = transferSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.errors[0].message });
      }

      const { fromCoin, toCoin, amount } = parsed.data;
      if (fromCoin === toCoin) {
        return res.status(400).json({ message: "Cannot transfer to the same coin" });
      }

      const userId = req.user!.userId;
      await storage.initUserBalances(userId);
      const fromBalance = await storage.getUserBalance(userId, fromCoin);
      const fromBal = parseFloat(fromBalance?.balance || "0");
      const sendAmount = parseFloat(amount);

      if (sendAmount <= 0) return res.status(400).json({ message: "Amount must be greater than 0" });

      const fee = NETWORK_FEES[fromCoin] || 0;
      const totalDeduction = sendAmount + fee;
      if (totalDeduction > fromBal) {
        return res.status(400).json({ message: `Insufficient ${fromCoin} balance. Need ${totalDeduction} (${sendAmount} + ${fee} fee) but have ${fromBal}` });
      }

      const data = await fetchAllPrices();
      const fromUsd = data[COINGECKO_IDS[fromCoin]]?.usd;
      const toUsd = data[COINGECKO_IDS[toCoin]]?.usd;

      if (fromUsd && sendAmount * fromUsd < 10) {
        return res.status(400).json({ message: `Minimum swap amount is $10 USDT equivalent. Current value: $${(sendAmount * fromUsd).toFixed(2)}` });
      }
      if (!fromUsd || !toUsd) {
        return res.status(500).json({ message: "Unable to fetch exchange rates" });
      }

      const rate = fromUsd / toUsd;
      const receiveAmount = sendAmount * rate;

      const newFromBal = (fromBal - totalDeduction).toFixed(8);
      const toBalance = await storage.getUserBalance(userId, toCoin);
      const toBal = parseFloat(toBalance?.balance || "0");
      const newToBal = (toBal + receiveAmount).toFixed(8);

      await storage.setUserBalance(userId, fromCoin, newFromBal);
      await storage.setUserBalance(userId, toCoin, newToBal);
      await storage.createTransferLog(userId, fromCoin, toCoin, sendAmount.toFixed(8), receiveAmount.toFixed(8), rate.toFixed(8), fee.toFixed(8));

      const balances = await storage.getUserBalances(userId);
      return res.json({ message: "Transfer successful", fromCoin, toCoin, sent: sendAmount, received: receiveAmount, fee, rate, balances });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  const DURATION_PROFIT: Record<number, number> = {
    30: 20, 60: 25, 90: 30, 120: 35, 180: 40, 240: 45, 360: 50, 480: 55,
  };

  async function resolveTradeWithBalance(trade: any, outcome: "win" | "loss") {
    if (trade.status !== "pending") return trade;
    const bet = parseFloat(trade.betAmount);
    const pct = Math.max(0, Math.min(100, trade.profitPercent));
    const profitLoss = (bet * pct) / 100;
    const coin = trade.coinName || "USDT";
    const coinBal = await storage.getUserBalance(trade.userId, coin);
    const currentBal = parseFloat(coinBal?.balance || "0");

    if (outcome === "win") {
      const resolved = await storage.resolveTrade(trade.id, "win", profitLoss.toFixed(8));
      const newBal = (currentBal + bet + profitLoss).toFixed(8);
      await storage.setUserBalance(trade.userId, coin, newBal);
      return resolved;
    } else {
      const lossAmount = profitLoss;
      const refund = bet - lossAmount;
      const resolved = await storage.resolveTrade(trade.id, "loss", (-lossAmount).toFixed(8));
      if (refund > 0) {
        const newBal = (currentBal + refund).toFixed(8);
        await storage.setUserBalance(trade.userId, coin, newBal);
      }
      return resolved;
    }
  }

  app.post("/api/trades", authenticateToken, requireApproved, async (req, res) => {
    try {
      const parsed = createTradeSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.errors[0].message });
      }

      const userId = req.user!.userId;
      const { tradeType, coinName, duration, betAmount } = parsed.data;

      const existing = await storage.getActiveTradeForUser(userId);
      if (existing && existing.status === "pending") {
        return res.status(400).json({ message: "You already have an active trade" });
      }

      const bet = parseFloat(betAmount);
      if (bet <= 0) return res.status(400).json({ message: "Bet amount must be greater than 0" });

      const minBetSetting = await storage.getPlatformSetting("min_bet_amount");
      const minBet = parseFloat(minBetSetting || "1");
      if (bet < minBet) return res.status(400).json({ message: `Minimum bet amount is ${minBet}` });

      await storage.initUserBalances(userId);
      const coinBal = await storage.getUserBalance(userId, coinName);
      const balance = parseFloat(coinBal?.balance || "0");
      if (bet > balance) return res.status(400).json({ message: `Insufficient ${coinName} balance` });

      const profitPercent = DURATION_PROFIT[duration];
      if (!profitPercent) return res.status(400).json({ message: "Invalid duration" });

      const newBal = (balance - bet).toFixed(8);
      await storage.setUserBalance(userId, coinName, newBal);

      const expiresAt = new Date(Date.now() + duration * 1000);
      const trade = await storage.createTrade(userId, tradeType, coinName, duration, profitPercent, betAmount, expiresAt);

      return res.json(trade);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/trades/active", authenticateToken, requireApproved, async (req, res) => {
    try {
      const trade = await storage.getActiveTradeForUser(req.user!.userId);
      if (!trade) return res.json(null);

      if (trade.status !== "pending") {
        return res.json(trade);
      }

      if (new Date() >= trade.expiresAt) {
        if (trade.adminDecision === "win") {
          const resolved = await resolveTradeWithBalance(trade, "win");
          return res.json(resolved);
        } else {
          const resolved = await resolveTradeWithBalance(trade, "loss");
          return res.json(resolved);
        }
      }

      return res.json(trade);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/trades", authenticateToken, requireAdmin, async (_req, res) => {
    try {
      const pendingTrades = await storage.getPendingTradesForAdmin();
      const tradesWithUser = await Promise.all(
        pendingTrades.map(async (trade) => {
          const user = await storage.getUser(trade.userId);
          return { ...trade, username: user?.username || "Unknown" };
        })
      );
      return res.json(tradesWithUser);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/trades/:id/decide", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const tradeId = Number(req.params.id);
      const parsed = adminDecideTradeSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.errors[0].message });
      }

      const trade = await storage.getTradeById(tradeId);
      if (!trade) return res.status(404).json({ message: "Trade not found" });
      if (trade.status !== "pending") return res.status(400).json({ message: "Trade already resolved" });

      if (parsed.data.profitPercent) {
        await storage.updateTradeProfitPercent(tradeId, parsed.data.profitPercent);
      }

      const updated = await storage.decideTrade(tradeId, parsed.data.decision);
      return res.json(updated);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/settings", authenticateToken, requireAdmin, async (_req, res) => {
    try {
      const minBet = await storage.getPlatformSetting("min_bet_amount") || "1";
      return res.json({ min_bet_amount: minBet });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/settings", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const parsed = updatePlatformSettingSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.errors[0].message });
      }
      await storage.setPlatformSetting(parsed.data.key, parsed.data.value);
      return res.json({ message: "Setting updated" });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/settings/min-bet", async (_req, res) => {
    try {
      const minBet = await storage.getPlatformSetting("min_bet_amount") || "1";
      return res.json({ minBet });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  // KYC Routes
  app.get("/api/kyc", authenticateToken, requireApproved, async (req, res) => {
    try {
      const kyc = await storage.getKycByUserId(req.user!.userId);
      res.json(kyc || null);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.post("/api/kyc", authenticateToken, requireApproved, async (req, res) => {
    try {
      const parsed = submitKycSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.errors[0].message });
      }
      const kyc = await storage.submitKyc(req.user!.userId, parsed.data);
      res.json(kyc);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.get("/api/admin/kyc", authenticateToken, requireAdmin, async (_req, res) => {
    try {
      const requests = await storage.getAllKycRequests();
      res.json(requests);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.put("/api/admin/kyc/:id", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const kycId = parseInt(req.params.id);
      const parsed = reviewKycSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.errors[0].message });
      }
      const kyc = await storage.reviewKyc(kycId, parsed.data.status, parsed.data.adminNote);
      res.json(kyc);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  setInterval(async () => {
    try {
      const expired = await storage.autoExpireTrades();
      for (const trade of expired) {
        if (trade.adminDecision === "win") {
          await resolveTradeWithBalance(trade, "win");
        } else {
          await resolveTradeWithBalance(trade, "loss");
        }
      }
    } catch {}
  }, 1000);

  return httpServer;
}
