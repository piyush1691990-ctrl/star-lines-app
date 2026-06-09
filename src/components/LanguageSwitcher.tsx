import { useTranslation } from "react-i18next";
import { Globe, Check } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LANGUAGES } from "@/lib/i18n";
import { useQueryClient } from "@tanstack/react-query";

export function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const qc = useQueryClient();
  const current = LANGUAGES.find((l) => l.code === i18n.language) ?? LANGUAGES[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Change language"
        className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-xs text-foreground/85 hover:border-[color:var(--gold)]/50 transition"
      >
        <Globe className="size-3.5 text-[color:var(--gold)]" />
        <span className="font-medium">{current.label}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="glass min-w-[10rem] border-white/10 bg-[color:var(--cosmic-deep)]/95 backdrop-blur-xl"
      >
        {LANGUAGES.map((l) => (
          <DropdownMenuItem
            key={l.code}
            onSelect={() => {
              i18n.changeLanguage(l.code);
              // Re-fetch AI content (horoscope/reading) in new language
              qc.invalidateQueries({ queryKey: ["horoscope"] });
              qc.invalidateQueries({ queryKey: ["reading"] });
            }}
            className="flex items-center justify-between gap-3 cursor-pointer focus:bg-white/10 focus:text-foreground"
          >
            <span>{l.label}</span>
            {l.code === current.code && <Check className="size-3.5 text-[color:var(--gold)]" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
