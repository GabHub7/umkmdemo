import Link from "next/link";
import { redirect } from "next/navigation";
import { Store, Package, Users, Wallet, ChevronRight, Clock, ClipboardList } from "lucide-react";
import { getT } from "@/lib/i18n";
import { requireAdmin } from "@/lib/auth-guard";
import { getAdminStats } from "@/lib/data";
import { formatRupiah } from "@/lib/utils";
import { AdminHeader } from "./admin-header";
import { AdminNav } from "./admin-nav";

export default async function AdminDashboard() {
  const { t } = await getT();
  const ctx = await requireAdmin();
  if (!ctx) redirect("/");
  const a = t.admin;
  const stats = await getAdminStats();

  const cards = [
    { icon: Store, label: a.pendingStores, value: String(stats.pendingStores), href: "/admin/toko" },
    { icon: Package, label: a.pendingProducts, value: String(stats.pendingProducts), href: "/admin/produk" },
    { icon: Users, label: a.totalUsers, value: String(stats.totalUsers), href: "/admin/pengguna" },
    { icon: Wallet, label: a.totalRevenue, value: formatRupiah(stats.revenue), href: "/admin" },
  ];

  return (
    <>
      <AdminHeader title={a.panel} backToStore={a.backToStore} />
      <main className="px-3.5 pb-24 pt-4">
        <div className="grid grid-cols-2 gap-3">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <Link key={c.label} href={c.href} className="lift rounded-2xl border border-line bg-white p-4">
                <Icon size={22} className="text-brand" />
                <p className="mt-2 text-[20px] font-extrabold text-ink">{c.value}</p>
                <p className="text-[11px] text-soft">{c.label}</p>
              </Link>
            );
          })}
        </div>

        <section className="mt-5 space-y-2.5">
          <Link href="/admin/toko" className="lift flex items-center gap-3 rounded-2xl border border-line bg-white p-4">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand"><Store size={20} /></span>
            <div className="flex-1">
              <p className="text-[14px] font-bold text-ink">{a.storeApprovals}</p>
              <p className="flex items-center gap-1 text-[11px] text-soft"><Clock size={11} /> {stats.pendingStores} {a.pending.toLowerCase()}</p>
            </div>
            <ChevronRight size={18} className="text-muted" />
          </Link>
          <Link href="/admin/produk" className="lift flex items-center gap-3 rounded-2xl border border-line bg-white p-4">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand"><Package size={20} /></span>
            <div className="flex-1">
              <p className="text-[14px] font-bold text-ink">{a.productApprovals}</p>
              <p className="flex items-center gap-1 text-[11px] text-soft"><Clock size={11} /> {stats.pendingProducts} {a.pending.toLowerCase()}</p>
            </div>
            <ChevronRight size={18} className="text-muted" />
          </Link>
          <Link href="/admin/pesanan" className="lift flex items-center gap-3 rounded-2xl border border-line bg-white p-4">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand"><ClipboardList size={20} /></span>
            <div className="flex-1">
              <p className="text-[14px] font-bold text-ink">{a.orders}</p>
              <p className="text-[11px] text-soft">Kelola transaksi & pantau pengiriman</p>
            </div>
            <ChevronRight size={18} className="text-muted" />
          </Link>
        </section>
      </main>
      <AdminNav labels={a} />
    </>
  );
}
