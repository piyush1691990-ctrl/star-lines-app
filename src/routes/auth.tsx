import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Shell } from "@/components/Shell";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";

export const Route = createFileRoute("/auth")({
  ssr: false,
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "sign-up") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        toast.success("Welcome. Check your inbox to confirm.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      navigate({ to: "/" });
    } catch (err: any) {
      toast.error(err.message ?? "Something went wrong");
    } finally { setLoading(false); }
  }

  async function google() {
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) { toast.error(result.error.message); return; }
    if (result.redirected) return;
    navigate({ to: "/" });
  }

  return (
    <Shell withNav={false}>
      <div className="min-h-screen flex flex-col justify-center">
        <div className="text-center mb-10 animate-float">
          <Sparkles className="mx-auto size-10 text-[color:var(--gold)]" />
          <h1 className="mt-3 text-4xl font-display gold-text">Lumina</h1>
          <p className="mt-2 text-sm text-muted-foreground">Daily cosmic guidance & palm readings.</p>
        </div>

        <div className="glass rounded-2xl p-6">
          <div className="flex rounded-full bg-black/30 p-1 mb-5 text-xs">
            {(["sign-in", "sign-up"] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)}
                className={`flex-1 py-2 rounded-full transition ${mode === m ? "btn-gold" : "text-muted-foreground"}`}>
                {m === "sign-in" ? "Sign in" : "Create account"}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-3">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full rounded-xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[color:var(--gold)]" />
            <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[color:var(--gold)]" />
            <button disabled={loading} type="submit"
              className="w-full btn-gold rounded-xl py-3 text-sm disabled:opacity-60">
              {loading ? "..." : mode === "sign-in" ? "Sign in" : "Create account"}
            </button>
          </form>

          <div className="flex items-center my-5 gap-3 text-xs text-muted-foreground">
            <div className="flex-1 h-px bg-white/10" /> OR <div className="flex-1 h-px bg-white/10" />
          </div>

          <button onClick={google}
            className="w-full rounded-xl border border-white/15 bg-white/5 py-3 text-sm hover:bg-white/10 transition">
            Continue with Google
          </button>
        </div>
      </div>
    </Shell>
  );
}
