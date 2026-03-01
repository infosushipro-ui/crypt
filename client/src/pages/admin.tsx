import { useState } from "react";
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
} from "lucide-react";
import { SiBitcoin, SiEthereum, SiDogecoin, SiTether } from "react-icons/si";
import { CircleDollarSign } from "lucide-react";
import type { Wallet as WalletType, WalletChangeLog } from "@shared/schema";

const COIN_ICONS: Record<string, { icon: any; color: string }> = {
  BTC: { icon: SiBitcoin, color: "#F7931A" },
  ETH: { icon: SiEthereum, color: "#627EEA" },
  USDT: { icon: SiTether, color: "#26A17B" },
  USDC: { icon: CircleDollarSign, color: "#2775CA" },
  DOGE: { icon: SiDogecoin, color: "#C2A633" },
};

type AdminTab = "dashboard" | "username" | "password" | "wallets" | "logs";

const NAV_ITEMS: { id: AdminTab; label: string; icon: any }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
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
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0d1a2d] border-r border-white/5 transform transition-transform duration-200 md:relative md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-2 p-4 border-b border-white/5">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center shrink-0">
              <div className="w-4 h-4 rounded-full bg-cyan-400" />
            </div>
            <span className="font-bold text-sm tracking-tight">
              KRYPT<span className="text-cyan-400">X</span>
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

        <nav className="p-2 space-y-0.5">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                activeTab === item.id
                  ? "bg-cyan-500/10 text-cyan-400 font-medium"
                  : "text-[#8899aa]"
              }`}
              data-testid={`nav-${item.id}`}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-2 border-t border-white/5">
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
          {activeTab === "username" && <UsernameTab token={token!} updateUser={updateUser} user={user} />}
          {activeTab === "password" && <PasswordTab token={token!} />}
          {activeTab === "wallets" && <WalletsTab token={token!} />}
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

  const toggleNetwork = (network: string) => {
    setEditNetworks((prev) =>
      prev.includes(network)
        ? prev.filter((n) => n !== network)
        : [...prev, network]
    );
  };

  const ALL_NETWORKS: Record<string, string[]> = {
    BTC: ["Bitcoin Network"],
    ETH: ["ERC-20"],
    USDT: ["ERC-20", "TRC-20", "BEP-20"],
    USDC: ["ERC-20"],
    DOGE: ["Dogecoin Network"],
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
                      <Label className="text-xs text-[#8899aa]">Networks</Label>
                      <div className="flex flex-wrap gap-2">
                        {(ALL_NETWORKS[wallet.coinName] || wallet.networks).map((net) => (
                          <button
                            key={net}
                            onClick={() => toggleNetwork(net)}
                            className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-colors ${
                              editNetworks.includes(net)
                                ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20"
                                : "bg-transparent text-[#8899aa] border-white/10"
                            }`}
                            data-testid={`badge-toggle-${net}`}
                          >
                            {net}
                          </button>
                        ))}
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
