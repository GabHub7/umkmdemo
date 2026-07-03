import Link from "next/link";
import { Home } from "lucide-react";
import { BrandMark } from "@/components/brand-logo";

export function AdminHeader({ title, backToStore }: { title: string; backToStore: string }) {
  return (
    <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-line bg-white px-3.5 py-3">
      <BrandMark size={24} />
      <h1 className="flex-1 text-[16px] font-bold text-ink">{title}</h1>
      <Link href="/" className="flex items-center gap-1 rounded-lg bg-paper-soft px-2.5 py-1.5 text-[12px] font-semibold text-soft">
        <Home size={14} /> {backToStore}
      </Link>
    </header>
  );
}
