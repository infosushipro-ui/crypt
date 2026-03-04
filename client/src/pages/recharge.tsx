import { Link, useLocation } from "wouter";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { SiBitcoin, SiEthereum, SiDogecoin, SiTether } from "react-icons/si";
import { CircleDollarSign } from "lucide-react";
import type { Wallet } from "@shared/schema";

const COIN_META: Record<string, { icon: any; color: string; label: string }> = {
  BTC: { icon: SiBitcoin, color: "#F7931A", label: "Bitcoin" },
  ETH: { icon: SiEthereum, color: "#627EEA", label: "Ethereum" },
  USDT: { icon: SiTether, color: "#26A17B", label: "Tether" },
  USDC: { icon: CircleDollarSign, color: "#2775CA", label: "USD Coin" },
  DOGE: { icon: SiDogecoin, color: "#C2A633", label: "Dogecoin" },
};

export default function RechargePage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { data: wallets, isLoading } = useQuery<Wallet[]>({
    queryKey: ["/api/wallets"],
  });

  useEffect(() => {
    if (user && user.accountStatus !== "approved") setLocation("/dashboard");
  }, [user, setLocation]);

  if (user && user.accountStatus !== "approved") return null;

  return (
    <div className="min-h-screen bg-[#0a1628] text-white">
      <header className="sticky top-0 z-50 bg-[#0a1628]/90 backdrop-blur-lg border-b border-white/5">
        <div className="flex items-center gap-3 px-4 py-3 max-w-lg mx-auto">
          <Link href="/dashboard">
            <button className="w-9 h-9 flex items-center justify-center rounded-lg text-[#8899aa]" data-testid="button-back">
              <ArrowLeft className="w-5 h-5" />
            </button>
          </Link>
          <h1 className="font-semibold text-base">Recharge</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6">
        <p className="text-sm text-[#8899aa] mb-5">
          Select a coin to view wallet address and network information.
        </p>

        <div className="space-y-2">
          {isLoading
            ? Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-[#111d32]">
                  <Skeleton className="w-10 h-10 rounded-full bg-white/5" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-16 bg-white/5" />
                    <Skeleton className="h-3 w-24 bg-white/5" />
                  </div>
                </div>
              ))
            : wallets?.map((wallet) => {
                const meta = COIN_META[wallet.coinName] || {
                  icon: CircleDollarSign,
                  color: "#888",
                  label: wallet.coinName,
                };
                const Icon = meta.icon;

                return (
                  <Link
                    key={wallet.coinName}
                    href={`/recharge/${wallet.coinName.toLowerCase()}`}
                  >
                    <div
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#111d32] border border-white/5 cursor-pointer"
                      data-testid={`card-coin-${wallet.coinName}`}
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
      </main>
    </div>
  );
}
