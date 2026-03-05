import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
  Home,
  TrendingUp,
  ArrowLeft,
  ArrowLeftRight,
  Wallet,
  ChevronRight,
  LogOut,
  Shield,
  Rocket,
  Landmark,
  HandCoins,
  FileCode2,
  Gem,
  Headphones,
  X,
  Send,
  User,
  KeyRound,
  Mail,
  Loader2,
  ChevronDown,
  DollarSign,
  Upload,
  AlertTriangle,
  ShieldCheck,
  Clock,
  XCircle,
  CheckCircle2,
  FileText,
} from "lucide-react";
import { SiBitcoin, SiEthereum, SiDogecoin, SiTether } from "react-icons/si";
import { CircleDollarSign } from "lucide-react";
import type { Wallet as WalletType, Message, Trade, UserBalance, KycRequest } from "@shared/schema";

const COIN_META: Record<string, { icon: any; color: string; label: string }> = {
  BTC: { icon: SiBitcoin, color: "#F7931A", label: "Bitcoin" },
  ETH: { icon: SiEthereum, color: "#627EEA", label: "Ethereum" },
  USDT: { icon: SiTether, color: "#26A17B", label: "Tether" },
  USDC: { icon: CircleDollarSign, color: "#2775CA", label: "USD Coin" },
  DOGE: { icon: SiDogecoin, color: "#C2A633", label: "Dogecoin" },
};

type Tab = "home" | "market" | "trade" | "transfer" | "asset";

const BOTTOM_TABS: { id: Tab; label: string; icon: any }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "market", label: "Market", icon: TrendingUp },
  { id: "trade", label: "Trade", icon: ArrowLeftRight },
  { id: "transfer", label: "Transfer", icon: Upload },
  { id: "asset", label: "Asset", icon: Wallet },
];

export default function DashboardPage() {
  const { user, token, logout, updateUser, refreshUser, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [profileOpen, setProfileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [kycOpen, setKycOpen] = useState(false);

  const { data: wallets, isLoading } = useQuery<WalletType[]>({
    queryKey: ["/api/wallets"],
  });

  useEffect(() => {
    if (!user || user.role === "admin") return;
    const interval = setInterval(() => {
      refreshUser();
    }, 5000);
    return () => clearInterval(interval);
  }, [user, refreshUser]);

  const { data: unreadData } = useQuery<{ count: number }>({
    queryKey: ["/api/messages/unread-count"],
    queryFn: async () => {
      if (!token) return { count: 0 };
      const res = await fetch("/api/messages/unread-count", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return { count: 0 };
      return res.json();
    },
    enabled: !!user && user.role !== "admin",
    refetchInterval: 5000,
  });

  const unreadCount = unreadData?.count || 0;

  const { data: kycData, isLoading: kycLoading } = useQuery<KycRequest | null>({
    queryKey: ["/api/kyc"],
    queryFn: async () => {
      if (!token) return null;
      const res = await fetch("/api/kyc", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!user && user.role !== "admin",
  });

  useEffect(() => {
    if (authLoading) return;
    const hasToken = !!localStorage.getItem("token");
    if (!user && !hasToken) setLocation("/login");
    if (user && user.role === "admin") setLocation("/admin");
  }, [user, authLoading, setLocation]);

  if (authLoading || !user || user.role === "admin") return null;

  if (user.accountStatus !== "approved") {
    return (
      <div className="min-h-screen bg-[#0a1628] text-white flex flex-col items-center justify-center px-6">
        <div className="w-full max-w-md text-center space-y-8">
          <div className="relative mx-auto w-24 h-24">
            <div className="absolute inset-0 rounded-full bg-cyan-500/20 animate-ping" style={{ animationDuration: "2s" }} />
            <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-cyan-500/30 to-blue-600/30 border border-cyan-500/20 flex items-center justify-center">
              <Clock className="w-10 h-10 text-cyan-400" />
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="text-2xl font-bold">
              Account <span className="text-cyan-400">Pending</span>
            </h1>
            <p className="text-[#8899aa] text-sm leading-relaxed">
              Your account is currently under review. Our team will verify and approve your account shortly. You will be able to access all features once approved.
            </p>
          </div>

          <div className="bg-[#111d32] border border-white/5 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center shrink-0">
                <Shield className="w-5 h-5 text-cyan-400" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium">Verification in Progress</p>
                <p className="text-xs text-[#8899aa]">This usually takes a few minutes</p>
              </div>
            </div>
            <div className="h-px bg-white/5" />
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium">Account Created</p>
                <p className="text-xs text-[#8899aa]">Your details have been submitted</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 justify-center text-[#556677]">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-xs">Checking approval status...</span>
          </div>

          <button
            onClick={logout}
            className="text-sm text-red-400 hover:text-red-300 transition-colors"
            data-testid="button-pending-logout"
          >
            <LogOut className="w-4 h-4 inline mr-1.5" />
            Sign Out
          </button>
        </div>
      </div>
    );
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
              Sushi <span className="text-cyan-400">Pro</span>
            </span>
          </div>
          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-1.5"
              data-testid="button-profile"
            >
              <Avatar className="w-8 h-8" data-testid="avatar-user">
                <AvatarFallback className="bg-cyan-500/20 text-cyan-400 text-xs font-bold">
                  {user.username.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <ChevronDown className="w-3 h-3 text-[#8899aa]" />
            </button>

            {profileOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setProfileOpen(false)}
                />
                <div
                  className="absolute right-0 top-full mt-2 w-56 bg-[#111d32] border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden"
                  data-testid="dropdown-profile"
                >
                  <div className="px-4 py-3 border-b border-white/5 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-[#556677]" />
                      <p className="text-sm font-medium" data-testid="text-dropdown-name">{user.username}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Shield className="w-3.5 h-3.5 text-[#556677]" />
                      <p className="text-xs text-[#8899aa]" data-testid="text-dropdown-id">ID: {String(user.id).replace(/[-\s]/g, "").padStart(5, "0").slice(-5)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-[#556677]" />
                      <p className="text-xs text-[#8899aa]" data-testid="text-dropdown-email">{user.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#556677]" />
                      {kycData?.status === "verified" ? (
                        <span className="flex items-center gap-1 text-xs text-green-400" data-testid="status-kyc-verified">
                          <CheckCircle2 className="w-3 h-3" /> Verified
                        </span>
                      ) : kycData?.status === "pending" ? (
                        <span className="flex items-center gap-1 text-xs text-yellow-400" data-testid="status-kyc-pending">
                          <Clock className="w-3 h-3" /> Pending
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-red-400" data-testid="status-kyc-not-verified">
                          <XCircle className="w-3 h-3" /> Not Verified
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="py-1">
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        setSettingsOpen(true);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[#8899aa] hover:bg-white/5 transition-colors"
                      data-testid="button-change-settings"
                    >
                      <KeyRound className="w-4 h-4" />
                      Account Settings
                    </button>
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        setKycOpen(true);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[#8899aa] hover:bg-white/5 transition-colors"
                      data-testid="button-kyc-verification"
                    >
                      <FileText className="w-4 h-4" />
                      KYC Verification
                    </button>
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-white/5 transition-colors"
                      data-testid="button-dropdown-logout"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-20 max-w-lg mx-auto w-full px-4">
        {activeTab === "home" && (
          <HomeTab
            user={user}
            wallets={wallets}
            isLoading={isLoading}
            onOpenChat={() => setChatOpen(true)}
            setActiveTab={setActiveTab}
            unreadCount={unreadCount}
          />
        )}
        {activeTab === "market" && (
          <MarketTab wallets={wallets} isLoading={isLoading} />
        )}
        {activeTab === "trade" && <TradeTab user={user} token={token!} />}
        {activeTab === "transfer" && <TransferTab user={user} token={token!} setActiveTab={setActiveTab} />}
        {activeTab === "asset" && <AssetTab user={user} logout={logout} />}
      </main>

      <nav
        className="fixed bottom-0 left-0 right-0 z-50 bg-[#0d1a2d] border-t border-white/5 safe-area-bottom"
        data-testid="nav-bottom"
      >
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

      {settingsOpen && (
        <SettingsModal
          user={user}
          token={token!}
          updateUser={updateUser}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {kycOpen && (
        <KycModal
          token={token!}
          kycData={kycData || null}
          onClose={() => {
            setKycOpen(false);
            queryClient.invalidateQueries({ queryKey: ["/api/kyc"] });
          }}
        />
      )}

      {chatOpen && (
        <ChatDialog
          user={user}
          token={token!}
          onClose={() => {
            setChatOpen(false);
            queryClient.invalidateQueries({ queryKey: ["/api/messages/unread-count"] });
          }}
        />
      )}
    </div>
  );
}

function HomeTab({
  user,
  wallets,
  isLoading,
  onOpenChat,
  setActiveTab,
  unreadCount,
}: {
  user: any;
  wallets: WalletType[] | undefined;
  isLoading: boolean;
  onOpenChat: () => void;
  setActiveTab: (tab: Tab) => void;
  unreadCount: number;
}) {
  const [, setLocation] = useLocation();

  const SERVICES_ROW1 = [
    { label: "Recharge", icon: Rocket, color: "#F59E0B", action: () => setLocation("/recharge") },
    { label: "Withdraw", icon: Upload, color: "#EF4444", action: () => setActiveTab("transfer") },
    { label: "Loan", icon: HandCoins, color: "#8B5CF6", action: () => setLocation("/loan") },
  ];

  const SERVICES_ROW2 = [
    { label: "Smart Contract", icon: FileCode2, color: "#3B82F6" },
    { label: "NFT", icon: Gem, color: "#EC4899" },
    {
      label: "Customer Support",
      icon: Headphones,
      color: "#06B6D4",
      action: onOpenChat,
      badge: unreadCount,
    },
  ];

  return (
    <div className="py-6 space-y-6">
      <div>
        <p className="text-[#8899aa] text-xs mb-0.5">Welcome back</p>
        <h1 className="text-xl font-bold" data-testid="text-greeting">
          {user.username}
        </h1>
      </div>
      <div
        className="rounded-2xl bg-gradient-to-br from-cyan-500/20 via-[#111d32] to-[#111d32] border border-cyan-500/10 p-5"
        data-testid="card-balance"
      >
        <p className="text-xs text-[#8899aa] mb-2">My Balances</p>
        <div className="space-y-2">
          {(user.balances || []).map((bal: UserBalance) => {
            const meta = COIN_META[bal.coinName];
            if (!meta) return null;
            const Icon = meta.icon;
            const amount = parseFloat(bal.balance || "0");
            return (
              <div key={bal.coinName} className="flex items-center justify-between" data-testid={`balance-${bal.coinName}`}>
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4" style={{ color: meta.color }} />
                  <span className="text-xs text-[#8899aa]">{bal.coinName}</span>
                </div>
                <span className="text-sm font-bold text-white tabular-nums">
                  {amount > 0 ? amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 8 }) : "0.00"}
                </span>
              </div>
            );
          })}
          {(!user.balances || user.balances.length === 0) && (
            <p className="text-xs text-[#556677]">No balances yet</p>
          )}
        </div>
      </div>
      <div>
        <div className="grid grid-cols-3 gap-3 mb-3">
          {SERVICES_ROW1.map((svc) => (
            <button
              key={svc.label}
              onClick={svc.action}
              className="flex flex-col items-center gap-2 py-4 rounded-xl bg-[#111d32] border border-white/5"
              data-testid={`service-${svc.label.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ backgroundColor: `${svc.color}15` }}
              >
                <svc.icon className="w-5 h-5" style={{ color: svc.color }} />
              </div>
              <span className="text-[11px] font-medium text-[#8899aa]">
                {svc.label}
              </span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-3">
          {SERVICES_ROW2.map((svc: any) => (
            <button
              key={svc.label}
              onClick={svc.action}
              className="relative flex flex-col items-center gap-2 py-4 rounded-xl bg-[#111d32] border border-white/5"
              data-testid={`service-${svc.label.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <div
                className="relative w-10 h-10 rounded-full flex items-center justify-center"
                style={{ backgroundColor: `${svc.color}15` }}
              >
                <svc.icon className="w-5 h-5" style={{ color: svc.color }} />
                {svc.badge > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-red-500 text-white text-[9px] font-bold px-1" data-testid="badge-unread-support">
                    {svc.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-medium text-[#8899aa]">
                {svc.label}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#111d32] border border-white/5 rounded-xl p-4">
          <Shield className="w-5 h-5 text-cyan-400 mb-2" />
          <p className="text-xs font-medium mb-0.5">Verified</p>
          <p className="text-[10px] text-[#8899aa]">All addresses verified</p>
        </div>
        <div className="bg-[#111d32] border border-white/5 rounded-xl p-4">
          <Wallet className="w-5 h-5 text-cyan-400 mb-2" />
          <p className="text-xs font-medium mb-0.5">
            {wallets?.length || 0} Coins
          </p>
          <p className="text-[10px] text-[#8899aa]">Available to recharge</p>
        </div>
      </div>
    </div>
  );
}

const COINGECKO_IDS: Record<string, string> = {
  BTC: "bitcoin",
  ETH: "ethereum",
  USDT: "tether",
  USDC: "usd-coin",
  DOGE: "dogecoin",
};

function MarketTab({
  wallets,
  isLoading,
}: {
  wallets: WalletType[] | undefined;
  isLoading: boolean;
}) {
  const [selectedCoin, setSelectedCoin] = useState<string | null>(null);

  if (selectedCoin) {
    return (
      <CoinChartView
        coin={selectedCoin}
        onBack={() => setSelectedCoin(null)}
      />
    );
  }

  return (
    <div className="py-6 space-y-4">
      <h2 className="text-lg font-bold">Market</h2>
      <p className="text-sm text-[#8899aa]">
        Select a coin to view real-time price and chart.
      </p>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-3 rounded-xl bg-[#111d32]"
            >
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
              <button
                key={wallet.coinName}
                onClick={() => setSelectedCoin(wallet.coinName)}
                className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-[#111d32] border border-white/5 cursor-pointer text-left"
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
                    <p className="font-medium text-sm text-white">
                      {wallet.coinName}
                    </p>
                    <p className="text-xs text-[#8899aa]">{meta.label}</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#556677] shrink-0" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CoinChartView({ coin, onBack }: { coin: string; onBack: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const geckoId = COINGECKO_IDS[coin] || coin.toLowerCase();
  const meta = COIN_META[coin] || { icon: CircleDollarSign, color: "#888", label: coin };
  const Icon = meta.icon;
  const [timeRange, setTimeRange] = useState<"1" | "7" | "30" | "90">("7");

  const { data: priceData, isLoading: priceLoading } = useQuery<{ price: number; change24h: number }>({
    queryKey: ["market-price", geckoId],
    queryFn: async () => {
      const res = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${geckoId}&vs_currencies=usd&include_24hr_change=true`
      );
      const data = await res.json();
      return {
        price: data[geckoId]?.usd || 0,
        change24h: data[geckoId]?.usd_24h_change || 0,
      };
    },
    refetchInterval: 30000,
  });

  const { data: ohlcData, isLoading: chartLoading } = useQuery<number[][]>({
    queryKey: ["market-ohlc", geckoId, timeRange],
    queryFn: async () => {
      const res = await fetch(
        `https://api.coingecko.com/api/v3/coins/${geckoId}/ohlc?vs_currency=usd&days=${timeRange}`
      );
      if (!res.ok) return [];
      return res.json();
    },
  });

  useEffect(() => {
    if (!ohlcData || ohlcData.length === 0 || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    const W = rect.width;
    const H = rect.height;

    ctx.clearRect(0, 0, W, H);

    const opens = ohlcData.map((d) => d[1]);
    const highs = ohlcData.map((d) => d[2]);
    const lows = ohlcData.map((d) => d[3]);
    const closes = ohlcData.map((d) => d[4]);

    const allVals = [...highs, ...lows];
    const minVal = Math.min(...allVals);
    const maxVal = Math.max(...allVals);
    const range = maxVal - minVal || 1;

    const padding = { top: 10, bottom: 20, left: 5, right: 5 };
    const chartW = W - padding.left - padding.right;
    const chartH = H - padding.top - padding.bottom;

    const candleCount = ohlcData.length;
    const candleWidth = Math.max(2, (chartW / candleCount) * 0.6);
    const gap = chartW / candleCount;

    const yPos = (val: number) =>
      padding.top + chartH - ((val - minVal) / range) * chartH;

    for (let i = 0; i < candleCount; i++) {
      const x = padding.left + i * gap + gap / 2;
      const open = opens[i];
      const close = closes[i];
      const high = highs[i];
      const low = lows[i];
      const bullish = close >= open;
      const color = bullish ? "#10B981" : "#EF4444";

      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, yPos(high));
      ctx.lineTo(x, yPos(low));
      ctx.stroke();

      const bodyTop = yPos(Math.max(open, close));
      const bodyBottom = yPos(Math.min(open, close));
      const bodyHeight = Math.max(1, bodyBottom - bodyTop);

      ctx.fillStyle = color;
      ctx.fillRect(x - candleWidth / 2, bodyTop, candleWidth, bodyHeight);
    }

    ctx.fillStyle = "#556677";
    ctx.font = "10px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      `$${maxVal.toLocaleString("en-US", { maximumFractionDigits: 2 })}`,
      padding.left,
      padding.top + 10
    );
    ctx.fillText(
      `$${minVal.toLocaleString("en-US", { maximumFractionDigits: 2 })}`,
      padding.left,
      H - padding.bottom + 12
    );
  }, [ohlcData]);

  const isUp = (priceData?.change24h || 0) >= 0;

  return (
    <div className="py-6 space-y-5">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-[#8899aa] text-sm"
        data-testid="button-back-market"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Market
      </button>

      <div className="flex items-center gap-4">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${meta.color}20` }}
        >
          <Icon className="w-7 h-7" style={{ color: meta.color }} />
        </div>
        <div>
          <h2 className="text-xl font-bold" data-testid="text-market-coin-name">{coin}</h2>
          <p className="text-xs text-[#8899aa]">{meta.label}</p>
        </div>
      </div>

      <div className="bg-[#111d32] border border-white/5 rounded-xl p-4" data-testid="card-market-price">
        {priceLoading ? (
          <Skeleton className="h-10 w-40 bg-white/5" />
        ) : (
          <div>
            <p className="text-2xl font-bold text-white" data-testid="text-market-price">
              ${priceData?.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className={`text-sm font-medium mt-1 ${isUp ? "text-emerald-400" : "text-red-400"}`} data-testid="text-market-change">
              {isUp ? "+" : ""}{priceData?.change24h?.toFixed(2)}% (24h)
            </p>
          </div>
        )}
      </div>

      <div className="bg-[#111d32] border border-white/5 rounded-xl p-4 space-y-3" data-testid="card-market-chart">
        <div className="flex items-center justify-between">
          <p className="text-xs text-[#8899aa] font-medium">Candlestick Chart</p>
          <div className="flex gap-1">
            {(["1", "7", "30", "90"] as const).map((d) => (
              <button
                key={d}
                onClick={() => setTimeRange(d)}
                className={`text-[10px] px-2 py-1 rounded-md font-medium transition-colors ${
                  timeRange === d
                    ? "bg-cyan-500/20 text-cyan-400"
                    : "text-[#556677] hover:text-[#8899aa]"
                }`}
                data-testid={`button-range-${d}d`}
              >
                {d}D
              </button>
            ))}
          </div>
        </div>
        {chartLoading ? (
          <Skeleton className="h-48 w-full bg-white/5 rounded-lg" />
        ) : ohlcData && ohlcData.length > 0 ? (
          <canvas
            ref={canvasRef}
            className="w-full h-48"
            style={{ width: "100%", height: "192px" }}
            data-testid="canvas-chart"
          />
        ) : (
          <div className="h-48 flex items-center justify-center">
            <p className="text-xs text-[#556677]">Chart data unavailable</p>
          </div>
        )}
      </div>
    </div>
  );
}

const DURATION_OPTIONS = [
  { seconds: 30, profit: 20 },
  { seconds: 60, profit: 25 },
  { seconds: 90, profit: 30 },
  { seconds: 120, profit: 35 },
  { seconds: 180, profit: 40 },
  { seconds: 240, profit: 45 },
  { seconds: 360, profit: 50 },
  { seconds: 480, profit: 55 },
];

const COINS = ["BTC", "ETH", "USDT", "USDC", "DOGE"] as const;

function TradeLiveChart({ coinName, animate = false }: { coinName: string; animate?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const geckoId = COINGECKO_IDS[coinName] || coinName.toLowerCase();

  const { data: ohlcData } = useQuery<number[][]>({
    queryKey: ["trade-ohlc", geckoId],
    queryFn: async () => {
      const res = await fetch(
        `https://api.coingecko.com/api/v3/coins/${geckoId}/ohlc?vs_currency=usd&days=1`
      );
      if (!res.ok) return [];
      return res.json();
    },
    refetchInterval: animate ? 30000 : false,
  });

  useEffect(() => {
    if (!ohlcData || ohlcData.length === 0 || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const opens = ohlcData.map((d) => d[1]);
    const highs = ohlcData.map((d) => d[2]);
    const lows = ohlcData.map((d) => d[3]);
    const closes = ohlcData.map((d) => d[4]);

    const allVals = [...highs, ...lows];
    const minVal = Math.min(...allVals);
    const maxVal = Math.max(...allVals);
    const range = maxVal - minVal || 1;

    const pad = { top: 10, bottom: 20, left: 5, right: 5 };
    const chartW = w - pad.left - pad.right;
    const chartH = h - pad.top - pad.bottom;
    const candleCount = ohlcData.length;
    const candleWidth = Math.max(2, (chartW / candleCount) * 0.6);
    const gap = chartW / candleCount;

    const yPos = (val: number) => pad.top + chartH - ((val - minVal) / range) * chartH;

    for (let i = 0; i < candleCount; i++) {
      const x = pad.left + i * gap + gap / 2;
      const bullish = closes[i] >= opens[i];
      const color = bullish ? "#10B981" : "#EF4444";

      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, yPos(highs[i]));
      ctx.lineTo(x, yPos(lows[i]));
      ctx.stroke();

      const bodyTop = yPos(Math.max(opens[i], closes[i]));
      const bodyBottom = yPos(Math.min(opens[i], closes[i]));
      const bodyH = Math.max(1, bodyBottom - bodyTop);
      ctx.fillStyle = color;
      ctx.fillRect(x - candleWidth / 2, bodyTop, candleWidth, bodyH);
    }

    ctx.fillStyle = "#556677";
    ctx.font = "10px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      `$${maxVal.toLocaleString("en-US", { maximumFractionDigits: 2 })}`,
      pad.left,
      pad.top + 10
    );
    ctx.fillText(
      `$${minVal.toLocaleString("en-US", { maximumFractionDigits: 2 })}`,
      pad.left,
      h - pad.bottom + 12
    );
  }, [ohlcData]);

  if (!ohlcData || ohlcData.length === 0) {
    return (
      <div className="w-full h-40 rounded-lg bg-[#0a1628] flex items-center justify-center">
        <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
      </div>
    );
  }

  return <canvas ref={canvasRef} className="w-full h-40 rounded-lg" style={{ background: "#0a1628" }} data-testid="canvas-trade-chart" />;
}

function TradeResultChart({ isWin }: { isWin: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const seedRef = useRef(Math.floor(Math.random() * 100000));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const candleCount = 30;
    const pad = { top: 10, bottom: 20, left: 5, right: 5 };
    const chartW = w - pad.left - pad.right;
    const chartH = h - pad.top - pad.bottom;
    const gap = chartW / candleCount;
    const candleWidth = Math.max(3, gap * 0.55);

    let seed = seedRef.current;
    const seededRandom = () => {
      seed = (seed * 16807 + 0) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const basePrice = 100;
    const candles: { o: number; h: number; l: number; c: number }[] = [];
    let price = basePrice;

    for (let i = 0; i < candleCount; i++) {
      const progress = i / candleCount;
      const trendBias = isWin ? 0.4 + progress * 0.6 : -(0.4 + progress * 0.6);
      const noise = (seededRandom() - 0.5) * 0.5;
      const move = trendBias + noise;

      const open = price;
      const close = open + move;
      const wickUp = Math.abs(move) * (0.2 + seededRandom() * 0.3);
      const wickDown = Math.abs(move) * (0.2 + seededRandom() * 0.3);
      const high = Math.max(open, close) + wickUp;
      const low = Math.min(open, close) - wickDown;

      candles.push({ o: open, h: high, l: low, c: close });
      price = close;
    }

    const allHighs = candles.map(c => c.h);
    const allLows = candles.map(c => c.l);
    const minVal = Math.min(...allLows);
    const maxVal = Math.max(...allHighs);
    const range = maxVal - minVal || 1;

    const yPos = (val: number) => pad.top + chartH - ((val - minVal) / range) * chartH;

    ctx.fillStyle = isWin ? "rgba(16,185,129,0.04)" : "rgba(239,68,68,0.04)";
    ctx.fillRect(0, 0, w, h);

    const gridLines = 5;
    ctx.strokeStyle = "rgba(255,255,255,0.03)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= gridLines; i++) {
      const y = pad.top + (chartH / gridLines) * i;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();
    }

    for (let i = 0; i < candleCount; i++) {
      const x = pad.left + i * gap + gap / 2;
      const { o, h, l, c } = candles[i];
      const bullish = c >= o;

      const mainColor = isWin ? "#10B981" : "#EF4444";
      const dimColor = isWin
        ? (bullish ? "#10B981" : "rgba(16,185,129,0.4)")
        : (bullish ? "rgba(239,68,68,0.4)" : "#EF4444");

      ctx.strokeStyle = dimColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, yPos(h));
      ctx.lineTo(x, yPos(l));
      ctx.stroke();

      const bodyTop = yPos(Math.max(o, c));
      const bodyBottom = yPos(Math.min(o, c));
      const bodyH = Math.max(1, bodyBottom - bodyTop);

      ctx.fillStyle = dimColor;
      ctx.fillRect(x - candleWidth / 2, bodyTop, candleWidth, bodyH);
    }

    const trendPts: { x: number; y: number }[] = [];
    for (let i = 0; i < candleCount; i++) {
      const x = pad.left + i * gap + gap / 2;
      trendPts.push({ x, y: yPos(candles[i].c) });
    }

    const grad = ctx.createLinearGradient(0, pad.top, 0, h - pad.bottom);
    if (isWin) {
      grad.addColorStop(0, "rgba(16,185,129,0.15)");
      grad.addColorStop(1, "rgba(16,185,129,0)");
    } else {
      grad.addColorStop(0, "rgba(239,68,68,0)");
      grad.addColorStop(1, "rgba(239,68,68,0.15)");
    }
    ctx.beginPath();
    ctx.moveTo(trendPts[0].x, h - pad.bottom);
    for (const pt of trendPts) ctx.lineTo(pt.x, pt.y);
    ctx.lineTo(trendPts[trendPts.length - 1].x, h - pad.bottom);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(trendPts[0].x, trendPts[0].y);
    for (let i = 1; i < trendPts.length; i++) {
      ctx.lineTo(trendPts[i].x, trendPts[i].y);
    }
    ctx.strokeStyle = isWin ? "rgba(16,185,129,0.6)" : "rgba(239,68,68,0.6)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#556677";
    ctx.font = "10px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`$${maxVal.toFixed(2)}`, pad.left, pad.top + 10);
    ctx.fillText(`$${minVal.toFixed(2)}`, pad.left, h - pad.bottom + 12);

    ctx.textAlign = "right";
    const change = ((price - basePrice) / basePrice * 100).toFixed(2);
    ctx.fillStyle = isWin ? "#10B981" : "#EF4444";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText(`${isWin ? "+" : ""}${change}%`, w - pad.right, pad.top + 10);
  }, [isWin]);

  return (
    <div className="relative">
      <canvas ref={canvasRef} className="w-full h-48 rounded-xl" style={{ background: "#0a1628" }} data-testid="canvas-result-chart" />
      <div className="absolute top-2 left-2">
        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${isWin ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"}`}>
          {isWin ? "▲ Bullish" : "▼ Bearish"}
        </span>
      </div>
    </div>
  );
}

type TradeStep = "choose" | "configure" | "waiting" | "result";

function TradeTab({ user, token }: { user: any; token: string }) {
  const [step, setStep] = useState<TradeStep>("choose");
  const [tradeType, setTradeType] = useState<"buy" | "sell" | null>(null);
  const [selectedCoin, setSelectedCoin] = useState<string>("USDT");
  const [duration, setDuration] = useState<number | null>(null);
  const [betAmount, setBetAmount] = useState("");
  const [activeTrade, setActiveTrade] = useState<Trade | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [resultTrade, setResultTrade] = useState<Trade | null>(null);
  const { toast } = useToast();

  const { data: minBetData } = useQuery<{ minBet: string }>({
    queryKey: ["/api/settings/min-bet"],
  });
  const minBet = parseFloat(minBetData?.minBet || "1");
  const { updateUser } = useAuth();

  const getCoinBalance = (coin: string) => {
    const bal = (user.balances || []).find((b: UserBalance) => b.coinName === coin);
    return parseFloat(bal?.balance || "0");
  };

  useEffect(() => {
    const checkActive = async () => {
      try {
        const res = await fetch("/api/trades/active", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data && data.status === "pending") {
          setActiveTrade(data);
          setStep("waiting");
        } else if (data && (data.status === "win" || data.status === "loss")) {
          setResultTrade(data);
          setStep("result");
        }
      } catch {}
    };
    checkActive();
  }, [token]);

  useEffect(() => {
    if (step !== "waiting" || !activeTrade) return;

    const expiresAt = new Date(activeTrade.expiresAt).getTime();
    const initialRemaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
    setCountdown(initialRemaining);

    let resolved = false;

    const fetchResult = async () => {
      if (resolved) return;
      resolved = true;
      try {
        const res = await fetch("/api/trades/active", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data && (data.status === "win" || data.status === "loss")) {
          setResultTrade(data);
          setStep("result");
          setActiveTrade(null);
          const meRes = await fetch("/api/auth/me", {
            headers: { Authorization: `Bearer ${token}` },
          });
          const meData = await meRes.json();
          if (meData && meData.id) updateUser(meData);
        } else {
          resolved = false;
        }
      } catch {
        resolved = false;
      }
    };

    if (initialRemaining <= 0) {
      fetchResult();
    }

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
      setCountdown(remaining);

      if (remaining <= 0) {
        clearInterval(interval);
      }
    }, 100);

    const pollInterval = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
      if (remaining <= 0) {
        fetchResult();
      }
    }, 500);

    return () => {
      clearInterval(interval);
      clearInterval(pollInterval);
    };
  }, [step, activeTrade, token, updateUser]);

  const submitTrade = async () => {
    if (!tradeType || !duration || !betAmount || !selectedCoin) return;

    const bet = parseFloat(betAmount);
    const balance = getCoinBalance(selectedCoin);
    if (bet <= 0) {
      toast({ title: "Error", description: "Enter a valid amount", variant: "destructive" });
      return;
    }
    if (bet > balance) {
      toast({ title: "Insufficient Balance", description: `Your ${selectedCoin} balance is ${balance}. You cannot bet more than this.`, variant: "destructive" });
      return;
    }

    try {
      const res = await fetch("/api/trades", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ tradeType, coinName: selectedCoin, duration, betAmount }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Error", description: data.message, variant: "destructive" });
        return;
      }
      setActiveTrade(data);
      const serverExpiry = new Date(data.expiresAt).getTime();
      const remaining = Math.max(0, Math.ceil((serverExpiry - Date.now()) / 1000));
      setCountdown(remaining);
      setStep("waiting");
    } catch {
      toast({ title: "Error", description: "Failed to place trade", variant: "destructive" });
    }
  };

  const resetTrade = () => {
    setStep("choose");
    setTradeType(null);
    setDuration(null);
    setBetAmount("");
    setActiveTrade(null);
    setResultTrade(null);
  };

  if (step === "choose") {
    return (
      <div className="py-6 space-y-6">
        <div>
          <h2 className="text-lg font-bold mb-1">Trade</h2>
          <p className="text-sm text-[#8899aa]">Choose your prediction to start trading.</p>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4">
          <button
            onClick={() => { setTradeType("buy"); setStep("configure"); }}
            className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-emerald-500/10 border-2 border-emerald-500/30 transition-all hover:border-emerald-500/60"
            data-testid="button-buy-more"
          >
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 flex items-center justify-center">
              <TrendingUp className="w-7 h-7 text-emerald-400" />
            </div>
            <span className="text-base font-bold text-emerald-400">Buy More</span>
            <span className="text-[10px] text-[#8899aa]">Predict price goes up</span>
          </button>

          <button
            onClick={() => { setTradeType("sell"); setStep("configure"); }}
            className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-red-500/10 border-2 border-red-500/30 transition-all hover:border-red-500/60"
            data-testid="button-sell-less"
          >
            <div className="w-14 h-14 rounded-full bg-red-500/20 flex items-center justify-center">
              <TrendingUp className="w-7 h-7 text-red-400 rotate-180" />
            </div>
            <span className="text-base font-bold text-red-400">Sell Less</span>
            <span className="text-[10px] text-[#8899aa]">Predict price goes down</span>
          </button>
        </div>
      </div>
    );
  }

  if (step === "configure") {
    const selectedProfit = DURATION_OPTIONS.find((d) => d.seconds === duration)?.profit;
    const balance = getCoinBalance(selectedCoin);
    const betVal = parseFloat(betAmount) || 0;
    const isBuyType = tradeType === "buy";
    const coinMeta = COIN_META[selectedCoin];

    return (
      <div className="py-6 space-y-5">
        <div className="flex items-center gap-3">
          <button onClick={() => { setStep("choose"); setDuration(null); setBetAmount(""); }} className="w-9 h-9 flex items-center justify-center rounded-lg text-[#8899aa]" data-testid="button-trade-back">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-lg font-bold">
              {isBuyType ? <span className="text-emerald-400">Buy More</span> : <span className="text-red-400">Sell Less</span>}
            </h2>
            <p className="text-xs text-[#8899aa]">Select coin, duration and enter amount</p>
          </div>
        </div>

        <div>
          <p className="text-xs text-[#8899aa] font-medium mb-2">Select Coin</p>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {COINS.map((coin) => {
              const meta = COIN_META[coin];
              const Icon = meta.icon;
              return (
                <button
                  key={coin}
                  onClick={() => setSelectedCoin(coin)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold whitespace-nowrap transition-colors ${
                    selectedCoin === coin
                      ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400"
                      : "bg-[#111d32] border-white/5 text-[#8899aa]"
                  }`}
                  data-testid={`button-coin-${coin}`}
                >
                  <Icon className="w-3.5 h-3.5" style={{ color: meta.color }} />
                  {coin}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-xs text-[#8899aa] font-medium mb-3">Select Duration</p>
          <div className="grid grid-cols-4 gap-2">
            {DURATION_OPTIONS.map((opt) => (
              <button
                key={opt.seconds}
                onClick={() => setDuration(opt.seconds)}
                className={`flex flex-col items-center gap-1 py-3 px-1 rounded-xl border text-center transition-colors ${
                  duration === opt.seconds
                    ? isBuyType
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                      : "bg-red-500/10 border-red-500/30 text-red-400"
                    : "bg-[#111d32] border-white/5 text-[#8899aa]"
                }`}
                data-testid={`button-duration-${opt.seconds}`}
              >
                <span className="text-sm font-bold">{opt.seconds}s</span>
                <span className="text-[10px]">{opt.profit}%</span>
              </button>
            ))}
          </div>
        </div>

        {selectedProfit && (
          <div className={`rounded-xl p-3 text-xs ${isBuyType ? "bg-emerald-500/5 border border-emerald-500/10 text-emerald-400" : "bg-red-500/5 border border-red-500/10 text-red-400"}`}>
            Win: +{selectedProfit}% profit &bull; Loss: -{selectedProfit}% deducted
          </div>
        )}

        <div className="space-y-2">
          <Label className="text-xs text-[#8899aa]">Bet Amount ({selectedCoin})</Label>
          <Input
            type="number"
            value={betAmount}
            onChange={(e) => setBetAmount(e.target.value)}
            placeholder="0.00"
            className="bg-[#111d32] border-white/10 text-white placeholder:text-[#556677]"
            data-testid="input-bet-amount"
          />
          <div className="flex items-center justify-between">
            <p className="text-[10px] text-[#556677]">Available: {balance} {selectedCoin} &bull; Min: {minBet}</p>
            {betVal > balance && (
              <p className="text-[10px] text-red-400 font-medium">Exceeds balance</p>
            )}
            {betVal > 0 && betVal < minBet && (
              <p className="text-[10px] text-red-400 font-medium">Below minimum</p>
            )}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={() => { setStep("choose"); setDuration(null); setBetAmount(""); }}
            className="flex-1 py-3 rounded-xl border border-white/10 text-sm font-medium text-[#8899aa]"
            data-testid="button-trade-cancel"
          >
            Cancel
          </button>
          <button
            onClick={submitTrade}
            disabled={!duration || !betAmount || betVal <= 0 || betVal > balance || betVal < minBet}
            className={`flex-1 py-3 rounded-xl text-sm font-bold text-white disabled:opacity-40 ${
              isBuyType ? "bg-emerald-500" : "bg-red-500"
            }`}
            data-testid="button-trade-submit"
          >
            Submit
          </button>
        </div>
      </div>
    );
  }

  if (step === "waiting" && activeTrade) {
    const totalDuration = activeTrade.duration;
    const progress = Math.max(0, Math.min(100, ((totalDuration - countdown) / totalDuration) * 100));
    const isBuyType = activeTrade.tradeType === "buy";
    const minutes = Math.floor(countdown / 60);
    const seconds = countdown % 60;
    const coin = activeTrade.coinName || "USDT";

    return (
      <div className="py-6 space-y-4">
        <div className="text-center">
          <h2 className="text-lg font-bold mb-1">Trade In Progress</h2>
          <p className="text-xs text-[#8899aa]">
            {isBuyType ? "Buy More" : "Sell Less"} &bull; {parseFloat(activeTrade.betAmount)} {coin} &bull; {activeTrade.duration}s
          </p>
        </div>

        <TradeLiveChart coinName={coin} animate={true} />

        <div className="flex flex-col items-center justify-center py-4">
          <div className="relative w-28 h-28">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" fill="none" stroke="#111d32" strokeWidth="8" />
              <circle
                cx="60" cy="60" r="52" fill="none"
                stroke={isBuyType ? "#10B981" : "#EF4444"}
                strokeWidth="8"
                strokeDasharray={`${2 * Math.PI * 52}`}
                strokeDashoffset={`${2 * Math.PI * 52 * (1 - progress / 100)}`}
                strokeLinecap="round"
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold tabular-nums" data-testid="text-countdown">
                {minutes}:{seconds.toString().padStart(2, "0")}
              </span>
              <span className="text-[10px] text-[#8899aa]">remaining</span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#111d32] border border-white/5">
            <span className="text-xs text-[#8899aa]">Type</span>
            <span className={`text-xs font-bold ${isBuyType ? "text-emerald-400" : "text-red-400"}`}>
              {isBuyType ? "Buy More" : "Sell Less"}
            </span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#111d32] border border-white/5">
            <span className="text-xs text-[#8899aa]">Bet Amount</span>
            <span className="text-xs font-bold text-white">{parseFloat(activeTrade.betAmount)} {coin}</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#111d32] border border-white/5">
            <span className="text-xs text-[#8899aa]">Win/Loss %</span>
            <span className="text-xs font-bold text-cyan-400">{activeTrade.profitPercent}%</span>
          </div>
        </div>

        <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-500/5 border border-amber-500/10">
          <Loader2 className="w-4 h-4 text-amber-400 animate-spin shrink-0" />
          <p className="text-[10px] text-[#8899aa]">Waiting for result... Do not leave this page.</p>
        </div>
      </div>
    );
  }

  if (step === "result" && resultTrade) {
    const isWin = resultTrade.status === "win";
    const amount = Math.abs(parseFloat(resultTrade.resultAmount || "0"));
    const coin = resultTrade.coinName || "USDT";

    return (
      <div className="py-6 space-y-4">
        <TradeResultChart isWin={isWin} />

        <div className="flex flex-col items-center justify-center py-4">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-3 ${isWin ? "bg-emerald-500/20" : "bg-red-500/20"}`}>
            {isWin ? (
              <TrendingUp className="w-8 h-8 text-emerald-400" />
            ) : (
              <TrendingUp className="w-8 h-8 text-red-400 rotate-180" />
            )}
          </div>
          <h2 className={`text-2xl font-bold ${isWin ? "text-emerald-400" : "text-red-400"}`} data-testid="text-trade-result">
            {isWin ? "You Won!" : "You Lost"}
          </h2>
          <p className={`text-lg font-bold mt-1 ${isWin ? "text-emerald-400" : "text-red-400"}`} data-testid="text-trade-amount">
            {isWin ? "+" : "-"}{amount.toFixed(8)} {coin}
          </p>
          <p className="text-xs text-[#8899aa] mt-1">
            {resultTrade.tradeType === "buy" ? "Buy More" : "Sell Less"} &bull; {resultTrade.duration}s &bull; {resultTrade.profitPercent}%
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#111d32] border border-white/5">
            <span className="text-xs text-[#8899aa]">Bet Amount</span>
            <span className="text-xs font-bold text-white">{parseFloat(resultTrade.betAmount)} {coin}</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#111d32] border border-white/5">
            <span className="text-xs text-[#8899aa]">Result</span>
            <span className={`text-xs font-bold ${isWin ? "text-emerald-400" : "text-red-400"}`}>
              {isWin ? `+${amount.toFixed(8)}` : `-${amount.toFixed(8)}`} {coin}
            </span>
          </div>
        </div>

        <button
          onClick={resetTrade}
          className="w-full py-3 rounded-xl bg-cyan-500 text-white text-sm font-bold"
          data-testid="button-trade-again"
        >
          Trade Again
        </button>
      </div>
    );
  }

  return null;
}

const WITHDRAW_COINS = ["BTC", "ETH", "USDT", "USDC", "DOGE"] as const;

type TransferSubTab = "menu" | "withdraw-coins" | "withdraw-form" | "withdraw-loading" | "withdraw-error" | "swap";

function TransferTab({ user, token, setActiveTab }: { user: any; token: string; setActiveTab: (tab: Tab) => void }) {
  const [subTab, setSubTab] = useState<TransferSubTab>("menu");
  const [selectedCoin, setSelectedCoin] = useState<string>("");
  const [withdrawAddress, setWithdrawAddress] = useState("");
  const [withdrawNetwork, setWithdrawNetwork] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const { toast } = useToast();
  const { updateUser } = useAuth();

  const [swapFrom, setSwapFrom] = useState("USDT");
  const [swapTo, setSwapTo] = useState("BTC");
  const [swapAmount, setSwapAmount] = useState("");
  const [swapRate, setSwapRate] = useState<{ rate: number; fee: number; fromUsd: number; toUsd: number } | null>(null);
  const [swapLoading, setSwapLoading] = useState(false);
  const [rateLoading, setRateLoading] = useState(false);

  const getCoinBalance = (coin: string) => {
    const bal = (user.balances || []).find((b: UserBalance) => b.coinName === coin);
    return parseFloat(bal?.balance || "0");
  };

  const fetchRate = async (from: string, to: string) => {
    if (from === to) { setSwapRate(null); return; }
    setRateLoading(true);
    try {
      const res = await fetch(`/api/exchange-rate?from=${from}&to=${to}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setSwapRate({ rate: data.rate, fee: data.fee, fromUsd: data.fromUsd, toUsd: data.toUsd });
    } catch {} finally { setRateLoading(false); }
  };

  useEffect(() => {
    if (subTab === "swap" && swapFrom !== swapTo) {
      fetchRate(swapFrom, swapTo);
      const interval = setInterval(() => fetchRate(swapFrom, swapTo), 10000);
      return () => clearInterval(interval);
    }
  }, [subTab, swapFrom, swapTo]);

  const handleWithdrawSubmit = () => {
    if (!withdrawAddress || !withdrawNetwork || !withdrawAmount) {
      toast({ title: "Error", description: "Please fill in all fields", variant: "destructive" });
      return;
    }
    const amt = parseFloat(withdrawAmount);
    const bal = getCoinBalance(selectedCoin);
    if (amt <= 0 || amt > bal) {
      toast({ title: "Error", description: "Invalid amount", variant: "destructive" });
      return;
    }
    setSubTab("withdraw-loading");
    setTimeout(() => {
      setSubTab("withdraw-error");
    }, 3000);
  };

  const getSwapUsdValue = () => {
    const val = parseFloat(swapAmount) || 0;
    if (!swapRate || val <= 0) return 0;
    return val * swapRate.fromUsd;
  };

  const MIN_SWAP_USD = 10;

  const handleSwapSubmit = async () => {
    if (!swapAmount || swapFrom === swapTo || !swapRate) return;
    const val = parseFloat(swapAmount);
    const usdVal = val * swapRate.fromUsd;
    if (usdVal < MIN_SWAP_USD) {
      toast({ title: "Minimum Not Met", description: `Minimum swap is $${MIN_SWAP_USD} USDT equivalent. Current value: $${usdVal.toFixed(2)}`, variant: "destructive" });
      return;
    }
    setSwapLoading(true);
    try {
      const res = await fetch("/api/transfers", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ fromCoin: swapFrom, toCoin: swapTo, amount: swapAmount }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Error", description: data.message, variant: "destructive" });
        return;
      }
      toast({ title: "Swap Successful", description: `Converted ${swapAmount} ${swapFrom} to ${parseFloat(data.received).toFixed(8)} ${swapTo}` });
      const meRes = await fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } });
      const meData = await meRes.json();
      if (meData && meData.id) updateUser(meData);
      setSwapAmount("");
    } catch {
      toast({ title: "Error", description: "Transfer failed", variant: "destructive" });
    } finally { setSwapLoading(false); }
  };

  const resetWithdraw = () => {
    setSubTab("menu");
    setSelectedCoin("");
    setWithdrawAddress("");
    setWithdrawNetwork("");
    setWithdrawAmount("");
  };

  if (subTab === "menu") {
    return (
      <div className="py-6 space-y-6">
        <div>
          <h2 className="text-lg font-bold mb-1">Transfer</h2>
          <p className="text-sm text-[#8899aa]">Withdraw or swap your coins.</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setSubTab("withdraw-coins")}
            className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-red-500/10 border-2 border-red-500/30 transition-all hover:border-red-500/60"
            data-testid="button-withdraw"
          >
            <div className="w-14 h-14 rounded-full bg-red-500/20 flex items-center justify-center">
              <Upload className="w-7 h-7 text-red-400" />
            </div>
            <span className="text-base font-bold text-red-400">Withdraw</span>
            <span className="text-[10px] text-[#8899aa]">Send to external wallet</span>
          </button>
          <button
            onClick={() => setSubTab("swap")}
            className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-cyan-500/10 border-2 border-cyan-500/30 transition-all hover:border-cyan-500/60"
            data-testid="button-swap"
          >
            <div className="w-14 h-14 rounded-full bg-cyan-500/20 flex items-center justify-center">
              <ArrowLeftRight className="w-7 h-7 text-cyan-400" />
            </div>
            <span className="text-base font-bold text-cyan-400">Swap</span>
            <span className="text-[10px] text-[#8899aa]">Convert between coins</span>
          </button>
        </div>
      </div>
    );
  }

  if (subTab === "withdraw-coins") {
    return (
      <div className="py-6 space-y-5">
        <div className="flex items-center gap-3">
          <button onClick={resetWithdraw} className="w-9 h-9 flex items-center justify-center rounded-lg text-[#8899aa]" data-testid="button-withdraw-back">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-lg font-bold">Withdraw</h2>
            <p className="text-xs text-[#8899aa]">Select a coin to withdraw</p>
          </div>
        </div>
        <div className="space-y-2">
          {WITHDRAW_COINS.map((coin) => {
            const meta = COIN_META[coin];
            const Icon = meta.icon;
            const balance = getCoinBalance(coin);
            const hasBalance = balance > 0;
            return (
              <button
                key={coin}
                onClick={() => { if (hasBalance) { setSelectedCoin(coin); setSubTab("withdraw-form"); } }}
                disabled={!hasBalance}
                className={`w-full flex items-center justify-between p-4 rounded-xl border transition-colors ${
                  hasBalance
                    ? "bg-[#111d32] border-white/5 hover:border-white/10"
                    : "bg-[#111d32]/50 border-white/5 opacity-50 cursor-not-allowed"
                }`}
                data-testid={`button-withdraw-coin-${coin}`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: `${meta.color}20` }}>
                    <Icon className="w-5 h-5" style={{ color: meta.color }} />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-bold">{coin}</p>
                    <p className="text-[10px] text-[#8899aa]">{meta.label}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold tabular-nums">{balance > 0 ? balance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 8 }) : "0.00"}</p>
                  {!hasBalance && <p className="text-[10px] text-[#556677]">No balance</p>}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (subTab === "withdraw-form") {
    const meta = COIN_META[selectedCoin];
    const Icon = meta.icon;
    const balance = getCoinBalance(selectedCoin);
    const amtVal = parseFloat(withdrawAmount) || 0;

    return (
      <div className="py-6 space-y-5">
        <div className="flex items-center gap-3">
          <button onClick={() => { setSubTab("withdraw-coins"); setWithdrawAddress(""); setWithdrawNetwork(""); setWithdrawAmount(""); }} className="w-9 h-9 flex items-center justify-center rounded-lg text-[#8899aa]" data-testid="button-withdraw-form-back">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Icon className="w-5 h-5" style={{ color: meta.color }} />
            <h2 className="text-lg font-bold">Withdraw {selectedCoin}</h2>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-[#111d32] border border-white/5 flex items-center justify-between">
          <span className="text-xs text-[#8899aa]">Available Balance</span>
          <span className="text-sm font-bold text-white">{balance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 8 })} {selectedCoin}</span>
        </div>

        <div className="space-y-2">
          <Label className="text-xs text-[#8899aa]">Wallet Address</Label>
          <Input
            value={withdrawAddress}
            onChange={(e) => setWithdrawAddress(e.target.value)}
            placeholder="Enter your wallet address"
            className="bg-[#111d32] border-white/10 text-white placeholder:text-[#556677]"
            data-testid="input-withdraw-address"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-xs text-[#8899aa]">Network</Label>
          <Input
            value={withdrawNetwork}
            onChange={(e) => setWithdrawNetwork(e.target.value)}
            placeholder="Enter network (e.g. ERC-20, TRC-20, BEP-20)"
            className="bg-[#111d32] border-white/10 text-white placeholder:text-[#556677]"
            data-testid="input-withdraw-network"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-xs text-[#8899aa]">Amount ({selectedCoin})</Label>
          <Input
            type="number"
            value={withdrawAmount}
            onChange={(e) => setWithdrawAmount(e.target.value)}
            placeholder="0.00"
            className="bg-[#111d32] border-white/10 text-white placeholder:text-[#556677]"
            data-testid="input-withdraw-amount"
          />
          <div className="flex items-center justify-between">
            <p className="text-[10px] text-[#556677]">Available: {balance} {selectedCoin}</p>
            {amtVal > balance && <p className="text-[10px] text-red-400 font-medium">Exceeds balance</p>}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={() => { setSubTab("withdraw-coins"); setWithdrawAddress(""); setWithdrawNetwork(""); setWithdrawAmount(""); }}
            className="flex-1 py-3 rounded-xl border border-white/10 text-sm font-medium text-[#8899aa]"
            data-testid="button-withdraw-cancel"
          >
            Cancel
          </button>
          <button
            onClick={handleWithdrawSubmit}
            disabled={!withdrawAddress || !withdrawNetwork || !withdrawAmount || amtVal <= 0 || amtVal > balance}
            className="flex-1 py-3 rounded-xl bg-red-500 text-sm font-bold text-white disabled:opacity-40"
            data-testid="button-withdraw-submit"
          >
            Transfer
          </button>
        </div>
      </div>
    );
  }

  if (subTab === "withdraw-loading") {
    return (
      <div className="py-6 flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-12 h-12 text-cyan-400 animate-spin mb-4" />
        <p className="text-sm text-[#8899aa]">Processing withdrawal...</p>
        <p className="text-[10px] text-[#556677] mt-1">Please wait</p>
      </div>
    );
  }

  if (subTab === "withdraw-error") {
    return (
      <div className="py-6 space-y-6">
        <div className="flex flex-col items-center justify-center py-12">
          <div className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center mb-4">
            <AlertTriangle className="w-10 h-10 text-red-400" />
          </div>
          <h2 className="text-xl font-bold text-red-400 mb-2" data-testid="text-withdraw-error">Transaction Failed</h2>
          <p className="text-sm text-[#8899aa] text-center max-w-xs">
            There was an error processing your withdrawal. Please contact customer support for assistance.
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#111d32] border border-white/5">
            <span className="text-xs text-[#8899aa]">Coin</span>
            <span className="text-xs font-bold text-white">{selectedCoin}</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#111d32] border border-white/5">
            <span className="text-xs text-[#8899aa]">Amount</span>
            <span className="text-xs font-bold text-white">{withdrawAmount} {selectedCoin}</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#111d32] border border-white/5">
            <span className="text-xs text-[#8899aa]">Address</span>
            <span className="text-xs font-bold text-white truncate max-w-[180px]">{withdrawAddress}</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#111d32] border border-white/5">
            <span className="text-xs text-[#8899aa]">Network</span>
            <span className="text-xs font-bold text-white">{withdrawNetwork}</span>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={resetWithdraw}
            className="flex-1 py-3 rounded-xl border border-white/10 text-sm font-medium text-[#8899aa]"
            data-testid="button-withdraw-back-home"
          >
            Go Back
          </button>
          <button
            onClick={() => setActiveTab("home")}
            className="flex-1 py-3 rounded-xl bg-cyan-500 text-sm font-bold text-white"
            data-testid="button-contact-support"
          >
            Contact Support
          </button>
        </div>
      </div>
    );
  }

  if (subTab === "swap") {
    const fromBalance = getCoinBalance(swapFrom);
    const swapVal = parseFloat(swapAmount) || 0;
    const receiveAmount = swapRate && swapVal > 0 ? (swapVal * swapRate.rate).toFixed(8) : "0.00000000";
    const swapUsdValue = getSwapUsdValue();
    const belowMin = swapVal > 0 && swapUsdValue < MIN_SWAP_USD;
    const feeUsd = swapRate ? swapRate.fee * swapRate.fromUsd : 0;
    const totalDeduction = swapVal + (swapRate?.fee || 0);
    const exceedsBalance = totalDeduction > fromBalance;
    const fromMeta = COIN_META[swapFrom];
    const toMeta = COIN_META[swapTo];
    const FromIcon = fromMeta?.icon;
    const ToIcon = toMeta?.icon;

    const handleMaxClick = () => {
      if (!swapRate) return;
      const maxAmount = Math.max(0, fromBalance - swapRate.fee);
      if (maxAmount <= 0) return;
      setSwapAmount(maxAmount.toFixed(8).replace(/0+$/, "").replace(/\.$/, ""));
    };

    return (
      <div className="py-6 space-y-5">
        <div className="flex items-center gap-3">
          <button onClick={() => { setSubTab("menu"); setSwapAmount(""); }} className="w-9 h-9 flex items-center justify-center rounded-lg text-[#8899aa]" data-testid="button-swap-back">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h2 className="text-lg font-bold">Swap Coins</h2>
            <p className="text-xs text-[#8899aa]">Real-time conversion • Min $10 USDT</p>
          </div>
          {rateLoading && <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />}
        </div>

        <div className="rounded-xl bg-[#111d32] border border-white/5 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-xs text-[#8899aa] font-semibold">From</Label>
            <span className="text-[10px] text-[#556677]">
              Balance: <span className="text-[#8899aa] font-medium">{fromBalance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 8 })} {swapFrom}</span>
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {WITHDRAW_COINS.map((coin) => {
              const meta = COIN_META[coin];
              const Icon = meta.icon;
              return (
                <button
                  key={coin}
                  onClick={() => { setSwapFrom(coin); setSwapAmount(""); if (coin === swapTo) setSwapTo(WITHDRAW_COINS.find(c => c !== coin) || "BTC"); }}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold whitespace-nowrap transition-colors ${
                    swapFrom === coin ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400" : "bg-[#0a1628] border-white/5 text-[#8899aa]"
                  }`}
                  data-testid={`button-swap-from-${coin}`}
                >
                  <Icon className="w-3.5 h-3.5" style={{ color: meta.color }} />
                  {coin}
                </button>
              );
            })}
          </div>
          <div className="relative">
            <Input
              type="text"
              inputMode="decimal"
              value={swapAmount}
              onChange={(e) => {
                const v = e.target.value;
                if (v === "" || /^\d*\.?\d*$/.test(v)) setSwapAmount(v);
              }}
              placeholder={`Enter amount in ${swapFrom}`}
              className="bg-[#0a1628] border-white/10 text-white placeholder:text-[#556677] pr-16 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              data-testid="input-swap-amount"
            />
            <button
              onClick={handleMaxClick}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
              data-testid="button-swap-max"
            >
              MAX
            </button>
          </div>
          {swapVal > 0 && swapRate && (
            <p className="text-[10px] text-[#556677]">
              ≈ ${swapUsdValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
            </p>
          )}
          {belowMin && (
            <p className="text-[10px] text-amber-400 font-medium" data-testid="text-swap-min-warning">
              Minimum swap amount is $10 USDT equivalent (currently ${swapUsdValue.toFixed(2)})
            </p>
          )}
          {exceedsBalance && swapVal > 0 && (
            <p className="text-[10px] text-red-400 font-medium" data-testid="text-swap-exceeds">
              Insufficient balance. Need {totalDeduction.toFixed(8)} {swapFrom} (amount + fee) but have {fromBalance.toFixed(8)}
            </p>
          )}
        </div>

        <div className="flex justify-center -my-2">
          <div className="w-8 h-8 rounded-full bg-[#111d32] border border-white/10 flex items-center justify-center">
            <ArrowLeftRight className="w-4 h-4 text-cyan-400" />
          </div>
        </div>

        <div className="rounded-xl bg-[#111d32] border border-white/5 p-4 space-y-3">
          <Label className="text-xs text-[#8899aa] font-semibold">To</Label>
          <div className="flex flex-wrap gap-2">
            {WITHDRAW_COINS.filter(c => c !== swapFrom).map((coin) => {
              const meta = COIN_META[coin];
              const Icon = meta.icon;
              return (
                <button
                  key={coin}
                  onClick={() => setSwapTo(coin)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold whitespace-nowrap transition-colors ${
                    swapTo === coin ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" : "bg-[#0a1628] border-white/5 text-[#8899aa]"
                  }`}
                  data-testid={`button-swap-to-${coin}`}
                >
                  <Icon className="w-3.5 h-3.5" style={{ color: meta.color }} />
                  {coin}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl bg-[#0a1628] border border-white/5">
            {ToIcon && <ToIcon className="w-5 h-5 shrink-0" style={{ color: toMeta?.color }} />}
            <div className="flex-1">
              <p className="text-lg font-bold text-white tabular-nums" data-testid="text-swap-receive">{receiveAmount}</p>
              <p className="text-[10px] text-[#556677]">{swapTo}</p>
            </div>
            {swapRate && swapVal > 0 && (
              <p className="text-[10px] text-[#8899aa] tabular-nums">
                ≈ ${(parseFloat(receiveAmount) * swapRate.toUsd).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            )}
          </div>
        </div>

        {swapRate && (
          <div className="rounded-xl p-3 bg-[#111d32] border border-white/5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#8899aa]">Exchange Rate</span>
              <span className="text-xs font-bold text-white tabular-nums">1 {swapFrom} = {swapRate.rate < 1 ? swapRate.rate.toFixed(8) : swapRate.rate.toFixed(4)} {swapTo}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#8899aa]">{swapFrom} Price</span>
              <span className="text-[10px] text-[#8899aa] tabular-nums">${swapRate.fromUsd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#8899aa]">{swapTo} Price</span>
              <span className="text-[10px] text-[#8899aa] tabular-nums">${swapRate.toUsd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <div className="flex items-center justify-between border-t border-white/5 pt-1.5">
              <span className="text-[10px] text-[#8899aa]">Network Fee</span>
              <span className="text-xs font-bold text-amber-400 tabular-nums">{swapRate.fee} {swapFrom} <span className="text-[#556677] font-normal">(≈ ${feeUsd.toFixed(2)})</span></span>
            </div>
            <div className="flex items-center justify-between border-t border-white/5 pt-1.5">
              <span className="text-[10px] text-emerald-400 font-semibold">You Receive</span>
              <span className="text-xs font-bold text-emerald-400 tabular-nums">{receiveAmount} {swapTo}</span>
            </div>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            onClick={() => { setSubTab("menu"); setSwapAmount(""); }}
            className="flex-1 py-3 rounded-xl border border-white/10 text-sm font-medium text-[#8899aa]"
            data-testid="button-swap-cancel"
          >
            Cancel
          </button>
          <button
            onClick={handleSwapSubmit}
            disabled={!swapAmount || swapVal <= 0 || exceedsBalance || belowMin || swapFrom === swapTo || swapLoading || !swapRate}
            className="flex-1 py-3 rounded-xl bg-cyan-500 text-sm font-bold text-white disabled:opacity-40"
            data-testid="button-swap-submit"
          >
            {swapLoading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : `Swap ${swapFrom} → ${swapTo}`}
          </button>
        </div>

        <p className="text-[9px] text-center text-[#556677]">Rates refresh automatically every 10s • Powered by CoinGecko</p>
      </div>
    );
  }

  return null;
}

const ASSET_COINS = ["BTC", "ETH", "USDT", "USDC", "DOGE"] as const;

function AssetTab({ user, logout }: { user: any; logout: () => void }) {
  const balances: { coinName: string; balance: string }[] = user.balances || [];

  const { data: prices, isLoading: pricesLoading } = useQuery<Record<string, { usd: number; usd_24h_change: number }>>({
    queryKey: ["asset-prices"],
    queryFn: async () => {
      const ids = ASSET_COINS.map(c => COINGECKO_IDS[c]).join(",");
      const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`);
      if (!res.ok) return {};
      return res.json();
    },
    refetchInterval: 30000,
  });

  const getPrice = (coin: string) => {
    const geckoId = COINGECKO_IDS[coin];
    if (!prices || !geckoId || !prices[geckoId]) return null;
    return prices[geckoId];
  };

  let totalUsdValue = 0;
  const coinRows = ASSET_COINS.map(coin => {
    const bal = balances.find(b => b.coinName === coin);
    const amount = parseFloat(bal?.balance || "0");
    const priceData = getPrice(coin);
    const usdPrice = priceData?.usd || 0;
    const change24h = priceData?.usd_24h_change || 0;
    const usdValue = amount * usdPrice;
    totalUsdValue += usdValue;
    return { coin, amount, usdPrice, change24h, usdValue };
  });

  return (
    <div className="py-6 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">My Assets</h2>
        <button
          onClick={logout}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium"
          data-testid="button-logout"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>

      <div className="flex items-center gap-3 p-4 rounded-xl bg-[#111d32] border border-white/5">
        <Avatar className="w-10 h-10">
          <AvatarFallback className="bg-cyan-500/20 text-cyan-400 font-bold text-sm">
            {user.username.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <p className="font-semibold text-sm" data-testid="text-asset-username">{user.username}</p>
          <p className="text-xs text-[#8899aa]">{user.email}</p>
        </div>
      </div>

      <div className="bg-gradient-to-br from-cyan-500/10 via-[#111d32] to-[#111d32] border border-cyan-500/10 rounded-xl p-4">
        <p className="text-xs text-[#8899aa] mb-1">Total Portfolio Value</p>
        <p className="text-2xl font-bold text-white tabular-nums" data-testid="text-total-portfolio">
          ${totalUsdValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
        <p className="text-[10px] text-[#556677] mt-1">Based on live CoinGecko prices</p>
      </div>

      <div className="space-y-2">
        {coinRows.map(({ coin, amount, usdPrice, change24h, usdValue }) => {
          const meta = COIN_META[coin];
          if (!meta) return null;
          const Icon = meta.icon;
          const isUp = change24h >= 0;

          return (
            <div
              key={coin}
              className="flex items-center gap-3 p-3.5 rounded-xl bg-[#111d32] border border-white/5"
              data-testid={`card-asset-${coin}`}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${meta.color}15` }}
              >
                <Icon className="w-5 h-5" style={{ color: meta.color }} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-sm">{coin}</p>
                  <p className="text-sm font-bold text-white tabular-nums" data-testid={`text-asset-amount-${coin}`}>
                    {amount > 0 ? amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 8 }) : "0.00"}
                  </p>
                </div>
                <div className="flex items-center justify-between mt-0.5">
                  <div className="flex items-center gap-1.5">
                    {pricesLoading ? (
                      <Skeleton className="h-3 w-16 bg-white/5 rounded" />
                    ) : (
                      <>
                        <span className="text-[11px] text-[#8899aa] tabular-nums">
                          ${usdPrice.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: usdPrice < 1 ? 6 : 2 })}
                        </span>
                        <span className={`text-[10px] font-medium tabular-nums ${isUp ? "text-emerald-400" : "text-red-400"}`}>
                          {isUp ? "+" : ""}{change24h.toFixed(2)}%
                        </span>
                      </>
                    )}
                  </div>
                  <span className="text-[11px] text-[#8899aa] tabular-nums" data-testid={`text-asset-usd-${coin}`}>
                    ≈ ${usdValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function KycModal({
  token,
  kycData,
  onClose,
}: {
  token: string;
  kycData: KycRequest | null;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const [fullName, setFullName] = useState("");
  const [cnic, setCnic] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/kyc", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ fullName, cnic, dateOfBirth, address, phone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      toast({ title: "KYC Submitted", description: "Your verification request has been submitted." });
      queryClient.invalidateQueries({ queryKey: ["/api/kyc"] });
      onClose();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit = !kycData || kycData.status === "rejected";

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" data-testid="modal-kyc">
      <div className="bg-[#111d32] rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto border border-white/10">
        <div className="flex items-center justify-between p-4 border-b border-white/5">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            KYC Verification
          </h2>
          <button onClick={onClose} data-testid="button-close-kyc">
            <X className="w-5 h-5 text-[#8899aa]" />
          </button>
        </div>

        <div className="p-4">
          <div className="mb-4 p-3 rounded-xl border border-white/10 bg-[#0a1628]">
            <div className="flex items-center gap-3">
              {kycData?.status === "verified" ? (
                <>
                  <CheckCircle2 className="w-8 h-8 text-green-400" />
                  <div>
                    <p className="text-sm font-semibold text-green-400" data-testid="text-kyc-status">Verified</p>
                    <p className="text-xs text-[#8899aa]">Your identity has been verified successfully.</p>
                  </div>
                </>
              ) : kycData?.status === "pending" ? (
                <>
                  <Clock className="w-8 h-8 text-yellow-400" />
                  <div>
                    <p className="text-sm font-semibold text-yellow-400" data-testid="text-kyc-status">Pending Review</p>
                    <p className="text-xs text-[#8899aa]">Your KYC request is under review. Please wait for admin approval.</p>
                  </div>
                </>
              ) : kycData?.status === "rejected" ? (
                <>
                  <XCircle className="w-8 h-8 text-red-400" />
                  <div>
                    <p className="text-sm font-semibold text-red-400" data-testid="text-kyc-status">Rejected</p>
                    <p className="text-xs text-[#8899aa]">
                      {kycData.adminNote ? `Reason: ${kycData.adminNote}` : "Your KYC was rejected. You can resubmit."}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <XCircle className="w-8 h-8 text-red-400" />
                  <div>
                    <p className="text-sm font-semibold text-red-400" data-testid="text-kyc-status">Not Verified</p>
                    <p className="text-xs text-[#8899aa]">Please submit your KYC details to get verified.</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {kycData?.status === "verified" && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-2 rounded-lg bg-[#0a1628]">
                  <p className="text-[10px] text-[#8899aa] uppercase">Full Name</p>
                  <p className="text-sm" data-testid="text-kyc-fullname">{kycData.fullName}</p>
                </div>
                <div className="p-2 rounded-lg bg-[#0a1628]">
                  <p className="text-[10px] text-[#8899aa] uppercase">CNIC</p>
                  <p className="text-sm" data-testid="text-kyc-cnic">{kycData.cnic}</p>
                </div>
                <div className="p-2 rounded-lg bg-[#0a1628]">
                  <p className="text-[10px] text-[#8899aa] uppercase">Date of Birth</p>
                  <p className="text-sm" data-testid="text-kyc-dob">{kycData.dateOfBirth}</p>
                </div>
                <div className="p-2 rounded-lg bg-[#0a1628]">
                  <p className="text-[10px] text-[#8899aa] uppercase">Phone</p>
                  <p className="text-sm" data-testid="text-kyc-phone">{kycData.phone}</p>
                </div>
              </div>
              <div className="p-2 rounded-lg bg-[#0a1628]">
                <p className="text-[10px] text-[#8899aa] uppercase">Address</p>
                <p className="text-sm" data-testid="text-kyc-address">{kycData.address}</p>
              </div>
            </div>
          )}

          {kycData?.status === "pending" && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-2 rounded-lg bg-[#0a1628]">
                  <p className="text-[10px] text-[#8899aa] uppercase">Full Name</p>
                  <p className="text-sm">{kycData.fullName}</p>
                </div>
                <div className="p-2 rounded-lg bg-[#0a1628]">
                  <p className="text-[10px] text-[#8899aa] uppercase">CNIC</p>
                  <p className="text-sm">{kycData.cnic}</p>
                </div>
              </div>
              <p className="text-xs text-[#8899aa] text-center mt-2">Submitted details are awaiting admin review.</p>
            </div>
          )}

          {canSubmit && (
            <form onSubmit={handleSubmit} className="space-y-3 mt-2">
              <div className="space-y-1.5">
                <Label className="text-xs text-[#8899aa]">Full Name</Label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full legal name"
                  className="bg-[#0a1628] border-white/10 h-10"
                  required
                  data-testid="input-kyc-fullname"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-[#8899aa]">CNIC / National ID</Label>
                <Input
                  value={cnic}
                  onChange={(e) => setCnic(e.target.value)}
                  placeholder="Enter your CNIC number"
                  className="bg-[#0a1628] border-white/10 h-10"
                  required
                  data-testid="input-kyc-cnic"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-[#8899aa]">Date of Birth</Label>
                <Input
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="bg-[#0a1628] border-white/10 h-10"
                  required
                  data-testid="input-kyc-dob"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-[#8899aa]">Phone Number</Label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter your phone number"
                  className="bg-[#0a1628] border-white/10 h-10"
                  required
                  data-testid="input-kyc-phone"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-[#8899aa]">Full Address</Label>
                <Input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter your residential address"
                  className="bg-[#0a1628] border-white/10 h-10"
                  required
                  data-testid="input-kyc-address"
                />
              </div>
              <p className="text-[10px] text-[#8899aa]">
                Note: CNIC picture upload will be available soon. For now, please provide your details above.
              </p>
              <Button
                type="submit"
                disabled={submitting}
                className="w-full bg-cyan-500 hover:bg-cyan-600 text-black font-bold h-10"
                data-testid="button-submit-kyc"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Submit KYC"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function SettingsModal({
  user,
  token,
  updateUser,
  onClose,
}: {
  user: any;
  token: string;
  updateUser: (u: any) => void;
  onClose: () => void;
}) {
  const [settingsTab, setSettingsTab] = useState<
    "username" | "password" | "email"
  >("username");
  const [newUsername, setNewUsername] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const { toast } = useToast();

  const usernameMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/auth/change-username", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ newUsername }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      return data;
    },
    onSuccess: (data) => {
      updateUser(data.user);
      setNewUsername("");
      toast({ title: "Success", description: "Username updated" });
    },
    onError: (err: Error) => {
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  const passwordMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/auth/change-password", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      return data;
    },
    onSuccess: () => {
      setCurrentPassword("");
      setNewPassword("");
      toast({ title: "Success", description: "Password changed" });
    },
    onError: (err: Error) => {
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  const emailMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/auth/change-email", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ newEmail, currentPassword: emailPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      return data;
    },
    onSuccess: (data) => {
      updateUser(data.user);
      setNewEmail("");
      setEmailPassword("");
      toast({ title: "Success", description: "Email updated" });
    },
    onError: (err: Error) => {
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center">
      <div className="fixed inset-0 bg-black/60" onClick={onClose} />
      <div
        className="relative w-full max-w-md bg-[#0d1a2d] border border-white/10 rounded-t-2xl sm:rounded-2xl max-h-[85vh] overflow-y-auto z-10"
        data-testid="modal-settings"
      >
        <div className="sticky top-0 bg-[#0d1a2d] border-b border-white/5 px-4 py-3 flex items-center justify-between z-10">
          <h2 className="text-base font-bold">Account Settings</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-[#8899aa]"
            data-testid="button-close-settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-3 border-b border-white/5">
          <div className="flex items-center gap-3">
            <Avatar className="w-10 h-10">
              <AvatarFallback className="bg-cyan-500/20 text-cyan-400 font-bold">
                {user.username.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium">{user.username}</p>
              <p className="text-xs text-[#8899aa]">{user.email}</p>
            </div>
          </div>
        </div>

        <div className="flex border-b border-white/5">
          {[
            { id: "username" as const, label: "Username", icon: User },
            { id: "password" as const, label: "Password", icon: KeyRound },
            { id: "email" as const, label: "Email", icon: Mail },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSettingsTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-medium transition-colors border-b-2 ${
                settingsTab === t.id
                  ? "text-cyan-400 border-cyan-400"
                  : "text-[#8899aa] border-transparent"
              }`}
              data-testid={`settings-tab-${t.id}`}
            >
              <t.icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-4 space-y-4">
          {settingsTab === "username" && (
            <>
              <div className="space-y-2">
                <Label className="text-xs text-[#8899aa]">
                  Current Username
                </Label>
                <Input
                  value={user.username}
                  disabled
                  className="bg-[#0a1628] border-white/5 text-white/50"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-[#8899aa]">New Username</Label>
                <Input
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="Enter new username"
                  className="bg-[#0a1628] border-white/10 text-white placeholder:text-[#556677]"
                  data-testid="input-settings-username"
                />
              </div>
              <Button
                onClick={() => usernameMutation.mutate()}
                disabled={
                  !newUsername ||
                  newUsername.length < 3 ||
                  usernameMutation.isPending
                }
                className="w-full bg-cyan-500 text-white no-default-hover-elevate no-default-active-elevate"
                data-testid="button-save-settings-username"
              >
                {usernameMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Update Username"
                )}
              </Button>
            </>
          )}

          {settingsTab === "password" && (
            <>
              <div className="space-y-2">
                <Label className="text-xs text-[#8899aa]">
                  Current Password
                </Label>
                <Input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="bg-[#0a1628] border-white/10 text-white placeholder:text-[#556677]"
                  data-testid="input-settings-current-password"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-[#8899aa]">New Password</Label>
                <Input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="bg-[#0a1628] border-white/10 text-white placeholder:text-[#556677]"
                  data-testid="input-settings-new-password"
                />
              </div>
              <Button
                onClick={() => passwordMutation.mutate()}
                disabled={
                  !currentPassword ||
                  !newPassword ||
                  newPassword.length < 6 ||
                  passwordMutation.isPending
                }
                className="w-full bg-cyan-500 text-white no-default-hover-elevate no-default-active-elevate"
                data-testid="button-save-settings-password"
              >
                {passwordMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Change Password"
                )}
              </Button>
            </>
          )}

          {settingsTab === "email" && (
            <>
              <div className="space-y-2">
                <Label className="text-xs text-[#8899aa]">Current Email</Label>
                <Input
                  value={user.email}
                  disabled
                  className="bg-[#0a1628] border-white/5 text-white/50"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-[#8899aa]">New Email</Label>
                <Input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="Enter new email"
                  className="bg-[#0a1628] border-white/10 text-white placeholder:text-[#556677]"
                  data-testid="input-settings-email"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-[#8899aa]">
                  Current Password (for verification)
                </Label>
                <Input
                  type="password"
                  value={emailPassword}
                  onChange={(e) => setEmailPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="bg-[#0a1628] border-white/10 text-white placeholder:text-[#556677]"
                  data-testid="input-settings-email-password"
                />
              </div>
              <Button
                onClick={() => emailMutation.mutate()}
                disabled={
                  !newEmail || !emailPassword || emailMutation.isPending
                }
                className="w-full bg-cyan-500 text-white no-default-hover-elevate no-default-active-elevate"
                data-testid="button-save-settings-email"
              >
                {emailMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Update Email"
                )}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ChatDialog({
  user,
  token,
  onClose,
}: {
  user: any;
  token: string;
  onClose: () => void;
}) {
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const { data, isLoading, refetch } = useQuery<{
    messages: Message[];
    adminId: number;
  }>({
    queryKey: ["/api/messages/my-conversation"],
    queryFn: async () => {
      const res = await fetch("/api/messages/my-conversation", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to load messages");
      return res.json();
    },
    refetchInterval: 3000,
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [data?.messages]);

  const sendMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await fetch("/api/messages/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.message);
      return d;
    },
    onSuccess: () => {
      setMessage("");
      refetch();
    },
    onError: (err: Error) => {
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  const handleSend = () => {
    const trimmed = message.trim();
    if (!trimmed) return;
    sendMutation.mutate(trimmed);
  };

  return (
    <div className="fixed inset-0 z-[60] flex flex-col">
      <div className="fixed inset-0 bg-black/60" onClick={onClose} />
      <div
        className="relative mt-auto w-full max-w-lg mx-auto bg-[#0d1a2d] border border-white/10 rounded-t-2xl flex flex-col z-10"
        style={{ height: "75vh" }}
        data-testid="dialog-chat"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 shrink-0">
          <div className="flex items-center gap-2">
            <Headphones className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold">Customer Support</h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-[#8899aa]"
            data-testid="button-close-chat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-cyan-400" />
            </div>
          ) : !data?.messages || data.messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Headphones className="w-10 h-10 text-[#556677] mb-3" />
              <p className="text-sm text-[#8899aa]">
                Start a conversation with our support team
              </p>
            </div>
          ) : (
            data.messages.map((msg) => {
              const isMine = msg.senderId === user.id;
              return (
                <div
                  key={msg.id}
                  className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                  data-testid={`message-${msg.id}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 ${
                      isMine
                        ? "bg-cyan-500 text-white rounded-br-md"
                        : "bg-[#111d32] text-white border border-white/5 rounded-bl-md"
                    }`}
                  >
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                    <p
                      className={`text-[10px] mt-1 ${isMine ? "text-white/60" : "text-[#556677]"}`}
                    >
                      {msg.createdAt
                        ? new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : ""}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="shrink-0 border-t border-white/5 p-3">
          <div className="flex items-center gap-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-[#111d32] border-white/10 text-white placeholder:text-[#556677] rounded-full"
              onKeyDown={(e) =>
                e.key === "Enter" && !e.shiftKey && handleSend()
              }
              data-testid="input-chat-message"
            />
            <button
              onClick={handleSend}
              disabled={!message.trim() || sendMutation.isPending}
              className="w-10 h-10 rounded-full bg-cyan-500 flex items-center justify-center shrink-0 disabled:opacity-50"
              data-testid="button-send-message"
            >
              {sendMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin text-white" />
              ) : (
                <Send className="w-4 h-4 text-white" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
