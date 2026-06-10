import type { CapacitorConfig } from '@capacitor/cli';

// WebView shell pointing at the published Lumina web app.
// The web app itself stays on TanStack Start / Lovable Cloud; this native
// shell just embeds it so it can be distributed via Google Play.
const config: CapacitorConfig = {
  appId: 'app.lovable.starlinesapp.app213482',
  appName: 'Lumina',
  // `webDir` must exist for `cap sync`, but its contents are unused at runtime
  // because `server.url` takes over and loads the live site instead.
  webDir: 'capacitor-webdir',
  backgroundColor: '#1A0B2E',
  server: {
    url: 'https://star-lines-app.lovable.app',
    cleartext: false,
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
};

export default config;
