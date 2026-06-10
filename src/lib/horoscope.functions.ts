import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { generateText, Output } from "ai";
import { z } from "zod";
import { createLovableAiGatewayProvider } from "./ai-gateway.server";
import { zodiacSchema, languageSchema } from "./validation";

const Input = z.object({
  zodiac: zodiacSchema,
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  language: languageSchema,
});

const Schema = z.object({
  insight: z.string(),
  lucky_numbers: z.array(z.number().int().min(1).max(99)).length(3),
  mood: z.string(),
});

export const getDailyHoroscope = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => Input.parse(i))
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("AI gateway is not configured.");
    const gateway = createLovableAiGatewayProvider(key);

    const { experimental_output } = await generateText({
      model: gateway("google/gemini-3-flash-preview"),
      experimental_output: Output.object({ schema: Schema }),
      system:
        `You are a modern, poetic astrologer. Write deeply intuitive yet grounded daily insights. Avoid clichés. Be warm, specific, and empowering. ` +
        `IMPORTANT: Write ALL output (the "insight" sentences and the "mood" word(s)) entirely in ${data.language}. ` +
        `Use natural, fluent ${data.language} — never English unless the target language is English. ` +
        `Numbers in "lucky_numbers" remain digits.`,
      prompt:
        `Write today's astrology insight for ${data.zodiac} on ${data.date}, in ${data.language}. ` +
        `Return a JSON object with: "insight" (2-3 evocative sentences, ~60 words, in ${data.language}), ` +
        `"lucky_numbers" (3 distinct integers 1-99), and "mood" (one or two words in ${data.language}).`,
    });
    return experimental_output;
  });
