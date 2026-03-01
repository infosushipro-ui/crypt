import { useRoute, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Copy, CheckCircle2, Wallet, Network } from "lucide-react";
import { SiBitcoin, SiEthereum, SiDogecoin, SiTether } from "react-icons/si";
import { CircleDollarSign } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Wallet as WalletType } from "@shared/schema";

const COIN_META: Record<string, { icon: any; color: string; label: string; description: string }> = {
  BTC: { icon: SiBitcoin, color: "#F7931A", label: "Bitcoin", description: "The original cryptocurrency" },
  ETH: { icon: SiEthereum, color: "#627EEA", label: "Ethereum", description: "Smart contract platform" },
  USDT: { icon: SiTether, color: "#26A17B", label: "Tether", description: "USD-pegged stablecoin" },
  USDC: { icon: CircleDollarSign, color: "#2775CA", label: "USD Coin", description: "Regulated stablecoin" },
  DOGE: { icon: SiDogecoin, color: "#C2A633", label: "Dogecoin", description: "Community-driven cryptocurrency" },
};

export default function CoinDetailPage() {
  const [, params] = useRoute("/research/:coin");
  const coin = params?.coin?.toUpperCase() || "";
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const { data: wallet, isLoading } = useQuery<WalletType>({
    queryKey: ["/api/wallets", coin],
    enabled: !!coin,
  });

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
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b">
        <div className="flex items-center gap-2 px-4 py-3 max-w-lg mx-auto">
          <Link href="/research">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft />
            </Button>
          </Link>
          <h1 className="font-semibold">{meta.label}</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6">
        {isLoading ? (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Skeleton className="w-16 h-16 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-4 w-36" />
              </div>
            </div>
            <Skeleton className="h-32 w-full rounded-md" />
            <Skeleton className="h-20 w-full rounded-md" />
          </div>
        ) : wallet ? (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${meta.color}15` }}
              >
                <Icon className="w-8 h-8" style={{ color: meta.color }} />
              </div>
              <div>
                <h2 className="text-xl font-bold">{coin}</h2>
                <p className="text-sm text-muted-foreground">{meta.description}</p>
              </div>
            </div>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Wallet className="w-4 h-4" />
                  Wallet Address
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-2">
                  <code
                    className="flex-1 text-xs bg-muted p-3 rounded-md break-all font-mono leading-relaxed"
                    data-testid="text-wallet-address"
                  >
                    {wallet.walletAddress}
                  </code>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleCopy}
                    className="shrink-0"
                    data-testid="button-copy-address"
                  >
                    {copied ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Network className="w-4 h-4" />
                  Supported Networks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {wallet.networks.map((network) => (
                    <Badge
                      key={network}
                      variant="secondary"
                      data-testid={`badge-network-${network}`}
                    >
                      {network}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-muted/30">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Make sure to send only <strong>{coin}</strong> to this address using the supported network(s) listed above. 
                  Sending other assets or using unsupported networks may result in permanent loss.
                </p>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Coin not found</p>
            <Link href="/research">
              <Button variant="outline" className="mt-4" data-testid="button-back-research">
                Back to Research
              </Button>
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
