import Link from "next/link";
import { redirect } from "next/navigation";
import { Clock, XCircle, Plus, Package, Hourglass, ShoppingBag, Wallet, ChevronRight, Store } from "lucide-react";
import { getT } from "@/lib/i18n";
import { requireUser, getMyStore } from "@/lib/auth-guard";
import { getSellerStats, getStoreProducts } from "@/lib/data";
import { formatRupiah } from "@/lib/utils";
import { ProductImage } from "@/components/store/product-image";
import { SellerHeader } from "./seller-header";
import { StatusBadge } from "./status-badge";

export default async function SellerDashboard() {
  const { t } = await getT();
  const s = t.seller;
  const user = await requireUser("/login?redirect=/seller");
  const store = await getMyStore(user.id);
  if (!store) redirect("/seller/daftar");

  if (store.status !== "APPROVED") {
    const pending = store.status === "PENDING";
    return (
      <>
        <SellerHeader title={s.dashboard} />
        <main className="flex flex-col items-center px-6 py-20 text-center">
          <span className={`grid h-20 w-20 place-items-center rounded-full ${pending ? "bg-amber-50 text-amber-500" : "bg-rose-50 text-danger"}`}>
            {pending ? <Clock size={40} /> : <XCircle size={40} />}
          </span>
          <h1 className="mt-5 text-[19px] font-bold text-ink">{pending ? s.pendingTitle : s.rejectedTitle}</h1>
          <p className="mt-2 max-w-[300px] text-[13px] leading-relaxed text-soft">{pending ? s.pendingDesc : s.rejectedDesc}</p>
          <div className="mt-4 rounded-xl bg-paper-soft px-4 py-2 text-[13px]">
            <span className="text-soft">{store.name}</span> · <StatusBadge status={store.status} d={t} />
          </div>
          <Link href="/" className="mt-6 rounded-2xl border border-brand px-6 py-3 text-sm font-semibold text-brand">{t.admin.backToStore}</Link>
        </main>
      </>
    );
  }

  const [stats, products] = await Promise.all([getSellerStats(store.id), getStoreProducts(store.id)]);

  const cards = [
    { icon: Package, label: s.totalProducts, value: String(stats.total), tone: "brand" },
    { icon: Hourglass, label: s.pendingProducts, value: String(stats.pending), tone: "amber" },
    { icon: ShoppingBag, label: s.totalOrders, value: String(stats.orders), tone: "sky" },
    { icon: Wallet, label: s.revenue, value: formatRupiah(stats.revenue), tone: "brand" },
  ];

  return (
    <>
      <SellerHeader title={s.dashboard} />
      <main className="px-3.5 pb-10 pt-4">
        {/* store banner */}
        <div className="flex items-center gap-3 rounded-2xl bg-brand p-4 text-white">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-white/15"><Store size={22} /></span>
          <div className="flex-1">
            <p className="text-[16px] font-bold">{store.name}</p>
            <p className="text-[11px] text-white/80">{store.city}, {store.province} · <StatusBadge status={store.status} d={t} inverse /></p>
          </div>
        </div>

        {/* stats */}
        <div className="mt-3 grid grid-cols-2 gap-3">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.label} className="lift rounded-2xl border border-line bg-white p-3.5">
                <Icon size={20} className="text-brand" />
                <p className="mt-2 text-[18px] font-extrabold text-ink">{c.value}</p>
                <p className="text-[11px] text-soft">{c.label}</p>
              </div>
            );
          })}
        </div>

        <Link href="/seller/produk/baru" className="press cta-glow mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-brand-light to-brand font-bold text-white transition-transform hover:-translate-y-0.5">
          <Plus size={20} /> {s.addProduct}
        </Link>

        {/* products */}
        <section className="mt-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-[15px] font-bold text-ink">{s.myProducts}</h2>
            <Link href="/seller/produk" className="text-[12px] font-semibold text-brand-accent">{t.common.seeAll} ›</Link>
          </div>
          {products.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line py-10 text-center text-[13px] text-soft">{s.noProducts}</p>
          ) : (
            <div className="space-y-2.5">
              {products.slice(0, 5).map((p) => (
                <div key={p.id} className="lift flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
                  <ProductImage src={p.images?.[0]} accent={p.accent} alt={p.name} className="h-14 w-14 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <p className="clamp-1 text-[13.5px] font-semibold text-ink">{p.name}</p>
                    <p className="text-[13px] font-bold text-brand">{formatRupiah(p.price)}</p>
                    <div className="mt-0.5"><StatusBadge status={p.status} d={t} kind="product" /></div>
                  </div>
                  <ChevronRight size={18} className="text-muted" />
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
