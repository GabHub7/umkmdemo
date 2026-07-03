"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setLocale } from "@/app/actions/locale";
import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LanguageToggle({
  locale,
  className,
}: {
  locale: Locale;
  className?: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();

  function pick(next: Locale) {
    if (next === locale || pending) return;
    start(async () => {
      await setLocale(next);
      router.refresh();
    });
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-xl border border-line bg-white px-1 py-1 text-xs font-bold",
        className
      )}
    >
      <button
        onClick={() => pick("id")}
        className={cn(
          "px-1.5 py-0.5 rounded-lg transition-colors",
          locale === "id" ? "text-brand" : "text-muted"
        )}
      >
        ID
      </button>
      <span className="text-line">|</span>
      <button
        onClick={() => pick("en")}
        className={cn(
          "px-1.5 py-0.5 rounded-lg transition-colors",
          locale === "en" ? "text-brand" : "text-muted"
        )}
      >
        EN
      </button>
    </div>
  );
}
