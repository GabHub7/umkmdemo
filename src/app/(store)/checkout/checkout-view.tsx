"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Truck,
  Ticket,
  CreditCard,
  QrCode,
  Wallet,
  Landmark,
  Check,
  Globe2,
  Plane,
  Lock,
} from "lucide-react";
import type { CartItem } from "@/types";
import type { Dictionary } from "@/lib/i18n";
import { formatRupiah } from "@/lib/utils";
import { ProductImage } from "@/components/store/product-image";
import { placeOrder } from "@/features/checkout/actions";

type Voucher = { code: string; label: string; type: string; value: number; min_spend: number };

// Simulates the export-partner logistics API (international shipping estimate).
const COUNTRIES = [
  { code: "ID", name: "Indonesia", courier: "JNE Regular", cost: 20000, eta: "2–4 hari" },
  { code: "SG", name: "Singapore", courier: "Ekspor Air", cost: 85000, eta: "3–6 hari" },
  { code: "MY", name: "Malaysia", courier: "Ekspor Air", cost: 90000, eta: "3–6 hari" },
  { code: "JP", name: "Japan", courier: "Ekspor Air", cost: 160000, eta: "5–10 hari" },
  { code: "AU", name: "Australia", courier: "Ekspor Air", cost: 180000, eta: "6–12 hari" },
  { code: "US", name: "United States", courier: "Ekspor Air", cost: 250000, eta: "7–14 hari" },
  { code: "NL", name: "Netherlands", courier: "Ekspor Air", cost: 230000, eta: "7–14 hari" },
];

export function CheckoutView({
  items,
  vouchers,
  d,
  profile,
}: {
  items: CartItem[];
  vouchers: Voucher[];
  d: Dictionary;
  profile: { name: string; phone: string };
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const c = d.checkout;

  const [addr, setAddr] = useState({
    name: profile.name || "",
    phone: profile.phone || "",
    address: "",
    city: "",
    postal: "",
  });
  const [voucherCode, setVoucherCode] = useState("");
  const [pay, setPay] = useState("stripe");
  const [country, setCountry] = useState("ID");

  const dest = COUNTRIES.find((x) => x.code === country) ?? COUNTRIES[0];
  const isIntl = country !== "ID";

  const subtotal = items.reduce((n, i) => n + i.product.price * i.quantity, 0);
  let shipping = dest.cost;
  let discount = 0;
  const applied = vouchers.find((v) => v.code === voucherCode.toUpperCase());
  if (applied && subtotal >= applied.min_spend) {
    if (applied.type === "SHIPPING") shipping = 0;
    else if (applied.type === "PERCENT") discount = Math.round((subtotal * applied.value) / 100);
    else discount = applied.value;
  }
  const total = Math.max(0, subtotal + shipping - discount);

  const pays = [
    { id: "stripe", icon: CreditCard, label: "Kartu Internasional — Stripe (Visa, Mastercard, Amex)", intl: true },
    { id: "paypal", icon: Globe2, label: "PayPal — Multi-currency", intl: true },
    { id: "va", icon: Landmark, label: "Virtual Account / Transfer Bank", intl: false },
    { id: "qris", icon: QrCode, label: "QRIS", intl: false },
    { id: "ewallet", icon: Wallet, label: "E-Wallet (OVO, GoPay, Dana)", intl: false },
  ];

  function submit() {
    start(async () => {
      const shippingAddress =
        [addr.address, addr.city, addr.postal, dest.name].filter(Boolean).join(", ") || undefined;
      const r = await placeOrder({
        voucherCode: applied ? applied.code : undefined,
        recipientName: addr.name || undefined,
        recipientPhone: addr.phone || undefined,
        shippingAddress,
        destinationCountry: dest.name,
      });
      if (r.success && r.orderId) {
        router.push(`/pesanan/${r.orderId}`);
        router.refresh();
      }
    });
  }

  return (
    <>
      <main className="px-3.5 pb-40 pt-3 lg:px-8 lg:pb-16 lg:pt-5">
        <div className="lg:flex lg:items-start lg:gap-8">
        <div className="space-y-4 lg:min-w-0 lg:flex-1">
        {/* address */}
        <section>
          <h2 className="mb-2 flex items-center gap-2 text-[14px] font-bold text-ink">
            <MapPin size={17} className="text-brand" /> {c.address}
          </h2>
          <div className="space-y-2.5 rounded-2xl border border-line p-3.5">
            <div className="grid grid-cols-2 gap-2.5">
              <input value={addr.name} onChange={(e) => setAddr({ ...addr, name: e.target.value })} placeholder="Nama penerima" className="rounded-xl border border-line px-3 py-2.5 text-[13px] outline-none focus:border-brand" />
              <input value={addr.phone} onChange={(e) => setAddr({ ...addr, phone: e.target.value })} placeholder="No. HP" className="rounded-xl border border-line px-3 py-2.5 text-[13px] outline-none focus:border-brand" />
            </div>
            <input value={addr.address} onChange={(e) => setAddr({ ...addr, address: e.target.value })} placeholder="Alamat lengkap (jalan, no. rumah)" className="w-full rounded-xl border border-line px-3 py-2.5 text-[13px] outline-none focus:border-brand" />
            <div className="grid grid-cols-2 gap-2.5">
              <input value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} placeholder="Kota" className="rounded-xl border border-line px-3 py-2.5 text-[13px] outline-none focus:border-brand" />
              <input value={addr.postal} onChange={(e) => setAddr({ ...addr, postal: e.target.value })} placeholder="Kode pos" className="rounded-xl border border-line px-3 py-2.5 text-[13px] outline-none focus:border-brand" />
            </div>
          </div>
        </section>

        {/* destination country (export) */}
        <section>
          <h2 className="mb-2 flex items-center gap-2 text-[14px] font-bold text-ink">
            <Globe2 size={17} className="text-brand" /> Negara Tujuan
          </h2>
          <div className="relative">
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full appearance-none rounded-2xl border border-line bg-white px-4 py-3.5 text-[14px] font-medium text-ink outline-none focus:border-brand"
            >
              {COUNTRIES.map((x) => (
                <option key={x.code} value={x.code}>
                  {x.code} — {x.name}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted">▾</span>
          </div>
        </section>

        {/* items */}
        <section>
          <h2 className="mb-2 text-[14px] font-bold text-ink">{c.summary}</h2>
          <div className="space-y-2.5 rounded-2xl border border-line p-3.5">
            {items.map((i) => (
              <div key={i.id} className="flex items-center gap-3">
                <ProductImage src={i.product.images?.[0]} accent={i.product.accent} alt={i.product.name} className="h-12 w-12 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <p className="clamp-1 text-[13px] font-medium text-ink">{i.product.name}</p>
                  <p className="text-[11px] text-soft">{i.quantity} x {formatRupiah(i.product.price)}</p>
                </div>
                <p className="text-[13px] font-semibold text-ink">{formatRupiah(i.product.price * i.quantity)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* shipping (from export partner) */}
        <section>
          <h2 className="mb-2 flex items-center gap-2 text-[14px] font-bold text-ink">
            {isIntl ? <Plane size={17} className="text-brand" /> : <Truck size={17} className="text-brand" />} {c.shipMethod}
          </h2>
          <div className="flex items-center justify-between rounded-2xl border border-brand bg-brand-50 p-3.5">
            <div>
              <p className="text-[13.5px] font-semibold text-ink">
                {isIntl ? `Pengiriman Internasional · ${dest.name}` : dest.courier}
              </p>
              <p className="text-[11px] text-soft">Estimasi {dest.eta}{isIntl ? " · via partner ekspor" : ""}</p>
            </div>
            <p className="text-[13.5px] font-bold text-brand">{shipping === 0 ? "GRATIS" : formatRupiah(shipping)}</p>
          </div>
          {isIntl && (
            <p className="mt-1.5 text-[11px] text-muted">Estimasi ongkir ekspor otomatis dari Web Partner (real-time saat integrasi API).</p>
          )}
        </section>

        {/* voucher */}
        <section>
          <h2 className="mb-2 flex items-center gap-2 text-[14px] font-bold text-ink"><Ticket size={17} className="text-brand" /> {d.cart.voucher}</h2>
          <div className="flex gap-2">
            <input value={voucherCode} onChange={(e) => setVoucherCode(e.target.value)} placeholder="PASARIA30 / GRATISONGKIR / UMKM10" className="flex-1 rounded-xl border border-line px-3 py-2.5 text-[13px] uppercase outline-none focus:border-brand" />
          </div>
          {applied && subtotal >= applied.min_spend && (
            <p className="mt-1.5 flex items-center gap-1 text-[12px] font-medium text-brand"><Check size={13} /> {applied.label}</p>
          )}
        </section>

        {/* payment */}
        <section>
          <h2 className="mb-2 flex items-center gap-2 text-[14px] font-bold text-ink"><CreditCard size={17} className="text-brand" /> {c.payMethod}</h2>
          <div className="space-y-2">
            {pays.map((p) => {
              const Icon = p.icon;
              const on = pay === p.id;
              return (
                <button key={p.id} onClick={() => setPay(p.id)} className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition-colors ${on ? "border-brand bg-brand-50" : "border-line"}`}>
                  <Icon size={19} className={on ? "text-brand" : "text-soft"} />
                  <span className="flex-1 text-[13px] font-medium text-ink">{p.label}</span>
                  {p.intl && <span className="rounded bg-brand-100 px-1.5 py-0.5 text-[9px] font-bold text-brand">GLOBAL</span>}
                  <span className={`grid h-5 w-5 place-items-center rounded-full border ${on ? "border-brand bg-brand text-white" : "border-line"}`}>{on && <Check size={13} strokeWidth={3} />}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* totals — mobile/tablet inline card (hidden on desktop, shown in the sticky column instead) */}
        <section className="rounded-2xl border border-line p-4 text-[13px] lg:hidden">
          <Line label={d.cart.subtotal} value={formatRupiah(subtotal)} />
          <Line label={`${c.shippingCost} (${dest.name})`} value={shipping === 0 ? "GRATIS" : formatRupiah(shipping)} />
          {discount > 0 && <Line label={d.cart.voucher} value={`- ${formatRupiah(discount)}`} accent />}
          <div className="mt-2 flex items-center justify-between border-t border-line-soft pt-2.5">
            <span className="font-bold text-ink">{c.totalPay}</span>
            <span className="text-[18px] font-extrabold text-brand">{formatRupiah(total)}</span>
          </div>
        </section>
        </div>

        {/* ---------- desktop summary column ---------- */}
        <div className="hidden lg:sticky lg:top-24 lg:block lg:w-[340px] lg:shrink-0">
          <div className="rounded-2xl border border-line p-5 text-[13px]">
            <h2 className="mb-3 text-[14px] font-bold text-ink">{c.summary}</h2>
            <Line label={d.cart.subtotal} value={formatRupiah(subtotal)} />
            <Line label={`${c.shippingCost} (${dest.name})`} value={shipping === 0 ? "GRATIS" : formatRupiah(shipping)} />
            {discount > 0 && <Line label={d.cart.voucher} value={`- ${formatRupiah(discount)}`} accent />}
            <div className="mt-2 flex items-center justify-between border-t border-line-soft pt-2.5">
              <span className="font-bold text-ink">{c.totalPay}</span>
              <span className="text-[18px] font-extrabold text-brand">{formatRupiah(total)}</span>
            </div>
            <button onClick={submit} disabled={pending || items.length === 0} className="press mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-brand-light to-brand text-[15px] font-bold text-white shadow-[0_10px_24px_-10px_rgba(30,90,67,0.85)] disabled:opacity-60">
              <Lock size={15} /> {c.placeOrder}
            </button>
          </div>
        </div>
        </div>
      </main>

      {/* mobile/tablet submit bar — desktop uses the sticky summary column above */}
      <div className="fixed-bar z-40 border-t border-line bg-white px-3.5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:max-w-[720px] lg:hidden">
        <button onClick={submit} disabled={pending || items.length === 0} className="press flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-brand-light to-brand text-[15px] font-bold text-white shadow-[0_10px_24px_-10px_rgba(30,90,67,0.85)] active:scale-[0.98] disabled:opacity-60">
          <Lock size={15} /> {c.placeOrder} · {formatRupiah(total)}
        </button>
      </div>
    </>
  );
}

function Line({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-soft">{label}</span>
      <span className={accent ? "font-semibold text-brand" : "font-semibold text-ink"}>{value}</span>
    </div>
  );
}
