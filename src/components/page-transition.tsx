"use client";

import { usePathname } from "next/navigation";

/**
 * Re-mounts (via key) on every route change so the CSS enter animation replays.
 * Uses opacity-only on the wrapper — safe for position:fixed descendants.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="page-enter">
      {children}
    </div>
  );
}
