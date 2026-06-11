import type { CapacitorConfig } from '@capacitor/cli';

// Lumina Android shell. Loads the published web app inside the Capacitor
// WebView. WebView localStorage persists across app restarts, so Supabase
// auth sessions remain signed in without extra glue.
const config: CapacitorConfig = {
  appId: 'app.lovable.starlinesapp.app213482',
  appName: 'Lumina',
  // `webDir` must exist for `cap sync`; its contents are unused at runtime
  // because `server.url` takes over. Kept as an offline-fallback shell.
  webDir: 'capacitor-webdir',
  backgroundColor: '#1A0B2E',
  server: {
    url: 'https://star-lines-app.lovable.app',
    cleartext: false,
    androidScheme: 'https',
    errorPath: 'offline.html',
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      launchAutoHide: true,
      backgroundColor: '#1A0B2E',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#1A0B2E',
    },
  },
};

export default config;
