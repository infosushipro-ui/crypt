import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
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
  ChevronRight,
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

export default function AdminPage() {
  const { user, token, logout, updateUser } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { toast } = useToast();

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-sm">
          <CardContent className="text-center py-8 space-y-4">
            <KeyRound className="w-12 h-12 mx-auto text-muted-foreground" />
            <p className="text-muted-foreground">Admin access required</p>
            <Link href="/login">
              <Button data-testid="button-admin-login">Sign In as Admin</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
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
    <div className="min-h-screen bg-background flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r transform transition-transform duration-200 md:relative md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-2 p-4 border-b">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
              <SiBitcoin className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-sm truncate">Admin Panel</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setSidebarOpen(false)}
            data-testid="button-close-sidebar"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        <nav className="p-2 space-y-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                activeTab === item.id
                  ? "bg-accent text-accent-foreground font-medium"
                  : "text-sidebar-foreground"
              }`}
              data-testid={`nav-${item.id}`}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-2 border-t">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-destructive"
            data-testid="button-admin-logout"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-lg border-b">
          <div className="flex items-center gap-2 px-4 py-3">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setSidebarOpen(true)}
              data-testid="button-open-sidebar"
            >
              <Menu className="w-4 h-4" />
            </Button>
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
        <h2 className="text-lg font-bold mb-1">Welcome, {user.username}</h2>
        <p className="text-sm text-muted-foreground">Manage your crypto platform from here.</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{wallets?.length || 0}</p>
            <p className="text-xs text-muted-foreground">Active Coins</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{user.role}</p>
            <p className="text-xs text-muted-foreground">Your Role</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Account Info</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between gap-2">
            <span className="text-muted-foreground">Username</span>
            <span className="font-medium">{user.username}</span>
          </div>
          <Separator />
          <div className="flex justify-between gap-2">
            <span className="text-muted-foreground">Email</span>
            <span className="font-medium">{user.email}</span>
          </div>
          <Separator />
          <div className="flex justify-between gap-2">
            <span className="text-muted-foreground">Role</span>
            <Badge variant="secondary">{user.role}</Badge>
          </div>
        </CardContent>
      </Card>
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
        <p className="text-sm text-muted-foreground">Update your display name.</p>
      </div>

      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="space-y-2">
            <Label>Current Username</Label>
            <Input value={user.username} disabled data-testid="input-current-username" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="newUsername">New Username</Label>
            <Input
              id="newUsername"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              placeholder="Enter new username"
              data-testid="input-new-username"
            />
          </div>
          <Button
            onClick={() => mutation.mutate()}
            disabled={!newUsername || mutation.isPending}
            className="w-full"
            data-testid="button-save-username"
          >
            {mutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Update Username"}
          </Button>
        </CardContent>
      </Card>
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
        <p className="text-sm text-muted-foreground">Secure your account with a new password.</p>
      </div>

      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="currentPassword">Current Password</Label>
            <Input
              id="currentPassword"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              data-testid="input-current-password"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="newPassword">New Password</Label>
            <Input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 6 characters"
              data-testid="input-new-password"
            />
          </div>
          <Button
            onClick={() => mutation.mutate()}
            disabled={!currentPassword || !newPassword || mutation.isPending}
            className="w-full"
            data-testid="button-save-password"
          >
            {mutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Change Password"}
          </Button>
        </CardContent>
      </Card>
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
        <p className="text-sm text-muted-foreground">Edit wallet addresses and networks for each coin.</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-md" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {wallets?.map((wallet) => {
            const meta = COIN_ICONS[wallet.coinName] || { icon: CircleDollarSign, color: "#888" };
            const Icon = meta.icon;
            const isEditing = editingCoin === wallet.coinName;

            return (
              <Card key={wallet.coinName} data-testid={`card-wallet-${wallet.coinName}`}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${meta.color}15` }}
                      >
                        <Icon className="w-4 h-4" style={{ color: meta.color }} />
                      </div>
                      <span className="font-medium text-sm">{wallet.coinName}</span>
                    </div>
                    {!isEditing && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => startEdit(wallet)}
                        data-testid={`button-edit-${wallet.coinName}`}
                      >
                        Edit
                      </Button>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <Label className="text-xs">Wallet Address</Label>
                        <Input
                          value={editAddress}
                          onChange={(e) => setEditAddress(e.target.value)}
                          className="text-xs font-mono"
                          data-testid={`input-address-${wallet.coinName}`}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs">Networks</Label>
                        <div className="flex flex-wrap gap-2">
                          {(ALL_NETWORKS[wallet.coinName] || wallet.networks).map((net) => (
                            <Badge
                              key={net}
                              variant={editNetworks.includes(net) ? "default" : "outline"}
                              className="cursor-pointer"
                              onClick={() => toggleNetwork(net)}
                              data-testid={`badge-toggle-${net}`}
                            >
                              {net}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => mutation.mutate(wallet.coinName)}
                          disabled={mutation.isPending || !editAddress || editNetworks.length === 0}
                          className="flex-1"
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
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingCoin(null)}
                          data-testid={`button-cancel-${wallet.coinName}`}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <code className="text-xs text-muted-foreground break-all font-mono block">
                        {wallet.walletAddress}
                      </code>
                      <div className="flex flex-wrap gap-1">
                        {wallet.networks.map((net) => (
                          <Badge key={net} variant="secondary" className="text-[10px]">
                            {net}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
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
        <p className="text-sm text-muted-foreground">Log of all wallet address changes.</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-md" />
          ))}
        </div>
      ) : !logs || logs.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center">
            <History className="w-10 h-10 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">No changes recorded yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {logs.map((log) => {
            const meta = COIN_ICONS[log.coinName] || { icon: CircleDollarSign, color: "#888" };
            const Icon = meta.icon;

            return (
              <Card key={log.id} data-testid={`card-log-${log.id}`}>
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4" style={{ color: meta.color }} />
                      <span className="font-medium text-sm">{log.coinName}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {log.changedAt ? new Date(log.changedAt).toLocaleDateString() : "N/A"}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-start gap-2">
                      <span className="text-xs text-muted-foreground shrink-0 w-10">Old:</span>
                      <code className="text-xs break-all font-mono text-muted-foreground">{log.oldAddress}</code>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-xs shrink-0 w-10">New:</span>
                      <code className="text-xs break-all font-mono">{log.newAddress}</code>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
