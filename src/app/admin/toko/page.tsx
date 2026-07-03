import { redirect } from "next/navigation";
import { MapPin, CheckCircle2, Store } from "lucide-react";
import { getT } from "@/lib/i18n";
import { requireAdmin } from "@/lib/auth-guard";
import { getPendingStores } from "@/lib/data";
import { AdminHeader } from "../admin-header";
import { AdminNav } from "../admin-nav";
import { ApprovalButtons } from "../approval-buttons";

export default async function AdminStoresPage() {
  const { t } = await getT();
  const ctx = await requireAdmin();
  if (!ctx) redirect("/");
  const a = t.admin;
  const stores = await getPendingStores();

  return (
    <>
      <AdminHeader title={a.storeApprovals} backToStore={a.backToStore} />
      <main className="px-3.5 pb-24 pt-4">
        {stores.length === 0 ? (
          <Empty label={a.noPending} />
        ) : (
          <div className="space-y-3">
            {stores.map((st) => {
              const s = st as Record<string, unknown>;
              const owner = s.users as { full_name?: string; email?: string } | null;
              return (
                <div key={s.id as string} className="rounded-2xl border border-line bg-white p-4">
                  <div className="flex items-start gap-3">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand"><Store size={22} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-bold text-ink">{s.name as string}</p>
                      <p className="flex items-center gap-1 text-[12px] text-soft"><MapPin size={12} /> {s.city as string}, {s.province as string}</p>
                      <p className="mt-0.5 text-[11px] text-muted">{a.owner}: {owner?.full_name ?? owner?.email ?? "-"}</p>
                    </div>
                  </div>
                  {s.description ? <p className="mt-2 clamp-2 text-[12.5px] text-soft">{s.description as string}</p> : null}
                  <div className="mt-3">
                    <ApprovalButtons id={s.id as string} kind="store" approveLabel={a.approve} rejectLabel={a.reject} />
                  </div>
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

function Empty({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center py-24 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-brand"><CheckCircle2 size={32} /></span>
      <p className="mt-4 text-[14px] text-soft">{label}</p>
    </div>
  );
}
