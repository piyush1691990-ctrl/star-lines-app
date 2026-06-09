import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { getReading, analyzePalm } from "@/lib/palmistry.functions";
import { languageName } from "@/lib/i18n";
import { Shell } from "@/components/Shell";
import { useEffect, useRef, useState } from "react";
import { Heart, Brain, Flame, Lock, Sparkles } from "lucide-react";
import { AudioButton } from "@/components/AudioButton";
import { ProPaywall } from "@/components/ProPaywall";
import { LockedReadingCard } from "@/components/LockedReadingCard";

export const Route = createFileRoute("/_authenticated/results/$id")({
  component: ResultsPage,
});

function ResultsPage() {
  const { id } = Route.useParams();
  const { t, i18n } = useTranslation();
  const fetchReading = useServerFn(getReading);
  const analyze = useServerFn(analyzePalm);
  const qc = useQueryClient();
  const started = useRef(false);

  const CARDS = [
    { key: "heart_line_text", title: t("results.heart"), subtitle: t("results.emotions"), icon: Heart },
    { key: "head_line_text",  title: t("results.head"),  subtitle: t("results.intellect"), icon: Brain },
    { key: "life_line_text",  title: t("results.life"),  subtitle: t("results.energy"),    icon: Flame },
  ] as const;

  const q = useQuery({
    queryKey: ["reading", id],
    queryFn: () => fetchReading({ data: { id } }),
  });

  const m = useMutation({
    mutationFn: () => analyze({ data: { readingId: id, language: languageName(i18n.language) } }),
    onSettled: () => qc.invalidateQueries({ queryKey: ["reading", id] }),
  });

  useEffect(() => {
    if (!q.data || started.current) return;
    if (q.data.status === "pending") { started.current = true; m.mutate(); }
  }, [q.data, m]);

  const analyzing = m.isPending || q.data?.status === "pending";
  const failed = q.data?.status === "failed" || m.isError;

  return (
    <Shell>
      <header className="pt-6 pb-5">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground break-words">{t("results.eyebrow")}</p>
        <h1 className="font-display text-2xl gold-text break-words">{t("results.title")}</h1>
      </header>

      <div className="relative rounded-2xl overflow-hidden aspect-[3/4] glass">
        {q.data?.signed_url ? (
          <img src={q.data.signed_url} alt="Captured palm" className="absolute inset-0 size-full object-cover opacity-90" />
        ) : <div className="absolute inset-0 bg-black/40 animate-pulse" />}
        {analyzing && <div className="scan-line" />}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <span className="text-[10px] uppercase tracking-[0.25em] bg-black/50 border border-white/10 rounded-full px-3 py-1 max-w-full break-words">
            {analyzing ? t("results.analyzing") : failed ? t("results.failed") : t("results.complete")}
          </span>
        </div>
      </div>

      {failed && (
        <button onClick={() => m.mutate()} className="mt-4 w-full btn-gold rounded-xl py-3 text-sm">
          {t("common.try_again")}
        </button>
      )}

      <div className="mt-6 space-y-4">
        {CARDS.map(({ key, title, subtitle, icon: Icon }, idx) => {
          const text = (q.data as any)?.[key] as string | null | undefined;
          // First card (Heart Line) is free. Subsequent cards are Pro-locked once loaded.
          if (idx > 0 && text) {
            return (
              <LockedReadingCard
                key={key}
                icon={<Icon className="size-4" />}
                label={`${title} · ${subtitle}`}
                body={text}
                audioText={text}
              />
            );
          }
          return (
            <article key={key} className="glass rounded-2xl p-5">
              <div className="flex items-center justify-between gap-3 mb-2">
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-full grid place-items-center border border-[color:var(--gold)]/40 bg-black/40 shrink-0">
                    <Icon className="size-4 text-[color:var(--gold)]" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-lg leading-tight break-words">{title}</h2>
                    <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground mt-1 break-words">{subtitle}</p>
                  </div>
                </div>
                {text && <AudioButton text={text} />}
              </div>
              {text ? (
                <p className="text-[14px] leading-relaxed text-foreground/90 font-light break-words">{text}</p>
              ) : (
                <div className="space-y-2 animate-pulse pt-1">
                  <div className="h-3 bg-white/10 rounded w-full" />
                  <div className="h-3 bg-white/10 rounded w-11/12" />
                  <div className="h-3 bg-white/10 rounded w-2/3" />
                </div>
              )}
            </article>
          );
        })}

        <LockedPalmCard />
      </div>
    </Shell>
  );
}

function LockedPalmCard() {
  const { t } = useTranslation();
  const [showPaywall, setShowPaywall] = useState(false);
  const lockedText = "Your Fate Line reveals the deeper arc of your career, major life transitions, and the turning points written into your palm. Unlock the full reading to discover the years when destiny accelerates and the doors that await your knock.";

  return (
    <>
      <div className="relative glass rounded-2xl p-5 overflow-hidden">
        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-full grid place-items-center border border-[color:var(--gold)]/40 bg-black/40 shrink-0">
              <Sparkles className="size-4 text-[color:var(--gold)]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg leading-tight break-words">Fate Line</h2>
              <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground mt-1 break-words">Career & Destiny</p>
            </div>
          </div>
          <AudioButton text={lockedText} locked onLockedClick={() => setShowPaywall(true)} />
        </div>
        <p className="text-[14px] leading-relaxed text-foreground/90 font-light blur-sm select-none break-words">
          {lockedText}
        </p>
        <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/40 to-transparent flex items-end justify-center p-5">
          <button
            type="button"
            onClick={() => setShowPaywall(true)}
            className="btn-gold rounded-full px-5 py-2.5 text-xs uppercase tracking-[0.2em] flex items-center gap-2"
          >
            <Lock className="size-3" /> {t("match.unlock_pro")}
          </button>
        </div>
      </div>
      <ProPaywall open={showPaywall} onClose={() => setShowPaywall(false)} />
    </>
  );
}
