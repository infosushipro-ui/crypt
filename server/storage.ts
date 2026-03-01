import { eq } from "drizzle-orm";
import { db } from "./db";
import { users, wallets, walletChangeLogs } from "@shared/schema";
import type { User, Wallet, WalletChangeLog, InsertUser } from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserPassword(id: number, password: string): Promise<void>;
  updateUsername(id: number, username: string): Promise<void>;
  setResetToken(id: number, token: string, expiry: Date): Promise<void>;
  getUserByResetToken(token: string): Promise<User | undefined>;
  clearResetToken(id: number): Promise<void>;

  getAllWallets(): Promise<Wallet[]>;
  getWalletByCoin(coinName: string): Promise<Wallet | undefined>;
  updateWallet(coinName: string, walletAddress: string, networks: string[]): Promise<Wallet>;
  createWallet(coinName: string, walletAddress: string, networks: string[]): Promise<Wallet>;

  getWalletChangeLogs(): Promise<WalletChangeLog[]>;
  createWalletChangeLog(coinName: string, oldAddress: string, newAddress: string): Promise<WalletChangeLog>;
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

  async getAllWallets(): Promise<Wallet[]> {
    return db.select().from(wallets);
  }

  async getWalletByCoin(coinName: string): Promise<Wallet | undefined> {
    const [wallet] = await db.select().from(wallets).where(eq(wallets.coinName, coinName));
    return wallet;
  }

  async updateWallet(coinName: string, walletAddress: string, networks: string[]): Promise<Wallet> {
    const [wallet] = await db
      .update(wallets)
      .set({ walletAddress, networks, updatedAt: new Date() })
      .where(eq(wallets.coinName, coinName))
      .returning();
    return wallet;
  }

  async createWallet(coinName: string, walletAddress: string, networks: string[]): Promise<Wallet> {
    const [wallet] = await db
      .insert(wallets)
      .values({ coinName, walletAddress, networks })
      .returning();
    return wallet;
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
}

export const storage = new DatabaseStorage();
