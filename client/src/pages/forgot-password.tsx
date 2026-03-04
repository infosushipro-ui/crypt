import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, CheckCircle2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [isResetting, setIsResetting] = useState(false);
  const [success, setSuccess] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (user) {
      setLocation(user.role === "admin" ? "/admin" : "/dashboard");
    }
  }, [user, setLocation]);

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (data.resetToken) {
        setResetToken(data.resetToken);
        toast({ title: "Reset Token Generated", description: "Enter your new password below." });
      } else {
        toast({ title: "Sent", description: data.message });
      }
    } catch {
      toast({ title: "Error", description: "Something went wrong", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsResetting(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: resetToken, newPassword }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast({ title: "Error", description: data.message, variant: "destructive" });
        return;
      }

      setSuccess(true);
      toast({ title: "Success", description: "Password has been reset" });
    } catch {
      toast({ title: "Error", description: "Something went wrong", variant: "destructive" });
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a1628] text-white flex flex-col">
      <div className="flex items-center gap-2 px-4 py-3">
        <Link href="/login">
          <button className="w-9 h-9 flex items-center justify-center rounded-lg text-[#8899aa]" data-testid="button-back-login">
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
            <h1 className="text-xl font-bold mb-1">Reset Password</h1>
            <p className="text-sm text-[#8899aa]">
              {success
                ? "Your password has been reset"
                : resetToken
                ? "Enter your new password"
                : "Enter your email to get a reset link"}
            </p>
          </div>

          {success ? (
            <div className="text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-400" />
              <Link href="/login">
                <Button className="w-full bg-cyan-500 text-white no-default-hover-elevate no-default-active-elevate" data-testid="button-back-to-login">
                  Back to Login
                </Button>
              </Link>
            </div>
          ) : resetToken ? (
            <form onSubmit={handleReset} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="newPassword" className="text-xs text-[#8899aa]">New Password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  className="bg-[#111d32] border-white/10 text-white placeholder:text-[#556677]"
                  data-testid="input-new-password"
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-cyan-500 text-white no-default-hover-elevate no-default-active-elevate"
                disabled={isResetting}
                data-testid="button-reset-password"
              >
                {isResetting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Reset Password"}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleForgot} className="space-y-4">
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
              <Button
                type="submit"
                className="w-full bg-cyan-500 text-white no-default-hover-elevate no-default-active-elevate"
                disabled={isLoading}
                data-testid="button-forgot"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send Reset Link"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
