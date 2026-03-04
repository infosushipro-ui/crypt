import { Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, Lock, Globe, ArrowRight, ChevronRight } from "lucide-react";
import { SiBitcoin, SiEthereum, SiDogecoin, SiTether } from "react-icons/si";
import { CircleDollarSign } from "lucide-react";

const COINS = [
  { name: "BTC", label: "Bitcoin", icon: SiBitcoin, color: "#F7931A" },
  { name: "ETH", label: "Ethereum", icon: SiEthereum, color: "#627EEA" },
  { name: "USDT", label: "Tether", icon: SiTether, color: "#26A17B" },
  { name: "USDC", label: "USD Coin", icon: CircleDollarSign, color: "#2775CA" },
  { name: "DOGE", label: "Dogecoin", icon: SiDogecoin, color: "#C2A633" },
];

const FEATURES = [
  {
    icon: Shield,
    title: "Verified Addresses",
    desc: "Access verified wallet addresses for top cryptocurrencies.",
  },
  {
    icon: Lock,
    title: "Secure Platform",
    desc: "Enterprise-grade security with encrypted data storage.",
  },
  {
    icon: Globe,
    title: "Multi-Network",
    desc: "Support for multiple blockchain networks per coin.",
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (user) {
      setLocation(user.role === "admin" ? "/admin" : "/dashboard");
    }
  }, [user, setLocation]);

  if (user) return null;

  return (
    <div className="min-h-screen bg-[#0a1628] text-white">
      <header className="sticky top-0 z-50 bg-[#0a1628]/90 backdrop-blur-lg border-b border-white/5">
        <div className="flex items-center justify-between gap-2 px-4 py-3 max-w-5xl mx-auto">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center">
              <div className="w-4 h-4 rounded-full bg-cyan-400" />
            </div>
            <span className="font-bold text-lg tracking-tight" data-testid="text-brand">
              Sushi <span className="text-cyan-400">Pro</span>
            </span>
          </div>
          <Link href="/login">
            <Button
              variant="outline"
              size="sm"
              className="border-cyan-400 text-cyan-400 bg-transparent rounded-full px-5 no-default-hover-elevate no-default-active-elevate"
              data-testid="button-signin"
            >
              Sign In
            </Button>
          </Link>
        </div>
      </header>

      <main>
        <section className="relative px-4 pt-16 pb-20 max-w-5xl mx-auto text-center">
          <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 via-cyan-500/3 to-transparent rounded-3xl pointer-events-none" />

          <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-4 relative">
            Navigate the
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-300">
              Crypto Frontier
            </span>
          </h1>

          <p className="text-[#8899aa] text-sm md:text-base max-w-md mx-auto mb-8 leading-relaxed relative">
            Securely access verified wallet addresses, explore supported networks, and
            streamline your crypto operations with institutional-grade accuracy.
          </p>

          <Link href="/signup">
            <Button
              size="lg"
              className="rounded-full px-8 py-6 text-base font-semibold bg-white text-[#0a1628] border-none no-default-hover-elevate no-default-active-elevate"
              data-testid="button-get-started"
            >
              Get Started <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </section>

        <section className="px-4 pb-12 max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="bg-[#111d32] border border-white/5 rounded-xl p-5"
              >
                <div className="w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center mb-3">
                  <feature.icon className="w-5 h-5 text-cyan-400" />
                </div>
                <h3 className="font-semibold text-sm mb-1">{feature.title}</h3>
                <p className="text-xs text-[#8899aa] leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="px-4 pb-16 max-w-5xl mx-auto">
          <h2 className="text-sm font-semibold text-[#8899aa] uppercase tracking-wider mb-4">
            Supported Coins
          </h2>
          <div className="space-y-4">
            {COINS.map((coin) => (
              <Link key={coin.name} href={`/recharge/${coin.name.toLowerCase()}`}>
                <div
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#111d32] border border-white/5 cursor-pointer transition-colors"
                  data-testid={`landing-coin-${coin.name}`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${coin.color}20` }}
                    >
                      <coin.icon className="w-5 h-5" style={{ color: coin.color }} />
                    </div>
                    <div>
                      <p className="font-medium text-sm text-white">{coin.name}</p>
                      <p className="text-xs text-[#8899aa]">{coin.label}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#8899aa] shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        <footer className="border-t border-white/5 px-4 py-6 text-center">
          <p className="text-xs text-[#8899aa]">
            Sushi <span className="text-cyan-400">Pro</span> &mdash; Secure Crypto Platform
          </p>
        </footer>
      </main>
    </div>
  );
}
