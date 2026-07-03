import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/brand-logo";
import { LanguageToggle } from "@/components/language-toggle";
import type { Locale } from "@/lib/i18n";

export function AuthChrome({
  locale,
  tagline,
  compact,
}: {
  locale: Locale;
  tagline: string;
  compact?: boolean;
}) {
  return (
    <>
      <div className="flex items-center justify-between pt-4">
        <Link
          href="/"
          className="grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-paper-soft"
          aria-label="Kembali"
        >
          <ArrowLeft size={22} />
        </Link>
        <LanguageToggle locale={locale} />
      </div>
      <div className={compact ? "flex flex-col items-center pt-3" : "flex flex-col items-center pt-6"}>
        <div className="flex items-center gap-2">
          <BrandMark size={compact ? 34 : 46} />
          {compact && <span className="text-2xl font-bold text-brand">PasariaID</span>}
        </div>
        {!compact && <span className="mt-1 text-3xl font-bold text-brand">PasariaID</span>}
        <p className="mt-1 text-[13px] text-soft">{tagline}</p>
      </div>
    </>
  );
}
