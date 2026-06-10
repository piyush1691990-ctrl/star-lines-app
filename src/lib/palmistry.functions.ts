import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { generateText, Output } from "ai";
import { z } from "zod";
import { createLovableAiGatewayProvider } from "./ai-gateway.server";

const CreateInput = z.object({
  storage_path: z.string().min(1).max(500),
  hand: z.enum(["left", "right"]),
});

export const createReading = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => CreateInput.parse(i))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("readings")
      .insert({
        user_id: context.userId,
        image_url: data.storage_path,
        hand: data.hand,
        status: "pending",
      })
      .select("id")
      .single();
    if (error) {
      console.error("createReading failed:", error);
      throw new Error("Could not start your reading. Please try again.");
    }
    return { id: row.id };
  });

const AnalyzeInput = z.object({
  readingId: z.string().uuid(),
  language: z.enum(["English", "Hindi", "Bengali", "Spanish", "French", "German"]).default("English"),
});

const PalmSchema = z.object({
  heart_line: z.string(),
  head_line: z.string(),
  life_line: z.string(),
});

export const analyzePalm = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => AnalyzeInput.parse(i))
  .handler(async ({ data, context }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("AI gateway is not configured.");

    const { data: reading, error: rErr } = await context.supabase
      .from("readings")
      .select("id, user_id, image_url, status, hand")
      .eq("id", data.readingId)
      .single();
    if (rErr || !reading) throw new Error("Reading not found.");
    if (reading.user_id !== context.userId) throw new Error("Forbidden.");

    // Sign URL so the AI provider can fetch the private image
    const { data: signed, error: sErr } = await context.supabase
      .storage.from("palm-scans")
      .createSignedUrl(reading.image_url, 60 * 10);
    if (sErr || !signed?.signedUrl) throw new Error("Could not access image.");

    const hand = reading.hand ?? "right";
    const handLabel = hand === "left" ? "Left" : "Right";
    const handFocus =
      hand === "left"
        ? "If the left hand is scanned, focus the reading on their inherited traits and inner potential."
        : "If the right hand is scanned, focus the reading on their current actions, career trajectory, and material success.";

    const gateway = createLovableAiGatewayProvider(key);

    try {
      const { experimental_output } = await generateText({
        model: gateway("google/gemini-3-flash-preview"),
        experimental_output: Output.object({ schema: PalmSchema }),
        system:
          `You are a master palmist and intuitive counselor. Analyze the provided hand image. ` +
          `Break your response into a structured JSON payload with keys for "heart_line", "head_line", and "life_line". ` +
          `Keep the tone modern, encouraging, and deeply insightful. ` +
          `IMPORTANT: Write the values for "heart_line", "head_line", and "life_line" entirely in ${data.language}. ` +
          `Use natural, fluent ${data.language} — never English unless the target language is English. ` +
          `The JSON keys themselves stay in English. ` +
          `The user has scanned their ${handLabel} hand. ${handFocus}`,
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: `Please read this palm. Return 3-4 sentences for each line, written in ${data.language}.` },
              { type: "image", image: new URL(signed.signedUrl) },
            ],
          },
        ],
      });

      const { error: uErr } = await context.supabase
        .from("readings")
        .update({
          heart_line_text: experimental_output.heart_line,
          head_line_text: experimental_output.head_line,
          life_line_text: experimental_output.life_line,
          status: "complete",
        })
        .eq("id", reading.id);
      if (uErr) {
        console.error("analyzePalm update failed:", uErr);
        throw new Error("Could not save your reading. Please try again.");
      }

      return experimental_output;
    } catch (e: any) {
      await context.supabase
        .from("readings")
        .update({ status: "failed" })
        .eq("id", reading.id);
      const msg = String(e?.message ?? e);
      if (msg.includes("429")) throw new Error("The stars are busy. Please try again in a moment.");
      if (msg.includes("402")) throw new Error("AI credits exhausted. Please add credits in workspace settings.");
      throw new Error("Could not interpret this palm. Try a clearer photo.");
    }
  });

export const getReading = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ id: z.string().uuid() }).parse(i))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("readings")
      .select("id, image_url, heart_line_text, head_line_text, life_line_text, status, scanned_at, hand")
      .eq("id", data.id)
      .single();
    if (error || !row) throw new Error("Reading not found.");
    const { data: signed } = await context.supabase.storage
      .from("palm-scans").createSignedUrl(row.image_url, 60 * 60);
    return { ...row, signed_url: signed?.signedUrl ?? null };
  });

export const listReadings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("readings")
      .select("id, status, scanned_at, heart_line_text, image_url, hand")
      .order("scanned_at", { ascending: false })
      .limit(50);
    if (error) {
      console.error("listReadings failed:", error);
      throw new Error("Could not load your readings. Please try again.");
    }

    const items = await Promise.all((data ?? []).map(async (r) => {
      const { data: signed } = await context.supabase.storage
        .from("palm-scans").createSignedUrl(r.image_url, 60 * 60);
      return { ...r, signed_url: signed?.signedUrl ?? null };
    }));
    return items;
  });
