import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function SellerHeader({ title, back = "/akun" }: { title: string; back?: string }) {
  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-white px-3.5 py-3">
      <Link href={back} className="grid h-9 w-9 place-items-center rounded-full hover:bg-paper-soft">
        <ArrowLeft size={20} />
      </Link>
      <h1 className="flex-1 text-center text-[16px] font-bold text-ink">{title}</h1>
      <div className="w-9" />
    </header>
  );
}
