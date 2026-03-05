import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  LayoutDashboard,
  UserCog,
  KeyRound,
  Wallet,
  LogOut,
  Menu,
  X,
  Save,
  History,
  Loader2,
  MessageSquare,
  Send,
  ArrowLeft,
  Users,
  DollarSign,
  ArrowLeftRight,
  TrendingUp,
  Check,
  XCircle,
  FileText,
  CheckCircle2,
  Clock,
  Eye,
  ShieldCheck,
  UserCheck,
  Trash2,
  AlertTriangle,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  Filter,
  Calendar,
} from "lucide-react";
import { SiBitcoin, SiEthereum, SiDogecoin, SiTether } from "react-icons/si";
import { CircleDollarSign } from "lucide-react";
import type { Wallet as WalletType, WalletChangeLog, Message, Trade, UserBalance, KycRequest } from "@shared/schema";

const COIN_ICONS: Record<string, { icon: any; color: string }> = {
  BTC: { icon: SiBitcoin, color: "#F7931A" },
  ETH: { icon: SiEthereum, color: "#627EEA" },
  USDT: { icon: SiTether, color: "#26A17B" },
  USDC: { icon: CircleDollarSign, color: "#2775CA" },
  DOGE: { icon: SiDogecoin, color: "#C2A633" },
};

type AdminTab = "dashboard" | "users" | "approvals" | "userHistory" | "username" | "password" | "wallets" | "logs" | "messages" | "trades" | "settings" | "kyc";

const NAV_ITEMS: { id: AdminTab; label: string; icon: any }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "approvals", label: "User Approvals", icon: UserCheck },
  { id: "users", label: "Manage Users", icon: Users },
  { id: "userHistory", label: "User History", icon: History },
  { id: "kyc", label: "KYC Requests", icon: FileText },
  { id: "messages", label: "Messages", icon: MessageSquare },
  { id: "trades", label: "Manage Trades", icon: ArrowLeftRight },
  { id: "settings", label: "Trade Settings", icon: DollarSign },
  { id: "username", label: "Change Username", icon: UserCog },
  { id: "password", label: "Change Password", icon: KeyRound },
  { id: "wallets", label: "Manage Wallets", icon: Wallet },
  { id: "logs", label: "Change History", icon: History },
];

function AdminLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast({ title: "Error", description: data.message, variant: "destructive" });
        return;
      }

      if (data.user.role !== "admin") {
        toast({ title: "Access Denied", description: "Admin privileges required", variant: "destructive" });
        return;
      }

      login(data.token, data.user);
    } catch {
      toast({ title: "Error", description: "Something went wrong", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a1628] text-white flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="mx-auto w-14 h-14 rounded-full bg-cyan-500/10 flex items-center justify-center mb-4">
            <KeyRound className="w-6 h-6 text-cyan-400" />
          </div>
          <h1 className="text-xl font-bold mb-1">Admin Login</h1>
          <p className="text-sm text-[#8899aa]">Sign in with admin credentials</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="admin-email" className="text-xs text-[#8899aa]">Email</Label>
            <Input
              id="admin-email"
              type="email"
              placeholder="admin@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="bg-[#111d32] border-white/10 text-white placeholder:text-[#556677]"
              data-testid="input-admin-email"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="admin-password" className="text-xs text-[#8899aa]">Password</Label>
            <Input
              id="admin-password"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="bg-[#111d32] border-white/10 text-white placeholder:text-[#556677]"
              data-testid="input-admin-password"
            />
          </div>
          <Button
            type="submit"
            className="w-full bg-cyan-500 text-white font-semibold no-default-hover-elevate no-default-active-elevate"
            disabled={isLoading}
            data-testid="button-admin-login"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Sign In"}
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const { user, token, logout, updateUser } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { data: conversations } = useQuery<{ userId: number; username: string; unreadCount: number; lastMessage: string; lastMessageAt: string | null }[]>({
    queryKey: ["/api/admin/conversations"],
    queryFn: async () => {
      if (!token) return [];
      const res = await fetch("/api/admin/conversations", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!user && user.role === "admin",
    refetchInterval: 5000,
  });

  const totalUnread = conversations?.reduce((sum, c) => sum + c.unreadCount, 0) || 0;

  const { data: pendingTrades } = useQuery<any[]>({
    queryKey: ["/api/admin/trades"],
    queryFn: async () => {
      if (!token) return [];
      const res = await fetch("/api/admin/trades", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!user && user.role === "admin",
    refetchInterval: 5000,
  });

  const [tradesSeenCount, setTradesSeenCount] = useState(0);
  const pendingTradeCount = pendingTrades?.length || 0;
  const unseenTradeCount = Math.max(0, pendingTradeCount - tradesSeenCount);

  const { data: kycRequests } = useQuery<any[]>({
    queryKey: ["/api/admin/kyc"],
    queryFn: async () => {
      if (!token) return [];
      const res = await fetch("/api/admin/kyc", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!user && user.role === "admin",
    refetchInterval: 5000,
  });

  const [kycSeenCount, setKycSeenCount] = useState(0);
  const pendingKycCount = kycRequests?.filter((k: any) => k.status === "pending").length || 0;
  const unseenKycCount = Math.max(0, pendingKycCount - kycSeenCount);

  const { data: pendingUsers } = useQuery<{ id: number; username: string; email: string; createdAt: string | null }[]>({
    queryKey: ["/api/admin/pending-users"],
    queryFn: async () => {
      if (!token) return [];
      const res = await fetch("/api/admin/pending-users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!user && user.role === "admin",
    refetchInterval: 5000,
  });

  const [approvalSeenCount, setApprovalSeenCount] = useState(0);
  const pendingApprovalCount = pendingUsers?.length || 0;
  const unseenApprovalCount = Math.max(0, pendingApprovalCount - approvalSeenCount);

  useEffect(() => {
    if (user && user.role !== "admin") setLocation("/dashboard");
  }, [user, setLocation]);

  if (user && user.role !== "admin") return null;

  if (!user || user.role !== "admin") {
    return <AdminLoginForm />;
  }

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  const handleNavClick = (tab: AdminTab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
    if (tab === "trades") {
      setTradesSeenCount(pendingTradeCount);
    }
    if (tab === "kyc") {
      setKycSeenCount(pendingKycCount);
    }
    if (tab === "approvals") {
      setApprovalSeenCount(pendingApprovalCount);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a1628] text-white flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0d1a2d] border-r border-white/5 transform transition-transform duration-200 md:relative md:translate-x-0 flex flex-col ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-2 p-4 border-b border-white/5">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center shrink-0">
              <div className="w-4 h-4 rounded-full bg-cyan-400" />
            </div>
            <span className="font-bold text-sm tracking-tight">
              Sushi <span className="text-cyan-400">Pro</span>
              <span className="text-[#8899aa] text-xs ml-1">Admin</span>
            </span>
          </div>
          <button
            className="md:hidden w-8 h-8 flex items-center justify-center text-[#8899aa]"
            onClick={() => setSidebarOpen(false)}
            data-testid="button-close-sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                activeTab === item.id
                  ? "bg-cyan-500/10 text-cyan-400 font-medium"
                  : "text-[#8899aa]"
              }`}
              data-testid={`nav-${item.id}`}
            >
              <div className="flex items-center gap-3">
                <item.icon className="w-4 h-4 shrink-0" />
                {item.label}
              </div>
              {item.id === "messages" && totalUnread > 0 && (
                <span className="min-w-[20px] h-5 flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold px-1.5" data-testid="badge-unread-total">
                  {totalUnread}
                </span>
              )}
              {item.id === "trades" && unseenTradeCount > 0 && (
                <span className="min-w-[20px] h-5 flex items-center justify-center rounded-full bg-amber-500 text-white text-[10px] font-bold px-1.5" data-testid="badge-trades-count">
                  {unseenTradeCount}
                </span>
              )}
              {item.id === "kyc" && unseenKycCount > 0 && (
                <span className="min-w-[20px] h-5 flex items-center justify-center rounded-full bg-cyan-500 text-white text-[10px] font-bold px-1.5" data-testid="badge-kyc-count">
                  {unseenKycCount}
                </span>
              )}
              {item.id === "approvals" && unseenApprovalCount > 0 && (
                <span className="min-w-[20px] h-5 flex items-center justify-center rounded-full bg-emerald-500 text-white text-[10px] font-bold px-1.5" data-testid="badge-approvals-count">
                  {unseenApprovalCount}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="shrink-0 p-2 border-t border-white/5">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400"
            data-testid="button-admin-logout"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-[#0a1628]/90 backdrop-blur-lg border-b border-white/5">
          <div className="flex items-center gap-3 px-4 py-3">
            <button
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-lg text-[#8899aa]"
              onClick={() => setSidebarOpen(true)}
              data-testid="button-open-sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-semibold text-sm">
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label || "Dashboard"}
            </h1>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 max-w-2xl w-full mx-auto">
          {activeTab === "dashboard" && <DashboardTab user={user} />}
          {activeTab === "approvals" && <ApprovalsTab token={token!} />}
          {activeTab === "users" && <UsersTab token={token!} />}
          {activeTab === "userHistory" && <UserHistoryTab token={token!} />}
          {activeTab === "messages" && <MessagesTab token={token!} user={user} />}
          {activeTab === "username" && <UsernameTab token={token!} updateUser={updateUser} user={user} />}
          {activeTab === "password" && <PasswordTab token={token!} />}
          {activeTab === "wallets" && <WalletsTab token={token!} />}
          {activeTab === "trades" && <TradesTab token={token!} />}
          {activeTab === "settings" && <TradeSettingsTab token={token!} />}
          {activeTab === "kyc" && <KycTab token={token!} />}
          {activeTab === "logs" && <LogsTab token={token!} />}
        </main>
      </div>
    </div>
  );
}

function DashboardTab({ user }: { user: any }) {
  const { data: wallets } = useQuery<WalletType[]>({
    queryKey: ["/api/wallets"],
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold mb-1" data-testid="text-admin-welcome">Welcome, {user.username}</h2>
        <p className="text-sm text-[#8899aa]">Manage your crypto platform from here.</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#111d32] border border-white/5 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-cyan-400">{wallets?.length || 0}</p>
          <p className="text-xs text-[#8899aa] mt-1">Active Coins</p>
        </div>
        <div className="bg-[#111d32] border border-white/5 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-cyan-400 capitalize">{user.role}</p>
          <p className="text-xs text-[#8899aa] mt-1">Your Role</p>
        </div>
      </div>

      <div className="bg-[#111d32] border border-white/5 rounded-xl p-4 space-y-3">
        <h3 className="text-sm font-medium text-[#8899aa]">Account Info</h3>
        <div className="space-y-3">
          <div className="flex justify-between gap-2">
            <span className="text-sm text-[#8899aa]">Username</span>
            <span className="text-sm font-medium">{user.username}</span>
          </div>
          <div className="h-px bg-white/5" />
          <div className="flex justify-between gap-2">
            <span className="text-sm text-[#8899aa]">Email</span>
            <span className="text-sm font-medium">{user.email}</span>
          </div>
          <div className="h-px bg-white/5" />
          <div className="flex justify-between gap-2">
            <span className="text-sm text-[#8899aa]">Role</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 font-medium">{user.role}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ApprovalsTab({ token }: { token: string }) {
  const { toast } = useToast();

  const { data: pendingUsers, isLoading } = useQuery<{ id: number; username: string; email: string; createdAt: string | null }[]>({
    queryKey: ["/api/admin/pending-users"],
    queryFn: async () => {
      const res = await fetch("/api/admin/pending-users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return [];
      return res.json();
    },
    refetchInterval: 5000,
  });

  const approveMutation = useMutation({
    mutationFn: async (userId: number) => {
      const res = await fetch(`/api/admin/users/${userId}/approve`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pending-users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "Approved", description: "User has been approved and can now access the platform." });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (userId: number) => {
      const res = await fetch(`/api/admin/users/${userId}/reject`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pending-users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "Rejected", description: "User has been rejected and removed from the system." });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold mb-1">User Approvals</h2>
        <p className="text-sm text-[#8899aa]">Review and approve or reject new user registrations.</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl bg-white/5" />
          ))}
        </div>
      ) : !pendingUsers || pendingUsers.length === 0 ? (
        <div className="bg-[#111d32] border border-white/5 rounded-xl p-8 text-center">
          <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-500/50 mb-3" />
          <p className="text-sm font-medium mb-1">All Caught Up</p>
          <p className="text-xs text-[#8899aa]">No pending user approvals at the moment.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {pendingUsers.map((u) => (
            <div key={u.id} className="bg-[#111d32] border border-white/5 rounded-xl p-4" data-testid={`card-approval-${u.id}`}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0">
                    <span className="text-amber-400 font-bold text-sm">{u.username.charAt(0).toUpperCase()}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{u.username}</p>
                    <p className="text-xs text-[#8899aa] truncate">{u.email}</p>
                    {u.createdAt && (
                      <p className="text-[10px] text-[#556677] mt-0.5">
                        Signed up {new Date(u.createdAt).toLocaleDateString()} at {new Date(u.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => approveMutation.mutate(u.id)}
                    disabled={approveMutation.isPending || rejectMutation.isPending}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium hover:bg-emerald-500/20 transition-colors disabled:opacity-50"
                    data-testid={`button-approve-${u.id}`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    Approve
                  </button>
                  <button
                    onClick={() => rejectMutation.mutate(u.id)}
                    disabled={approveMutation.isPending || rejectMutation.isPending}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium hover:bg-red-500/20 transition-colors disabled:opacity-50"
                    data-testid={`button-reject-${u.id}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface HistoryUser {
  id: number;
  username: string;
  email: string;
  balance: string;
  balances: UserBalance[];
  createdAt: string | null;
  totalTrades: number;
  totalWins: number;
  totalLosses: number;
  totalProfit: string;
  totalLoss: string;
}

interface TradeHistoryData {
  user: { id: number; username: string; email: string };
  trades: Trade[];
  stats: { totalTrades: number; totalWins: number; totalLosses: number; totalProfit: string; totalLoss: string };
}

function UserHistoryTab({ token }: { token: string }) {
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [userPage, setUserPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const usersPerPage = 10;

  const { data: users, isLoading, isError } = useQuery<HistoryUser[]>({
    queryKey: ["/api/admin/user-history"],
    queryFn: async () => {
      const res = await fetch("/api/admin/user-history", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch user history");
      return res.json();
    },
    refetchInterval: 15000,
  });

  if (selectedUserId) {
    return (
      <UserTradeHistory
        token={token}
        userId={selectedUserId}
        onBack={() => setSelectedUserId(null)}
      />
    );
  }

  const filteredUsers = (users || []).filter(
    (u) =>
      u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(u.id).includes(searchTerm)
  );

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / usersPerPage));
  const clampedPage = Math.min(userPage, totalPages);
  if (clampedPage !== userPage) setUserPage(clampedPage);
  const paginatedUsers = filteredUsers.slice((clampedPage - 1) * usersPerPage, clampedPage * usersPerPage);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold mb-1">User History</h2>
        <p className="text-sm text-[#8899aa]">View all users with their trade statistics. Click View History for detailed trade data.</p>
      </div>

      <div className="relative">
        <input
          type="text"
          placeholder="Search by username, email, or ID..."
          value={searchTerm}
          onChange={(e) => { setSearchTerm(e.target.value); setUserPage(1); }}
          className="w-full bg-[#111d32] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-[#556677] focus:outline-none focus:border-cyan-500/30"
          data-testid="input-user-history-search"
        />
      </div>

      {isError ? (
        <div className="bg-red-500/5 border border-red-500/10 rounded-xl p-6 text-center">
          <XCircle className="w-8 h-8 mx-auto text-red-400 mb-2" />
          <p className="text-sm text-red-400 font-medium">Failed to load user history</p>
          <p className="text-xs text-[#8899aa] mt-1">Please try refreshing the page.</p>
        </div>
      ) : isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl bg-white/5" />
          ))}
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="bg-[#111d32] border border-white/5 rounded-xl p-8 text-center">
          <Users className="w-10 h-10 mx-auto text-[#556677] mb-3" />
          <p className="text-sm text-[#8899aa]">No users found.</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-sm" data-testid="table-user-history">
              <thead>
                <tr className="border-b border-white/5 text-[#8899aa] text-xs">
                  <th className="text-left py-3 px-2 font-medium">ID</th>
                  <th className="text-left py-3 px-2 font-medium">User</th>
                  <th className="text-right py-3 px-2 font-medium">Trades</th>
                  <th className="text-right py-3 px-2 font-medium">W/L</th>
                  <th className="text-right py-3 px-2 font-medium hidden sm:table-cell">Joined</th>
                  <th className="text-right py-3 px-2 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.map((u) => {
                  const winRate = u.totalTrades > 0 ? ((u.totalWins / u.totalTrades) * 100).toFixed(0) : "0";
                  return (
                    <tr key={u.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors" data-testid={`row-user-history-${u.id}`}>
                      <td className="py-3 px-2 text-[#8899aa] tabular-nums">{String(u.id).padStart(5, "0")}</td>
                      <td className="py-3 px-2">
                        <div>
                          <p className="font-medium text-xs">{u.username}</p>
                          <p className="text-[10px] text-[#556677]">{u.email}</p>
                        </div>
                      </td>
                      <td className="py-3 px-2 text-right tabular-nums">{u.totalTrades}</td>
                      <td className="py-3 px-2 text-right">
                        <span className="text-emerald-400 tabular-nums">{u.totalWins}</span>
                        <span className="text-[#556677] mx-0.5">/</span>
                        <span className="text-red-400 tabular-nums">{u.totalLosses}</span>
                        <span className="text-[10px] text-[#556677] ml-1">({winRate}%)</span>
                      </td>
                      <td className="py-3 px-2 text-right text-[#8899aa] text-xs hidden sm:table-cell">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "-"}
                      </td>
                      <td className="py-3 px-2 text-right">
                        <button
                          onClick={() => setSelectedUserId(u.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[11px] font-medium hover:bg-cyan-500/20 transition-colors"
                          data-testid={`button-view-history-${u.id}`}
                        >
                          <Eye className="w-3 h-3" />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-[#8899aa]">
                Showing {(userPage - 1) * usersPerPage + 1}-{Math.min(userPage * usersPerPage, filteredUsers.length)} of {filteredUsers.length}
              </p>
              <div className="flex items-center gap-1">
                <button onClick={() => setUserPage(1)} disabled={userPage === 1} className="w-7 h-7 flex items-center justify-center rounded text-[#8899aa] disabled:opacity-30 hover:bg-white/5" data-testid="button-page-first"><ChevronsLeft className="w-3.5 h-3.5" /></button>
                <button onClick={() => setUserPage(p => Math.max(1, p - 1))} disabled={userPage === 1} className="w-7 h-7 flex items-center justify-center rounded text-[#8899aa] disabled:opacity-30 hover:bg-white/5" data-testid="button-page-prev"><ChevronLeft className="w-3.5 h-3.5" /></button>
                <span className="text-xs text-[#8899aa] px-2 tabular-nums">{userPage}/{totalPages}</span>
                <button onClick={() => setUserPage(p => Math.min(totalPages, p + 1))} disabled={userPage === totalPages} className="w-7 h-7 flex items-center justify-center rounded text-[#8899aa] disabled:opacity-30 hover:bg-white/5" data-testid="button-page-next"><ChevronRight className="w-3.5 h-3.5" /></button>
                <button onClick={() => setUserPage(totalPages)} disabled={userPage === totalPages} className="w-7 h-7 flex items-center justify-center rounded text-[#8899aa] disabled:opacity-30 hover:bg-white/5" data-testid="button-page-last"><ChevronsRight className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function UserTradeHistory({ token, userId, onBack }: { token: string; userId: number; onBack: () => void }) {
  const [tradePage, setTradePage] = useState(1);
  const [filterResult, setFilterResult] = useState<"all" | "win" | "loss">("all");
  const [filterCoin, setFilterCoin] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"date" | "amount" | "profit">("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const tradesPerPage = 15;

  const { data, isLoading, isError } = useQuery<TradeHistoryData>({
    queryKey: ["/api/admin/user-history", userId, "trades"],
    queryFn: async () => {
      const res = await fetch(`/api/admin/user-history/${userId}/trades`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch trade history");
      return res.json();
    },
  });

  const allTrades = (data?.trades || []).filter(t => t.status === "win" || t.status === "loss");
  const stats = data?.stats;
  const user = data?.user;

  let filtered = allTrades.filter((t) => {
    if (filterResult !== "all" && t.status !== filterResult) return false;
    if (filterCoin !== "all" && t.coinName !== filterCoin) return false;
    if (dateFrom) {
      const tradeDate = new Date(t.createdAt!).toISOString().split("T")[0];
      if (tradeDate < dateFrom) return false;
    }
    if (dateTo) {
      const tradeDate = new Date(t.createdAt!).toISOString().split("T")[0];
      if (tradeDate > dateTo) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    let cmp = 0;
    if (sortBy === "date") {
      cmp = new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime();
    } else if (sortBy === "amount") {
      cmp = parseFloat(a.betAmount) - parseFloat(b.betAmount);
    } else if (sortBy === "profit") {
      cmp = parseFloat(a.resultAmount || "0") - parseFloat(b.resultAmount || "0");
    }
    return sortDir === "asc" ? cmp : -cmp;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / tradesPerPage));
  const clampedTradePage = Math.min(tradePage, totalPages);
  if (clampedTradePage !== tradePage) setTradePage(clampedTradePage);
  const paginated = filtered.slice((clampedTradePage - 1) * tradesPerPage, clampedTradePage * tradesPerPage);
  const winRate = stats && stats.totalTrades > 0 ? ((stats.totalWins / stats.totalTrades) * 100).toFixed(1) : "0";
  const coins = [...new Set(allTrades.map(t => t.coinName))];

  const toggleSort = (field: "date" | "amount" | "profit") => {
    if (sortBy === field) {
      setSortDir(d => d === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortDir("desc");
    }
    setTradePage(1);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="w-9 h-9 flex items-center justify-center rounded-lg text-[#8899aa] hover:bg-white/5" data-testid="button-back-history">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-lg font-bold">{user?.username || "User"}'s Trade History</h2>
          <p className="text-xs text-[#8899aa]">{user?.email}</p>
        </div>
      </div>

      {isError ? (
        <div className="bg-red-500/5 border border-red-500/10 rounded-xl p-6 text-center">
          <XCircle className="w-8 h-8 mx-auto text-red-400 mb-2" />
          <p className="text-sm text-red-400 font-medium">Failed to load trade history</p>
          <p className="text-xs text-[#8899aa] mt-1">Please try again later.</p>
        </div>
      ) : isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl bg-white/5" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="bg-[#111d32] border border-white/5 rounded-xl p-3 text-center">
              <BarChart3 className="w-5 h-5 mx-auto text-cyan-400 mb-1" />
              <p className="text-lg font-bold tabular-nums">{stats?.totalTrades || 0}</p>
              <p className="text-[10px] text-[#8899aa]">Total Trades</p>
            </div>
            <div className="bg-[#111d32] border border-white/5 rounded-xl p-3 text-center">
              <CheckCircle2 className="w-5 h-5 mx-auto text-emerald-400 mb-1" />
              <p className="text-lg font-bold tabular-nums text-emerald-400">{stats?.totalWins || 0}</p>
              <p className="text-[10px] text-[#8899aa]">Total Wins</p>
            </div>
            <div className="bg-[#111d32] border border-white/5 rounded-xl p-3 text-center">
              <XCircle className="w-5 h-5 mx-auto text-red-400 mb-1" />
              <p className="text-lg font-bold tabular-nums text-red-400">{stats?.totalLosses || 0}</p>
              <p className="text-[10px] text-[#8899aa]">Total Losses</p>
            </div>
            <div className="bg-[#111d32] border border-white/5 rounded-xl p-3 text-center">
              <TrendingUp className="w-5 h-5 mx-auto text-amber-400 mb-1" />
              <p className="text-lg font-bold tabular-nums text-amber-400">{winRate}%</p>
              <p className="text-[10px] text-[#8899aa]">Win Rate</p>
            </div>
            <div className="bg-[#111d32] border border-white/5 rounded-xl p-3 text-center">
              <DollarSign className="w-5 h-5 mx-auto text-emerald-400 mb-1" />
              <p className="text-sm font-bold tabular-nums text-emerald-400">{parseFloat(stats?.totalProfit || "0").toFixed(4)}</p>
              <p className="text-[10px] text-[#8899aa]">Total Profit</p>
            </div>
            <div className="bg-[#111d32] border border-white/5 rounded-xl p-3 text-center">
              <DollarSign className="w-5 h-5 mx-auto text-red-400 mb-1" />
              <p className="text-sm font-bold tabular-nums text-red-400">{parseFloat(stats?.totalLoss || "0").toFixed(4)}</p>
              <p className="text-[10px] text-[#8899aa]">Total Loss</p>
            </div>
          </div>

          <div className="bg-[#111d32] border border-white/5 rounded-xl p-3 space-y-3">
            <div className="flex items-center gap-2 text-xs text-[#8899aa]">
              <Filter className="w-3.5 h-3.5" />
              <span>Filters</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <select
                value={filterResult}
                onChange={(e) => { setFilterResult(e.target.value as any); setTradePage(1); }}
                className="bg-[#0a1628] border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white"
                data-testid="select-filter-result"
              >
                <option value="all">All Results</option>
                <option value="win">Wins Only</option>
                <option value="loss">Losses Only</option>
              </select>
              <select
                value={filterCoin}
                onChange={(e) => { setFilterCoin(e.target.value); setTradePage(1); }}
                className="bg-[#0a1628] border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white"
                data-testid="select-filter-coin"
              >
                <option value="all">All Coins</option>
                {coins.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <div className="relative">
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => { setDateFrom(e.target.value); setTradePage(1); }}
                  className="w-full bg-[#0a1628] border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white"
                  placeholder="From"
                  data-testid="input-date-from"
                />
              </div>
              <div className="relative">
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => { setDateTo(e.target.value); setTradePage(1); }}
                  className="w-full bg-[#0a1628] border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white"
                  placeholder="To"
                  data-testid="input-date-to"
                />
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-[#111d32] border border-white/5 rounded-xl p-8 text-center">
              <ArrowLeftRight className="w-10 h-10 mx-auto text-[#556677] mb-3" />
              <p className="text-sm text-[#8899aa]">No trades found matching filters.</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-xs" data-testid="table-trade-history">
                  <thead>
                    <tr className="border-b border-white/5 text-[#8899aa]">
                      <th className="text-left py-2.5 px-2 font-medium">ID</th>
                      <th className="text-left py-2.5 px-2 font-medium">Pair</th>
                      <th className="text-left py-2.5 px-2 font-medium">Type</th>
                      <th className="text-right py-2.5 px-2 font-medium cursor-pointer select-none" onClick={() => toggleSort("amount")} data-testid="sort-amount">
                        <span className="inline-flex items-center gap-0.5">Amount <ArrowUpDown className="w-3 h-3" /></span>
                      </th>
                      <th className="text-right py-2.5 px-2 font-medium">Result</th>
                      <th className="text-right py-2.5 px-2 font-medium cursor-pointer select-none" onClick={() => toggleSort("profit")} data-testid="sort-profit">
                        <span className="inline-flex items-center gap-0.5">P/L <ArrowUpDown className="w-3 h-3" /></span>
                      </th>
                      <th className="text-right py-2.5 px-2 font-medium cursor-pointer select-none hidden sm:table-cell" onClick={() => toggleSort("date")} data-testid="sort-date">
                        <span className="inline-flex items-center gap-0.5">Date <ArrowUpDown className="w-3 h-3" /></span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map((t) => {
                      const ra = parseFloat(t.resultAmount || "0");
                      const isWin = t.status === "win";
                      return (
                        <tr key={t.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors" data-testid={`row-trade-${t.id}`}>
                          <td className="py-2.5 px-2 text-[#8899aa] tabular-nums">{t.id}</td>
                          <td className="py-2.5 px-2 font-medium">{t.coinName}/USDT</td>
                          <td className="py-2.5 px-2">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${t.tradeType === "buy" ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"}`}>
                              {t.tradeType === "buy" ? "Buy" : "Sell"}
                            </span>
                          </td>
                          <td className="py-2.5 px-2 text-right tabular-nums">{parseFloat(t.betAmount).toFixed(4)}</td>
                          <td className="py-2.5 px-2 text-right">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${isWin ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"}`}>
                              {isWin ? "WIN" : "LOSS"}
                            </span>
                          </td>
                          <td className={`py-2.5 px-2 text-right tabular-nums font-medium ${ra > 0 ? "text-emerald-400" : ra < 0 ? "text-red-400" : "text-[#8899aa]"}`}>
                            {ra > 0 ? "+" : ""}{ra.toFixed(4)}
                          </td>
                          <td className="py-2.5 px-2 text-right text-[#556677] hidden sm:table-cell">
                            {t.createdAt ? (
                              <div>
                                <div>{new Date(t.createdAt).toLocaleDateString()}</div>
                                <div className="text-[9px]">{new Date(t.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
                              </div>
                            ) : "-"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-2">
                  <p className="text-xs text-[#8899aa]">
                    Showing {(tradePage - 1) * tradesPerPage + 1}-{Math.min(tradePage * tradesPerPage, filtered.length)} of {filtered.length}
                  </p>
                  <div className="flex items-center gap-1">
                    <button onClick={() => setTradePage(1)} disabled={tradePage === 1} className="w-7 h-7 flex items-center justify-center rounded text-[#8899aa] disabled:opacity-30 hover:bg-white/5"><ChevronsLeft className="w-3.5 h-3.5" /></button>
                    <button onClick={() => setTradePage(p => Math.max(1, p - 1))} disabled={tradePage === 1} className="w-7 h-7 flex items-center justify-center rounded text-[#8899aa] disabled:opacity-30 hover:bg-white/5"><ChevronLeft className="w-3.5 h-3.5" /></button>
                    <span className="text-xs text-[#8899aa] px-2 tabular-nums">{tradePage}/{totalPages}</span>
                    <button onClick={() => setTradePage(p => Math.min(totalPages, p + 1))} disabled={tradePage === totalPages} className="w-7 h-7 flex items-center justify-center rounded text-[#8899aa] disabled:opacity-30 hover:bg-white/5"><ChevronRight className="w-3.5 h-3.5" /></button>
                    <button onClick={() => setTradePage(totalPages)} disabled={tradePage === totalPages} className="w-7 h-7 flex items-center justify-center rounded text-[#8899aa] disabled:opacity-30 hover:bg-white/5"><ChevronsRight className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}

const ADMIN_COINS = ["BTC", "ETH", "USDT", "USDC", "DOGE"] as const;

function UsersTab({ token }: { token: string }) {
  const { toast } = useToast();
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [editCoin, setEditCoin] = useState<string>("USDT");
  const [editBalance, setEditBalance] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const { data: users, isLoading } = useQuery<{ id: number; username: string; email: string; balance: string; balances: UserBalance[]; createdAt: string | null }[]>({
    queryKey: ["/api/admin/users"],
    queryFn: async () => {
      const res = await fetch("/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch users");
      return res.json();
    },
    refetchInterval: 10000,
  });

  const balanceMutation = useMutation({
    mutationFn: async ({ userId, coinName, balance }: { userId: number; coinName: string; balance: string }) => {
      const res = await fetch("/api/admin/users/balance", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ userId, coinName, balance }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      setEditingUserId(null);
      setEditBalance("");
      toast({ title: "Success", description: "Balance updated" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (userId: number) => {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/user-history"] });
      setConfirmDeleteId(null);
      toast({ title: "Deleted", description: data.message });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold mb-1">Manage Users</h2>
        <p className="text-sm text-[#8899aa]">View registered users and set per-coin balances.</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl bg-white/5" />
          ))}
        </div>
      ) : !users || users.length === 0 ? (
        <div className="bg-[#111d32] border border-white/5 rounded-xl p-8 text-center">
          <Users className="w-10 h-10 mx-auto text-[#556677] mb-3" />
          <p className="text-sm text-[#8899aa]">No registered users yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {users.map((u) => {
            const isEditing = editingUserId === u.id;
            const balances = u.balances || [];

            return (
              <div key={u.id} className="bg-[#111d32] border border-white/5 rounded-xl p-4 space-y-3" data-testid={`card-user-${u.id}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-cyan-500/20 flex items-center justify-center shrink-0">
                      <span className="text-cyan-400 font-bold text-xs">{u.username.charAt(0).toUpperCase()}</span>
                    </div>
                    <div>
                      <p className="font-medium text-sm">{u.username}</p>
                      <p className="text-xs text-[#8899aa]">{u.email}</p>
                    </div>
                  </div>
                  {!isEditing && (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setEditingUserId(u.id);
                          setEditCoin("USDT");
                          const usdtBal = balances.find(b => b.coinName === "USDT");
                          setEditBalance(usdtBal?.balance || "0");
                        }}
                        className="text-xs px-3 py-1.5 rounded-lg border border-white/10 text-[#8899aa]"
                        data-testid={`button-edit-balance-${u.id}`}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(u.id)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg border border-red-500/20 text-red-400/60 hover:bg-red-500/10 hover:text-red-400 transition-colors"
                        data-testid={`button-delete-user-${u.id}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  {balances.map((bal) => {
                    const meta = COIN_ICONS[bal.coinName];
                    if (!meta) return null;
                    const Icon = meta.icon;
                    const amount = parseFloat(bal.balance || "0");
                    return (
                      <div key={bal.coinName} className="flex items-center justify-between" data-testid={`text-user-balance-${u.id}-${bal.coinName}`}>
                        <div className="flex items-center gap-1.5">
                          <Icon className="w-3.5 h-3.5" style={{ color: meta.color }} />
                          <span className="text-xs text-[#8899aa]">{bal.coinName}</span>
                        </div>
                        <span className="text-xs font-bold text-white tabular-nums">
                          {amount > 0 ? amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 8 }) : "0.00"}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {confirmDeleteId === u.id && (
                  <div className="bg-red-500/5 border border-red-500/10 rounded-xl p-4 space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-full bg-red-500/10 flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-4 h-4 text-red-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-red-400">Delete {u.username}?</p>
                        <p className="text-xs text-[#8899aa] mt-1 leading-relaxed">
                          This will permanently delete the user and all their data including balances, trades, messages, KYC records, and transfer logs.
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => deleteMutation.mutate(u.id)}
                        disabled={deleteMutation.isPending}
                        className="flex-1 py-2 rounded-lg bg-red-500 text-white text-xs font-bold disabled:opacity-50 flex items-center justify-center gap-1.5"
                        data-testid={`button-confirm-delete-${u.id}`}
                      >
                        {deleteMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                        {deleteMutation.isPending ? "Deleting..." : "Yes, Delete"}
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-4 py-2 text-xs rounded-lg border border-white/10 text-[#8899aa]"
                        data-testid={`button-cancel-delete-${u.id}`}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {isEditing && (
                  <div className="space-y-3 pt-1 border-t border-white/5">
                    <div className="space-y-2">
                      <Label className="text-xs text-[#8899aa]">Select Coin</Label>
                      <div className="flex gap-1.5 flex-wrap">
                        {ADMIN_COINS.map((coin) => {
                          const meta = COIN_ICONS[coin];
                          const Icon = meta.icon;
                          return (
                            <button
                              key={coin}
                              onClick={() => {
                                setEditCoin(coin);
                                const coinBal = balances.find(b => b.coinName === coin);
                                setEditBalance(coinBal?.balance || "0");
                              }}
                              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors ${
                                editCoin === coin
                                  ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400"
                                  : "bg-[#0a1628] border-white/5 text-[#8899aa]"
                              }`}
                              data-testid={`button-coin-select-${u.id}-${coin}`}
                            >
                              <Icon className="w-3 h-3" style={{ color: meta.color }} />
                              {coin}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs text-[#8899aa]">Set {editCoin} Balance</Label>
                      <Input
                        type="text"
                        value={editBalance}
                        onChange={(e) => setEditBalance(e.target.value)}
                        placeholder="0.00"
                        className="bg-[#0a1628] border-white/10 text-white placeholder:text-[#556677]"
                        data-testid={`input-balance-${u.id}`}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => balanceMutation.mutate({ userId: u.id, coinName: editCoin, balance: editBalance })}
                        disabled={!editBalance || balanceMutation.isPending}
                        className="flex-1 bg-cyan-500 text-white no-default-hover-elevate no-default-active-elevate"
                        data-testid={`button-save-balance-${u.id}`}
                      >
                        {balanceMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : `Save ${editCoin} Balance`}
                      </Button>
                      <button
                        onClick={() => { setEditingUserId(null); setEditBalance(""); }}
                        className="px-4 py-1.5 text-sm rounded-lg border border-white/10 text-[#8899aa]"
                        data-testid={`button-cancel-balance-${u.id}`}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MessagesTab({ token, user }: { token: string; user: any }) {
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedUsername, setSelectedUsername] = useState("");

  const { data: conversations, isLoading } = useQuery<{ userId: number; username: string; unreadCount: number; lastMessage: string; lastMessageAt: string | null }[]>({
    queryKey: ["/api/admin/conversations"],
    queryFn: async () => {
      const res = await fetch("/api/admin/conversations", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
    refetchInterval: 5000,
  });

  if (selectedUserId !== null) {
    return (
      <AdminChatView
        token={token}
        adminUser={user}
        userId={selectedUserId}
        username={selectedUsername}
        onBack={() => {
          setSelectedUserId(null);
          setSelectedUsername("");
          queryClient.invalidateQueries({ queryKey: ["/api/admin/conversations"] });
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold mb-1">Messages</h2>
        <p className="text-sm text-[#8899aa]">View and reply to user support messages.</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl bg-white/5" />
          ))}
        </div>
      ) : !conversations || conversations.length === 0 ? (
        <div className="bg-[#111d32] border border-white/5 rounded-xl p-8 text-center">
          <MessageSquare className="w-10 h-10 mx-auto text-[#556677] mb-3" />
          <p className="text-sm text-[#8899aa]">No conversations yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {conversations.map((conv) => (
            <button
              key={conv.userId}
              onClick={() => {
                setSelectedUserId(conv.userId);
                setSelectedUsername(conv.username);
              }}
              className="w-full flex items-center justify-between gap-3 p-4 rounded-xl bg-[#111d32] border border-white/5 text-left"
              data-testid={`conversation-${conv.userId}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-cyan-500/20 flex items-center justify-center shrink-0">
                  <span className="text-cyan-400 font-bold text-sm">
                    {conv.username.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{conv.username}</p>
                  <p className="text-xs text-[#8899aa] truncate">{conv.lastMessage}</p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                {conv.unreadCount > 0 && (
                  <span className="min-w-[20px] h-5 flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold px-1.5" data-testid={`unread-${conv.userId}`}>
                    {conv.unreadCount}
                  </span>
                )}
                {conv.lastMessageAt && (
                  <span className="text-[10px] text-[#556677]">
                    {new Date(conv.lastMessageAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function AdminChatView({
  token,
  adminUser,
  userId,
  username,
  onBack,
}: {
  token: string;
  adminUser: any;
  userId: number;
  username: string;
  onBack: () => void;
}) {
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const { data: messages, isLoading, refetch } = useQuery<Message[]>({
    queryKey: ["/api/messages/conversation", userId],
    queryFn: async () => {
      const res = await fetch(`/api/messages/conversation/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to load");
      return res.json();
    },
    refetchInterval: 3000,
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await fetch("/api/messages/send", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ content, receiverId: userId }),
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
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const handleSend = () => {
    const trimmed = message.trim();
    if (!trimmed) return;
    sendMutation.mutate(trimmed);
  };

  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 60px)" }}>
      <div className="flex items-center gap-3 pb-4 border-b border-white/5 mb-4 shrink-0">
        <button onClick={onBack} className="w-8 h-8 flex items-center justify-center rounded-lg text-[#8899aa]" data-testid="button-back-messages">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center shrink-0">
          <span className="text-cyan-400 font-bold text-xs">{username.charAt(0).toUpperCase()}</span>
        </div>
        <p className="font-medium text-sm">{username}</p>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pb-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-cyan-400" />
          </div>
        ) : !messages || messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <MessageSquare className="w-10 h-10 text-[#556677] mb-3" />
            <p className="text-sm text-[#8899aa]">No messages yet.</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.senderId === adminUser.id;
            return (
              <div
                key={msg.id}
                className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                data-testid={`admin-message-${msg.id}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 ${
                    isMine
                      ? "bg-cyan-500 text-white rounded-br-md"
                      : "bg-[#111d32] text-white border border-white/5 rounded-bl-md"
                  }`}
                >
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                  <p className={`text-[10px] mt-1 ${isMine ? "text-white/60" : "text-[#556677]"}`}>
                    {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="shrink-0 border-t border-white/5 pt-3">
        <div className="flex items-center gap-2">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a reply..."
            className="flex-1 bg-[#111d32] border-white/10 text-white placeholder:text-[#556677] rounded-full"
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            data-testid="input-admin-chat"
          />
          <button
            onClick={handleSend}
            disabled={!message.trim() || sendMutation.isPending}
            className="w-10 h-10 rounded-full bg-cyan-500 flex items-center justify-center shrink-0 disabled:opacity-50"
            data-testid="button-admin-send"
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
  );
}

function UsernameTab({ token, updateUser, user }: { token: string; updateUser: (u: any) => void; user: any }) {
  const [newUsername, setNewUsername] = useState("");
  const { toast } = useToast();

  const mutation = useMutation({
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
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold mb-1">Change Username</h2>
        <p className="text-sm text-[#8899aa]">Update your display name.</p>
      </div>

      <div className="bg-[#111d32] border border-white/5 rounded-xl p-4 space-y-4">
        <div className="space-y-2">
          <Label className="text-xs text-[#8899aa]">Current Username</Label>
          <Input value={user.username} disabled className="bg-[#0a1628] border-white/5 text-white/50" data-testid="input-current-username" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="newUsername" className="text-xs text-[#8899aa]">New Username</Label>
          <Input
            id="newUsername"
            value={newUsername}
            onChange={(e) => setNewUsername(e.target.value)}
            placeholder="Enter new username"
            className="bg-[#0a1628] border-white/10 text-white placeholder:text-[#556677]"
            data-testid="input-new-username"
          />
        </div>
        <Button
          onClick={() => mutation.mutate()}
          disabled={!newUsername || mutation.isPending}
          className="w-full bg-cyan-500 text-white no-default-hover-elevate no-default-active-elevate"
          data-testid="button-save-username"
        >
          {mutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Update Username"}
        </Button>
      </div>
    </div>
  );
}

function PasswordTab({ token }: { token: string }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const { toast } = useToast();

  const mutation = useMutation({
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
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold mb-1">Change Password</h2>
        <p className="text-sm text-[#8899aa]">Secure your account with a new password.</p>
      </div>

      <div className="bg-[#111d32] border border-white/5 rounded-xl p-4 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="currentPassword" className="text-xs text-[#8899aa]">Current Password</Label>
          <Input
            id="currentPassword"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Enter current password"
            className="bg-[#0a1628] border-white/10 text-white placeholder:text-[#556677]"
            data-testid="input-current-password"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="newPassword" className="text-xs text-[#8899aa]">New Password</Label>
          <Input
            id="newPassword"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="At least 6 characters"
            className="bg-[#0a1628] border-white/10 text-white placeholder:text-[#556677]"
            data-testid="input-new-password"
          />
        </div>
        <Button
          onClick={() => mutation.mutate()}
          disabled={!currentPassword || !newPassword || mutation.isPending}
          className="w-full bg-cyan-500 text-white no-default-hover-elevate no-default-active-elevate"
          data-testid="button-save-password"
        >
          {mutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Change Password"}
        </Button>
      </div>
    </div>
  );
}

function WalletsTab({ token }: { token: string }) {
  const { data: wallets, isLoading } = useQuery<WalletType[]>({
    queryKey: ["/api/wallets"],
  });

  const [editingCoin, setEditingCoin] = useState<string | null>(null);
  const [editAddress, setEditAddress] = useState("");
  const [editNetworks, setEditNetworks] = useState<string[]>([]);
  const { toast } = useToast();

  const mutation = useMutation({
    mutationFn: async (coinName: string) => {
      const res = await fetch(`/api/admin/wallets/${coinName}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ walletAddress: editAddress, networks: editNetworks }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wallets"] });
      setEditingCoin(null);
      toast({ title: "Success", description: "Wallet updated" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const startEdit = (wallet: WalletType) => {
    setEditingCoin(wallet.coinName);
    setEditAddress(wallet.walletAddress);
    setEditNetworks([...wallet.networks]);
  };

  const [networkInput, setNetworkInput] = useState("");

  const addNetwork = () => {
    const trimmed = networkInput.trim();
    if (trimmed && !editNetworks.includes(trimmed)) {
      setEditNetworks((prev) => [...prev, trimmed]);
    }
    setNetworkInput("");
  };

  const removeNetwork = (network: string) => {
    setEditNetworks((prev) => prev.filter((n) => n !== network));
  };

  const handleNetworkKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addNetwork();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold mb-1">Manage Wallets</h2>
        <p className="text-sm text-[#8899aa]">Edit wallet addresses and networks for each coin.</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl bg-white/5" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {wallets?.map((wallet) => {
            const meta = COIN_ICONS[wallet.coinName] || { icon: CircleDollarSign, color: "#888" };
            const Icon = meta.icon;
            const isEditing = editingCoin === wallet.coinName;

            return (
              <div key={wallet.coinName} className="bg-[#111d32] border border-white/5 rounded-xl p-4 space-y-3" data-testid={`card-wallet-${wallet.coinName}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${meta.color}20` }}
                    >
                      <Icon className="w-4 h-4" style={{ color: meta.color }} />
                    </div>
                    <span className="font-medium text-sm">{wallet.coinName}</span>
                  </div>
                  {!isEditing && (
                    <button
                      onClick={() => startEdit(wallet)}
                      className="text-xs px-3 py-1.5 rounded-lg border border-white/10 text-[#8899aa]"
                      data-testid={`button-edit-${wallet.coinName}`}
                    >
                      Edit
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label className="text-xs text-[#8899aa]">Wallet Address</Label>
                      <Input
                        value={editAddress}
                        onChange={(e) => setEditAddress(e.target.value)}
                        className="text-xs font-mono bg-[#0a1628] border-white/10 text-white"
                        data-testid={`input-address-${wallet.coinName}`}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs text-[#8899aa]">Supported Networks</Label>
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {editNetworks.map((net) => (
                          <span
                            key={net}
                            className="text-xs px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-medium flex items-center gap-1.5"
                          >
                            {net}
                            <button
                              onClick={() => removeNetwork(net)}
                              className="hover:text-red-400 transition-colors"
                              data-testid={`button-remove-network-${net}`}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          value={networkInput}
                          onChange={(e) => setNetworkInput(e.target.value)}
                          onKeyDown={handleNetworkKeyDown}
                          placeholder="Type network name and press Enter"
                          className="text-xs bg-[#0a1628] border-white/10 text-white placeholder:text-[#556677]"
                          data-testid={`input-network-${wallet.coinName}`}
                        />
                        <Button
                          type="button"
                          size="sm"
                          onClick={addNetwork}
                          disabled={!networkInput.trim()}
                          className="shrink-0 bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 no-default-hover-elevate no-default-active-elevate"
                          data-testid={`button-add-network-${wallet.coinName}`}
                        >
                          Add
                        </Button>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => mutation.mutate(wallet.coinName)}
                        disabled={mutation.isPending || !editAddress || editNetworks.length === 0}
                        className="flex-1 bg-cyan-500 text-white no-default-hover-elevate no-default-active-elevate"
                        data-testid={`button-save-${wallet.coinName}`}
                      >
                        {mutation.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <Save className="w-3 h-3 mr-1" /> Save
                          </>
                        )}
                      </Button>
                      <button
                        onClick={() => setEditingCoin(null)}
                        className="px-4 py-1.5 text-sm rounded-lg border border-white/10 text-[#8899aa]"
                        data-testid={`button-cancel-${wallet.coinName}`}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <code className="text-xs text-[#8899aa] break-all font-mono block">
                      {wallet.walletAddress}
                    </code>
                    <div className="flex flex-wrap gap-1.5">
                      {wallet.networks.map((net) => (
                        <span key={net} className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-[#8899aa]">
                          {net}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function TradeSettingsTab({ token }: { token: string }) {
  const { toast } = useToast();
  const [minBet, setMinBet] = useState("");

  const { data: settings, isLoading } = useQuery<{ min_bet_amount: string }>({
    queryKey: ["/api/admin/settings"],
    queryFn: async () => {
      const res = await fetch("/api/admin/settings", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });

  useEffect(() => {
    if (settings) {
      setMinBet(settings.min_bet_amount || "1");
    }
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ key: "min_bet_amount", value: minBet }),
      });
      if (!res.ok) throw new Error("Failed to save");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/settings"] });
      toast({ title: "Saved", description: "Minimum bet amount updated" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="py-6 space-y-4">
        <h2 className="text-lg font-bold">Trade Settings</h2>
        <Skeleton className="h-20 w-full rounded-xl bg-[#111d32]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold mb-1">Trade Settings</h2>
        <p className="text-sm text-[#8899aa]">Configure global trade parameters.</p>
      </div>

      <div className="bg-[#111d32] border border-white/5 rounded-xl p-4 space-y-4">
        <div className="space-y-2">
          <Label className="text-xs text-[#8899aa]">Minimum Bet Amount</Label>
          <Input
            type="text"
            value={minBet}
            onChange={(e) => setMinBet(e.target.value)}
            placeholder="1"
            className="bg-[#0a1628] border-white/10 text-white placeholder:text-[#556677]"
            data-testid="input-min-bet"
          />
          <p className="text-[10px] text-[#556677]">Users cannot place trades below this amount (applies to all coins).</p>
        </div>
        <Button
          onClick={() => saveMutation.mutate()}
          disabled={!minBet || saveMutation.isPending}
          className="w-full bg-cyan-500 text-white no-default-hover-elevate no-default-active-elevate"
          data-testid="button-save-min-bet"
        >
          {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Settings"}
        </Button>
      </div>

      <div className="bg-[#111d32] border border-white/5 rounded-xl p-4 space-y-3">
        <h3 className="text-sm font-medium text-[#8899aa]">Duration / Profit Mapping</h3>
        <p className="text-[10px] text-[#556677]">Default profit percentages per duration. You can override per-trade when deciding win/loss.</p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { seconds: 30, profit: 20 }, { seconds: 60, profit: 25 },
            { seconds: 90, profit: 30 }, { seconds: 120, profit: 35 },
            { seconds: 180, profit: 40 }, { seconds: 240, profit: 45 },
            { seconds: 360, profit: 50 }, { seconds: 480, profit: 55 },
          ].map((d) => (
            <div key={d.seconds} className="flex items-center justify-between p-2 rounded-lg bg-[#0a1628] border border-white/5">
              <span className="text-xs text-[#8899aa]">{d.seconds}s</span>
              <span className="text-xs font-bold text-cyan-400">{d.profit}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TradesTab({ token }: { token: string }) {
  const { toast } = useToast();
  const [editProfitId, setEditProfitId] = useState<number | null>(null);
  const [editProfitValue, setEditProfitValue] = useState("");
  const { data: trades, isLoading, refetch } = useQuery<(Trade & { username: string })[]>({
    queryKey: ["/api/admin/trades"],
    queryFn: async () => {
      const res = await fetch("/api/admin/trades", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch trades");
      return res.json();
    },
    refetchInterval: 5000,
  });

  const decideMutation = useMutation({
    mutationFn: async ({ tradeId, decision, profitPercent }: { tradeId: number; decision: string; profitPercent?: number }) => {
      const res = await fetch(`/api/admin/trades/${tradeId}/decide`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ decision, profitPercent }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message);
      }
      return res.json();
    },
    onSuccess: () => {
      refetch();
      setEditProfitId(null);
      setEditProfitValue("");
      toast({ title: "Decision saved" });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="py-6 space-y-4">
        <h2 className="text-lg font-bold">Manage Trades</h2>
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-28 w-full rounded-xl bg-[#111d32]" />
        ))}
      </div>
    );
  }

  return (
    <div className="py-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Manage Trades</h2>
        <Badge variant="outline" className="border-cyan-500/30 text-cyan-400" data-testid="badge-pending-count">
          {trades?.length || 0} pending
        </Badge>
      </div>

      {(!trades || trades.length === 0) ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-16 h-16 rounded-full bg-cyan-500/10 flex items-center justify-center mb-4">
            <ArrowLeftRight className="w-8 h-8 text-cyan-400" />
          </div>
          <p className="text-sm text-[#8899aa] text-center">No pending trades at the moment.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {trades.map((trade) => {
            const isBuy = trade.tradeType === "buy";
            const expiresAt = new Date(trade.expiresAt);
            const now = new Date();
            const remaining = Math.max(0, Math.ceil((expiresAt.getTime() - now.getTime()) / 1000));
            const bet = parseFloat(trade.betAmount);
            const potentialResult = (bet * trade.profitPercent) / 100;

            return (
              <div
                key={trade.id}
                className="p-4 rounded-xl bg-[#111d32] border border-white/5 space-y-3"
                data-testid={`card-trade-${trade.id}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isBuy ? "bg-emerald-500/20" : "bg-red-500/20"}`}>
                      <TrendingUp className={`w-4 h-4 ${isBuy ? "text-emerald-400" : "text-red-400 rotate-180"}`} />
                    </div>
                    <div>
                      <p className="text-sm font-bold">{trade.username}</p>
                      <p className={`text-[10px] font-medium ${isBuy ? "text-emerald-400" : "text-red-400"}`}>
                        {isBuy ? "Buy More" : "Sell Less"}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{bet} {trade.coinName}</p>
                    <p className="text-[10px] text-[#8899aa]">{trade.duration}s &bull; {trade.profitPercent}%</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-[#8899aa]">
                    Win: <span className="text-emerald-400">+{potentialResult.toFixed(8)} {trade.coinName}</span> &bull; Loss: <span className="text-red-400">-{potentialResult.toFixed(8)} {trade.coinName}</span>
                  </span>
                  <span className={`font-bold ${remaining > 10 ? "text-amber-400" : "text-red-400"}`}>
                    {remaining > 0 ? `${remaining}s left` : "Expired"}
                  </span>
                </div>

                {trade.adminDecision ? (
                  <div className={`text-center py-2 rounded-lg text-xs font-bold ${
                    trade.adminDecision === "win" ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                  }`}>
                    Decision: {trade.adminDecision === "win" ? "WIN" : "LOSS"}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {editProfitId === trade.id ? (
                      <div className="flex items-center gap-2">
                        <Label className="text-[10px] text-[#8899aa] shrink-0">Win/Loss %</Label>
                        <Input
                          type="number"
                          value={editProfitValue}
                          onChange={(e) => setEditProfitValue(e.target.value)}
                          placeholder={String(trade.profitPercent)}
                          className="bg-[#0a1628] border-white/10 text-white h-8 text-xs"
                          data-testid={`input-profit-${trade.id}`}
                        />
                        <button
                          onClick={() => { setEditProfitId(null); setEditProfitValue(""); }}
                          className="text-[10px] text-[#8899aa] shrink-0"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => { setEditProfitId(trade.id); setEditProfitValue(String(trade.profitPercent)); }}
                        className="w-full text-[10px] text-cyan-400 text-center py-1"
                        data-testid={`button-edit-profit-${trade.id}`}
                      >
                        Set Win/Loss %: {trade.profitPercent}% (tap to change)
                      </button>
                    )}
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          const pp = editProfitId === trade.id && editProfitValue ? parseInt(editProfitValue) : undefined;
                          decideMutation.mutate({ tradeId: trade.id, decision: "win", profitPercent: pp });
                        }}
                        disabled={decideMutation.isPending}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-500 text-white text-xs font-bold disabled:opacity-50"
                        data-testid={`button-win-${trade.id}`}
                      >
                        <Check className="w-3.5 h-3.5" /> Win
                      </button>
                      <button
                        onClick={() => {
                          const pp = editProfitId === trade.id && editProfitValue ? parseInt(editProfitValue) : undefined;
                          decideMutation.mutate({ tradeId: trade.id, decision: "loss", profitPercent: pp });
                        }}
                        disabled={decideMutation.isPending}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-red-500 text-white text-xs font-bold disabled:opacity-50"
                        data-testid={`button-loss-${trade.id}`}
                      >
                        <XCircle className="w-3.5 h-3.5" /> Loss
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function LogsTab({ token }: { token: string }) {
  const { data: logs, isLoading } = useQuery<WalletChangeLog[]>({
    queryKey: ["/api/admin/wallet-logs"],
    queryFn: async () => {
      const res = await fetch("/api/admin/wallet-logs", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch logs");
      return res.json();
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold mb-1">Change History</h2>
        <p className="text-sm text-[#8899aa]">Log of all wallet address changes.</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl bg-white/5" />
          ))}
        </div>
      ) : !logs || logs.length === 0 ? (
        <div className="bg-[#111d32] border border-white/5 rounded-xl p-8 text-center">
          <History className="w-10 h-10 mx-auto text-[#556677] mb-3" />
          <p className="text-sm text-[#8899aa]">No changes recorded yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {logs.map((log) => {
            const meta = COIN_ICONS[log.coinName] || { icon: CircleDollarSign, color: "#888" };
            const Icon = meta.icon;

            return (
              <div key={log.id} className="bg-[#111d32] border border-white/5 rounded-xl p-4 space-y-2" data-testid={`card-log-${log.id}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4" style={{ color: meta.color }} />
                    <span className="font-medium text-sm">{log.coinName}</span>
                  </div>
                  <span className="text-xs text-[#8899aa]">
                    {log.changedAt ? new Date(log.changedAt).toLocaleDateString() : "N/A"}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-start gap-2">
                    <span className="text-xs text-[#556677] shrink-0 w-10">Old:</span>
                    <code className="text-xs break-all font-mono text-[#8899aa]">{log.oldAddress}</code>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-xs text-cyan-400 shrink-0 w-10">New:</span>
                    <code className="text-xs break-all font-mono text-white">{log.newAddress}</code>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function KycTab({ token }: { token: string }) {
  const { toast } = useToast();
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [adminNotes, setAdminNotes] = useState<Record<number, string>>({});
  const [processing, setProcessing] = useState<number | null>(null);

  const { data: kycRequests, isLoading } = useQuery<(KycRequest & { username: string; email: string })[]>({
    queryKey: ["/api/admin/kyc"],
    queryFn: async () => {
      const res = await fetch("/api/admin/kyc", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch KYC requests");
      return res.json();
    },
    refetchInterval: 10000,
  });

  const handleReview = async (kycId: number, status: "verified" | "rejected") => {
    setProcessing(kycId);
    try {
      const note = adminNotes[kycId] || undefined;
      const res = await fetch(`/api/admin/kyc/${kycId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status, adminNote: note }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      toast({ title: "Success", description: `KYC ${status === "verified" ? "approved" : "rejected"} successfully.` });
      setAdminNotes((prev) => { const next = { ...prev }; delete next[kycId]; return next; });
      setExpandedId(null);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/kyc"] });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setProcessing(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <FileText className="w-5 h-5 text-cyan-400" /> KYC Requests
        </h2>
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 bg-white/5 rounded-xl" />)}
      </div>
    );
  }

  const pending = kycRequests?.filter((k) => k.status === "pending") || [];
  const reviewed = kycRequests?.filter((k) => k.status !== "pending") || [];

  return (
    <div className="space-y-6" data-testid="admin-kyc-tab">
      <h2 className="text-xl font-bold flex items-center gap-2">
        <FileText className="w-5 h-5 text-cyan-400" /> KYC Requests
      </h2>

      {pending.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-yellow-400 flex items-center gap-2">
            <Clock className="w-4 h-4" /> Pending ({pending.length})
          </h3>
          {pending.map((kyc) => (
            <div key={kyc.id} className="bg-[#111d32] border border-white/10 rounded-xl overflow-hidden" data-testid={`kyc-card-${kyc.id}`}>
              <div
                className="p-4 flex items-center justify-between cursor-pointer hover:bg-white/5 transition-colors"
                onClick={() => setExpandedId(expandedId === kyc.id ? null : kyc.id)}
              >
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-yellow-400" />
                  <div>
                    <p className="text-sm font-medium">{kyc.username}</p>
                    <p className="text-xs text-[#8899aa]">{kyc.email}</p>
                  </div>
                </div>
                <Badge className="bg-yellow-400/10 text-yellow-400 border-yellow-400/20">Pending</Badge>
              </div>
              {expandedId === kyc.id && (
                <div className="px-4 pb-4 space-y-3 border-t border-white/5 pt-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-2 rounded-lg bg-[#0a1628]">
                      <p className="text-[10px] text-[#8899aa] uppercase">Full Name</p>
                      <p className="text-sm" data-testid="text-kyc-admin-fullname">{kyc.fullName}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-[#0a1628]">
                      <p className="text-[10px] text-[#8899aa] uppercase">CNIC</p>
                      <p className="text-sm" data-testid="text-kyc-admin-cnic">{kyc.cnic}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-[#0a1628]">
                      <p className="text-[10px] text-[#8899aa] uppercase">Date of Birth</p>
                      <p className="text-sm">{kyc.dateOfBirth}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-[#0a1628]">
                      <p className="text-[10px] text-[#8899aa] uppercase">Phone</p>
                      <p className="text-sm">{kyc.phone}</p>
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-[#0a1628]">
                    <p className="text-[10px] text-[#8899aa] uppercase">Address</p>
                    <p className="text-sm">{kyc.address}</p>
                  </div>
                  <div className="p-2 rounded-lg bg-[#0a1628]">
                    <p className="text-[10px] text-[#8899aa] uppercase">Submitted</p>
                    <p className="text-sm">{kyc.createdAt ? new Date(kyc.createdAt).toLocaleString() : "N/A"}</p>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#8899aa]">Admin Note (optional)</Label>
                    <Input
                      value={adminNotes[kyc.id] || ""}
                      onChange={(e) => setAdminNotes((prev) => ({ ...prev, [kyc.id]: e.target.value }))}
                      placeholder="Add a note for the user..."
                      className="bg-[#0a1628] border-white/10 h-9 text-sm"
                      data-testid="input-admin-kyc-note"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleReview(kyc.id, "verified")}
                      disabled={processing === kyc.id}
                      className="flex-1 bg-green-500 hover:bg-green-600 text-black font-bold h-9 text-sm"
                      data-testid="button-approve-kyc"
                    >
                      {processing === kyc.id ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                        <><CheckCircle2 className="w-4 h-4 mr-1" /> Approve</>
                      )}
                    </Button>
                    <Button
                      onClick={() => handleReview(kyc.id, "rejected")}
                      disabled={processing === kyc.id}
                      className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold h-9 text-sm"
                      data-testid="button-reject-kyc"
                    >
                      {processing === kyc.id ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                        <><XCircle className="w-4 h-4 mr-1" /> Reject</>
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {reviewed.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-[#8899aa]">Reviewed ({reviewed.length})</h3>
          {reviewed.map((kyc) => (
            <div key={kyc.id} className="bg-[#111d32] border border-white/10 rounded-xl p-4" data-testid={`kyc-reviewed-${kyc.id}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {kyc.status === "verified" ? (
                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-400" />
                  )}
                  <div>
                    <p className="text-sm font-medium">{kyc.username}</p>
                    <p className="text-xs text-[#8899aa]">{kyc.email}</p>
                  </div>
                </div>
                <Badge className={kyc.status === "verified"
                  ? "bg-green-400/10 text-green-400 border-green-400/20"
                  : "bg-red-400/10 text-red-400 border-red-400/20"
                }>
                  {kyc.status === "verified" ? "Verified" : "Rejected"}
                </Badge>
              </div>
              {kyc.adminNote && (
                <p className="text-xs text-[#8899aa] mt-2 pl-8">Note: {kyc.adminNote}</p>
              )}
              {kyc.reviewedAt && (
                <p className="text-[10px] text-[#556677] mt-1 pl-8">Reviewed: {new Date(kyc.reviewedAt).toLocaleString()}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {(!kycRequests || kycRequests.length === 0) && (
        <div className="text-center py-12">
          <FileText className="w-12 h-12 text-[#334455] mx-auto mb-3" />
          <p className="text-[#8899aa]">No KYC requests yet</p>
        </div>
      )}
    </div>
  );
}
