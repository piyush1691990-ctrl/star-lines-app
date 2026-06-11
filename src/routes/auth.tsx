import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Shell } from "@/components/Shell";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";
import { isNativeApp } from "@/lib/native";

export const Route = createFileRoute("/auth")({
  ssr: false,
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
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
        toast.success(t("auth.check_inbox"));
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
    <Shell withNav={false} withTopBar={false}>
      <div className="flex justify-end pt-4">
        <LanguageSwitcher />
      </div>
      <div className="min-h-[calc(100vh-80px)] flex flex-col justify-center">
        <div className="text-center mb-10 animate-float">
          <Sparkles className="mx-auto size-10 text-[color:var(--gold)]" />
          <h1 className="mt-3 text-4xl font-display gold-text">{t("brand")}</h1>
          <p className="mt-2 text-sm text-muted-foreground break-words">{t("auth.tagline")}</p>
        </div>

        <div className="glass rounded-2xl p-6">
          <div className="flex rounded-full bg-black/30 p-1 mb-5 text-xs gap-1">
            {(["sign-in", "sign-up"] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)}
                className={`flex-1 py-2 px-2 rounded-full transition break-words ${mode === m ? "btn-gold" : "text-muted-foreground"}`}>
                {m === "sign-in" ? t("auth.sign_in") : t("auth.create")}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-3">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder={t("auth.email")}
              className="w-full rounded-xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[color:var(--gold)]" />
            <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder={t("auth.password")}
              className="w-full rounded-xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[color:var(--gold)]" />
            <button disabled={loading} type="submit"
              className="w-full btn-gold rounded-xl py-3 text-sm disabled:opacity-60 break-words">
              {loading ? "..." : mode === "sign-in" ? t("auth.sign_in") : t("auth.create")}
            </button>
          </form>

          {/* Google sign-in opens the OAuth broker in a browser tab — hide it
              inside the native Android app so v1.1 stays 100% in-app. */}
          {!isNativeApp() && (
            <>
              <div className="flex items-center my-5 gap-3 text-xs text-muted-foreground">
                <div className="flex-1 h-px bg-white/10" /> {t("common.or")} <div className="flex-1 h-px bg-white/10" />
              </div>

              <button onClick={google}
                className="w-full rounded-xl border border-white/15 bg-white/5 py-3 text-sm hover:bg-white/10 transition break-words">
                {t("auth.continue_google")}
              </button>
            </>
          )}
        </div>
      </div>
    </Shell>
  );
}
