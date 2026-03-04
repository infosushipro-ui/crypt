import { storage } from "./storage";
import { hashPassword } from "./auth";

export async function seedDatabase() {
  const existingWallets = await storage.getAllWallets();
  if (existingWallets.length === 0) {
    await storage.createWallet("BTC", "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh", ["Bitcoin Network"]);
    await storage.createWallet("ETH", "0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18", ["ERC-20"]);
    await storage.createWallet("USDT", "0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18", ["ERC-20", "TRC-20", "BEP-20"]);
    await storage.createWallet("USDC", "0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18", ["ERC-20"]);
    await storage.createWallet("DOGE", "D7Y55g3e8sFq7LPvGfn8dWq5G5bJFQ2vRe", ["Dogecoin Network"]);
  }

  const existingAdmin = await storage.getUserByEmail("admin@cryptoapp.com");
  if (!existingAdmin) {
    const hashedPassword = await hashPassword("admin123");
    const admin = await storage.createUser({
      username: "admin",
      email: "admin@cryptoapp.com",
      password: hashedPassword,
      role: "admin",
    });
    await storage.approveUser(admin.id);
  } else if (existingAdmin.accountStatus !== "approved") {
    await storage.approveUser(existingAdmin.id);
  }
}
