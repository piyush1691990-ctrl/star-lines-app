import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Sparkles } from "lucide-react";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function TopBar() {
  const { t } = useTranslation();
  return (
    <div className="fixed top-0 inset-x-0 z-40 pt-[env(safe-area-inset-top)]">
      <div className="mx-auto max-w-[480px] px-4 pt-3">
        <div className="glass rounded-2xl flex items-center justify-between gap-3 px-3 py-2">
          <Link to="/horoscope" className="flex items-center gap-2 min-w-0">
            <Sparkles className="size-4 text-[color:var(--gold)] shrink-0" />
            <span className="font-display text-base gold-text truncate">{t("brand")}</span>
          </Link>
          <LanguageSwitcher />
        </div>
      </div>
    </div>
  );
}
