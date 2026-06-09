import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Check, Sparkles, Crown } from "lucide-react";

const BENEFITS = [
  "Full AI Palm Analysis",
  "Deep Year-by-Year Kundli Timeline",
  "Unlimited AI Audio Readings",
  "Complete Compatibility Reports",
  "No Advertisements",
];

type Plan = "monthly" | "yearly";

export function ProPaywall({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [plan, setPlan] = useState<Plan>("yearly");

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="border-0 bg-transparent p-0 shadow-none max-w-md sm:rounded-3xl overflow-hidden"
      >
        <div
          className="relative rounded-3xl overflow-hidden border border-[color:var(--gold)]/40"
          style={{
            background:
              "radial-gradient(120% 80% at 50% 0%, oklch(0.32 0.13 295 / 0.95) 0%, oklch(0.14 0.05 290 / 0.98) 55%, oklch(0.08 0.03 285) 100%)",
          }}
        >
          {/* Glow accents */}
          <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 size-64 rounded-full blur-3xl opacity-60"
            style={{ background: "radial-gradient(circle, var(--gold) 0%, transparent 70%)" }} />
          <div className="pointer-events-none absolute -bottom-32 -left-20 size-72 rounded-full blur-3xl opacity-40"
            style={{ background: "radial-gradient(circle, oklch(0.55 0.22 295) 0%, transparent 70%)" }} />

          <div className="relative px-6 pt-8 pb-6 max-h-[88vh] overflow-y-auto">
            {/* Crown badge */}
            <div className="flex justify-center mb-4">
              <div className="size-14 rounded-2xl grid place-items-center border border-[color:var(--gold)]/50 bg-black/40 shadow-[0_0_24px_color-mix(in_oklab,var(--gold)_40%,transparent)]">
                <Crown className="size-7 text-[color:var(--gold)]" />
              </div>
            </div>

            <p className="text-center text-[10px] uppercase tracking-[0.35em] text-[color:var(--gold)]/90">
              Lumina Pro
            </p>
            <DialogTitle className="mt-2 text-center font-display text-2xl leading-tight gold-text">
              Unlock Your Complete Cosmic Blueprint
            </DialogTitle>
            <DialogDescription className="mt-2 text-center text-xs text-foreground/70">
              Go beyond the surface. Discover every chapter the stars have written for you.
            </DialogDescription>

            {/* Benefits */}
            <ul className="mt-6 space-y-2.5">
              {BENEFITS.map((b) => (
                <li key={b} className="flex items-start gap-3">
                  <span className="mt-0.5 size-5 rounded-full grid place-items-center bg-[color:var(--gold)]/15 border border-[color:var(--gold)]/40 shrink-0">
                    <Check className="size-3 text-[color:var(--gold)]" strokeWidth={3} />
                  </span>
                  <span className="text-sm text-foreground/90 break-words">{b}</span>
                </li>
              ))}
            </ul>

            {/* Pricing cards */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <PlanCard
                selected={plan === "monthly"}
                onClick={() => setPlan("monthly")}
                title="Monthly"
                price="₹99"
                unit="/month"
                sub="Billed monthly"
              />
              <PlanCard
                selected={plan === "yearly"}
                onClick={() => setPlan("yearly")}
                title="Yearly"
                price="₹999"
                unit="/year"
                sub="Save 16% · ₹83/mo"
                badge="Best Value"
              />
            </div>

            {/* Subscribe button */}
            <button
              type="button"
              onClick={onClose}
              className="animate-pulse-gold btn-gold rounded-full w-full mt-6 py-4 text-sm uppercase tracking-[0.25em] font-semibold flex items-center justify-center gap-2"
            >
              <Sparkles className="size-4" />
              Subscribe Now
            </button>

            <button
              type="button"
              onClick={onClose}
              className="block mx-auto mt-3 text-[10px] text-muted-foreground hover:text-foreground transition-colors uppercase tracking-[0.3em]"
            >
              Maybe Later
            </button>

            <p className="mt-4 text-center text-[10px] text-muted-foreground/70">
              Cancel anytime. Auto-renews until cancelled.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function PlanCard({
  selected, onClick, title, price, unit, sub, badge,
}: {
  selected: boolean;
  onClick: () => void;
  title: string;
  price: string;
  unit: string;
  sub: string;
  badge?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative text-left rounded-2xl p-4 border transition-all ${
        selected
          ? "border-[color:var(--gold)] bg-[color:var(--gold)]/10 shadow-[0_0_20px_color-mix(in_oklab,var(--gold)_35%,transparent)]"
          : "border-white/15 bg-black/30 hover:border-white/30"
      }`}
    >
      {badge && (
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[9px] uppercase tracking-[0.2em] px-2 py-0.5 rounded-full bg-[color:var(--gold)] text-black font-bold whitespace-nowrap">
          {badge}
        </span>
      )}
      <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">{title}</p>
      <p className="font-display text-2xl gold-text mt-1">
        {price}
        <span className="text-xs text-muted-foreground font-sans ml-0.5">{unit}</span>
      </p>
      <p className="text-[10px] text-muted-foreground mt-1">{sub}</p>
    </button>
  );
}
