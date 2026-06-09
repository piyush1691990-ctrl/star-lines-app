import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useState, useEffect, type FormEvent } from "react";
import { Shell } from "@/components/Shell";
import { Sparkles, Calendar, Clock, MapPin, Moon, Sun, Compass, ArrowLeft, Heart, Lock, Flame, Hourglass } from "lucide-react";
import { AudioButton } from "@/components/AudioButton";
import { ProPaywall } from "@/components/ProPaywall";
import { LockedReadingCard } from "@/components/LockedReadingCard";

export const Route = createFileRoute("/_authenticated/kundli")({
  component: KundliPage,
});

// ---------- Types & constants (client-side mock) ----------

const PLANETS = [
  "Lagna", "Sun", "Moon", "Mars", "Mercury",
  "Jupiter", "Venus", "Saturn", "Rahu", "Ketu",
] as const;

const RASHIS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
] as const;

type Planet = (typeof PLANETS)[number];
type Rashi = (typeof RASHIS)[number];

type Placement = {
  planet: Planet;
  rashi: Rashi;
  house: number;
  degree: number;
};

type KundliResult = {
  placements: Placement[];
  reading: { lagna_life_path: string; moon_mind: string; karmic_influences: string };
};

// Deterministic mock placements from birth details.
function mockPlacements(seed: string): Placement[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const rand = () => {
    h ^= h << 13; h ^= h >>> 17; h ^= h << 5;
    return ((h >>> 0) % 100000) / 100000;
  };

  const lagnaIdx = Math.floor(rand() * 12);
  const placements: Placement[] = [];

  PLANETS.forEach((planet, i) => {
    const houseOffset = i === 0 ? 0 : Math.floor(rand() * 12);
    const rashiIdx = (lagnaIdx + houseOffset) % 12;
    placements.push({
      planet,
      rashi: RASHIS[rashiIdx],
      house: (houseOffset % 12) + 1,
      degree: Math.round(rand() * 2999) / 100,
    });
  });

  const rahu = placements.find((p) => p.planet === "Rahu")!;
  const ketu = placements.find((p) => p.planet === "Ketu")!;
  const rahuRashiIdx = RASHIS.indexOf(rahu.rashi);
  ketu.rashi = RASHIS[(rahuRashiIdx + 6) % 12];
  ketu.house = ((rahu.house - 1 + 6) % 12) + 1;

  return placements;
}

const PLANET_CODE: Record<string, string> = {
  Lagna: "As", Sun: "Su", Moon: "Mo", Mars: "Ma", Mercury: "Me",
  Jupiter: "Ju", Venus: "Ve", Saturn: "Sa", Rahu: "Ra", Ketu: "Ke",
};

function KundliPage() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<"chart" | "matching">("chart");

  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [hour, setHour] = useState("");
  const [minute, setMinute] = useState("");
  const [ampm, setAmpm] = useState<"AM" | "PM">("AM");
  const [place, setPlace] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<KundliResult | null>(null);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name || !date || !time || !place || isLoading) return;
    setIsLoading(true);
    setResult(null);
    const seed = `${name}|${date}|${time}|${place}`;
    window.setTimeout(() => {
      setResult({
        placements: mockPlacements(seed),
        reading: {
          lagna_life_path: t("kundli.mock_lagna"),
          moon_mind: t("kundli.mock_moon"),
          karmic_influences: t("kundli.mock_karma"),
        },
      });
      setIsLoading(false);
    }, 2000);
  }

  if (result) {
    return (
      <Shell>
        <button
          onClick={() => setResult(null)}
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

        <KundliChart placements={result.placements} />

        <section className="mt-6 space-y-4">
          <ReadingCard
            icon={<Compass className="size-4" />}
            label={t("kundli.card_lagna")}
            body={result.reading.lagna_life_path}
            audioText={result.reading.lagna_life_path}
          />
          <LockedReadingCard
            icon={<Moon className="size-4" />}
            label={t("kundli.card_moon")}
            body={result.reading.moon_mind}
            audioText={result.reading.moon_mind}
          />
          <LockedReadingCard
            icon={<Sun className="size-4" />}
            label={t("kundli.card_karma")}
            body={result.reading.karmic_influences}
            audioText={result.reading.karmic_influences}
          />
        </section>

        <DoshaCard seed={`${name}|${date}|${time}|${place}`} dob={date} />

        <DashaTimeline seed={`${name}|${date}|${time}|${place}`} />
      </Shell>
    );
  }

  return (
    <Shell>
      <header className="pt-6 pb-4">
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

      <div className="grid grid-cols-2 gap-1 p-1 rounded-full glass mb-5">
        <button
          type="button"
          onClick={() => setTab("chart")}
          className={`py-2 rounded-full text-[11px] uppercase tracking-[0.2em] transition-colors ${
            tab === "chart"
              ? "bg-[color:var(--gold)] text-black font-semibold"
              : "text-muted-foreground"
          }`}
        >
          {t("kundli.tab_chart")}
        </button>
        <button
          type="button"
          onClick={() => setTab("matching")}
          className={`py-2 rounded-full text-[11px] uppercase tracking-[0.2em] transition-colors ${
            tab === "matching"
              ? "bg-[color:var(--gold)] text-black font-semibold"
              : "text-muted-foreground"
          }`}
        >
          {t("kundli.tab_matching")}
        </button>
      </div>

      {tab === "matching" ? (
        <MatchingPanel />
      ) : (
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
          <div className="flex items-center gap-2">
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={12}
              value={hour}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "").slice(0, 2);
                setHour(v);
                const hNum = parseInt(v, 10);
                const mNum = parseInt(minute, 10);
                if (v && minute && hNum >= 1 && hNum <= 12 && mNum >= 0 && mNum <= 59) {
                  setTime(`${String(hNum).padStart(2, "0")}:${String(mNum).padStart(2, "0")} ${ampm}`);
                } else {
                  setTime("");
                }
              }}
              placeholder="HH"
              className="w-14 bg-transparent text-base text-center outline-none placeholder:text-muted-foreground/40"
            />
            <span className="text-muted-foreground/60">:</span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={59}
              value={minute}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "").slice(0, 2);
                setMinute(v);
                const hNum = parseInt(hour, 10);
                const mNum = parseInt(v, 10);
                if (hour && v && hNum >= 1 && hNum <= 12 && mNum >= 0 && mNum <= 59) {
                  setTime(`${String(hNum).padStart(2, "0")}:${String(mNum).padStart(2, "0")} ${ampm}`);
                } else {
                  setTime("");
                }
              }}
              placeholder="MM"
              className="w-14 bg-transparent text-base text-center outline-none placeholder:text-muted-foreground/40"
            />
            <div className="flex gap-1 ml-auto">
              <button
                type="button"
                onClick={() => {
                  setAmpm("AM");
                  const hNum = parseInt(hour, 10);
                  const mNum = parseInt(minute, 10);
                  if (hour && minute && hNum >= 1 && hNum <= 12 && mNum >= 0 && mNum <= 59) {
                    setTime(`${String(hNum).padStart(2, "0")}:${String(mNum).padStart(2, "0")} AM`);
                  }
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold tracking-wider transition-colors ${
                  ampm === "AM"
                    ? "bg-[color:var(--gold)] text-black"
                    : "bg-black/40 text-muted-foreground border border-white/10"
                }`}
              >
                AM
              </button>
              <button
                type="button"
                onClick={() => {
                  setAmpm("PM");
                  const hNum = parseInt(hour, 10);
                  const mNum = parseInt(minute, 10);
                  if (hour && minute && hNum >= 1 && hNum <= 12 && mNum >= 0 && mNum <= 59) {
                    setTime(`${String(hNum).padStart(2, "0")}:${String(mNum).padStart(2, "0")} PM`);
                  }
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold tracking-wider transition-colors ${
                  ampm === "PM"
                    ? "bg-[color:var(--gold)] text-black"
                    : "bg-black/40 text-muted-foreground border border-white/10"
                }`}
              >
                PM
              </button>
            </div>
          </div>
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

        <button
          type="submit"
          disabled={isLoading || !name || !date || !time || !place}
          className="animate-pulse-gold btn-gold rounded-full w-full py-4 text-base disabled:opacity-50 disabled:animate-none flex items-center justify-center gap-2"
        >
          <Sparkles className="size-5 shrink-0" />
          <span className="break-words">
            {isLoading ? t("kundli.generating") : t("kundli.generate")}
          </span>
        </button>
      </form>
      )}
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
  icon, label, body, audioText,
}: { icon: React.ReactNode; label: string; body: string; audioText?: string }) {
  return (
    <section className="glass rounded-2xl p-5">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 text-[color:var(--gold)]">
          {icon}
          <span className="text-[10px] uppercase tracking-[0.25em] break-words">{label}</span>
        </div>
        {audioText && <AudioButton text={audioText} />}
      </div>
      <p className="text-[14px] leading-relaxed text-foreground/90 font-light break-words">
        {body}
      </p>
    </section>
  );
}

function KundliChart({ placements }: { placements: Placement[] }) {
  const byHouse: Record<number, Placement[]> = {};
  for (let i = 1; i <= 12; i++) byHouse[i] = [];
  placements.forEach((p) => byHouse[p.house].push(p));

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
          <rect x="6" y="6" width="288" height="288" fill="none"
            stroke="url(#goldStroke)" strokeWidth="1.2" />
          <line x1="6" y1="6" x2="294" y2="294" stroke="url(#goldStroke)" strokeWidth="1" />
          <line x1="294" y1="6" x2="6" y2="294" stroke="url(#goldStroke)" strokeWidth="1" />
          <polygon
            points="150,6 294,150 150,294 6,150"
            fill="none" stroke="url(#goldStroke)" strokeWidth="1.2"
          />
        </svg>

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

// ---------- Vimshottari Dasha Timeline ----------

const DASHA_SEQUENCE: { planet: Planet; years: number }[] = [
  { planet: "Ketu",    years: 7 },
  { planet: "Venus",   years: 20 },
  { planet: "Sun",     years: 6 },
  { planet: "Moon",    years: 10 },
  { planet: "Mars",    years: 7 },
  { planet: "Rahu",    years: 18 },
  { planet: "Jupiter", years: 16 },
  { planet: "Saturn",  years: 19 },
  { planet: "Mercury", years: 17 },
];

const PHASE_TONE: Record<Exclude<Planet, "Lagna">, "golden" | "testing" | "neutral"> = {
  Jupiter: "golden", Venus: "golden", Mercury: "golden", Moon: "golden",
  Saturn: "testing", Mars: "testing", Rahu: "testing", Ketu: "testing",
  Sun: "neutral",
};

function seedHash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

type Period = {
  planet: Exclude<Planet, "Lagna">;
  start: number; // year (decimal)
  end: number;
  tone: "golden" | "testing" | "neutral";
};

function buildDashaPeriods(seed: string, count = 6): Period[] {
  const h = seedHash(seed);
  const startIdx = h % DASHA_SEQUENCE.length;
  const now = new Date();
  const nowYear = now.getFullYear() + (now.getMonth() + now.getDate() / 31) / 12;
  // Offset into current mahadasha (0–full years)
  const currentSpan = DASHA_SEQUENCE[startIdx].years;
  const offset = ((h >>> 8) % 1000) / 1000 * currentSpan;
  let cursor = nowYear - offset;
  const out: Period[] = [];
  for (let i = 0; i < count; i++) {
    const { planet, years } = DASHA_SEQUENCE[(startIdx + i) % DASHA_SEQUENCE.length];
    const p = planet as Exclude<Planet, "Lagna">;
    out.push({ planet: p, start: cursor, end: cursor + years, tone: PHASE_TONE[p] });
    cursor += years;
  }
  return out;
}

function fmtYear(y: number): string {
  return String(Math.floor(y));
}

function DashaLockOverlay() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setOpen(true); }}
        className="absolute inset-0 backdrop-blur-md bg-gradient-to-b from-black/40 via-black/50 to-black/70 flex flex-col items-center justify-center gap-2 cursor-pointer"
      >
        <div
          className="size-10 rounded-full grid place-items-center border border-[color:var(--gold)]/60 bg-black/50"
          style={{ boxShadow: "0 0 20px color-mix(in oklab, var(--gold) 55%, transparent)" }}
        >
          <Lock className="size-4 text-[color:var(--gold)]" />
        </div>
        <p className="text-[10px] uppercase tracking-[0.28em] text-[color:var(--gold)] font-semibold">
          Unlock with Lumina Pro
        </p>
      </button>
      <ProPaywall open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function DashaTimeline({ seed }: { seed: string }) {
  const { t } = useTranslation();
  const periods = buildDashaPeriods(seed);
  const nowYear = new Date().getFullYear() + new Date().getMonth() / 12;

  const toneClasses: Record<Period["tone"], { ring: string; dot: string; chip: string; label: string }> = {
    golden: {
      ring: "border-[color:var(--gold)]/60",
      dot: "bg-[color:var(--gold)] shadow-[0_0_16px_color-mix(in_oklab,var(--gold)_70%,transparent)]",
      chip: "bg-[color:var(--gold)]/15 text-[color:var(--gold)] border-[color:var(--gold)]/40",
      label: t("dasha.phase_golden"),
    },
    testing: {
      ring: "border-violet-400/40",
      dot: "bg-violet-400 shadow-[0_0_14px_rgba(167,139,250,0.6)]",
      chip: "bg-violet-500/15 text-violet-200 border-violet-400/40",
      label: t("dasha.phase_testing"),
    },
    neutral: {
      ring: "border-white/15",
      dot: "bg-white/70",
      chip: "bg-white/10 text-foreground/80 border-white/20",
      label: t("dasha.phase_neutral"),
    },
  };

  return (
    <section className="mt-8">
      <header className="mb-4">
        <p className="text-[10px] uppercase tracking-[0.3em] text-[color:var(--gold)]">
          {t("dasha.eyebrow")}
        </p>
        <h2 className="font-display text-2xl gold-text mt-1 break-words">
          {t("dasha.title")}
        </h2>
        <p className="text-xs text-muted-foreground mt-1 break-words">
          {t("dasha.subtitle")}
        </p>
      </header>

      <ol className="relative pl-6">
        <span className="absolute left-2 top-1 bottom-1 w-px bg-gradient-to-b from-[color:var(--gold)]/60 via-violet-400/40 to-transparent" />
        {periods.map((p, i) => {
          const tone = toneClasses[p.tone];
          const isCurrent = nowYear >= p.start && nowYear < p.end;
          const locked = i > 0;
          return (
            <li key={i} className="relative pb-5 last:pb-0">
              <span
                className={`absolute -left-[18px] top-2 size-3 rounded-full ${tone.dot} ${
                  isCurrent ? "ring-2 ring-offset-2 ring-offset-background ring-[color:var(--gold)]/70" : ""
                }`}
              />
              <div className={`relative glass rounded-2xl border ${tone.ring} p-4 overflow-hidden`}>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
                    {fmtYear(p.start)} – {fmtYear(p.end)}
                    {isCurrent && (
                      <span className="ml-2 text-[10px] text-[color:var(--gold)]">• now</span>
                    )}
                  </div>
                  <span className={`text-[10px] uppercase tracking-[0.2em] px-2 py-0.5 rounded-full border ${tone.chip}`}>
                    {tone.label}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline gap-2 flex-wrap">
                  <span className="font-display text-lg gold-text">{p.planet}</span>
                  <span className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                    Mahadasha
                  </span>
                </div>
                <p className={`mt-2 text-[13px] leading-relaxed text-foreground/85 font-light break-words ${locked ? "blur-[6px] select-none" : ""}`}>
                  {t(`dasha.readings.${p.planet}`)}
                </p>
                <p className={`mt-2 text-[11px] text-muted-foreground break-words ${locked ? "blur-[6px] select-none" : ""}`}>
                  <span className="text-[color:var(--gold)] uppercase tracking-[0.2em] mr-1.5">
                    {t("dasha.action")}:
                  </span>
                  {t(`dasha.actions.${p.planet}`)}
                </p>
                {locked && <DashaLockOverlay />}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

// ---------- Doshas (Manglik + Sade Sati) ----------

function DoshaCard({ seed, dob }: { seed: string; dob: string }) {
  const { t } = useTranslation();
  const h = seedHash(seed);
  const isManglik = (h % 5) < 2; // ~40%
  const severity = isManglik ? (h % 100) / 100 : 0;

  // Sade Sati 7.5-year window centered on a deterministic phase
  const now = new Date();
  const dobDate = dob ? new Date(dob) : now;
  const dobYear = dobDate.getFullYear();
  // Approximate Saturn cycle (~29.5 yr); pick the cycle nearest to now
  const cycleStart = dobYear + Math.floor((now.getFullYear() - dobYear) / 29.5) * 29.5;
  const start = cycleStart + ((h >>> 4) % 30) - 5;
  const peak = start + 2.5;
  const end = start + 7.5;
  const nowYear = now.getFullYear() + now.getMonth() / 12;
  const inSadeSati = nowYear >= start && nowYear <= end;
  const progress = Math.max(0, Math.min(1, (nowYear - start) / 7.5)) * 100;

  return (
    <section className="mt-8">
      <header className="mb-4">
        <p className="text-[10px] uppercase tracking-[0.3em] text-[color:var(--gold)]">
          {t("dosha.eyebrow")}
        </p>
        <h2 className="font-display text-2xl gold-text mt-1 break-words">
          {t("dosha.title")}
        </h2>
      </header>

      {/* Manglik */}
      <div className="glass rounded-2xl p-5">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center shrink-0">
            <Flame className="size-4 text-red-300" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              {t("dosha.manglik_label")}
            </p>
            <p className="font-display text-lg break-words">
              {isManglik
                ? severity > 0.6 ? t("dosha.manglik_high") : t("dosha.manglik_mild")
                : t("dosha.manglik_none")}
            </p>
          </div>
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-foreground/85 font-light break-words">
          {isManglik ? t("dosha.manglik_body") : t("dosha.manglik_body_none")}
        </p>
        <p className="mt-2 text-[11px] text-muted-foreground break-words">
          <span className="text-[color:var(--gold)] uppercase tracking-[0.2em] mr-1.5">
            {t("dosha.remedy")}:
          </span>
          {t("dosha.manglik_remedy")}
        </p>
      </div>

      {/* Sade Sati */}
      <div className="glass rounded-2xl p-5 mt-4">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-violet-500/10 border border-violet-400/30 flex items-center justify-center shrink-0">
            <Hourglass className="size-4 text-violet-200" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              {t("dosha.sade_label")}
            </p>
            <p className="font-display text-lg break-words">
              {inSadeSati ? t("dosha.sade_active") : t("dosha.sade_inactive")}
            </p>
          </div>
        </div>

        <div className="mt-4">
          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-400 via-[color:var(--gold)] to-violet-400 transition-all"
              style={{ width: `${inSadeSati ? progress : 0}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-muted-foreground mt-2 uppercase tracking-widest">
            <span>{Math.floor(start)}</span>
            <span className="text-[color:var(--gold)]">{Math.floor(peak)} · peak</span>
            <span>{Math.floor(end)}</span>
          </div>
        </div>

        <p className="mt-3 text-[13px] leading-relaxed text-foreground/85 font-light break-words">
          {inSadeSati ? t("dosha.sade_body_active") : t("dosha.sade_body_inactive")}
        </p>
        <p className="mt-2 text-[11px] text-muted-foreground break-words">
          <span className="text-[color:var(--gold)] uppercase tracking-[0.2em] mr-1.5">
            {t("dosha.remedy")}:
          </span>
          {t("dosha.sade_remedy")}
        </p>
      </div>
    </section>
  );
}

// ---------- Compatibility (Gun Milan) ----------

type PartnerDetails = {
  name: string; date: string; hour: string; minute: string; ampm: "AM" | "PM"; place: string;
};

function emptyPartner(): PartnerDetails {
  return { name: "", date: "", hour: "", minute: "", ampm: "AM", place: "" };
}

function isPartnerComplete(p: PartnerDetails): boolean {
  const h = parseInt(p.hour, 10);
  const m = parseInt(p.minute, 10);
  return !!(p.name && p.date && p.place && h >= 1 && h <= 12 && m >= 0 && m <= 59);
}

function MatchingPanel() {
  const { t } = useTranslation();
  const [you, setYou] = useState<PartnerDetails>(emptyPartner());
  const [them, setThem] = useState<PartnerDetails>(emptyPartner());
  const [loading, setLoading] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [animated, setAnimated] = useState(0);

  const ready = isPartnerComplete(you) && isPartnerComplete(them) && !loading;

  function onCalculate(e: FormEvent) {
    e.preventDefault();
    if (!ready) return;
    setLoading(true);
    setScore(null);
    setAnimated(0);
    const seed = `${you.name}|${you.date}|${you.hour}:${you.minute}${you.ampm}|${you.place}__${them.name}|${them.date}|${them.hour}:${them.minute}${them.ampm}|${them.place}`;
    const h = seedHash(seed);
    const value = 18 + (h % 19); // 18–36
    window.setTimeout(() => {
      setScore(value);
      setLoading(false);
    }, 1800);
  }

  useEffect(() => {
    if (score === null) return;
    let current = 0;
    const target = score;
    const step = () => {
      current += Math.max(1, Math.round((target - current) / 6));
      if (current >= target) {
        setAnimated(target);
        return;
      }
      setAnimated(current);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [score]);

  if (score !== null) {
    const pct = (animated / 36) * 100;
    const label =
      score >= 30 ? t("match.label_excellent")
      : score >= 24 ? t("match.label_good")
      : score >= 18 ? t("match.label_fair")
      : t("match.label_weak");

    return (
      <div>
        <button
          onClick={() => { setScore(null); setAnimated(0); }}
          className="mb-4 inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-muted-foreground hover:text-[color:var(--gold)] transition-colors"
        >
          <ArrowLeft className="size-3" /> {t("match.back")}
        </button>

        <div className="glass rounded-2xl p-6 flex flex-col items-center">
          <CompatRing percent={pct} />
          <p className="font-display text-3xl gold-text mt-4">{animated}/36</p>
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mt-1">{label}</p>
          <p className="text-[11px] text-muted-foreground mt-3 text-center break-words">
            {you.name} <Heart className="inline size-3 mx-1 text-[color:var(--gold)]" /> {them.name}
          </p>
        </div>

        <section className="mt-5 space-y-4">
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center gap-2 text-[color:var(--gold)] mb-2">
              <Heart className="size-4" />
              <span className="text-[10px] uppercase tracking-[0.25em]">{t("match.card_emotion")}</span>
            </div>
            <p className="text-[14px] leading-relaxed text-foreground/90 font-light break-words">
              {t("match.body_emotion")}
            </p>
          </div>

          <LockedCard label={t("match.card_finance")} body={t("match.body_finance")} />
          <LockedCard label={t("match.card_obstacles")} body={t("match.body_obstacles")} />
        </section>
      </div>
    );
  }

  return (
    <form onSubmit={onCalculate} className="space-y-4">
      <PartnerForm title={t("match.you")} value={you} onChange={setYou} />
      <PartnerForm title={t("match.partner")} value={them} onChange={setThem} />
      <button
        type="submit"
        disabled={!ready}
        className="animate-pulse-gold btn-gold rounded-full w-full py-4 text-base disabled:opacity-50 disabled:animate-none flex items-center justify-center gap-2"
      >
        <Heart className="size-5 shrink-0" />
        <span className="break-words">
          {loading ? t("match.calculating") : t("match.calculate")}
        </span>
      </button>
    </form>
  );
}

function PartnerForm({
  title, value, onChange,
}: { title: string; value: PartnerDetails; onChange: (p: PartnerDetails) => void }) {
  const { t } = useTranslation();
  const set = <K extends keyof PartnerDetails>(k: K, v: PartnerDetails[K]) =>
    onChange({ ...value, [k]: v });

  return (
    <div className="glass rounded-2xl p-5 space-y-3">
      <p className="text-[10px] uppercase tracking-[0.3em] text-[color:var(--gold)]">{title}</p>

      <Field icon={<Sparkles className="size-4" />} label={t("kundli.name")}>
        <input
          type="text"
          value={value.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder={t("kundli.name_ph")}
          maxLength={80}
          className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground/60"
        />
      </Field>

      <Field icon={<Calendar className="size-4" />} label={t("kundli.dob")}>
        <input
          type="date"
          value={value.date}
          onChange={(e) => set("date", e.target.value)}
          className="w-full bg-transparent text-base outline-none [color-scheme:dark]"
        />
      </Field>

      <Field icon={<Clock className="size-4" />} label={t("kundli.tob")}>
        <div className="flex items-center gap-2">
          <input
            type="number" inputMode="numeric" min={1} max={12}
            value={value.hour}
            onChange={(e) => set("hour", e.target.value.replace(/\D/g, "").slice(0, 2))}
            placeholder="HH"
            className="w-14 bg-transparent text-base text-center outline-none placeholder:text-muted-foreground/40"
          />
          <span className="text-muted-foreground/60">:</span>
          <input
            type="number" inputMode="numeric" min={0} max={59}
            value={value.minute}
            onChange={(e) => set("minute", e.target.value.replace(/\D/g, "").slice(0, 2))}
            placeholder="MM"
            className="w-14 bg-transparent text-base text-center outline-none placeholder:text-muted-foreground/40"
          />
          <div className="flex gap-1 ml-auto">
            {(["AM", "PM"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => set("ampm", m)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold tracking-wider transition-colors ${
                  value.ampm === m
                    ? "bg-[color:var(--gold)] text-black"
                    : "bg-black/40 text-muted-foreground border border-white/10"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </Field>

      <Field icon={<MapPin className="size-4" />} label={t("kundli.pob")}>
        <input
          type="text"
          value={value.place}
          onChange={(e) => set("place", e.target.value)}
          placeholder={t("kundli.pob_ph")}
          maxLength={120}
          className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground/60"
        />
      </Field>
    </div>
  );
}

function CompatRing({ percent }: { percent: number }) {
  const r = 70;
  const c = 2 * Math.PI * r;
  const offset = c - (percent / 100) * c;
  return (
    <svg width="180" height="180" viewBox="0 0 180 180" className="drop-shadow-[0_0_18px_rgba(212,175,55,0.35)]">
      <defs>
        <linearGradient id="ringGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="oklch(0.88 0.16 90)" />
          <stop offset="100%" stopColor="oklch(0.72 0.13 80)" />
        </linearGradient>
      </defs>
      <circle cx="90" cy="90" r={r} fill="none" stroke="oklch(1 0 0 / 0.1)" strokeWidth="10" />
      <circle
        cx="90" cy="90" r={r}
        fill="none" stroke="url(#ringGold)" strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        transform="rotate(-90 90 90)"
        style={{ transition: "stroke-dashoffset 60ms linear" }}
      />
    </svg>
  );
}

function LockedCard({ label, body }: { label: string; body: string }) {
  const { t } = useTranslation();
  const [showPaywall, setShowPaywall] = useState(false);
  return (
    <>
      <div className="relative glass rounded-2xl p-5 overflow-hidden">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 text-[color:var(--gold)]">
            <Lock className="size-4" />
            <span className="text-[10px] uppercase tracking-[0.25em]">{label}</span>
          </div>
          <AudioButton text={body} locked onLockedClick={() => setShowPaywall(true)} />
        </div>
        <p className="text-[14px] leading-relaxed text-foreground/90 font-light blur-sm select-none break-words">
          {body}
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
