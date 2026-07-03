"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Copy,
  Check,
  Clock,
  MapPin,
  ClipboardCheck,
  Package,
  Truck,
  Home,
  Headphones,
} from "lucide-react";
import type { Order, OrderStatus } from "@/types";
import type { Dictionary } from "@/lib/i18n";
import { formatRupiah, formatDateTime } from "@/lib/utils";
import { BrandLogo } from "@/components/brand-logo";
import { ProductImage } from "@/components/store/product-image";
import { payOrder, completeOrder } from "@/features/checkout/actions";

const STEP_INDEX: Record<OrderStatus, number> = {
  PENDING_PAYMENT: 0,
  PAID: 1,
  PROCESSING: 1,
  SHIPPED: 2,
  COMPLETED: 3,
  CANCELLED: 0,
};

export function OrderSuccessView({ order, d, locale }: { order: Order; d: Dictionary; locale: string }) {
  const router = useRouter();
  const o = d.order;
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();
  const stepIdx = STEP_INDEX[order.status];

  const steps = [
    { icon: ClipboardCheck, label: o.stepReceived, sub: formatDateTime(order.created_at, locale === "en" ? "en-US" : "id-ID") },
    { icon: Package, label: o.stepProcess, sub: o.waitingConfirm },
    { icon: Truck, label: o.stepShip, sub: o.onTheWay },
    { icon: Home, label: o.stepArrive, sub: o.arrived },
  ];

  // countdown 24h from created
  const [left, setLeft] = useState("23:59:59");
  useEffect(() => {
    const end = new Date(order.created_at).getTime() + 24 * 3600 * 1000;
    const tick = () => {
      const diff = Math.max(0, end - Date.now());
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setLeft(`${String(h).padStart(2, "0")} : ${String(m).padStart(2, "0")} : ${String(s).padStart(2, "0")}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [order.created_at]);

  function copy() {
    navigator.clipboard?.writeText(order.invoice_number);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-white px-3.5 py-3">
        <Link href="/"><BrandLogo size={24} textClass="text-base" /></Link>
        <span className="flex items-center gap-1.5 text-[13px] font-medium text-soft"><Headphones size={16} /> {d.common.help}</span>
      </header>

      <main className="px-3.5 pb-32 pt-5">
        <div className="flex items-start gap-3">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand-50 text-brand"><CheckCircle2 size={32} /></span>
          <div>
            <h1 className="text-[22px] font-extrabold text-ink">{o.successTitle}</h1>
            <p className="mt-1 text-[13px] text-soft">{o.successDesc}</p>
          </div>
        </div>

        {/* invoice */}
        <div className="mt-5 flex items-center justify-between rounded-2xl bg-brand-50 p-4">
          <div>
            <p className="text-[11px] text-soft">{o.invoiceNo}</p>
            <p className="text-[15px] font-bold text-ink">{order.invoice_number}</p>
          </div>
          <button onClick={copy} className="flex items-center gap-1.5 text-[13px] font-semibold text-brand">
            {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? o.copied : o.copy}
          </button>
        </div>

        {order.status === "PENDING_PAYMENT" && (
          <p className="mt-3 text-center text-[12px] text-soft">
            {o.autoCancel} <span className="block text-[18px] font-extrabold text-brand">{left}</span>
          </p>
        )}

        {/* summary */}
        <section className="mt-4 rounded-2xl border border-line p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[15px] font-bold text-ink">{o.summary}</h2>
            <Link href="/pesanan" className="text-[12px] font-semibold text-brand-accent">{d.common.seeDetail} ›</Link>
          </div>
          <div className="space-y-3">
            {(order.items ?? []).map((it) => (
              <div key={it.id} className="flex items-center gap-3">
                <ProductImage src={it.product_image} accent={(it as { product_accent?: string }).product_accent} alt={it.product_name} className="h-12 w-12 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <p className="clamp-1 text-[13px] font-medium text-ink">{it.product_name}</p>
                  <p className="text-[11px] text-soft">{it.quantity} x {formatRupiah(it.price)}</p>
                </div>
                <p className="text-[13px] font-semibold text-ink">{formatRupiah(it.subtotal)}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 space-y-1.5 border-t border-line-soft pt-3 text-[13px]">
            <Row label={`${d.cart.subtotal} (${(order.items ?? []).length} ${d.cart.items})`} value={formatRupiah(order.subtotal)} />
            <Row label={d.checkout.shippingCost} value={order.shipping_cost === 0 ? "GRATIS" : formatRupiah(order.shipping_cost)} />
            {order.discount > 0 && <Row label={d.cart.voucher} value={`- ${formatRupiah(order.discount)}`} accent />}
            <div className="flex items-center justify-between border-t border-line-soft pt-2">
              <span className="font-bold text-ink">{d.checkout.totalPay}</span>
              <span className="text-[17px] font-extrabold text-brand">{formatRupiah(order.total)}</span>
            </div>
          </div>
        </section>

        {/* pay box */}
        {order.status === "PENDING_PAYMENT" && (
          <div className="mt-3 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <Clock size={22} className="text-amber-500" />
            <div className="flex-1">
              <p className="text-[13.5px] font-bold text-ink">{o.finishPayment}</p>
              <p className="text-[11px] text-soft">{o.finishBefore} {formatDateTime(new Date(new Date(order.created_at).getTime() + 86400000).toISOString(), locale === "en" ? "en-US" : "id-ID")}</p>
            </div>
            <button onClick={() => start(async () => { await payOrder(order.id); router.refresh(); })} disabled={pending} className="rounded-xl border border-brand bg-white px-3.5 py-2 text-[13px] font-bold text-brand disabled:opacity-60">
              {o.payNow}
            </button>
          </div>
        )}

        {/* address */}
        <section className="mt-3 rounded-2xl border border-line p-4">
          <div className="flex items-start gap-3">
            <MapPin size={20} className="text-brand" />
            <div className="flex-1">
              <p className="text-[13px] font-bold text-ink">{o.shipTo}</p>
              <p className="mt-1 text-[13px] font-semibold text-ink">{order.recipient_name}</p>
              <p className="text-[12px] leading-relaxed text-soft">{order.shipping_address}</p>
              <p className="text-[12px] text-soft">{order.recipient_phone}</p>
            </div>
          </div>
        </section>

        {/* steps */}
        <section className="mt-4">
          <h2 className="mb-3 text-[14px] font-bold text-ink">{o.whatNext}</h2>
          <div className="flex items-start justify-between">
            {steps.map((s, i) => {
              const Icon = s.icon;
              const done = i <= stepIdx;
              return (
                <div key={i} className="relative flex flex-1 flex-col items-center text-center">
                  {i < steps.length - 1 && (
                    <span className={`absolute left-1/2 top-5 h-0.5 w-full ${i < stepIdx ? "bg-brand" : "bg-line"}`} />
                  )}
                  <span className={`relative z-10 grid h-10 w-10 place-items-center rounded-full ${done ? "bg-brand text-white" : "bg-paper-soft text-muted"}`}><Icon size={18} /></span>
                  <span className={`mt-1.5 text-[10.5px] font-semibold leading-tight ${done ? "text-brand" : "text-muted"}`}>{s.label}</span>
                  <span className="mt-0.5 text-[9.5px] leading-tight text-muted">{s.sub}</span>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* bottom actions */}
      <div className="fixed-bar z-40 border-t border-line bg-white px-3.5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:max-w-[720px] lg:max-w-[1180px] lg:px-8 2xl:max-w-[1360px]">
        {(order.status === "PROCESSING" || order.status === "SHIPPED") && (
          <div className="mb-2 flex gap-3">
            <Link href={`/pesanan/${order.id}/lacak`} className="flex h-11 flex-1 items-center justify-center rounded-2xl border border-brand text-[14px] font-semibold text-brand">{o.trackTitle}</Link>
            <button onClick={() => start(async () => { await completeOrder(order.id); router.refresh(); })} disabled={pending} className="h-11 flex-1 rounded-2xl bg-brand text-[14px] font-bold text-white disabled:opacity-60">{o.completed}</button>
          </div>
        )}
        <div className="flex gap-3">
          <Link href="/pesanan" className="flex h-12 flex-1 items-center justify-center rounded-2xl border border-line text-[14px] font-semibold text-ink">{o.myOrders}</Link>
          <Link href="/" className="flex h-12 flex-1 items-center justify-center rounded-2xl bg-brand text-[14px] font-bold text-white">{o.shopAgain}</Link>
        </div>
      </div>
    </>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-soft">{label}</span>
      <span className={accent ? "font-semibold text-brand" : "font-semibold text-ink"}>{value}</span>
    </div>
  );
}
