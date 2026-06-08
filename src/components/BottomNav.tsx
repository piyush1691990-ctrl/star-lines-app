import { Link } from "@tanstack/react-router";
import { Sparkles, ScanLine, History } from "lucide-react";

const items = [
  { to: "/horoscope", label: "Horoscope", icon: Sparkles },
  { to: "/scanner", label: "Palm Scanner", icon: ScanLine },
  { to: "/history", label: "History", icon: History },
] as const;

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto max-w-[480px] px-4 pb-3">
        <div className="glass rounded-2xl flex items-center justify-around py-2">
          {items.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="group flex flex-col items-center gap-1 px-4 py-2 text-muted-foreground transition-colors"
              activeProps={{ className: "!text-[color:var(--gold)]" }}
            >
              <Icon className="size-5 transition-transform group-hover:-translate-y-0.5" />
              <span className="text-[10px] uppercase tracking-widest">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
