import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { authenticateToken, requireAdmin, generateToken, hashPassword, comparePassword } from "./auth";
import { loginSchema, signupSchema, updateWalletSchema, changePasswordSchema, changeUsernameSchema, changeEmailSchema, forgotPasswordSchema, resetPasswordSchema, sendMessageSchema, updateBalanceSchema } from "@shared/schema";
import { seedDatabase } from "./seed";
import crypto from "crypto";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await seedDatabase();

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

      const token = generateToken(user.id, user.role);
      return res.json({ token, user: { id: user.id, username: user.username, email: user.email, role: user.role, balance: user.balance } });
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

      const token = generateToken(user.id, user.role);
      return res.json({ token, user: { id: user.id, username: user.username, email: user.email, role: user.role, balance: user.balance } });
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
      return res.json({ id: user.id, username: user.username, email: user.email, role: user.role, balance: user.balance });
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

  app.put("/api/auth/change-password", authenticateToken, async (req, res) => {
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

  app.put("/api/auth/change-username", authenticateToken, async (req, res) => {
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

  app.put("/api/auth/change-email", authenticateToken, async (req, res) => {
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

  app.post("/api/messages/send", authenticateToken, async (req, res) => {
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

  app.get("/api/messages/conversation/:userId", authenticateToken, async (req, res) => {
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

  app.get("/api/messages/my-conversation", authenticateToken, async (req, res) => {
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
      const safeUsers = allUsers
        .filter((u) => u.role !== "admin")
        .map((u) => ({ id: u.id, username: u.username, email: u.email, balance: u.balance, createdAt: u.createdAt }));
      return res.json(safeUsers);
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

      await storage.updateBalance(parsed.data.userId, parsed.data.balance);
      return res.json({ message: "Balance updated successfully" });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  return httpServer;
}
