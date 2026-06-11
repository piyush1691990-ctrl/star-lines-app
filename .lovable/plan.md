
## Why the current setup blocks every requirement

`capacitor.config.ts` sets `server.url = https://star-lines-app.lovable.app`. That means the APK is literally a Chrome tab pointed at the hosted site, so:

- Auth opens Lovable-hosted pages in the system browser (Custom Tabs).
- There is no offline shell — without internet, the WebView shows a network error.
- Service workers, preload, lazy-loading, persistent sessions in Capacitor Preferences — none of them can work, because the app is not actually running inside the WebView; the remote site is.
- Lovable branding (loading splash, redirect page) shows because the shell HTML and remote site control it.

To meet every requirement we have to **stop using `server.url` and bundle the built web app inside the APK** (`webDir = dist`). Everything else flows from that.

## Plan

### 1. Build pipeline change (GitHub Actions only — no local tooling)
- Update `.github/workflows/android.yml` to run `bun install` + `bun run build` (TanStack Start client build) and copy the built client bundle into `capacitor-webdir/` (renamed to `dist/`) before `npx cap add android` / `cap sync`.
- Update `capacitor.config.ts`:
  - Remove `server.url` and `server.cleartext`. Keep `appId: app.lovable.starlinesapp.app213482`.
  - `webDir: 'dist'`.
  - Add `SplashScreen` plugin config (Lumina background `#1A0B2E`, no Capacitor logo, autoHide after first paint).
  - Add `App` + `Browser` + `Preferences` plugin config.

### 2. Native plugins to add
- `@capacitor/app` — hardware back button, deep link `appUrlOpen` events.
- `@capacitor/browser` — in-app browser tab (used only as a last resort; primary auth is native via Supabase JS).
- `@capacitor/preferences` — persistent storage adapter for Supabase session.
- `@capacitor/splash-screen` — fixed Lumina splash, never auto-generated.
- `@capacitor/status-bar` — match `#1A0B2E`.
- `@capacitor-community/http` is NOT needed; Supabase JS works fine over fetch.

### 3. Auth — eliminate browser redirects
- **Email/password, sign-up, forgot-password**: already use `supabase.auth.signInWithPassword` / `signUp` / `resetPasswordForEmail` — those are pure HTTPS calls, no browser. Keep them. Change `emailRedirectTo` and `redirectTo` to a **custom scheme deep link**: `lumina://auth/callback`.
- **Google OAuth**: currently uses `lovable.auth.signInWithOAuth("google")` which 100% requires the Lovable broker hosted page → that's the Lovable redirect you want to eliminate. Two options:
  - **(A) Drop managed Lovable Google sign-in** and configure Google directly in Supabase (`supabase--configure_social_auth` with `google`), then use `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: 'lumina://auth/callback', skipBrowserRedirect: true }})` and open the returned URL with `@capacitor/browser`, listen for the `appUrlOpen` deep link, and `supabase.auth.exchangeCodeForSession`. **You will need to provide a Google OAuth client ID + secret.**
  - **(B) Hide the Google button on Android** and only ship email/password for the v1.1 closed test, add Google later.
  - I'll implement detection of native vs web and use (A) if you give me the Google creds, otherwise (B) for v1.1.
- **Persistent session**: replace Supabase client storage with `@capacitor/preferences` adapter when running on native, so sessions survive app restarts.

### 4. Android deep linking
- In `AndroidManifest.xml` (patched in CI after `cap add android`) add an `intent-filter` for scheme `lumina` host `auth` and (optionally) App Links for `https://star-lines-app.lovable.app/auth/callback` with a `assetlinks.json` posted to the published site.
- Add a `/auth/callback` route in the app that runs `exchangeCodeForSession` and navigates home.

### 5. Branding (Lovable removal)
- Replace `capacitor-webdir/index.html` (Lovable-styled redirect page) with the real `dist/` build.
- Replace generated Android icons & splash with fixed Lumina assets in `android/app/src/main/res/` via a CI step that overwrites them after `cap add android` from `android-assets/` checked into the repo.
- Update `src/routes/__root.tsx` title chain — already Lumina, no Lovable strings.
- Verify nothing in the bundled HTML references `lovable.app` (the OAuth broker is the only place; handled in §3).
- Hide the "Edit with Lovable" badge on the published site is irrelevant once we bundle, but I'll set it anyway.

### 6. Performance
- Enable a vite-plugin-pwa service worker (NetworkFirst for HTML, CacheFirst for hashed assets) — gives the offline shell automatically. Guarded so it never registers in Lovable preview.
- Preload critical routes via TanStack Router `defaultPreload: 'intent'` (already set to `0` stale time; switch to `'intent'`).
- Add `imagetools` for webp/avif, lazy-load non-hero images with `loading="lazy"`.
- Splash hides on first React paint (`SplashScreen.hide()` in `__root` `useEffect`).
- Reduce per-route Supabase round-trips: `index.tsx` currently does `getUser` + `profiles` query just to redirect — move to a single cached query.

### 7. Offline shell
- vite-plugin-pwa precaches `index.html` + hashed JS/CSS so the app opens instantly without network. Auth-gated routes show cached UI + a small "reconnect" banner when offline.

### 8. Native back button
- In root component, `App.addListener('backButton', ({ canGoBack }) => canGoBack ? router.history.back() : App.exitApp())`.

### 9. Build & sign v1.1
- `versionCode 2`, `versionName "1.1"` patched into `android/app/build.gradle` in CI.
- Reuse existing keystore secrets (`ANDROID_KEYSTORE_BASE64` etc.) — signing config untouched.
- Same `applicationId` (`app.lovable.starlinesapp.app213482`).
- Output `lumina-app-bundle-signed` artifact.

## What I need from you before coding

1. **Google sign-in on Android**: option **A** (you provide Google OAuth Web + Android client IDs, I configure Supabase Google provider) or option **B** (drop Google from Android v1.1, keep email/password only)?
2. **Lumina app icon + splash PNG**: do you have final assets, or should I generate them with the image tool (1024×1024 icon, splash on `#1A0B2E`)?
3. Confirm: **bundling the web app inside the APK** means future content changes require a new Play Store release (no more instant updates from Lovable). OK?

Once you answer these I'll implement everything end-to-end in one pass and push to GitHub.
