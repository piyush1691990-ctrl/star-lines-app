import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Sparkles, ScanLine, History, Star, User } from "lucide-react";

export function BottomNav() {
  const { t } = useTranslation();
  const items = [
    { to: "/horoscope", label: t("nav.horoscope"), icon: Sparkles },
    { to: "/scanner", label: t("nav.scanner"), icon: ScanLine },
    { to: "/kundli", label: t("nav.kundli"), icon: Star },
    { to: "/history", label: t("nav.history"), icon: History },
    { to: "/profile", label: t("nav.profile"), icon: User },
  ] as const;

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto max-w-[480px] px-4 pb-3">
        <div className="glass rounded-2xl flex items-stretch justify-around py-2">
          {items.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="group flex flex-col items-center gap-0.5 px-1 py-2 text-muted-foreground transition-colors flex-1 min-w-0"
              activeProps={{ className: "!text-[color:var(--gold)]" }}
            >
              <Icon className="size-5 shrink-0 transition-transform group-hover:-translate-y-0.5" />
              <span className="text-[9px] uppercase tracking-wide text-center leading-none">
                {label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
