import Link from "next/link";
import { ClipboardList, ChevronRight } from "lucide-react";
import { getT } from "@/lib/i18n";
import { requireUser } from "@/lib/auth-guard";
import { getOrders } from "@/lib/data";
import { BottomNav } from "@/components/store/bottom-nav";
import { ProductImage } from "@/components/store/product-image";
import { formatRupiah, formatDate } from "@/lib/utils";
import type { OrderStatus } from "@/types";

const STATUS_STYLE: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "bg-amber-50 text-amber-600",
  PAID: "bg-sky-50 text-sky-600",
  PROCESSING: "bg-sky-50 text-sky-600",
  SHIPPED: "bg-brand-50 text-brand",
  COMPLETED: "bg-brand-50 text-brand",
  CANCELLED: "bg-paper-soft text-soft",
};

export default async function OrdersPage() {
  const { locale, t } = await getT();
  const user = await requireUser("/login?redirect=/pesanan");
  const orders = await getOrders(user.id);
  const o = t.order;

  const label: Record<OrderStatus, string> = {
    PENDING_PAYMENT: o.pendingPayment,
    PAID: o.paid,
    PROCESSING: o.processing,
    SHIPPED: o.shipped,
    COMPLETED: o.completed,
    CANCELLED: o.cancelled,
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-white px-3.5 py-3.5">
        <h1 className="text-center text-[17px] font-bold text-ink">{o.ordersTitle}</h1>
      </header>

      <main className="px-3.5 pb-24 pt-4">
        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-paper-soft text-muted"><ClipboardList size={30} /></span>
            <p className="mt-4 text-[15px] font-semibold text-ink">{o.noOrders}</p>
            <Link href="/jelajahi" className="mt-5 rounded-2xl bg-brand px-6 py-3 text-sm font-bold text-white">{t.cart.emptyCta}</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((ord) => (
              <Link key={ord.id} href={`/pesanan/${ord.id}`} className="block rounded-2xl border border-line p-3.5">
                <div className="flex items-center justify-between border-b border-line-soft pb-2.5">
                  <div className="flex items-center gap-2 text-[12px]">
                    <ClipboardList size={15} className="text-brand" />
                    <span className="font-semibold text-ink">{ord.invoice_number}</span>
                  </div>
                  <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${STATUS_STYLE[ord.status]}`}>{label[ord.status]}</span>
                </div>
                <div className="flex items-center gap-3 py-2.5">
                  <ProductImage
                    src={ord.items?.[0]?.product_image}
                    accent={(ord.items?.[0] as { product_accent?: string })?.product_accent}
                    alt=""
                    className="h-12 w-12 rounded-lg"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="clamp-1 text-[13px] font-medium text-ink">{ord.items?.[0]?.product_name ?? "Pesanan"}</p>
                    <p className="text-[11px] text-soft">
                      {(ord.items?.length ?? 0) > 1 ? `+${(ord.items?.length ?? 1) - 1} produk lain · ` : ""}
                      {formatDate(ord.created_at, locale === "en" ? "en-US" : "id-ID")}
                    </p>
                  </div>
                  <ChevronRight size={18} className="text-muted" />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-soft">{t.checkout.totalPay}</span>
                  <span className="text-[14px] font-bold text-brand">{formatRupiah(ord.total)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <BottomNav labels={t.nav} />
    </>
  );
}
