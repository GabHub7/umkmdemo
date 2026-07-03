"use client";

import { useEffect, useState } from "react";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

/** Counts down to the next midnight — purely decorative flash-sale timer. */
export function FlashCountdown() {
  const [t, setT] = useState({ h: 9, m: 32, s: 45 });

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(24, 0, 0, 0);
      const diff = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
      setT({ h: Math.floor(diff / 3600), m: Math.floor((diff % 3600) / 60), s: diff % 60 });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex items-center gap-1">
      {[t.h, t.m, t.s].map((v, i) => (
        <span key={i} className="flex items-center gap-1">
          <span className="rounded bg-brand px-1.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
            {pad(v)}
          </span>
          {i < 2 && <span className="text-[11px] font-bold text-brand">:</span>}
        </span>
      ))}
    </div>
  );
}
