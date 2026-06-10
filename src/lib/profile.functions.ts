import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { zodiacSchema } from "./validation";

export const getMyProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("profiles")
      .select("id, name, birth_date, zodiac_sign")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) {
      console.error("getMyProfile failed:", error);
      throw new Error("Could not load your profile. Please try again.");
    }
    return data;
  });

const ProfileInput = z.object({
  name: z.string().trim().min(1).max(80),
  birth_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  zodiac_sign: zodiacSchema,
});

export const upsertMyProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => ProfileInput.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("profiles")
      .upsert(
        { user_id: context.userId, ...data },
        { onConflict: "user_id" },
      );
    if (error) {
      console.error("upsertMyProfile failed:", error);
      throw new Error("Could not save your profile. Please try again.");
    }
    return { ok: true };
  });
