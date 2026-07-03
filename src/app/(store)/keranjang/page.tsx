import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getT } from "@/lib/i18n";
import { requireUser } from "@/lib/auth-guard";
import { getCart } from "@/lib/data";
import { CartView } from "./cart-view";

export default async function CartPage() {
  const { locale, t } = await getT();
  const user = await requireUser("/login?redirect=/keranjang");
  const items = await getCart(user.id);

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-white px-3.5 py-3">
        <Link href="/" className="grid h-9 w-9 place-items-center rounded-full hover:bg-paper-soft">
          <ArrowLeft size={21} />
        </Link>
        <h1 className="flex-1 text-center text-[17px] font-bold text-ink">{t.cart.title}</h1>
        <Link href="/keranjang" className="text-[14px] font-semibold text-brand-accent">{t.cart.edit}</Link>
      </header>
      <CartView items={items} d={t} locale={locale} />
    </>
  );
}
