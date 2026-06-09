import type { ReactNode } from "react";
import { TopBar } from "./TopBar";

export function Shell({
  children,
  withNav = true,
  withTopBar = true,
}: {
  children: ReactNode;
  withNav?: boolean;
  withTopBar?: boolean;
}) {
  return (
    <div className="relative min-h-screen">
      {withTopBar && <TopBar />}
      <div
        className="relative z-10 mx-auto max-w-[480px] px-5"
        style={{
          paddingTop: withTopBar ? "calc(env(safe-area-inset-top) + 76px)" : "env(safe-area-inset-top)",
          paddingBottom: withNav ? "120px" : "32px",
        }}
      >
        {children}
      </div>
    </div>
  );
}
