"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, Trash2, Check, Ticket, Truck, ChevronRight, ShieldCheck, ShoppingCart, Lock } from "lucide-react";
import type { CartItem } from "@/types";
import type { Dictionary } from "@/lib/i18n";
import { formatRupiah } from "@/lib/utils";
import { ProductImage } from "@/components/store/product-image";
import { updateCartQty, removeCartItem, setCartSelected, setAllSelected } from "@/features/cart/actions";

export function CartView({ items: initial, d, locale }: { items: CartItem[]; d: Dictionary; locale: string }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [, start] = useTransition();
  const c = d.cart;

  const selectedItems = items.filter((i) => i.selected);
  const total = useMemo(
    () => selectedItems.reduce((n, i) => n + i.product.price * i.quantity, 0),
    [selectedItems]
  );
  const allSelected = items.length > 0 && items.every((i) => i.selected);

  function setQty(id: string, qty: number) {
    if (qty < 1) return;
    setItems((arr) => arr.map((i) => (i.id === id ? { ...i, quantity: qty } : i)));
    start(() => void updateCartQty(id, qty));
  }
  function remove(id: string) {
    setItems((arr) => arr.filter((i) => i.id !== id));
    start(() => void removeCartItem(id));
  }
  function toggle(id: string, val: boolean) {
    setItems((arr) => arr.map((i) => (i.id === id ? { ...i, selected: val } : i)));
    start(() => void setCartSelected(id, val));
  }
  function toggleAll(val: boolean) {
    setItems((arr) => arr.map((i) => ({ ...i, selected: val })));
    start(() => void setAllSelected(val));
  }

  function shareWa() {
    const lines = selectedItems.map((i) => `• ${i.product.name} x${i.quantity} — ${formatRupiah(i.product.price * i.quantity)}`);
    const text = `Halo Admin PasariaID, saya mau pesan:\n${lines.join("\n")}\n\nTotal: ${formatRupiah(total)}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-24 text-center">
        <ShoppingCart size={56} strokeWidth={1.3} className="text-muted" />
        <p className="mt-4 text-[15px] font-semibold text-ink">{c.empty}</p>
        <button onClick={() => router.push("/jelajahi")} className="mt-5 rounded-2xl bg-brand px-6 py-3 text-sm font-bold text-white">
          {c.emptyCta}
        </button>
      </div>
    );
  }

  return (
    <>
      <main className="px-3.5 pb-44 pt-3 lg:px-8 lg:pb-16 lg:pt-5">
        <div className="lg:flex lg:items-start lg:gap-8">
          {/* ---------- items column ---------- */}
          <div className="lg:min-w-0 lg:flex-1">
            {/* secure banner */}
            <div className="flex items-center gap-3 rounded-2xl bg-brand-50 p-3.5">
              <ShieldCheck size={22} className="text-brand" />
              <div className="flex-1">
                <p className="text-[13px] font-bold text-brand">{c.secureBanner}</p>
                <p className="text-[11px] text-soft">{c.secureDesc}</p>
              </div>
              <ChevronRight size={18} className="text-muted" />
            </div>

            {/* select all */}
            <div className="flex items-center justify-between py-3.5">
              <button onClick={() => toggleAll(!allSelected)} className="flex items-center gap-2.5">
                <Box checked={allSelected} />
                <span className="text-[14px] font-medium text-ink">{c.selectAll} ({items.length})</span>
              </button>
              <button
                onClick={() => selectedItems.forEach((i) => remove(i.id))}
                className="flex items-center gap-1.5 text-[13px] text-soft"
              >
                <Trash2 size={16} /> {c.delete}
              </button>
            </div>

            {/* items */}
            <div className="space-y-3">
              {items.map((it) => (
                <div key={it.id} className="flex gap-3 rounded-2xl border border-line p-3">
                  <button onClick={() => toggle(it.id, !it.selected)} className="pt-1">
                    <Box checked={it.selected} />
                  </button>
                  <ProductImage
                    src={it.product.images?.[0]}
                    accent={it.product.accent}
                    alt={it.product.name}
                    className="h-20 w-20 shrink-0 rounded-xl"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="clamp-2 text-[13.5px] font-semibold text-ink">{it.product.name}</h3>
                      <button onClick={() => remove(it.id)} className="text-muted"><Trash2 size={17} /></button>
                    </div>
                    <p className="text-[11px] text-soft">{it.product.store?.name}</p>
                    {it.product.category && (
                      <span className="mt-1 inline-block rounded bg-brand-50 px-1.5 py-0.5 text-[10px] font-semibold text-brand">
                        {locale === "en" ? it.product.category.name_en : it.product.category.name_id}
                      </span>
                    )}
                    <div className="mt-1 text-[14px] font-bold text-brand">{formatRupiah(it.product.price)}</div>
                    <div className="mt-1 flex items-end justify-between">
                      <div className="flex items-center rounded-xl border border-line">
                        <button onClick={() => setQty(it.id, it.quantity - 1)} className="grid h-8 w-8 place-items-center text-soft"><Minus size={15} /></button>
                        <span className="w-7 text-center text-[14px] font-semibold tabular-nums">{it.quantity}</span>
                        <button onClick={() => setQty(it.id, it.quantity + 1)} className="grid h-8 w-8 place-items-center text-soft"><Plus size={15} /></button>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-muted">{c.subtotal}</p>
                        <p className="text-[14px] font-bold text-ink">{formatRupiah(it.product.price * it.quantity)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* voucher + shipping rows */}
            <div className="mt-3 space-y-2.5">
              <Row icon={<Ticket size={19} className="text-brand" />} title={c.voucher} desc={c.voucherDesc} />
              <Row icon={<Truck size={19} className="text-brand" />} title={c.shipEstimate} desc={c.shipAtCheckout} />
            </div>
          </div>

          {/* ---------- desktop summary column ---------- */}
          <div className="hidden lg:sticky lg:top-24 lg:block lg:w-[340px] lg:shrink-0">
            <div className="rounded-2xl border border-line p-5">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[11px] text-soft">{c.total} ({selectedItems.length} {c.items})</p>
                  <p className="text-[22px] font-extrabold text-brand">{formatRupiah(total)}</p>
                </div>
              </div>
              <p className="mt-1 text-[11px] text-soft">{d.checkout.shippingCost}: {c.shipAtCheckout}</p>
              <button
                onClick={() => router.push("/checkout")}
                disabled={selectedItems.length === 0}
                className="press mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-brand-light to-brand text-[15px] font-bold text-white disabled:opacity-50"
              >
                <Lock size={15} /> {c.checkout} ({selectedItems.length})
              </button>
              <button onClick={shareWa} className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-brand text-[14px] font-semibold text-brand">
                {c.shareWa}
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* checkout bar (mobile/tablet only — desktop uses the sticky summary column above) */}
      <div className="fixed-bar z-40 border-t border-line bg-white px-3.5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:max-w-[720px] lg:hidden">
        <div className="mb-2 flex items-end justify-between">
          <div>
            <p className="text-[11px] text-soft">{c.total} ({selectedItems.length} {c.items})</p>
            <p className="text-[20px] font-extrabold text-brand">{formatRupiah(total)}</p>
          </div>
          <div className="text-right text-[11px] text-soft">
            <p>{d.checkout.shippingCost}</p>
            <p>{c.shipAtCheckout}</p>
          </div>
        </div>
        <button
          onClick={() => router.push("/checkout")}
          disabled={selectedItems.length === 0}
          className="flex h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-brand text-[15px] font-bold text-white active:scale-[0.98] disabled:opacity-50"
        >
          <Lock size={15} /> {c.checkout} ({selectedItems.length})
        </button>
        <button onClick={shareWa} className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-brand text-[14px] font-semibold text-brand">
          {c.shareWa}
        </button>
      </div>
    </>
  );
}

function Box({ checked }: { checked: boolean }) {
  return (
    <span className={`grid h-5 w-5 place-items-center rounded-md border ${checked ? "border-brand bg-brand text-white" : "border-line bg-white"}`}>
      {checked && <Check size={14} strokeWidth={3} />}
    </span>
  );
}

function Row({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line p-3.5">
      {icon}
      <div className="flex-1">
        <p className="text-[13.5px] font-semibold text-ink">{title}</p>
        <p className="text-[11px] text-soft">{desc}</p>
      </div>
      <ChevronRight size={18} className="text-muted" />
    </div>
  );
}
