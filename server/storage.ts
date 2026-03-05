import { eq, and, or, desc, sql, lt } from "drizzle-orm";
import { db } from "./db";
import { users, wallets, walletChangeLogs, messages, trades, userBalances, transferLogs, platformSettings, kycRequests } from "@shared/schema";
import type { User, Wallet, WalletChangeLog, InsertUser, Message, Trade, UserBalance, TransferLog, PlatformSetting, KycRequest } from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserPassword(id: number, password: string): Promise<void>;
  updateUsername(id: number, username: string): Promise<void>;
  updateEmail(id: number, email: string): Promise<void>;
  setResetToken(id: number, token: string, expiry: Date): Promise<void>;
  getUserByResetToken(token: string): Promise<User | undefined>;
  clearResetToken(id: number): Promise<void>;

  getAllWallets(): Promise<Wallet[]>;
  getWalletByCoin(coinName: string): Promise<Wallet | undefined>;
  updateWallet(coinName: string, walletAddress: string, networks: string[]): Promise<Wallet>;
  createWallet(coinName: string, walletAddress: string, networks: string[]): Promise<Wallet>;

  getWalletChangeLogs(): Promise<WalletChangeLog[]>;
  createWalletChangeLog(coinName: string, oldAddress: string, newAddress: string): Promise<WalletChangeLog>;

  updateBalance(id: number, balance: string): Promise<void>;

  getUserBalances(userId: number): Promise<UserBalance[]>;
  getUserBalance(userId: number, coinName: string): Promise<UserBalance | undefined>;
  setUserBalance(userId: number, coinName: string, balance: string): Promise<UserBalance>;
  initUserBalances(userId: number): Promise<void>;
  createTransferLog(userId: number, fromCoin: string, toCoin: string, fromAmount: string, toAmount: string, rate: string, fee: string): Promise<TransferLog>;

  sendMessage(senderId: number, receiverId: number, content: string): Promise<Message>;
  getConversation(userId1: number, userId2: number): Promise<Message[]>;
  getAdminUser(): Promise<User | undefined>;
  getUserConversationsForAdmin(adminId: number): Promise<{ userId: number; username: string; unreadCount: number; lastMessage: string; lastMessageAt: Date | null }[]>;
  markMessagesAsRead(senderId: number, receiverId: number): Promise<void>;
  getAllUsers(): Promise<User[]>;

  createTrade(userId: number, tradeType: string, coinName: string, duration: number, profitPercent: number, betAmount: string, expiresAt: Date): Promise<Trade>;
  getTradeById(id: number): Promise<Trade | undefined>;
  getActiveTradeForUser(userId: number): Promise<Trade | undefined>;
  getPendingTradesForAdmin(): Promise<Trade[]>;
  decideTrade(tradeId: number, decision: string): Promise<Trade>;
  updateTradeProfitPercent(tradeId: number, profitPercent: number): Promise<void>;
  resolveTrade(tradeId: number, status: string, resultAmount: string): Promise<Trade>;
  autoExpireTrades(): Promise<Trade[]>;

  getPlatformSetting(key: string): Promise<string | undefined>;
  setPlatformSetting(key: string, value: string): Promise<void>;
  getUnreadCountForUser(userId: number): Promise<number>;

  getKycByUserId(userId: number): Promise<KycRequest | undefined>;
  submitKyc(userId: number, data: { fullName: string; cnic: string; dateOfBirth: string; address: string; phone: string }): Promise<KycRequest>;
  getAllKycRequests(): Promise<(KycRequest & { username: string; email: string })[]>;
  reviewKyc(kycId: number, status: string, adminNote?: string): Promise<KycRequest>;

  getPendingUsers(): Promise<User[]>;
  approveUser(userId: number): Promise<void>;
  deleteUser(userId: number): Promise<void>;
  getTradesForUser(userId: number): Promise<Trade[]>;
  getTradeStatsForUser(userId: number): Promise<{ totalTrades: number; totalWins: number; totalLosses: number; totalProfit: string; totalLoss: string }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserPassword(id: number, password: string): Promise<void> {
    await db.update(users).set({ password }).where(eq(users.id, id));
  }

  async updateUsername(id: number, username: string): Promise<void> {
    await db.update(users).set({ username }).where(eq(users.id, id));
  }

  async updateEmail(id: number, email: string): Promise<void> {
    await db.update(users).set({ email }).where(eq(users.id, id));
  }

  async setResetToken(id: number, token: string, expiry: Date): Promise<void> {
    await db.update(users).set({ resetToken: token, resetTokenExpiry: expiry }).where(eq(users.id, id));
  }

  async getUserByResetToken(token: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.resetToken, token));
    return user;
  }

  async clearResetToken(id: number): Promise<void> {
    await db.update(users).set({ resetToken: null, resetTokenExpiry: null }).where(eq(users.id, id));
  }

  async updateBalance(id: number, balance: string): Promise<void> {
    await db.update(users).set({ balance }).where(eq(users.id, id));
  }

  async getUserBalances(userId: number): Promise<UserBalance[]> {
    return db.select().from(userBalances).where(eq(userBalances.userId, userId));
  }

  async getUserBalance(userId: number, coinName: string): Promise<UserBalance | undefined> {
    const [bal] = await db.select().from(userBalances).where(and(eq(userBalances.userId, userId), eq(userBalances.coinName, coinName)));
    return bal;
  }

  async setUserBalance(userId: number, coinName: string, balance: string): Promise<UserBalance> {
    const existing = await this.getUserBalance(userId, coinName);
    if (existing) {
      const [updated] = await db.update(userBalances).set({ balance }).where(and(eq(userBalances.userId, userId), eq(userBalances.coinName, coinName))).returning();
      return updated;
    } else {
      const [created] = await db.insert(userBalances).values({ userId, coinName, balance }).returning();
      return created;
    }
  }

  async initUserBalances(userId: number): Promise<void> {
    const coins = ["BTC", "ETH", "USDT", "USDC", "DOGE"];
    const existing = await this.getUserBalances(userId);
    const existingCoins = new Set(existing.map(b => b.coinName));
    for (const coin of coins) {
      if (!existingCoins.has(coin)) {
        await db.insert(userBalances).values({ userId, coinName: coin, balance: "0" });
      }
    }
  }

  async createTransferLog(userId: number, fromCoin: string, toCoin: string, fromAmount: string, toAmount: string, rate: string, fee: string): Promise<TransferLog> {
    const [log] = await db.insert(transferLogs).values({ userId, fromCoin, toCoin, fromAmount, toAmount, rate, fee }).returning();
    return log;
  }

  async getAllWallets(): Promise<Wallet[]> {
    return db.select().from(wallets);
  }

  async getWalletByCoin(coinName: string): Promise<Wallet | undefined> {
    const [wallet] = await db.select().from(wallets).where(eq(wallets.coinName, coinName));
    return wallet;
  }

  async updateWallet(coinName: string, walletAddress: string, networks: string[]): Promise<Wallet> {
    try {
      const [wallet] = await db
        .update(wallets)
        .set({ walletAddress, networks, updatedAt: new Date() })
        .where(eq(wallets.coinName, coinName))
        .returning();
      return wallet;
    } catch (err: any) {
      if (err.message && err.message.includes("invalid input syntax")) {
        const [wallet] = await db.execute(sql`UPDATE wallets SET wallet_address = ${walletAddress}, networks = ${JSON.stringify(networks)}::jsonb, updated_at = NOW() WHERE coin_name = ${coinName} RETURNING *`);
        return wallet as unknown as Wallet;
      }
      throw err;
    }
  }

  async createWallet(coinName: string, walletAddress: string, networks: string[]): Promise<Wallet> {
    try {
      const [wallet] = await db
        .insert(wallets)
        .values({ coinName, walletAddress, networks })
        .returning();
      return wallet;
    } catch (err: any) {
      if (err.message && err.message.includes("invalid input syntax")) {
        const [wallet] = await db.execute(sql`INSERT INTO wallets (coin_name, wallet_address, networks) VALUES (${coinName}, ${walletAddress}, ${JSON.stringify(networks)}::jsonb) RETURNING *`);
        return wallet as unknown as Wallet;
      }
      throw err;
    }
  }

  async getWalletChangeLogs(): Promise<WalletChangeLog[]> {
    return db.select().from(walletChangeLogs).orderBy(walletChangeLogs.changedAt);
  }

  async createWalletChangeLog(coinName: string, oldAddress: string, newAddress: string): Promise<WalletChangeLog> {
    const [log] = await db
      .insert(walletChangeLogs)
      .values({ coinName, oldAddress, newAddress })
      .returning();
    return log;
  }

  async sendMessage(senderId: number, receiverId: number, content: string): Promise<Message> {
    const [msg] = await db.insert(messages).values({ senderId, receiverId, content }).returning();
    return msg;
  }

  async getConversation(userId1: number, userId2: number): Promise<Message[]> {
    return db
      .select()
      .from(messages)
      .where(
        or(
          and(eq(messages.senderId, userId1), eq(messages.receiverId, userId2)),
          and(eq(messages.senderId, userId2), eq(messages.receiverId, userId1))
        )
      )
      .orderBy(messages.createdAt);
  }

  async getAdminUser(): Promise<User | undefined> {
    const [admin] = await db.select().from(users).where(eq(users.role, "admin"));
    return admin;
  }

  async getUserConversationsForAdmin(adminId: number): Promise<{ userId: number; username: string; unreadCount: number; lastMessage: string; lastMessageAt: Date | null }[]> {
    const allMessages = await db
      .select()
      .from(messages)
      .where(or(eq(messages.senderId, adminId), eq(messages.receiverId, adminId)))
      .orderBy(desc(messages.createdAt));

    const userMap = new Map<number, { lastMessage: string; lastMessageAt: Date | null; unreadCount: number }>();

    for (const msg of allMessages) {
      const otherUserId = msg.senderId === adminId ? msg.receiverId : msg.senderId;
      if (!userMap.has(otherUserId)) {
        userMap.set(otherUserId, { lastMessage: msg.content, lastMessageAt: msg.createdAt, unreadCount: 0 });
      }
      if (msg.senderId !== adminId && !msg.isRead) {
        const entry = userMap.get(otherUserId)!;
        entry.unreadCount++;
      }
    }

    const result: { userId: number; username: string; unreadCount: number; lastMessage: string; lastMessageAt: Date | null }[] = [];
    for (const [userId, data] of userMap) {
      const user = await this.getUser(userId);
      if (user) {
        result.push({ userId, username: user.username, unreadCount: data.unreadCount, lastMessage: data.lastMessage, lastMessageAt: data.lastMessageAt });
      }
    }

    return result.sort((a, b) => {
      const aTime = a.lastMessageAt ? a.lastMessageAt.getTime() : 0;
      const bTime = b.lastMessageAt ? b.lastMessageAt.getTime() : 0;
      return bTime - aTime;
    });
  }

  async markMessagesAsRead(senderId: number, receiverId: number): Promise<void> {
    await db
      .update(messages)
      .set({ isRead: true })
      .where(and(eq(messages.senderId, senderId), eq(messages.receiverId, receiverId), eq(messages.isRead, false)));
  }

  async getAllUsers(): Promise<User[]> {
    return db.select().from(users);
  }

  async createTrade(userId: number, tradeType: string, coinName: string, duration: number, profitPercent: number, betAmount: string, expiresAt: Date): Promise<Trade> {
    const [trade] = await db.insert(trades).values({ userId, tradeType, coinName, duration, profitPercent, betAmount, expiresAt }).returning();
    return trade;
  }

  async getTradeById(id: number): Promise<Trade | undefined> {
    const [trade] = await db.select().from(trades).where(eq(trades.id, id));
    return trade;
  }

  async getActiveTradeForUser(userId: number): Promise<Trade | undefined> {
    const [trade] = await db.select().from(trades).where(eq(trades.userId, userId)).orderBy(desc(trades.createdAt)).limit(1);
    return trade;
  }

  async getPendingTradesForAdmin(): Promise<Trade[]> {
    return db.select().from(trades).where(eq(trades.status, "pending")).orderBy(desc(trades.createdAt));
  }

  async decideTrade(tradeId: number, decision: string): Promise<Trade> {
    const [trade] = await db.update(trades).set({ adminDecision: decision }).where(eq(trades.id, tradeId)).returning();
    return trade;
  }

  async updateTradeProfitPercent(tradeId: number, profitPercent: number): Promise<void> {
    await db.update(trades).set({ profitPercent }).where(eq(trades.id, tradeId));
  }

  async resolveTrade(tradeId: number, status: string, resultAmount: string): Promise<Trade> {
    const [trade] = await db.update(trades).set({ status, resultAmount, resolvedAt: new Date() }).where(eq(trades.id, tradeId)).returning();
    return trade;
  }

  async autoExpireTrades(): Promise<Trade[]> {
    const expired = await db.select().from(trades).where(and(eq(trades.status, "pending"), lt(trades.expiresAt, new Date())));
    return expired;
  }

  async getPlatformSetting(key: string): Promise<string | undefined> {
    const [setting] = await db.select().from(platformSettings).where(eq(platformSettings.key, key));
    return setting?.value;
  }

  async setPlatformSetting(key: string, value: string): Promise<void> {
    const existing = await this.getPlatformSetting(key);
    if (existing !== undefined) {
      await db.update(platformSettings).set({ value }).where(eq(platformSettings.key, key));
    } else {
      await db.insert(platformSettings).values({ key, value });
    }
  }

  async getUnreadCountForUser(userId: number): Promise<number> {
    const admin = await this.getAdminUser();
    if (!admin) return 0;
    const unread = await db.select().from(messages).where(
      and(eq(messages.senderId, admin.id), eq(messages.receiverId, userId), eq(messages.isRead, false))
    );
    return unread.length;
  }

  async getKycByUserId(userId: number): Promise<KycRequest | undefined> {
    const [kyc] = await db.select().from(kycRequests).where(eq(kycRequests.userId, userId)).orderBy(desc(kycRequests.createdAt)).limit(1);
    return kyc;
  }

  async submitKyc(userId: number, data: { fullName: string; cnic: string; dateOfBirth: string; address: string; phone: string }): Promise<KycRequest> {
    const existing = await this.getKycByUserId(userId);
    if (existing && existing.status === "pending") {
      throw new Error("You already have a pending KYC request");
    }
    if (existing && existing.status === "verified") {
      throw new Error("Your KYC is already verified");
    }
    if (existing) {
      await db.delete(kycRequests).where(eq(kycRequests.id, existing.id));
    }
    const [kyc] = await db.insert(kycRequests).values({
      userId,
      fullName: data.fullName,
      cnic: data.cnic,
      dateOfBirth: data.dateOfBirth,
      address: data.address,
      phone: data.phone,
      status: "pending",
    }).returning();
    return kyc;
  }

  async getAllKycRequests(): Promise<(KycRequest & { username: string; email: string })[]> {
    const allKyc = await db.select().from(kycRequests).orderBy(desc(kycRequests.createdAt));
    const result = [];
    for (const kyc of allKyc) {
      const user = await this.getUser(kyc.userId);
      result.push({
        ...kyc,
        username: user?.username || "Unknown",
        email: user?.email || "Unknown",
      });
    }
    return result;
  }

  async reviewKyc(kycId: number, status: string, adminNote?: string): Promise<KycRequest> {
    const [kyc] = await db.update(kycRequests).set({
      status,
      adminNote: adminNote || null,
      reviewedAt: new Date(),
    }).where(eq(kycRequests.id, kycId)).returning();
    return kyc;
  }

  async getPendingUsers(): Promise<User[]> {
    return db.select().from(users).where(eq(users.accountStatus, "pending"));
  }

  async approveUser(userId: number): Promise<void> {
    await db.update(users).set({ accountStatus: "approved" }).where(eq(users.id, userId));
  }

  async deleteUser(userId: number): Promise<void> {
    await db.delete(userBalances).where(eq(userBalances.userId, userId));
    await db.delete(transferLogs).where(eq(transferLogs.userId, userId));
    await db.delete(trades).where(eq(trades.userId, userId));
    await db.delete(messages).where(or(eq(messages.senderId, userId), eq(messages.receiverId, userId)));
    await db.delete(kycRequests).where(eq(kycRequests.userId, userId));
    await db.delete(users).where(eq(users.id, userId));
  }

  async getTradesForUser(userId: number): Promise<Trade[]> {
    return db.select().from(trades).where(eq(trades.userId, userId)).orderBy(desc(trades.createdAt));
  }

  async getTradeStatsForUser(userId: number): Promise<{ totalTrades: number; totalWins: number; totalLosses: number; totalProfit: string; totalLoss: string }> {
    const allTrades = await db.select().from(trades).where(eq(trades.userId, userId));
    const resolved = allTrades.filter(t => t.status === "win" || t.status === "loss");
    const wins = resolved.filter(t => t.status === "win");
    const losses = resolved.filter(t => t.status === "loss");
    let totalProfit = 0;
    let totalLoss = 0;
    for (const t of resolved) {
      const ra = parseFloat(t.resultAmount || "0");
      if (ra > 0) totalProfit += ra;
      else if (ra < 0) totalLoss += Math.abs(ra);
    }
    return {
      totalTrades: resolved.length,
      totalWins: wins.length,
      totalLosses: losses.length,
      totalProfit: totalProfit.toFixed(8),
      totalLoss: totalLoss.toFixed(8),
    };
  }
}

export const storage = new DatabaseStorage();
