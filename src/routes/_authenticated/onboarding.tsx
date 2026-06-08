import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useServerFn } from "@tanstack/react-start";
import { upsertMyProfile } from "@/lib/profile.functions";
import { ZODIAC_SIGNS, inferZodiac, ZODIAC_GLYPH, type ZodiacSign } from "@/lib/zodiac";
import { Shell } from "@/components/Shell";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";

export const Route = createFileRoute("/_authenticated/onboarding")({
  component: Onboarding,
});

function Onboarding() {
  const upsert = useServerFn(upsertMyProfile);
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [birth, setBirth] = useState("");
  const inferred = useMemo(() => inferZodiac(birth), [birth]);
  const [zodiac, setZodiac] = useState<ZodiacSign | "">("");
  const [loading, setLoading] = useState(false);
  const finalZodiac = zodiac || inferred || "";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !birth || !finalZodiac) { toast.error("Fill all fields"); return; }
    setLoading(true);
    try {
      await upsert({ data: { name, birth_date: birth, zodiac_sign: finalZodiac } });
      navigate({ to: "/horoscope" });
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  }

  return (
    <Shell withNav={false}>
      <div className="pt-10 pb-8 text-center">
        <Sparkles className="mx-auto size-9 text-[color:var(--gold)] animate-float" />
        <h1 className="font-display text-3xl gold-text mt-3">Welcome, seeker</h1>
        <p className="text-sm text-muted-foreground mt-2">A few details to attune your readings.</p>
      </div>

      <form onSubmit={submit} className="glass rounded-2xl p-6 space-y-4">
        <label className="block">
          <span className="text-xs uppercase tracking-widest text-muted-foreground">Name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required
            className="mt-1 w-full rounded-xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[color:var(--gold)]" />
        </label>
        <label className="block">
          <span className="text-xs uppercase tracking-widest text-muted-foreground">Birth date</span>
          <input type="date" value={birth} onChange={(e) => setBirth(e.target.value)} required
            className="mt-1 w-full rounded-xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[color:var(--gold)]" />
        </label>
        <label className="block">
          <span className="text-xs uppercase tracking-widest text-muted-foreground">Zodiac sign</span>
          <select value={finalZodiac} onChange={(e) => setZodiac(e.target.value as ZodiacSign)} required
            className="mt-1 w-full rounded-xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[color:var(--gold)]">
            <option value="" disabled>Choose your sign</option>
            {ZODIAC_SIGNS.map((s) => (
              <option key={s} value={s}>{ZODIAC_GLYPH[s]}  {s}</option>
            ))}
          </select>
          {inferred && !zodiac && (
            <p className="mt-2 text-xs text-muted-foreground">Suggested from your birth date: <span className="text-[color:var(--gold)]">{inferred}</span></p>
          )}
        </label>

        <button disabled={loading} type="submit"
          className="w-full btn-gold rounded-xl py-3 text-sm mt-2 disabled:opacity-60">
          {loading ? "Aligning the stars..." : "Begin"}
        </button>
      </form>
    </Shell>
  );
}
