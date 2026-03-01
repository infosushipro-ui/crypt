import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, serial, integer, boolean, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("user"),
  balance: numeric("balance", { precision: 12, scale: 2 }).notNull().default("0"),
  resetToken: text("reset_token"),
  resetTokenExpiry: timestamp("reset_token_expiry"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const wallets = pgTable("wallets", {
  id: serial("id").primaryKey(),
  coinName: text("coin_name").notNull().unique(),
  walletAddress: text("wallet_address").notNull(),
  networks: text("networks").array().notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const walletChangeLogs = pgTable("wallet_change_logs", {
  id: serial("id").primaryKey(),
  coinName: text("coin_name").notNull(),
  oldAddress: text("old_address").notNull(),
  newAddress: text("new_address").notNull(),
  changedAt: timestamp("changed_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  senderId: integer("sender_id").notNull(),
  receiverId: integer("receiver_id").notNull(),
  content: text("content").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const trades = pgTable("trades", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  tradeType: text("trade_type").notNull(),
  duration: integer("duration").notNull(),
  profitPercent: integer("profit_percent").notNull(),
  betAmount: numeric("bet_amount", { precision: 12, scale: 2 }).notNull(),
  status: text("status").notNull().default("pending"),
  adminDecision: text("admin_decision"),
  resultAmount: numeric("result_amount", { precision: 12, scale: 2 }),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  resetToken: true,
  resetTokenExpiry: true,
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const signupSchema = z.object({
  username: z.string().min(3).max(50),
  email: z.string().email(),
  password: z.string().min(6),
});

export const updateWalletSchema = z.object({
  walletAddress: z.string().min(1),
  networks: z.array(z.string()).min(1),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(6),
  newPassword: z.string().min(6),
});

export const changeUsernameSchema = z.object({
  newUsername: z.string().min(3).max(50),
});

export const changeEmailSchema = z.object({
  newEmail: z.string().email(),
  currentPassword: z.string().min(6),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string(),
  newPassword: z.string().min(6),
});

export const sendMessageSchema = z.object({
  content: z.string().min(1).max(2000),
});

export const updateBalanceSchema = z.object({
  userId: z.number().int().positive(),
  balance: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format"),
});

export const createTradeSchema = z.object({
  tradeType: z.enum(["buy", "sell"]),
  duration: z.number().int().refine((v) => [30, 60, 90, 120, 180, 240, 360, 480].includes(v), "Invalid duration"),
  betAmount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format"),
});

export const adminDecideTradeSchema = z.object({
  decision: z.enum(["win", "loss"]),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Wallet = typeof wallets.$inferSelect;
export type WalletChangeLog = typeof walletChangeLogs.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type Trade = typeof trades.$inferSelect;
