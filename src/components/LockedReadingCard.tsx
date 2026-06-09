import { useState, type ReactNode } from "react";
import { Lock } from "lucide-react";
import { ProPaywall } from "@/components/ProPaywall";
import { AudioButton } from "@/components/AudioButton";

/**
 * Wraps premium content in a glassmorphism blur with a glowing gold padlock.
 * Tapping anywhere on the card opens the Lumina Pro paywall.
 */
export function LockedReadingCard({
  icon,
  label,
  body,
  audioText,
  ctaLabel = "Unlock with Lumina Pro",
}: {
  icon?: ReactNode;
  label: string;
  body: string;
  audioText?: string;
  ctaLabel?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="relative w-full text-left glass rounded-2xl p-5 overflow-hidden group cursor-pointer"
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 text-[color:var(--gold)]/80">
            {icon}
            <span className="text-[10px] uppercase tracking-[0.25em] break-words">{label}</span>
          </div>
          {audioText && (
            <AudioButton text={audioText} locked onLockedClick={() => setOpen(true)} />
          )}
        </div>

        {/* Heavy blurred preview */}
        <p className="text-[14px] leading-relaxed text-foreground/90 font-light blur-[6px] select-none break-words pointer-events-none">
          {body}
        </p>

        {/* Glass overlay with gold padlock */}
        <div className="absolute inset-0 backdrop-blur-md bg-gradient-to-b from-black/30 via-black/40 to-black/70 flex flex-col items-center justify-center gap-2.5 p-4">
          <div
            className="size-12 rounded-full grid place-items-center border border-[color:var(--gold)]/60 bg-black/50 transition-transform group-hover:scale-110"
            style={{
              boxShadow:
                "0 0 24px color-mix(in oklab, var(--gold) 55%, transparent), inset 0 0 12px color-mix(in oklab, var(--gold) 25%, transparent)",
            }}
          >
            <Lock className="size-5 text-[color:var(--gold)]" />
          </div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-[color:var(--gold)] font-semibold text-center">
            {ctaLabel}
          </p>
        </div>
      </button>

      <ProPaywall open={open} onClose={() => setOpen(false)} />
    </>
  );
}
