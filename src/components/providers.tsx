"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";

type Toast = { id: number; message: string };
const ToastCtx = createContext<(msg: string) => void>(() => {});

export function useToast() {
  return useContext(ToastCtx);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const show = useCallback((message: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2200);
  }, []);

  // Global tactile click animation on any button/link — no per-element wiring.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const el = target?.closest?.(
        "button, a, [role='button']"
      ) as HTMLElement | null;
      if (!el || el.hasAttribute("data-no-pulse")) return;
      el.classList.remove("tap-anim");
      void el.offsetWidth; // reflow so the animation restarts on rapid clicks
      el.classList.add("tap-anim");
      window.setTimeout(() => el.classList.remove("tap-anim"), 380);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div className="fixed inset-x-0 bottom-24 z-[100] flex flex-col items-center gap-2 px-6 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="fade-up flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-sm font-medium text-white shadow-lg"
          >
            <CheckCircle2 size={16} />
            {t.message}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
