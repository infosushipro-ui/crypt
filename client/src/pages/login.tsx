import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login, user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      setLocation(user.role === "admin" ? "/admin" : "/dashboard");
    }
  }, [user, setLocation]);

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

      if (data.user.role === "admin") {
        toast({ title: "Access Denied", description: "Admin accounts cannot log in here. Use the admin panel.", variant: "destructive" });
        return;
      }

      login(data.token, data.user);
      setLocation("/dashboard");
    } catch {
      toast({ title: "Error", description: "Something went wrong", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a1628] text-white flex flex-col">
      <div className="flex items-center gap-2 px-4 py-3">
        <Link href="/">
          <button className="w-9 h-9 flex items-center justify-center rounded-lg text-[#8899aa]" data-testid="button-back-home">
            <ArrowLeft className="w-5 h-5" />
          </button>
        </Link>
        <span className="font-bold text-base tracking-tight">
          Sushi <span className="text-cyan-400">Pro</span>
        </span>
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="mx-auto w-12 h-12 rounded-full bg-cyan-500/20 flex items-center justify-center mb-4">
              <div className="w-5 h-5 rounded-full bg-cyan-400" />
            </div>
            <h1 className="text-xl font-bold mb-1">Welcome Back</h1>
            <p className="text-sm text-[#8899aa]">Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs text-[#8899aa]">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-[#111d32] border-white/10 text-white placeholder:text-[#556677]"
                data-testid="input-email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs text-[#8899aa]">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="bg-[#111d32] border-white/10 text-white placeholder:text-[#556677]"
                data-testid="input-password"
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-cyan-500 text-white font-semibold rounded-lg no-default-hover-elevate no-default-active-elevate"
              disabled={isLoading}
              data-testid="button-login"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Sign In"}
            </Button>
            <div className="text-center space-y-3 pt-2">
              <Link href="/forgot-password">
                <span className="text-xs text-cyan-400 cursor-pointer" data-testid="link-forgot-password">
                  Forgot password?
                </span>
              </Link>
              <p className="text-xs text-[#8899aa]">
                Don't have an account?{" "}
                <Link href="/signup">
                  <span className="text-cyan-400 font-medium cursor-pointer" data-testid="link-signup">
                    Sign up
                  </span>
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
