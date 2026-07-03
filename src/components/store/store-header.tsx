import Link from "next/link";
import { Search, ShoppingCart, MessageCircle, Bell } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { LanguageToggle } from "@/components/language-toggle";
import { DesktopNav } from "./desktop-nav";
import type { Locale } from "@/lib/i18n";
import type { NavLabels } from "./nav-items";

export function StoreHeader({
  locale,
  searchPlaceholder,
  cartCount,
  navLabels,
}: {
  locale: Locale;
  searchPlaceholder: string;
  cartCount: number;
  navLabels: NavLabels;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="flex items-center gap-2 px-3.5 py-2.5 lg:gap-4 lg:px-8 lg:py-3.5">
        <Link href="/" className="shrink-0">
          <BrandLogo size={26} textClass="text-[17px]" />
        </Link>
        <DesktopNav labels={navLabels} />
        <Link
          href="/jelajahi"
          className="flex h-9 flex-1 items-center gap-2 rounded-xl border border-line bg-paper-soft px-3 text-[13px] text-muted lg:h-10 lg:max-w-md lg:text-[13.5px]"
        >
          <Search size={15} />
          <span className="clamp-1">{searchPlaceholder}</span>
        </Link>
        <CartIcon count={cartCount} />
        <Link href="/akun" className="relative text-soft" aria-label="Chat">
          <MessageCircle size={21} />
        </Link>
        <Link href="/akun" className="relative text-soft" aria-label="Notifikasi">
          <Bell size={21} />
        </Link>
        <LanguageToggle locale={locale} />
      </div>
    </header>
  );
}

export function CartIcon({ count }: { count: number }) {
  return (
    <Link href="/keranjang" className="relative text-soft" aria-label="Keranjang">
      <ShoppingCart size={21} />
      {count > 0 && (
        <span className="absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">
          {count}
        </span>
      )}
    </Link>
  );
}

/** Simple back/title header used on detail screens. */
export function PageHeader({
  title,
  right,
  backHref,
}: {
  title?: string;
  right?: React.ReactNode;
  backHref?: string;
}) {
  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-white px-3.5 py-3">
      <Link
        href={backHref ?? "/"}
        className="grid h-9 w-9 place-items-center rounded-full text-ink hover:bg-paper-soft"
        aria-label="Kembali"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </Link>
      {title && <h1 className="flex-1 text-center text-[17px] font-bold text-ink">{title}</h1>}
      {!title && <div className="flex-1" />}
      <div className="flex items-center gap-2">{right}</div>
    </header>
  );
}
