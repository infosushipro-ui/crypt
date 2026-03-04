import { useRoute, Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Copy, CheckCircle2, Wallet, Network, AlertTriangle } from "lucide-react";
import { SiBitcoin, SiEthereum, SiDogecoin, SiTether } from "react-icons/si";
import { CircleDollarSign } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Wallet as WalletType } from "@shared/schema";

const COIN_META: Record<string, { icon: any; color: string; label: string; description: string }> = {
  BTC: { icon: SiBitcoin, color: "#F7931A", label: "Bitcoin", description: "The original cryptocurrency" },
  ETH: { icon: SiEthereum, color: "#627EEA", label: "Ethereum", description: "Smart contract platform" },
  USDT: { icon: SiTether, color: "#26A17B", label: "Tether", description: "USD-pegged stablecoin" },
  USDC: { icon: CircleDollarSign, color: "#2775CA", label: "USD Coin", description: "Regulated stablecoin" },
  DOGE: { icon: SiDogecoin, color: "#C2A633", label: "Dogecoin", description: "Community-driven cryptocurrency" },
};

export default function RechargeDetailPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/recharge/:coin");
  const coin = params?.coin?.toUpperCase() || "";
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (user && user.accountStatus !== "approved") setLocation("/dashboard");
  }, [user, setLocation]);

  const { data: wallet, isLoading } = useQuery<WalletType>({
    queryKey: ["/api/wallets", coin],
    enabled: !!coin,
  });

  if (user && user.accountStatus !== "approved") return null;

  const meta = COIN_META[coin] || {
    icon: CircleDollarSign,
    color: "#888",
    label: coin,
    description: "Cryptocurrency",
  };
  const Icon = meta.icon;

  const handleCopy = () => {
    if (wallet?.walletAddress) {
      navigator.clipboard.writeText(wallet.walletAddress);
      setCopied(true);
      toast({ title: "Copied", description: "Wallet address copied to clipboard" });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a1628] text-white">
      <header className="sticky top-0 z-50 bg-[#0a1628]/90 backdrop-blur-lg border-b border-white/5">
        <div className="flex items-center gap-3 px-4 py-3 max-w-lg mx-auto">
          <Link href="/recharge">
            <button className="w-9 h-9 flex items-center justify-center rounded-lg text-[#8899aa]" data-testid="button-back">
              <ArrowLeft className="w-5 h-5" />
            </button>
          </Link>
          <h1 className="font-semibold text-base">{meta.label}</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6">
        {isLoading ? (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Skeleton className="w-16 h-16 rounded-full bg-white/5" />
              <div className="space-y-2">
                <Skeleton className="h-6 w-24 bg-white/5" />
                <Skeleton className="h-4 w-36 bg-white/5" />
              </div>
            </div>
            <Skeleton className="h-32 w-full rounded-xl bg-white/5" />
            <Skeleton className="h-20 w-full rounded-xl bg-white/5" />
          </div>
        ) : wallet ? (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${meta.color}20` }}
              >
                <Icon className="w-8 h-8" style={{ color: meta.color }} />
              </div>
              <div>
                <h2 className="text-xl font-bold">{coin}</h2>
                <p className="text-sm text-[#8899aa]">{meta.description}</p>
              </div>
            </div>

            <div className="bg-[#111d32] border border-white/5 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium text-[#8899aa]">
                <Wallet className="w-4 h-4" />
                Wallet Address
              </div>
              <div className="flex items-start gap-2">
                <code
                  className="flex-1 text-xs bg-[#0a1628] border border-white/5 p-3 rounded-lg break-all font-mono leading-relaxed text-white"
                  data-testid="text-wallet-address"
                >
                  {wallet.walletAddress}
                </code>
                <button
                  onClick={handleCopy}
                  className="shrink-0 w-9 h-9 flex items-center justify-center rounded-lg bg-[#0a1628] border border-white/5 text-[#8899aa]"
                  data-testid="button-copy-address"
                >
                  {copied ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="bg-[#111d32] border border-white/5 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium text-[#8899aa]">
                <Network className="w-4 h-4" />
                Supported Networks
              </div>
              <div className="flex flex-wrap gap-2">
                {wallet.networks.map((network) => (
                  <span
                    key={network}
                    className="text-xs px-3 py-1.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-medium"
                    data-testid={`badge-network-${network}`}
                  >
                    {network}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-amber-500/5 border border-amber-500/10 rounded-xl p-4 flex gap-3">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p className="text-xs text-[#8899aa] leading-relaxed">
                Make sure to send only <strong className="text-white">{coin}</strong> to this address using the supported network(s) listed above.
                Sending other assets or using unsupported networks may result in permanent loss.
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-[#8899aa]">Coin not found</p>
            <Link href="/recharge">
              <button className="mt-4 px-6 py-2 rounded-lg bg-cyan-500 text-white text-sm font-medium" data-testid="button-back-recharge">
                Back to Recharge
              </button>
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
