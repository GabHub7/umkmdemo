"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Star, ShieldCheck, Headphones, Package, Percent } from "lucide-react";
import type { Order, Product } from "@/types";
import type { Dictionary } from "@/lib/i18n";
import { formatRupiah, formatDateTime } from "@/lib/utils";
import { BrandLogo } from "@/components/brand-logo";
import { ProductCardMini } from "@/components/store/product-card";
import { BottomNav } from "@/components/store/bottom-nav";
import { completeOrder } from "@/features/checkout/actions";

export function OrderCompletedView({
  order,
  suggestions,
  d,
  userName,
  locale,
}: {
  order: Order;
  suggestions: Product[];
  d: Dictionary;
  userName: string;
  locale: string;
}) {
  const o = d.order;
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();

  function submit() {
    start(async () => {
      await completeOrder(order.id, rating, comment);
      setDone(true);
    });
  }

  const ratingText = ["", "Buruk", "Kurang", "Cukup", "Bagus", o.verySatisfied][rating];

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-white px-3.5 py-3">
        <Link href="/pesanan" className="grid h-9 w-9 place-items-center rounded-full hover:bg-paper-soft"><ArrowLeft size={20} /></Link>
        <span className="mr-auto"><BrandLogo size={22} textClass="text-[15px]" /></span>
        <span className="text-[15px] font-bold text-ink">Pesanan Selesai</span>
        <span className="ml-auto flex items-center gap-1 text-[12px] text-soft"><Headphones size={15} /> {d.common.help}</span>
      </header>

      <main className="px-3.5 pb-28 pt-4">
        {/* thank you card */}
        <div className="flex items-center gap-4 rounded-2xl border border-line p-4">
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-brand-50 text-brand"><CheckCircle2 size={36} /></span>
          <div className="flex-1">
            <h1 className="text-[19px] font-extrabold text-brand">{o.thanks}, {userName.split(" ")[0]}!</h1>
            <p className="text-[14px] font-semibold text-ink">{o.doneDesc}</p>
            <p className="mt-0.5 text-[11px] text-soft">{formatDateTime(order.created_at, locale === "en" ? "en-US" : "id-ID")}</p>
          </div>
        </div>

        {/* invoice + total */}
        <div className="mt-3 flex items-center justify-between rounded-2xl bg-paper-soft p-4">
          <div>
            <p className="text-[11px] text-soft">{o.invoiceNo}</p>
            <p className="text-[14px] font-bold text-ink">{order.invoice_number}</p>
          </div>
          <div className="text-right">
            <p className="text-[11px] text-soft">{d.checkout.totalPay}</p>
            <p className="text-[16px] font-extrabold text-brand">{formatRupiah(order.total)}</p>
          </div>
        </div>

        <div className="mt-3 flex gap-3">
          <Link href="/pesanan" className="flex h-12 flex-1 items-center justify-center rounded-2xl border border-brand text-[14px] font-semibold text-brand">{o.detailOrder}</Link>
          <Link href="/" className="flex h-12 flex-1 items-center justify-center rounded-2xl bg-brand text-[14px] font-bold text-white">{o.shopAgain}</Link>
        </div>

        {/* rating */}
        <section className="mt-4 rounded-2xl border border-line p-4">
          <h2 className="text-[15px] font-bold text-ink">{o.rateExp}</h2>
          <p className="mt-1 text-[12px] text-soft">{o.rateDesc}</p>
          {done ? (
            <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[14px] font-semibold text-brand"><CheckCircle2 size={17} /> {o.reviewThanks}</p>
          ) : (
            <>
              <div className="mt-4 flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} onClick={() => setRating(n)}>
                    <Star size={34} className={n <= rating ? "fill-brand text-brand" : "fill-line text-line"} />
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-center text-[13px] font-semibold text-brand">{ratingText}</p>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={500}
                placeholder={o.tellExp}
                className="mt-3 h-24 w-full resize-none rounded-2xl border border-line p-3 text-[13px] outline-none focus:border-brand"
              />
              <div className="mt-1 text-right text-[11px] text-muted">{comment.length}/500</div>
              <button onClick={submit} disabled={pending} className="mt-1 h-11 w-full rounded-2xl bg-brand text-[14px] font-bold text-white disabled:opacity-60">{o.submitReview}</button>
            </>
          )}
        </section>

        {/* trust */}
        <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-paper-soft p-3">
          <Trust icon={<ShieldCheck size={18} className="text-brand" />} title="Belanja Aman" desc="Transaksi terlindungi" />
          <Trust icon={<Headphones size={18} className="text-brand" />} title="Layanan Terbaik" desc="Siap membantu" />
          <Trust icon={<Package size={18} className="text-brand" />} title="Mudah Retur" desc="Proses cepat" />
        </div>

        {/* suggestions */}
        {suggestions.length > 0 && (
          <section className="mt-5">
            <div className="mb-2 flex items-center justify-between px-0.5">
              <h2 className="text-[15px] font-bold text-ink">{o.youMayLike}</h2>
              <Link href="/jelajahi" className="text-[12px] font-semibold text-brand-accent">{d.common.seeAll} ›</Link>
            </div>
            <div className="no-scrollbar -mx-3.5 flex gap-3 overflow-x-auto px-3.5">
              {suggestions.map((p) => <ProductCardMini key={p.id} product={p} soldLabel={d.common.perPcs} />)}
            </div>
          </section>
        )}

        {/* promo */}
        <div className="mt-5 flex items-center gap-3 rounded-2xl bg-brand-50 p-4">
          <Percent size={22} className="text-brand" />
          <div className="flex-1">
            <p className="text-[13.5px] font-bold text-brand">{d.account.promoTitle}</p>
            <p className="text-[11px] text-soft">{d.account.promoDesc}</p>
          </div>
          <Link href="/jelajahi" className="rounded-xl border border-brand px-3 py-2 text-[12px] font-semibold text-brand">{d.account.seePromo}</Link>
        </div>
      </main>

      <BottomNav labels={d.nav} />
    </>
  );
}

function Trust({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      {icon}
      <p className="text-[11px] font-bold leading-tight text-ink">{title}</p>
      <p className="text-[10px] leading-tight text-soft">{desc}</p>
    </div>
  );
}
