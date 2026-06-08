import type { ReactNode } from "react";

export function Shell({ children, withNav = true }: { children: ReactNode; withNav?: boolean }) {
  return (
    <div className="relative min-h-screen">
      <div className="relative z-10 mx-auto max-w-[480px] px-5 pt-[env(safe-area-inset-top)]"
           style={{ paddingBottom: withNav ? "120px" : "32px" }}>
        {children}
      </div>
    </div>
  );
}
