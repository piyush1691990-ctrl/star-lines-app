import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useState, type FormEvent } from "react";
import { Shell } from "@/components/Shell";
import { languageName } from "@/lib/i18n";
import { generateKundli, type Placement } from "@/lib/kundli.functions";
import { Sparkles, Calendar, Clock, MapPin, Moon, Sun, Compass, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/_authenticated/kundli")({
  component: KundliPage,
});

// Short codes used inside the diamond chart
const PLANET_CODE: Record<string, string> = {
  Lagna: "As", Sun: "Su", Moon: "Mo", Mars: "Ma", Mercury: "Me",
  Jupiter: "Ju", Venus: "Ve", Saturn: "Sa", Rahu: "Ra", Ketu: "Ke",
};

function KundliPage() {
  const { t, i18n } = useTranslation();
  const fetchKundli = useServerFn(generateKundli);

  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [place, setPlace] = useState("");

  const mutation = useMutation({
    mutationFn: (vars: { name: string; date: string; time: string; place: string }) =>
      fetchKundli({ data: { ...vars, language: languageName(i18n.language) } }),
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name || !date || !time || !place) return;
    mutation.mutate({ name, date, time, place });
  }

  if (mutation.data) {
    return (
      <Shell>
        <button
          onClick={() => mutation.reset()}
          className="mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-muted-foreground hover:text-[color:var(--gold)] transition-colors"
        >
          <ArrowLeft className="size-3" /> {t("kundli.back")}
        </button>

        <header className="pt-4 pb-6">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            {t("kundli.results_eyebrow")}
          </p>
          <h1 className="font-display text-3xl gold-text mt-1 break-words">{name}</h1>
          <p className="text-xs text-muted-foreground mt-1 break-words">
            {date} · {time} · {place}
          </p>
        </header>

        <KundliChart placements={mutation.data.placements} />

        <section className="mt-6 space-y-4">
          <ReadingCard
            icon={<Compass className="size-4" />}
            label={t("kundli.card_lagna")}
            body={mutation.data.reading.lagna_life_path}
          />
          <ReadingCard
            icon={<Moon className="size-4" />}
            label={t("kundli.card_moon")}
            body={mutation.data.reading.moon_mind}
          />
          <ReadingCard
            icon={<Sun className="size-4" />}
            label={t("kundli.card_karma")}
            body={mutation.data.reading.karmic_influences}
          />
        </section>
      </Shell>
    );
  }

  return (
    <Shell>
      <header className="pt-6 pb-6">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          {t("kundli.eyebrow")}
        </p>
        <h1 className="font-display text-3xl gold-text mt-1 break-words">
          {t("kundli.title")}
        </h1>
        <p className="text-xs text-muted-foreground mt-2 break-words">
          {t("kundli.subtitle")}
        </p>
      </header>

      <form onSubmit={onSubmit} className="glass rounded-2xl p-5 space-y-4">
        <Field icon={<Sparkles className="size-4" />} label={t("kundli.name")}>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("kundli.name_ph")}
            maxLength={80}
            className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground/60"
          />
        </Field>

        <Field icon={<Calendar className="size-4" />} label={t("kundli.dob")}>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-transparent text-base outline-none [color-scheme:dark]"
          />
        </Field>

        <Field icon={<Clock className="size-4" />} label={t("kundli.tob")}>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full bg-transparent text-base outline-none [color-scheme:dark]"
          />
        </Field>

        <Field icon={<MapPin className="size-4" />} label={t("kundli.pob")}>
          <input
            type="text"
            value={place}
            onChange={(e) => setPlace(e.target.value)}
            placeholder={t("kundli.pob_ph")}
            maxLength={120}
            className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground/60"
          />
        </Field>

        {mutation.isError && (
          <p className="text-xs text-destructive break-words">{t("kundli.error")}</p>
        )}

        <button
          type="submit"
          disabled={mutation.isPending || !name || !date || !time || !place}
          className="animate-pulse-gold btn-gold rounded-full w-full py-4 text-base disabled:opacity-50 disabled:animate-none flex items-center justify-center gap-2"
        >
          <Sparkles className="size-5 shrink-0" />
          <span className="break-words">
            {mutation.isPending ? t("kundli.generating") : t("kundli.generate")}
          </span>
        </button>
      </form>
    </Shell>
  );
}

function Field({
  icon, label, children,
}: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-[color:var(--gold)] mb-1.5">
        {icon}<span className="break-words">{label}</span>
      </div>
      <div className="rounded-lg border border-white/10 bg-black/30 px-3 py-2.5 focus-within:border-[color:var(--gold)]/60 transition-colors">
        {children}
      </div>
    </label>
  );
}

function ReadingCard({
  icon, label, body,
}: { icon: React.ReactNode; label: string; body: string }) {
  return (
    <section className="glass rounded-2xl p-5">
      <div className="flex items-center gap-2 text-[color:var(--gold)] mb-2">
        {icon}
        <span className="text-[10px] uppercase tracking-[0.25em] break-words">{label}</span>
      </div>
      <p className="text-[14px] leading-relaxed text-foreground/90 font-light break-words">
        {body}
      </p>
    </section>
  );
}

/**
 * North-Indian diamond-style D1 chart.
 * Houses fixed in layout; planets are placed into their house cells.
 *
 * Layout (12 houses around an inner diamond):
 *   Houses 1 (top center), 2 (top-left), 3 (left-upper), 4 (left center),
 *   5 (left-lower), 6 (bottom-left), 7 (bottom center), 8 (bottom-right),
 *   9 (right-lower), 10 (right center), 11 (right-upper), 12 (top-right).
 */
function KundliChart({ placements }: { placements: Placement[] }) {
  const byHouse: Record<number, Placement[]> = {};
  for (let i = 1; i <= 12; i++) byHouse[i] = [];
  placements.forEach((p) => byHouse[p.house].push(p));

  // Each cell: { house, x%, y%, anchor }
  // Positions are tuned for a 300×300 chart.
  const cells: { house: number; x: number; y: number }[] = [
    { house: 1,  x: 50, y: 25 },
    { house: 2,  x: 25, y: 12 },
    { house: 3,  x: 12, y: 25 },
    { house: 4,  x: 25, y: 50 },
    { house: 5,  x: 12, y: 75 },
    { house: 6,  x: 25, y: 88 },
    { house: 7,  x: 50, y: 75 },
    { house: 8,  x: 75, y: 88 },
    { house: 9,  x: 88, y: 75 },
    { house: 10, x: 75, y: 50 },
    { house: 11, x: 88, y: 25 },
    { house: 12, x: 75, y: 12 },
  ];

  return (
    <div className="glass rounded-2xl p-4">
      <div className="relative aspect-square w-full mx-auto max-w-[340px]">
        <svg viewBox="0 0 300 300" className="absolute inset-0 w-full h-full">
          <defs>
            <linearGradient id="goldStroke" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="oklch(0.88 0.16 90)" stopOpacity="0.9" />
              <stop offset="100%" stopColor="oklch(0.72 0.13 80)" stopOpacity="0.7" />
            </linearGradient>
          </defs>
          {/* outer square */}
          <rect x="6" y="6" width="288" height="288" fill="none"
            stroke="url(#goldStroke)" strokeWidth="1.2" />
          {/* both diagonals */}
          <line x1="6" y1="6" x2="294" y2="294" stroke="url(#goldStroke)" strokeWidth="1" />
          <line x1="294" y1="6" x2="6" y2="294" stroke="url(#goldStroke)" strokeWidth="1" />
          {/* inner diamond connecting midpoints */}
          <polygon
            points="150,6 294,150 150,294 6,150"
            fill="none" stroke="url(#goldStroke)" strokeWidth="1.2"
          />
        </svg>

        {/* House numbers + planets */}
        {cells.map(({ house, x, y }) => {
          const items = byHouse[house];
          return (
            <div
              key={house}
              className="absolute -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none"
              style={{ left: `${x}%`, top: `${y}%`, maxWidth: "30%" }}
            >
              <div className="text-[8px] uppercase tracking-widest text-muted-foreground/70 leading-none mb-0.5">
                {house}
              </div>
              <div className="flex flex-wrap justify-center gap-x-1 gap-y-0.5">
                {items.map((p) => (
                  <span
                    key={p.planet}
                    title={`${p.planet} · ${p.rashi} · ${p.degree.toFixed(2)}°`}
                    className="text-[10px] leading-tight text-[color:var(--gold)] font-semibold"
                  >
                    {PLANET_CODE[p.planet]}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-1.5">
        {placements.map((p) => (
          <div key={p.planet} className="flex items-center justify-between text-[11px]">
            <span className="text-foreground/80">
              <span className="text-[color:var(--gold)] font-semibold mr-1.5">
                {PLANET_CODE[p.planet]}
              </span>
              {p.planet}
            </span>
            <span className="text-muted-foreground">
              {p.rashi} · H{p.house}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
