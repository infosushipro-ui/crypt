import { useRoute, Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Copy, CheckCircle2, Wallet, Network, AlertTriangle, Upload, X, Image, Loader2, Camera } from "lucide-react";
import { SiBitcoin, SiEthereum, SiDogecoin, SiTether } from "react-icons/si";
import { CircleDollarSign } from "lucide-react";
import { useState, useEffect, useRef } from "react";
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
  const { user, token } = useAuth();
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

            <PaymentVerificationSection coin={coin} token={token} />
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

function PaymentVerificationSection({ coin, token }: { coin: string; token: string | null }) {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length === 0) return;

    const imageFiles = selected.filter((f) => f.type.startsWith("image/"));
    if (imageFiles.length !== selected.length) {
      toast({ title: "Invalid file", description: "Only image files are allowed", variant: "destructive" });
    }

    const combined = [...files, ...imageFiles].slice(0, 5);
    setFiles(combined);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (files.length === 0) {
      toast({ title: "No screenshots", description: "Please upload at least one payment screenshot", variant: "destructive" });
      return;
    }
    if (!token) {
      toast({ title: "Not logged in", description: "Please log in to submit verification", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("coinName", coin);
      if (amount) formData.append("amount", amount);
      if (note) formData.append("transactionNote", note);
      files.forEach((f) => formData.append("screenshots", f));

      const res = await fetch("/api/payment-verification", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to submit");

      setSubmitted(true);
      toast({ title: "Submitted", description: data.message });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-[#111d32] border border-emerald-500/20 rounded-xl p-6 text-center space-y-3">
        <div className="w-14 h-14 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-7 h-7 text-emerald-400" />
        </div>
        <h3 className="text-base font-bold text-emerald-400">Verification Submitted</h3>
        <p className="text-xs text-[#8899aa] leading-relaxed">
          Your payment proof has been sent to the admin for review.
          Your balance will be updated once the payment is verified.
        </p>
        <button
          onClick={() => { setSubmitted(false); setFiles([]); setAmount(""); setNote(""); }}
          className="text-xs text-cyan-400 underline underline-offset-2"
          data-testid="button-submit-another"
        >
          Submit another verification
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#111d32] border border-white/5 rounded-xl p-4 space-y-4">
      <div className="flex items-center gap-2 text-sm font-medium text-[#8899aa]">
        <Camera className="w-4 h-4" />
        Payment Verification
      </div>
      <p className="text-xs text-[#556677] leading-relaxed">
        After sending {coin}, upload a screenshot of your payment as proof. The admin will verify and credit your account.
      </p>

      <div>
        <label className="text-xs text-[#8899aa] mb-1.5 block">Amount Sent (optional)</label>
        <input
          type="text"
          placeholder={`e.g. 0.005 ${coin}`}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full bg-[#0a1628] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-[#556677] focus:outline-none focus:border-cyan-500/30"
          data-testid="input-payment-amount"
        />
      </div>

      <div>
        <label className="text-xs text-[#8899aa] mb-1.5 block">Note (optional)</label>
        <input
          type="text"
          placeholder="Transaction ID or any note..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full bg-[#0a1628] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-[#556677] focus:outline-none focus:border-cyan-500/30"
          data-testid="input-payment-note"
        />
      </div>

      <div>
        <label className="text-xs text-[#8899aa] mb-1.5 block">Payment Screenshot(s) *</label>
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          multiple
          onChange={handleFileSelect}
          className="hidden"
          data-testid="input-file-screenshot"
        />

        {previews.length > 0 && (
          <div className="grid grid-cols-3 gap-2 mb-3">
            {previews.map((url, i) => (
              <div key={i} className="relative group rounded-lg overflow-hidden border border-white/5 aspect-square">
                <img src={url} alt={`Screenshot ${i + 1}`} className="w-full h-full object-cover" />
                <button
                  onClick={() => removeFile(i)}
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-500/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  data-testid={`button-remove-screenshot-${i}`}
                >
                  <X className="w-3 h-3 text-white" />
                </button>
                <div className="absolute bottom-0 left-0 right-0 bg-black/50 px-1 py-0.5 text-[9px] text-white/70 truncate">
                  {files[i]?.name}
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={files.length >= 5}
          className="w-full py-3 rounded-xl border-2 border-dashed border-white/10 text-[#8899aa] flex flex-col items-center justify-center gap-1.5 hover:border-cyan-500/30 hover:text-cyan-400 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          data-testid="button-upload-screenshot"
        >
          <Upload className="w-5 h-5" />
          <span className="text-xs">
            {files.length === 0
              ? "Tap to upload screenshot"
              : files.length >= 5
                ? "Maximum 5 screenshots"
                : `${files.length}/5 selected — tap to add more`}
          </span>
        </button>
      </div>

      <button
        onClick={handleSubmit}
        disabled={submitting || files.length === 0}
        className="w-full py-3 rounded-xl bg-cyan-500 text-white text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        data-testid="button-submit-verification"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <Upload className="w-4 h-4" />
            Submit Verification
          </>
        )}
      </button>

      <p className="text-[10px] text-[#556677] text-center leading-relaxed">
        Your screenshots will be sent to the admin via email for verification. Max 5 images, 10MB each.
      </p>
    </div>
  );
}
