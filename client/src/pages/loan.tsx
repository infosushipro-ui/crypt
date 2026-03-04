import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Headphones, HandCoins, X, Send, Loader2 } from "lucide-react";
import type { Message } from "@shared/schema";

export default function LoanPage() {
  const { user, token, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) setLocation("/login");
    if (user && user.accountStatus !== "approved") setLocation("/dashboard");
  }, [user, authLoading, setLocation]);

  if (!user || !token || user.accountStatus !== "approved") return null;

  return (
    <div className="min-h-screen bg-[#0a1628] text-white flex flex-col">
      <header className="flex items-center gap-3 px-4 py-3 border-b border-white/5">
        <button onClick={() => setLocation("/dashboard")} data-testid="button-back-loan">
          <ArrowLeft className="w-5 h-5 text-[#8899aa]" />
        </button>
        <div className="flex items-center gap-2">
          <HandCoins className="w-5 h-5 text-[#8B5CF6]" />
          <span className="font-bold text-base">Loan</span>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm text-center space-y-8">
          <div className="space-y-4">
            <div className="mx-auto w-20 h-20 rounded-full bg-[#8B5CF6]/10 flex items-center justify-center">
              <HandCoins className="w-10 h-10 text-[#8B5CF6]" />
            </div>
            <h1 className="text-2xl font-bold" data-testid="text-loan-title">Loan Services</h1>
            <p className="text-sm text-[#8899aa] leading-relaxed">
              To apply for a crypto loan or learn more about our lending services, please contact our customer support team. Our team will guide you through the process.
            </p>
          </div>

          <Button
            onClick={() => setChatOpen(true)}
            className="w-full bg-cyan-500 hover:bg-cyan-600 text-black font-bold h-12 text-base rounded-xl flex items-center justify-center gap-3"
            data-testid="button-loan-contact-support"
          >
            <Headphones className="w-5 h-5" />
            Contact Customer Support
          </Button>
        </div>
      </main>

      {chatOpen && (
        <LoanChatDialog user={user} token={token} onClose={() => setChatOpen(false)} />
      )}
    </div>
  );
}

function LoanChatDialog({ user, token, onClose }: { user: any; token: string; onClose: () => void }) {
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const { data, isLoading, refetch } = useQuery<{ messages: Message[]; adminId: number }>({
    queryKey: ["/api/messages/my-conversation"],
    queryFn: async () => {
      const res = await fetch("/api/messages/my-conversation", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to load messages");
      return res.json();
    },
    refetchInterval: 3000,
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [data?.messages]);

  const sendMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await fetch("/api/messages/send", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ content }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.message);
      return d;
    },
    onSuccess: () => { setMessage(""); refetch(); },
    onError: (err: Error) => { toast({ title: "Error", description: err.message, variant: "destructive" }); },
  });

  const handleSend = () => {
    const trimmed = message.trim();
    if (!trimmed) return;
    sendMutation.mutate(trimmed);
  };

  return (
    <div className="fixed inset-0 z-[60] flex flex-col">
      <div className="fixed inset-0 bg-black/60" onClick={onClose} />
      <div
        className="relative mt-auto w-full max-w-lg mx-auto bg-[#0d1a2d] border border-white/10 rounded-t-2xl flex flex-col z-10"
        style={{ height: "75vh" }}
        data-testid="dialog-chat"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 shrink-0">
          <div className="flex items-center gap-2">
            <Headphones className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold">Customer Support</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-[#8899aa]" data-testid="button-close-chat">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-cyan-400" />
            </div>
          ) : !data?.messages || data.messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Headphones className="w-10 h-10 text-[#556677] mb-3" />
              <p className="text-sm text-[#8899aa]">Start a conversation with our support team</p>
            </div>
          ) : (
            data.messages.map((msg) => {
              const isMine = msg.senderId === user.id;
              return (
                <div key={msg.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`} data-testid={`message-${msg.id}`}>
                  <div className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 ${isMine ? "bg-cyan-500 text-white rounded-br-md" : "bg-[#111d32] text-white border border-white/5 rounded-bl-md"}`}>
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                    <p className={`text-[10px] mt-1 ${isMine ? "text-white/60" : "text-[#556677]"}`}>
                      {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="shrink-0 border-t border-white/5 p-3">
          <div className="flex items-center gap-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-[#111d32] border-white/10 text-white placeholder:text-[#556677] rounded-full"
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
              data-testid="input-chat-message"
            />
            <button
              onClick={handleSend}
              disabled={!message.trim() || sendMutation.isPending}
              className="w-10 h-10 rounded-full bg-cyan-500 flex items-center justify-center shrink-0 disabled:opacity-50"
              data-testid="button-send-message"
            >
              {sendMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin text-white" />
              ) : (
                <Send className="w-4 h-4 text-white" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
