import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft } from "lucide-react";

export default function SignupPage() {
  const [username, setUsername] = useState("");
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
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast({ title: "Error", description: data.message, variant: "destructive" });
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
            <h1 className="text-xl font-bold mb-1">Create Account</h1>
            <p className="text-sm text-[#8899aa]">Join Sushi Pro and explore crypto</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-xs text-[#8899aa]">Username</Label>
              <Input
                id="username"
                type="text"
                placeholder="Choose a username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="bg-[#111d32] border-white/10 text-white placeholder:text-[#556677]"
                data-testid="input-username"
              />
            </div>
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
                placeholder="At least 6 characters"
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
              data-testid="button-signup"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create Account"}
            </Button>
            <p className="text-center text-xs text-[#8899aa] pt-2">
              Already have an account?{" "}
              <Link href="/login">
                <span className="text-cyan-400 font-medium cursor-pointer" data-testid="link-login">
                  Sign in
                </span>
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
