import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { generateText, Output } from "ai";
import { z } from "zod";
import { createLovableAiGatewayProvider } from "./ai-gateway.server";

export const PLANETS = [
  "Lagna", "Sun", "Moon", "Mars", "Mercury",
  "Jupiter", "Venus", "Saturn", "Rahu", "Ketu",
] as const;

export const RASHIS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
] as const;

export type Planet = (typeof PLANETS)[number];
export type Rashi = (typeof RASHIS)[number];

export type Placement = {
  planet: Planet;
  rashi: Rashi;
  house: number; // 1-12
  degree: number; // 0-30
};

const Input = z.object({
  name: z.string().trim().min(1).max(80),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  place: z.string().trim().min(1).max(120),
  language: z.string().min(2).max(40).default("English"),
});

const Reading = z.object({
  lagna_life_path: z.string(),
  moon_mind: z.string(),
  karmic_influences: z.string(),
});

// Deterministic mock planetary placements from birth details.
// Stable for the same input so the chart and reading match the displayed chart.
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

  const lagnaIdx = Math.floor(rand() * 12); // 0-11
  const placements: Placement[] = [];

  PLANETS.forEach((planet, i) => {
    const houseOffset = i === 0 ? 0 : Math.floor(rand() * 12);
    const rashiIdx = (lagnaIdx + houseOffset) % 12;
    placements.push({
      planet,
      rashi: RASHIS[rashiIdx],
      house: (houseOffset % 12) + 1,
      degree: Math.round(rand() * 2999) / 100, // 0.00 - 29.99
    });
  });

  // Ensure Rahu and Ketu are opposite (180°)
  const rahu = placements.find(p => p.planet === "Rahu")!;
  const ketu = placements.find(p => p.planet === "Ketu")!;
  const rahuRashiIdx = RASHIS.indexOf(rahu.rashi);
  ketu.rashi = RASHIS[(rahuRashiIdx + 6) % 12];
  ketu.house = ((rahu.house - 1 + 6) % 12) + 1;

  return placements;
}

export const generateKundli = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => Input.parse(i))
  .handler(async ({ data }) => {
    const seed = `${data.name}|${data.date}|${data.time}|${data.place}`;
    const placements = mockPlacements(seed);

    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("AI gateway is not configured.");
    const gateway = createLovableAiGatewayProvider(key);

    const lagna = placements.find(p => p.planet === "Lagna")!;
    const moon = placements.find(p => p.planet === "Moon")!;
    const rahu = placements.find(p => p.planet === "Rahu")!;
    const ketu = placements.find(p => p.planet === "Ketu")!;

    const planetSummary = placements
      .map(p => `${p.planet} in ${p.rashi} (House ${p.house}, ${p.degree.toFixed(2)}°)`)
      .join("; ");

    const { experimental_output } = await generateText({
      model: gateway("google/gemini-3-flash-preview"),
      experimental_output: Output.object({ schema: Reading }),
      system:
        `You are a learned Vedic astrologer (Jyotishi). Write modern, encouraging, deeply insightful readings grounded in classical Jyotisha. Avoid fatalism. ` +
        `IMPORTANT: Write ALL output entirely in ${data.language}. Use natural, fluent ${data.language} — never English unless the target language is English.`,
      prompt:
        `Birth chart (D1) for ${data.name}, born ${data.date} at ${data.time} in ${data.place}.\n` +
        `Placements: ${planetSummary}.\n` +
        `Lagna: ${lagna.rashi}. Moon: ${moon.rashi} (House ${moon.house}). Rahu: ${rahu.rashi} (House ${rahu.house}). Ketu: ${ketu.rashi} (House ${ketu.house}).\n\n` +
        `Return a JSON object with three fields, each 3-4 sentences (~70 words), written in ${data.language}:\n` +
        `- "lagna_life_path": Ascendant analysis — outer self, life direction, vitality.\n` +
        `- "moon_mind": Rashi/Moon analysis — emotional nature, mind, inner world.\n` +
        `- "karmic_influences": Rahu/Ketu axis — past-life patterns and soul lessons in this life.`,
    });

    return { placements, reading: experimental_output };
  });
