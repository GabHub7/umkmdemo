import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getT } from "@/lib/i18n";
import { requireUser } from "@/lib/auth-guard";
import { getCart, getVouchers } from "@/lib/data";
import { CheckoutView } from "./checkout-view";

export default async function CheckoutPage() {
  const { t } = await getT();
  const user = await requireUser("/login?redirect=/checkout");
  const [cart, vouchers] = await Promise.all([getCart(user.id), getVouchers()]);
  const items = cart.filter((i) => i.selected);
  if (items.length === 0) redirect("/keranjang");

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-white px-3.5 py-3">
        <Link href="/keranjang" className="grid h-9 w-9 place-items-center rounded-full hover:bg-paper-soft">
          <ArrowLeft size={21} />
        </Link>
        <h1 className="flex-1 text-center text-[17px] font-bold text-ink">{t.checkout.title}</h1>
        <div className="w-9" />
      </header>
      <CheckoutView
        items={items}
        vouchers={vouchers as never}
        d={t}
        profile={{ name: user.fullName ?? "", phone: user.phone ?? "" }}
      />
    </>
  );
}
