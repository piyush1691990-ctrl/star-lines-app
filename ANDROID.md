# Lumina Android (Capacitor WebView shell)

The Android app is a thin Capacitor WebView that loads the published web app:
**https://star-lines-app.lovable.app**

## How the build works

- `capacitor.config.ts` sets `server.url` to the published site, so the native
  shell just renders the live web app inside a WebView.
- `capacitor-webdir/` is a placeholder Capacitor requires; its contents are
  unused at runtime.
- The `android/` folder is **not** committed. It is regenerated on every CI
  run by `npx cap add android` to avoid Gradle/SDK drift.
- `.github/workflows/android.yml` builds an **unsigned release AAB** on every
  push and uploads it as the `lumina-app-bundle` artifact.

## Releasing to Google Play

The AAB produced by CI is **unsigned** and cannot be uploaded to Play Console
as-is. To ship a release:

1. Generate an upload keystore locally:
   ```
   keytool -genkey -v -keystore lumina-upload.keystore -alias lumina \
     -keyalg RSA -keysize 2048 -validity 10000
   ```
2. Add the keystore + passwords as GitHub Actions secrets
   (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`,
   `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`) and extend the workflow with a
   signing step before `bundleRelease`, or sign the artifact locally with
   `jarsigner` / `apksigner` after downloading it.
3. Enroll the app in **Play App Signing** in Play Console — Google then
   manages the final signing key; you only need your upload key.

## Heads-up: Play Store policy

A pure WebView wrapper around a public website risks rejection under Google's
*Spam and Minimum Functionality* policy. To reduce that risk, consider adding
native features (push notifications, offline cache, share target, etc.) before
submitting for review.
