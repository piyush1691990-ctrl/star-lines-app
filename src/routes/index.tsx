import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  ssr: false,
  beforeLoad: async () => {
    const { supabase } = await import("@/integrations/supabase/client");
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
    const { data: profile } = await supabase
      .from("profiles").select("name, zodiac_sign").eq("user_id", data.user.id).maybeSingle();
    if (!profile?.name || !profile?.zodiac_sign) throw redirect({ to: "/onboarding" });
    throw redirect({ to: "/horoscope" });
  },
  component: () => null,
});
