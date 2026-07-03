import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  Headphones,
  Truck,
  Check,
  CircleDot,
  Home,
  MapPin,
  CalendarDays,
  Package,
  Info,
  MessageCircle,
  Phone,
  Star,
  UserRound,
} from "lucide-react";
import { getT } from "@/lib/i18n";
import { requireUser } from "@/lib/auth-guard";
import { getOrderById } from "@/lib/data";
import { BrandLogo } from "@/components/brand-logo";
import { formatDate, formatDateTime } from "@/lib/utils";

export default async function TrackPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { locale, t } = await getT();
  const o = t.order;
  const user = await requireUser("/login?redirect=/pesanan");
  const order = await getOrderById(id, user.id);
  if (!order) redirect("/pesanan");

  const loc = locale === "en" ? "en-US" : "id-ID";
  const est = new Date(new Date(order.created_at).getTime() + 3 * 86400000).toISOString();
  const processedAt = order.paid_at ?? order.created_at;
  const shippedAt = new Date(new Date(processedAt).getTime() + 18 * 3600000).toISOString();

  const timeline = [
    { label: o.stepReceived, sub: formatDateTime(order.created_at, loc), done: true, active: false },
    { label: o.stepProcess, sub: formatDateTime(processedAt, loc), done: true, active: false },
    { label: o.stepShip, sub: formatDateTime(shippedAt, loc), done: false, active: true },
    { label: o.stepArrive, sub: `${locale === "en" ? "Est." : "Estimasi"} ${formatDate(est, loc)}`, done: false, active: false },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-white px-3.5 py-3">
        <Link href={`/pesanan/${order.id}`} className="grid h-9 w-9 place-items-center rounded-full hover:bg-paper-soft"><ArrowLeft size={20} /></Link>
        <span className="mr-auto"><BrandLogo size={22} textClass="text-[15px]" /></span>
        <span className="text-[15px] font-bold text-ink">{o.trackTitle}</span>
        <span className="ml-auto flex items-center gap-1 text-[12px] text-soft"><Headphones size={15} /> {t.common.help}</span>
      </header>

      <main className="px-3.5 pb-10 pt-4 space-y-4">
        {/* status card */}
        <section className="rounded-2xl border border-line p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] text-soft">{o.estArrive}</p>
              <p className="text-[20px] font-extrabold text-brand">{formatDate(est, loc)}</p>
              <p className="text-[11px] text-soft">09:00 - 18:00 WIB</p>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2 py-1 text-[11px] font-bold text-brand"><Truck size={13} /> {o.shipped}</span>
              <p className="mt-1.5 text-[11px] text-soft">{o.invoiceNo}</p>
              <p className="text-[11px] font-bold text-ink">{order.invoice_number}</p>
            </div>
          </div>

          {/* timeline */}
          <div className="mt-5 flex items-start justify-between">
            {timeline.map((s, i) => (
              <div key={i} className="relative flex flex-1 flex-col items-center text-center">
                {i < timeline.length - 1 && (
                  <span className={`absolute left-1/2 top-4 h-0.5 w-full ${s.done ? "bg-brand" : "bg-line"}`} />
                )}
                <span className={`relative z-10 grid h-8 w-8 place-items-center rounded-full ${s.done ? "bg-brand text-white" : s.active ? "bg-brand text-white" : "bg-paper-soft text-muted"}`}>
                  {s.done ? <Check size={16} /> : s.active ? <Truck size={15} /> : <Home size={15} />}
                </span>
                <span className={`mt-1.5 text-[10.5px] font-semibold leading-tight ${s.done || s.active ? "text-brand" : "text-muted"}`}>{s.label}</span>
                <span className="mt-0.5 text-[9px] leading-tight text-muted">{s.sub}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-brand-50 p-3">
            <Truck size={20} className="text-brand" />
            <div>
              <p className="text-[13px] font-bold text-brand">{o.onJourney}</p>
              <p className="text-[11px] text-soft">{o.onJourneyDesc}</p>
            </div>
          </div>
        </section>

        {/* shipping info + map */}
        <section className="rounded-2xl border border-line p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[14px] font-bold text-ink">{o.shipInfo}</h2>
            <span className="text-[12px] font-semibold text-brand-accent">{t.common.seeDetail} ›</span>
          </div>
          <div className="flex gap-3">
            <div className="space-y-2.5 text-[12px]">
              <div><p className="text-soft">{o.courier}</p><p className="font-semibold text-ink">{order.courier ?? "JNE Regular"}</p></div>
              <div><p className="text-soft">{o.resiNo}</p><p className="font-semibold text-ink">{order.tracking_number ?? "-"}</p></div>
              <div><p className="text-soft">{o.shippedBy}</p><p className="font-semibold text-ink">Bali Craft (Gianyar)</p></div>
            </div>
            {/* decorative map */}
            <div className="relative ml-auto h-28 flex-1 overflow-hidden rounded-xl bg-gradient-to-br from-brand-50 to-emerald-100">
              <svg viewBox="0 0 200 120" className="absolute inset-0 h-full w-full">
                <path d="M20 90 C 60 60, 90 100, 130 70 S 180 40, 185 35" fill="none" stroke="#15663d" strokeWidth="3" strokeDasharray="2 0" />
                <circle cx="20" cy="90" r="6" fill="#15663d" />
                <circle cx="185" cy="35" r="6" fill="#e23b3b" />
              </svg>
              <span className="absolute left-2 top-2 rounded-md bg-white/90 px-1.5 py-0.5 text-[9px] font-semibold text-ink">Dalam perjalanan</span>
            </div>
          </div>
        </section>

        {/* detail */}
        <section className="rounded-2xl border border-line p-4">
          <h2 className="mb-2 text-[14px] font-bold text-ink">Detail Pengiriman</h2>
          <DetailRow icon={<MapPin size={17} className="text-brand" />} title={o.shipTo} value={`${order.recipient_name} · ${order.recipient_phone}`} sub={order.shipping_address ?? ""} />
          <DetailRow icon={<CalendarDays size={17} className="text-brand" />} title={o.estArrive} value={formatDate(est, loc)} sub="09:00 - 18:00 WIB" />
          <DetailRow icon={<Package size={17} className="text-brand" />} title="Berat Paket" value="1,2 kg" />
          <DetailRow icon={<Info size={17} className="text-brand" />} title="Catatan Pengiriman" value="Hubungi penerima sebelum pengantaran" last />
        </section>

        {/* courier */}
        <section className="flex items-center gap-3 rounded-2xl border border-line p-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-50 text-brand"><UserRound size={22} /></span>
          <div className="flex-1">
            <p className="flex items-center gap-1.5 text-[14px] font-bold text-ink">Andi Setiawan <span className="flex items-center gap-0.5 text-[11px] font-medium text-gold"><Star size={11} className="fill-gold" /> 4.9</span></p>
            <p className="text-[12px] text-soft">{order.courier ?? "JNE Regular"}</p>
            <p className="flex items-center gap-1 text-[12px] font-medium text-brand"><Phone size={12} /> 0812-9876-5432</p>
          </div>
          <button className="flex items-center gap-1.5 rounded-xl border border-brand px-3 py-2 text-[12px] font-semibold text-brand"><MessageCircle size={15} /> Chat Kurir</button>
        </section>

        <div className="flex items-center gap-3 rounded-2xl bg-paper-soft p-4">
          <Info size={18} className="text-brand" />
          <div className="flex-1">
            <p className="text-[13px] font-bold text-ink">Perlu bantuan?</p>
            <p className="text-[11px] text-soft">Hubungi kami jika ada kendala dengan pengiriman Anda.</p>
          </div>
          <Link href="/akun" className="flex items-center gap-1.5 rounded-xl bg-brand px-3 py-2 text-[12px] font-bold text-white"><Headphones size={14} /> Hubungi</Link>
        </div>
      </main>
    </>
  );
}

function DetailRow({ icon, title, value, sub, last }: { icon: React.ReactNode; title: string; value: string; sub?: string; last?: boolean }) {
  return (
    <div className={`flex items-start gap-3 py-3 ${last ? "" : "border-b border-line-soft"}`}>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50">{icon}</span>
      <div className="flex-1">
        <p className="text-[11px] text-soft">{title}</p>
        <p className="text-[13px] font-semibold text-ink">{value}</p>
        {sub && <p className="text-[11px] text-soft">{sub}</p>}
      </div>
      <CircleDot size={16} className="mt-1 text-muted" />
    </div>
  );
}
