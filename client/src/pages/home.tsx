import { Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Search, TrendingUp, Shield, Zap, ChevronRight, User } from "lucide-react";
import { SiBitcoin, SiEthereum, SiDogecoin, SiTether } from "react-icons/si";

const FEATURED_COINS = [
  { name: "BTC", label: "Bitcoin", icon: SiBitcoin, color: "#F7931A" },
  { name: "ETH", label: "Ethereum", icon: SiEthereum, color: "#627EEA" },
  { name: "USDT", label: "Tether", icon: SiTether, color: "#26A17B" },
];

export default function HomePage() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b">
        <div className="flex items-center justify-between gap-2 px-4 py-3 max-w-lg mx-auto">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <SiBitcoin className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-semibold text-sm">CryptoApp</span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {user ? (
              <Link href={user.role === "admin" ? "/admin" : "#"}>
                <Avatar className="w-8 h-8 cursor-pointer" data-testid="avatar-profile">
                  <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                    {user.username.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </Link>
            ) : (
              <Link href="/login">
                <Button variant="ghost" size="icon" data-testid="button-profile">
                  <User className="w-4 h-4" />
                </Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 pb-8">
        <section className="pt-8 pb-6">
          <h1 className="text-2xl font-bold mb-1">
            {user ? `Hello, ${user.username}` : "Welcome to CryptoApp"}
          </h1>
          <p className="text-muted-foreground text-sm">
            Explore coins and manage your wallet addresses
          </p>
        </section>

        <section className="mb-6">
          <Link href="/research">
            <Card className="hover-elevate cursor-pointer border-primary/20 bg-primary/5">
              <CardContent className="flex items-center justify-between gap-4 p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shrink-0">
                    <Search className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Research</p>
                    <p className="text-xs text-muted-foreground">View coins and wallet addresses</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0" />
              </CardContent>
            </Card>
          </Link>
        </section>

        <section className="mb-6">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Featured Coins
          </h2>
          <div className="space-y-2">
            {FEATURED_COINS.map((coin) => (
              <Link key={coin.name} href={`/research/${coin.name.toLowerCase()}`}>
                <Card className="hover-elevate cursor-pointer">
                  <CardContent className="flex items-center justify-between gap-3 p-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${coin.color}15` }}
                      >
                        <coin.icon className="w-5 h-5" style={{ color: coin.color }} />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{coin.name}</p>
                        <p className="text-xs text-muted-foreground">{coin.label}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        <section className="mb-6">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Quick Links
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {[
              { icon: TrendingUp, label: "Markets", href: "/research" },
              { icon: Shield, label: "Security", href: "/research" },
              { icon: Zap, label: "Networks", href: "/research" },
            ].map((item) => (
              <Link key={item.label} href={item.href}>
                <Card className="hover-elevate cursor-pointer">
                  <CardContent className="flex flex-col items-center gap-2 p-4">
                    <item.icon className="w-5 h-5 text-muted-foreground" />
                    <span className="text-xs font-medium">{item.label}</span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        {user && (
          <div className="pt-4">
            <Button variant="outline" className="w-full" onClick={logout} data-testid="button-logout">
              Sign Out
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
