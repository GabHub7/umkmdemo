import { redirect } from "next/navigation";
import { ClipboardList, Truck } from "lucide-react";
import { getT } from "@/lib/i18n";
import { requireAdmin } from "@/lib/auth-guard";
import { getAllOrders } from "@/lib/data";
import { formatRupiah, formatDate } from "@/lib/utils";
import { AdminHeader } from "../admin-header";
import { AdminNav } from "../admin-nav";
import type { OrderStatus } from "@/types";

const STATUS_STYLE: Record<string, string> = {
  PENDING_PAYMENT: "bg-amber-50 text-amber-600",
  PAID: "bg-sky-50 text-sky-600",
  PROCESSING: "bg-sky-50 text-sky-600",
  SHIPPED: "bg-brand-50 text-brand",
  COMPLETED: "bg-brand-50 text-brand",
  CANCELLED: "bg-paper-soft text-soft",
};

export default async function AdminOrdersPage() {
  const { locale, t } = await getT();
  const ctx = await requireAdmin();
  if (!ctx) redirect("/");
  const a = t.admin;
  const o = t.order;
  const orders = await getAllOrders();

  const label: Record<string, string> = {
    PENDING_PAYMENT: o.pendingPayment,
    PAID: o.paid,
    PROCESSING: o.processing,
    SHIPPED: o.shipped,
    COMPLETED: o.completed,
    CANCELLED: o.cancelled,
  };

  return (
    <>
      <AdminHeader title={a.orders} backToStore={a.backToStore} />
      <main className="px-3.5 pb-24 pt-4">
        {orders.length === 0 ? (
          <div className="flex flex-col items-center py-24 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-paper-soft text-muted">
              <ClipboardList size={30} />
            </span>
            <p className="mt-4 text-[14px] text-soft">{o.noOrders}</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {orders.map((row) => {
              const ord = row as Record<string, unknown>;
              const buyer = ord.users as { full_name?: string; email?: string } | null;
              const items = (ord.items as unknown[]) ?? [];
              const status = ord.status as OrderStatus;
              return (
                <div key={ord.id as string} className="lift rounded-2xl border border-line bg-white p-3.5">
                  <div className="flex items-center justify-between border-b border-line-soft pb-2">
                    <span className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
                      <ClipboardList size={14} className="text-brand" /> {ord.invoice_number as string}
                    </span>
                    <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${STATUS_STYLE[status] ?? STATUS_STYLE.PENDING_PAYMENT}`}>
                      {label[status] ?? status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2 text-[12px]">
                    <div>
                      <p className="font-semibold text-ink">{buyer?.full_name ?? buyer?.email ?? "-"}</p>
                      <p className="text-soft">
                        {items.length} item · {formatDate(ord.created_at as string, locale === "en" ? "en-US" : "id-ID")}
                      </p>
                    </div>
                    <p className="text-[14px] font-bold text-brand">{formatRupiah(ord.total as number)}</p>
                  </div>
                  {ord.tracking_number ? (
                    <p className="mt-2 flex items-center gap-1.5 rounded-lg bg-paper-soft px-2.5 py-1.5 text-[11px] text-soft">
                      <Truck size={13} className="text-brand" /> {ord.courier as string} · {ord.tracking_number as string}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </main>
      <AdminNav labels={a} />
    </>
  );
}
