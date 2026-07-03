import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { getT } from "@/lib/i18n";
import { requireUser, getMyStore } from "@/lib/auth-guard";
import { getStoreProducts } from "@/lib/data";
import { formatRupiah } from "@/lib/utils";
import { ProductImage } from "@/components/store/product-image";
import { SellerHeader } from "../seller-header";
import { StatusBadge } from "../status-badge";

export default async function SellerProductsPage() {
  const { t } = await getT();
  const s = t.seller;
  const user = await requireUser("/login?redirect=/seller/produk");
  const store = await getMyStore(user.id);
  if (!store) redirect("/seller/daftar");
  if (store.status !== "APPROVED") redirect("/seller");

  const products = await getStoreProducts(store.id);

  return (
    <>
      <SellerHeader title={s.myProducts} back="/seller" />
      <main className="px-3.5 pb-24 pt-4">
        {products.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line py-12 text-center text-[13px] text-soft">{s.noProducts}</p>
        ) : (
          <div className="space-y-2.5">
            {products.map((p) => (
              <div key={p.id} className="lift flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
                <ProductImage src={p.images?.[0]} accent={p.accent} alt={p.name} className="h-16 w-16 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="clamp-1 text-[14px] font-semibold text-ink">{p.name}</p>
                  <p className="text-[13px] font-bold text-brand">{formatRupiah(p.price)}</p>
                  <p className="mt-0.5 text-[11px] text-soft">{t.common.stock}: {p.stock} · {p.sold_count} {t.common.perPcs}</p>
                </div>
                <StatusBadge status={p.status} d={t} kind="product" />
              </div>
            ))}
          </div>
        )}
      </main>

      <div className="fixed-bar z-40 border-t border-line bg-white px-3.5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:max-w-[720px] lg:max-w-[1180px] lg:px-8 2xl:max-w-[1360px]">
        <Link href="/seller/produk/baru" className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-brand font-bold text-white">
          <Plus size={20} /> {s.addProduct}
        </Link>
      </div>
    </>
  );
}
