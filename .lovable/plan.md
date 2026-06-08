# AI Palmistry & Daily Horoscope — Build Plan

## Design system
- Deep cosmic purple base `#1A0B2E`, glowing gold `#D4AF37`, slate-gray glass cards, white text.
- Typography: Cinzel (display, mystical) + Inter (body).
- Tokens added to `src/styles.css` (oklch): `--background`, `--gold`, `--gold-glow`, `--card` (slate-glass), `--gradient-cosmic`, `--shadow-glow`, plus `pulse-gold`, `scan-line` keyframes.
- Mobile-first, max-width 480px centered shell. Fixed bottom nav (Horoscope / Palm Scanner / History).

## Routes (TanStack Start)
- `/` → onboarding gate; if a profile exists in `profiles`, redirect to `/horoscope`.
- `/_authenticated/horoscope` — date, daily astrology insight (AI-generated, cached per day per zodiac), lucky numbers widget, big pulsing gold "Scan Your Palm" CTA → `/scanner`.
- `/_authenticated/scanner` — `getUserMedia` rear camera, dark mask + glowing hand silhouette overlay, round capture button. On capture: upload to Supabase Storage, insert pending `readings` row, call analyze serverFn, navigate to `/results/$id`.
- `/_authenticated/results/$id` — captured image with animated scan line until analysis lands, then three glassmorphism cards: Heart / Head / Life.
- `/_authenticated/history` — timeline list of past readings; tap → results page.
- `/auth` — email/password + Google sign-in.

Bottom nav rendered inside `_authenticated/route.tsx` (integration-managed gate already redirects to `/auth`).

## Database (migration)
- `profiles(id uuid pk, user_id uuid unique → auth.users, name text, birth_date date, zodiac_sign text, created_at timestamptz)`
- `readings(id uuid pk, user_id uuid → auth.users, image_url text, heart_line_text text, head_line_text text, life_line_text text, status text default 'pending', scanned_at timestamptz)`
- Storage bucket `palm-scans` (private), RLS so users only read their own files.
- RLS: per-user select/insert/update/delete on both tables; explicit GRANTs to `authenticated` + `service_role`.

## AI integration (Lovable AI Gateway)
- `src/lib/ai-gateway.server.ts` — provider helper, `LOVABLE_API_KEY` from `process.env`.
- `src/lib/palmistry.functions.ts`
  - `analyzePalm({ readingId })` — `requireSupabaseAuth`; loads reading, signs URL, sends image + system prompt to `google/gemini-3-flash-preview` with Zod-structured output `{ heart_line, head_line, life_line }`, writes back to row.
  - `getDailyHoroscope({ zodiac })` — generates one paragraph + 3 lucky numbers, cached client-side by date+zodiac via TanStack Query.
- System prompt verbatim from spec.

## Tech checklist
- Enable Lovable Cloud (Supabase) and provision `LOVABLE_API_KEY`.
- Add Google fonts via `<link>` in `__root.tsx` head.
- Configure Google sign-in via `supabase--configure_social_auth` (default per platform rules) + email/password.
- Use `attachSupabaseAuth` (already wired) for serverFn bearer.

After approval I'll execute end-to-end in one pass.