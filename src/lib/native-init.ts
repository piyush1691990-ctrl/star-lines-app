// Initializes native-only behaviors (splash hide, hardware back button,
// status bar) when running inside the Capacitor Android shell. No-op on web.
import type { Router } from "@tanstack/react-router";
import { isNativeApp } from "./native";

let initialized = false;

export async function initNativeShell(router: Router<any, any>) {
  if (initialized || !isNativeApp()) return;
  initialized = true;

  try {
    const [{ SplashScreen }, { StatusBar, Style }, { App }] = await Promise.all([
      import("@capacitor/splash-screen"),
      import("@capacitor/status-bar"),
      import("@capacitor/app"),
    ]);

    // Match Lumina brand on the system status bar.
    StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
    StatusBar.setBackgroundColor({ color: "#1A0B2E" }).catch(() => {});

    // Hide the native splash as soon as the app shell is interactive.
    SplashScreen.hide({ fadeOutDuration: 250 }).catch(() => {});

    // Hardware back button: go back in router history; exit the app at root.
    App.addListener("backButton", () => {
      const canGoBack = window.history.length > 1;
      if (canGoBack) {
        router.history.back();
      } else {
        App.exitApp();
      }
    });
  } catch {
    // Plugins missing in web build — ignore.
  }
}
