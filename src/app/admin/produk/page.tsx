import { redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { getT } from "@/lib/i18n";
import { requireAdmin } from "@/lib/auth-guard";
import { getPendingProducts } from "@/lib/data";
import { formatRupiah } from "@/lib/utils";
import { ProductImage } from "@/components/store/product-image";
import { AdminHeader } from "../admin-header";
import { AdminNav } from "../admin-nav";
import { ApprovalButtons } from "../approval-buttons";

export default async function AdminProductsPage() {
  const { t } = await getT();
  const ctx = await requireAdmin();
  if (!ctx) redirect("/");
  const a = t.admin;
  const products = await getPendingProducts();

  return (
    <>
      <AdminHeader title={a.productApprovals} backToStore={a.backToStore} />
      <main className="px-3.5 pb-24 pt-4">
        {products.length === 0 ? (
          <div className="flex flex-col items-center py-24 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-brand"><CheckCircle2 size={32} /></span>
            <p className="mt-4 text-[14px] text-soft">{a.noPending}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {products.map((p) => (
              <div key={p.id} className="rounded-2xl border border-line bg-white p-3.5">
                <div className="flex gap-3">
                  <ProductImage src={p.images?.[0]} accent={p.accent} alt={p.name} className="h-16 w-16 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <p className="clamp-1 text-[14px] font-bold text-ink">{p.name}</p>
                    <p className="text-[11px] text-soft">{p.store?.name}</p>
                    <p className="mt-0.5 text-[14px] font-bold text-brand">{formatRupiah(p.price)}</p>
                  </div>
                </div>
                {p.description && <p className="mt-2 clamp-2 text-[12px] text-soft">{p.description}</p>}
                <div className="mt-3">
                  <ApprovalButtons id={p.id} kind="product" approveLabel={a.approve} rejectLabel={a.reject} />
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <AdminNav labels={a} />
    </>
  );
}
