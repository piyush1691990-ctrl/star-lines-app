import { Volume2, Pause } from "lucide-react";
import { useAudioReader } from "@/hooks/useAudioReader";
import { cn } from "@/lib/utils";

export function AudioButton({
  text,
  className,
  onLockedClick,
  locked = false,
}: {
  text: string;
  className?: string;
  onLockedClick?: () => void;
  locked?: boolean;
}) {
  const { isPlaying, currentText, toggle } = useAudioReader();
  const active = isPlaying && currentText === text;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        if (locked) {
          onLockedClick?.();
          return;
        }
        toggle(text);
      }}
      className={cn(
        "inline-flex items-center justify-center rounded-full transition-all",
        "size-9 border border-[color:var(--gold)]/40 bg-black/40",
        active
          ? "text-[color:var(--gold)] shadow-[0_0_12px_color-mix(in_oklab,var(--gold)_40%,transparent)]"
          : "text-[color:var(--gold)]/80 hover:text-[color:var(--gold)] hover:shadow-[0_0_10px_color-mix(in_oklab,var(--gold)_30%,transparent)]",
        className,
      )}
      aria-label={active ? "Pause audio" : "Play audio"}
    >
      {active ? <Pause className="size-4" /> : <Volume2 className="size-4" />}
    </button>
  );
}
