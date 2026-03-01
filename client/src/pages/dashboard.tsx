import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useLocation, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Home,
  TrendingUp,
  ArrowLeftRight,
  Wallet,
  Search,
  ChevronRight,
  LogOut,
  Shield,
  ArrowRight,
} from "lucide-react";
import { SiBitcoin, SiEthereum, SiDogecoin, SiTether } from "react-icons/si";
import { CircleDollarSign } from "lucide-react";
import type { Wallet as WalletType } from "@shared/schema";

const COIN_META: Record<string, { icon: any; color: string; label: string }> = {
  BTC: { icon: SiBitcoin, color: "#F7931A", label: "Bitcoin" },
  ETH: { icon: SiEthereum, color: "#627EEA", label: "Ethereum" },
  USDT: { icon: SiTether, color: "#26A17B", label: "Tether" },
  USDC: { icon: CircleDollarSign, color: "#2775CA", label: "USD Coin" },
  DOGE: { icon: SiDogecoin, color: "#C2A633", label: "Dogecoin" },
};

type Tab = "home" | "market" | "trade" | "asset";

const BOTTOM_TABS: { id: Tab; label: string; icon: any }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "market", label: "Market", icon: TrendingUp },
  { id: "trade", label: "Trade", icon: ArrowLeftRight },
  { id: "asset", label: "Asset", icon: Wallet },
];

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<Tab>("home");

  const { data: wallets, isLoading } = useQuery<WalletType[]>({
    queryKey: ["/api/wallets"],
  });

  if (!user) {
    setLocation("/login");
    return null;
  }

  return (
    <div className="min-h-screen bg-[#0a1628] text-white flex flex-col">
      <header className="sticky top-0 z-50 bg-[#0a1628]/90 backdrop-blur-lg border-b border-white/5">
        <div className="flex items-center justify-between gap-2 px-4 py-3 max-w-lg mx-auto">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center">
              <div className="w-4 h-4 rounded-full bg-cyan-400" />
            </div>
            <span className="font-bold text-base tracking-tight">
              KRYPT<span className="text-cyan-400">X</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Avatar className="w-8 h-8" data-testid="avatar-user">
              <AvatarFallback className="bg-cyan-500/20 text-cyan-400 text-xs font-bold">
                {user.username.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-20 max-w-lg mx-auto w-full px-4">
        {activeTab === "home" && (
          <HomeTab user={user} wallets={wallets} isLoading={isLoading} logout={logout} />
        )}
        {activeTab === "market" && (
          <MarketTab wallets={wallets} isLoading={isLoading} />
        )}
        {activeTab === "trade" && <TradeTab />}
        {activeTab === "asset" && <AssetTab user={user} logout={logout} />}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#0d1a2d] border-t border-white/5 safe-area-bottom" data-testid="nav-bottom">
        <div className="flex items-center justify-around max-w-lg mx-auto py-2">
          {BOTTOM_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-lg transition-colors ${
                  isActive ? "text-cyan-400" : "text-[#556677]"
                }`}
                data-testid={`tab-${tab.id}`}
              >
                <tab.icon className="w-5 h-5" />
                <span className="text-[10px] font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function HomeTab({
  user,
  wallets,
  isLoading,
  logout,
}: {
  user: any;
  wallets: WalletType[] | undefined;
  isLoading: boolean;
  logout: () => void;
}) {
  return (
    <div className="py-6 space-y-6">
      <div>
        <p className="text-[#8899aa] text-xs mb-0.5">Welcome back</p>
        <h1 className="text-xl font-bold" data-testid="text-greeting">
          {user.username}
        </h1>
      </div>

      <Link href="/research">
        <div className="relative rounded-2xl bg-gradient-to-br from-cyan-500/20 via-[#111d32] to-[#111d32] border border-cyan-500/10 p-5 cursor-pointer" data-testid="card-research">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold text-base mb-1">Research Coins</h2>
              <p className="text-xs text-[#8899aa] leading-relaxed">
                View wallet addresses and supported networks
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-cyan-400/10 flex items-center justify-center shrink-0">
              <Search className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1 text-cyan-400 text-xs font-medium">
            <span>Start Research</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>
      </Link>

      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-semibold text-[#8899aa] uppercase tracking-wider">
            Quick Access
          </h2>
          <Link href="/research">
            <span className="text-xs text-cyan-400 cursor-pointer" data-testid="link-view-all">View All</span>
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-[#111d32]">
                <Skeleton className="w-9 h-9 rounded-full bg-white/5" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-3.5 w-12 bg-white/5" />
                  <Skeleton className="h-3 w-20 bg-white/5" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {wallets?.slice(0, 3).map((wallet) => {
              const meta = COIN_META[wallet.coinName] || {
                icon: CircleDollarSign,
                color: "#888",
                label: wallet.coinName,
              };
              const Icon = meta.icon;

              return (
                <Link key={wallet.coinName} href={`/research/${wallet.coinName.toLowerCase()}`}>
                  <div
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#111d32] border border-white/5 cursor-pointer"
                    data-testid={`dash-coin-${wallet.coinName}`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${meta.color}20` }}
                      >
                        <Icon className="w-5 h-5" style={{ color: meta.color }} />
                      </div>
                      <div>
                        <p className="font-medium text-sm text-white">{wallet.coinName}</p>
                        <p className="text-[11px] text-[#8899aa]">{meta.label}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {wallet.networks.slice(0, 1).map((net) => (
                        <span key={net} className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-[#8899aa]">
                          {net}
                        </span>
                      ))}
                      <ChevronRight className="w-4 h-4 text-[#556677]" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#111d32] border border-white/5 rounded-xl p-4">
          <Shield className="w-5 h-5 text-cyan-400 mb-2" />
          <p className="text-xs font-medium mb-0.5">Verified</p>
          <p className="text-[10px] text-[#8899aa]">All addresses verified</p>
        </div>
        <div className="bg-[#111d32] border border-white/5 rounded-xl p-4">
          <Wallet className="w-5 h-5 text-cyan-400 mb-2" />
          <p className="text-xs font-medium mb-0.5">{wallets?.length || 0} Coins</p>
          <p className="text-[10px] text-[#8899aa]">Available for research</p>
        </div>
      </div>
    </div>
  );
}

function MarketTab({
  wallets,
  isLoading,
}: {
  wallets: WalletType[] | undefined;
  isLoading: boolean;
}) {
  return (
    <div className="py-6 space-y-4">
      <h2 className="text-lg font-bold">Market</h2>
      <p className="text-sm text-[#8899aa]">All available coins and their network details.</p>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-[#111d32]">
              <Skeleton className="w-10 h-10 rounded-full bg-white/5" />
              <div className="space-y-1.5 flex-1">
                <Skeleton className="h-4 w-16 bg-white/5" />
                <Skeleton className="h-3 w-24 bg-white/5" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {wallets?.map((wallet) => {
            const meta = COIN_META[wallet.coinName] || {
              icon: CircleDollarSign,
              color: "#888",
              label: wallet.coinName,
            };
            const Icon = meta.icon;

            return (
              <Link key={wallet.coinName} href={`/research/${wallet.coinName.toLowerCase()}`}>
                <div
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#111d32] border border-white/5 cursor-pointer"
                  data-testid={`market-coin-${wallet.coinName}`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${meta.color}20` }}
                    >
                      <Icon className="w-5 h-5" style={{ color: meta.color }} />
                    </div>
                    <div>
                      <p className="font-medium text-sm text-white">{wallet.coinName}</p>
                      <p className="text-xs text-[#8899aa]">{meta.label}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex gap-1 flex-wrap justify-end">
                      {wallet.networks.map((net) => (
                        <span
                          key={net}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-[#8899aa]"
                        >
                          {net}
                        </span>
                      ))}
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#556677]" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function TradeTab() {
  return (
    <div className="py-6 space-y-4">
      <h2 className="text-lg font-bold">Trade</h2>
      <div className="flex flex-col items-center justify-center py-16">
        <div className="w-16 h-16 rounded-full bg-cyan-500/10 flex items-center justify-center mb-4">
          <ArrowLeftRight className="w-8 h-8 text-cyan-400" />
        </div>
        <p className="text-sm text-[#8899aa] text-center max-w-[200px]">
          Trading features coming soon. Stay tuned for updates.
        </p>
      </div>
    </div>
  );
}

function AssetTab({ user, logout }: { user: any; logout: () => void }) {
  return (
    <div className="py-6 space-y-6">
      <h2 className="text-lg font-bold">My Account</h2>

      <div className="flex items-center gap-3 p-4 rounded-xl bg-[#111d32] border border-white/5">
        <Avatar className="w-12 h-12">
          <AvatarFallback className="bg-cyan-500/20 text-cyan-400 font-bold text-lg">
            {user.username.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div>
          <p className="font-semibold text-sm" data-testid="text-asset-username">{user.username}</p>
          <p className="text-xs text-[#8899aa]">{user.email}</p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between p-3 rounded-xl bg-[#111d32] border border-white/5">
          <span className="text-sm text-[#8899aa]">Role</span>
          <span className="text-sm font-medium text-white capitalize">{user.role}</span>
        </div>
        <div className="flex items-center justify-between p-3 rounded-xl bg-[#111d32] border border-white/5">
          <span className="text-sm text-[#8899aa]">Email</span>
          <span className="text-sm font-medium text-white">{user.email}</span>
        </div>
      </div>

      <button
        onClick={logout}
        className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium"
        data-testid="button-logout"
      >
        <LogOut className="w-4 h-4" />
        Sign Out
      </button>
    </div>
  );
}
