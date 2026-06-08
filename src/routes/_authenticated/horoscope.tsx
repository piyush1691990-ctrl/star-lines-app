import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getMyProfile } from "@/lib/profile.functions";
import { getDailyHoroscope } from "@/lib/horoscope.functions";
import { ZODIAC_GLYPH, type ZodiacSign } from "@/lib/zodiac";
import { Shell } from "@/components/Shell";
import { useEffect } from "react";
import { ScanLine, Sparkles } from "lucide-react";

export const Route = createFileRoute("/_authenticated/horoscope")({
  component: HoroscopePage,
});

function todayStr() { return new Date().toISOString().slice(0, 10); }

function HoroscopePage() {
  const navigate = useNavigate();
  const fetchProfile = useServerFn(getMyProfile);
  const fetchHoroscope = useServerFn(getDailyHoroscope);

  const profileQ = useQuery({ queryKey: ["profile"], queryFn: () => fetchProfile() });

  useEffect(() => {
    if (profileQ.data === null) navigate({ to: "/onboarding" });
    else if (profileQ.data && !profileQ.data.zodiac_sign) navigate({ to: "/onboarding" });
  }, [profileQ.data, navigate]);

  const zodiac = profileQ.data?.zodiac_sign as ZodiacSign | undefined;
  const date = todayStr();

  const horoQ = useQuery({
    queryKey: ["horoscope", zodiac, date],
    queryFn: () => fetchHoroscope({ data: { zodiac: zodiac!, date } }),
    enabled: !!zodiac,
    staleTime: 1000 * 60 * 60 * 6,
  });

  const dateLabel = new Date().toLocaleDateString(undefined, {
    weekday: "long", month: "long", day: "numeric",
  });

  return (
    <Shell>
      <header className="pt-10 pb-6">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">{dateLabel}</p>
        <div className="flex items-baseline gap-3 mt-1">
          <h1 className="font-display text-3xl gold-text">
            {profileQ.data?.name ? `Hello, ${profileQ.data.name.split(" ")[0]}` : "Today"}
          </h1>
          {zodiac && <span className="text-2xl text-[color:var(--gold)]">{ZODIAC_GLYPH[zodiac]}</span>}
        </div>
        {zodiac && <p className="text-xs text-muted-foreground mt-1">{zodiac} — daily reading</p>}
      </header>

      <section className="glass rounded-2xl p-6 relative overflow-hidden">
        <div className="flex items-center gap-2 text-[color:var(--gold)] mb-3">
          <Sparkles className="size-4" />
          <span className="text-[10px] uppercase tracking-[0.25em]">Daily Astrology Insight</span>
        </div>
        {horoQ.isLoading || !zodiac ? (
          <div className="space-y-2 animate-pulse">
            <div className="h-3 bg-white/10 rounded w-full" />
            <div className="h-3 bg-white/10 rounded w-11/12" />
            <div className="h-3 bg-white/10 rounded w-3/4" />
          </div>
        ) : horoQ.error ? (
          <p className="text-sm text-destructive">The cosmos is quiet right now. Try again later.</p>
        ) : (
          <p className="text-[15px] leading-relaxed text-foreground/90 font-light">
            {horoQ.data?.insight}
          </p>
        )}
        {horoQ.data?.mood && (
          <div className="mt-4 text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            Mood · <span className="text-[color:var(--gold)]">{horoQ.data.mood}</span>
          </div>
        )}
      </section>

      <section className="mt-5 glass rounded-2xl p-5">
        <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground mb-3">Lucky Numbers</div>
        <div className="flex justify-around">
          {(horoQ.data?.lucky_numbers ?? [0, 0, 0]).map((n, i) => (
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
          className="animate-pulse-gold btn-gold rounded-full px-10 py-5 flex items-center gap-3 text-base">
          <ScanLine className="size-5" />
          Scan Your Palm
        </Link>
      </div>
      <p className="text-center mt-3 text-xs text-muted-foreground">Reveal what your hand whispers.</p>
    </Shell>
  );
}
