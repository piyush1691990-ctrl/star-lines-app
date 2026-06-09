import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { getMyProfile } from "@/lib/profile.functions";
import { getDailyHoroscope } from "@/lib/horoscope.functions";
import { ZODIAC_GLYPH, type ZodiacSign } from "@/lib/zodiac";
import { Shell } from "@/components/Shell";
import { languageName } from "@/lib/i18n";
import { formatDate } from "@/lib/utils";
import { useEffect } from "react";
import { ScanLine, Sparkles } from "lucide-react";
import { AudioButton } from "@/components/AudioButton";

export const Route = createFileRoute("/_authenticated/horoscope")({
  component: HoroscopePage,
});

function todayStr() { return new Date().toISOString().slice(0, 10); }

function HoroscopePage() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const fetchProfile = useServerFn(getMyProfile);
  const fetchHoroscope = useServerFn(getDailyHoroscope);

  const profileQ = useQuery({ queryKey: ["profile"], queryFn: () => fetchProfile() });

  useEffect(() => {
    if (profileQ.data === null) navigate({ to: "/onboarding" });
    else if (profileQ.data && !profileQ.data.zodiac_sign) navigate({ to: "/onboarding" });
  }, [profileQ.data, navigate]);

  const zodiac = profileQ.data?.zodiac_sign as ZodiacSign | undefined;
  const date = todayStr();
  const lang = i18n.language;

  const cacheKey = zodiac ? `lumina:horo:${zodiac}:${date}:${lang}` : "";
  const cached = (() => {
    if (!cacheKey || typeof window === "undefined") return undefined;
    try {
      const raw = window.localStorage.getItem(cacheKey);
      return raw ? JSON.parse(raw) : undefined;
    } catch { return undefined; }
  })();

  const horoQ = useQuery({
    queryKey: ["horoscope", zodiac, date, lang],
    queryFn: async () => {
      const r = await fetchHoroscope({ data: { zodiac: zodiac!, date, language: languageName(lang) } });
      try { window.localStorage.setItem(cacheKey, JSON.stringify(r)); } catch { /* ignore */ }
      return r;
    },
    enabled: !!zodiac && !cached,
    initialData: cached,
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });

  const dateLabel = formatDate(new Date(), lang, {
    weekday: "long", month: "long", day: "numeric",
  });

  return (
    <Shell>
      <header className="pt-6 pb-6">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground break-words">{dateLabel}</p>
        <div className="flex items-baseline gap-3 mt-1 flex-wrap">
          <h1 className="font-display text-3xl gold-text break-words">
            {profileQ.data?.name
              ? t("horoscope.hello", { name: profileQ.data.name.split(" ")[0] })
              : t("horoscope.today")}
          </h1>
          {zodiac && <span className="text-2xl text-[color:var(--gold)]">{ZODIAC_GLYPH[zodiac]}</span>}
        </div>
        {zodiac && (
          <p className="text-xs text-muted-foreground mt-1">
            {t("horoscope.daily_reading", { zodiac })}
          </p>
        )}
      </header>

      <section className="glass rounded-2xl p-6 relative overflow-hidden">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 text-[color:var(--gold)]">
            <Sparkles className="size-4 shrink-0" />
            <span className="text-[10px] uppercase tracking-[0.25em] break-words">{t("horoscope.insight_label")}</span>
          </div>
          {horoQ.data?.insight && (
            <AudioButton text={horoQ.data.insight} />
          )}
        </div>
        {horoQ.isLoading || !zodiac ? (
          <div className="space-y-2 animate-pulse">
            <div className="h-3 bg-white/10 rounded w-full" />
            <div className="h-3 bg-white/10 rounded w-11/12" />
            <div className="h-3 bg-white/10 rounded w-3/4" />
          </div>
        ) : horoQ.error ? (
          <p className="text-sm text-destructive">{t("horoscope.loading_error")}</p>
        ) : (
          <p className="text-[15px] leading-relaxed text-foreground/90 font-light break-words">
            {horoQ.data?.insight}
          </p>
        )}
        {horoQ.data?.mood && (
          <div className="mt-4 text-[10px] uppercase tracking-[0.25em] text-muted-foreground break-words">
            {t("horoscope.mood")} · <span className="text-[color:var(--gold)]">{horoQ.data.mood}</span>
          </div>
        )}
      </section>

      <section className="mt-5 glass rounded-2xl p-5">
        <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground mb-3 break-words">
          {t("horoscope.lucky_numbers")}
        </div>
        <div className="flex justify-around">
          {((horoQ.data?.lucky_numbers ?? [0, 0, 0]) as number[]).map((n: number, i: number) => (
            <div key={i} className="relative">
              <div className="absolute inset-0 rounded-full bg-[color:var(--gold)]/20 blur-xl" />
              <div className="relative size-16 rounded-full grid place-items-center font-display text-2xl gold-text border border-[color:var(--gold)]/40 bg-black/40">
                {horoQ.isLoading ? "·" : n}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-10 flex justify-center">
        <Link to="/scanner"
          className="animate-pulse-gold btn-gold rounded-full px-8 py-5 flex items-center gap-3 text-base text-center max-w-full">
          <ScanLine className="size-5 shrink-0" />
          <span className="break-words">{t("horoscope.scan_cta")}</span>
        </Link>
      </div>
      <p className="text-center mt-3 text-xs text-muted-foreground break-words">{t("horoscope.tagline")}</p>
    </Shell>
  );
}
