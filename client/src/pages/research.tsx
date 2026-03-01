import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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

export default function ResearchPage() {
  const { data: wallets, isLoading } = useQuery<Wallet[]>({
    queryKey: ["/api/wallets"],
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b">
        <div className="flex items-center gap-2 px-4 py-3 max-w-lg mx-auto">
          <Link href="/">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft />
            </Button>
          </Link>
          <h1 className="font-semibold">Research</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6">
        <p className="text-sm text-muted-foreground mb-4">
          Select a coin to view wallet address and network information.
        </p>

        <div className="space-y-2">
          {isLoading
            ? Array.from({ length: 5 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="flex items-center gap-3 p-3">
                    <Skeleton className="w-10 h-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </CardContent>
                </Card>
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
                    href={`/research/${wallet.coinName.toLowerCase()}`}
                  >
                    <Card className="hover-elevate cursor-pointer" data-testid={`card-coin-${wallet.coinName}`}>
                      <CardContent className="flex items-center justify-between gap-3 p-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                            style={{ backgroundColor: `${meta.color}15` }}
                          >
                            <Icon className="w-5 h-5" style={{ color: meta.color }} />
                          </div>
                          <div>
                            <p className="font-medium text-sm">{wallet.coinName}</p>
                            <p className="text-xs text-muted-foreground">{meta.label}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <div className="flex gap-1 flex-wrap justify-end">
                            {wallet.networks.map((net) => (
                              <span
                                key={net}
                                className="text-[10px] px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground"
                              >
                                {net}
                              </span>
                            ))}
                          </div>
                          <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
        </div>
      </main>
    </div>
  );
}
