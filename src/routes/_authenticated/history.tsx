import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { listReadings } from "@/lib/palmistry.functions";
import { Shell } from "@/components/Shell";
import { ScanLine } from "lucide-react";

export const Route = createFileRoute("/_authenticated/history")({
  component: HistoryPage,
});

function HistoryPage() {
  const fetchList = useServerFn(listReadings);
  const q = useQuery({ queryKey: ["readings"], queryFn: () => fetchList() });

  return (
    <Shell>
      <header className="pt-10 pb-6">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Timeline</p>
        <h1 className="font-display text-3xl gold-text">Past Readings</h1>
      </header>

      {q.isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => <div key={i} className="glass rounded-2xl h-24 animate-pulse" />)}
        </div>
      ) : !q.data || q.data.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center">
          <ScanLine className="mx-auto size-8 text-[color:var(--gold)]" />
          <p className="mt-3 text-sm text-muted-foreground">No readings yet. Capture your first palm.</p>
          <Link to="/scanner" className="mt-5 inline-flex btn-gold rounded-full px-5 py-2 text-sm">Scan now</Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {q.data.map((r) => {
            const date = new Date(r.scanned_at).toLocaleDateString(undefined, {
              month: "short", day: "numeric", year: "numeric",
            });
            return (
              <li key={r.id}>
                <Link to="/results/$id" params={{ id: r.id }}
                  className="glass rounded-2xl p-3 flex gap-3 items-center hover:border-[color:var(--gold)]/40 transition">
                  <div className="size-16 rounded-xl overflow-hidden bg-black/40 shrink-0">
                    {r.signed_url && <img src={r.signed_url} alt="" className="size-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">{date}</p>
                    <p className="text-sm mt-1 line-clamp-2 text-foreground/85">
                      {r.heart_line_text ?? (r.status === "pending" ? "Analyzing…" : r.status === "failed" ? "Reading failed" : "")}
                    </p>
                  </div>
                  <span className="text-[color:var(--gold)] text-xs">→</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Shell>
  );
}
