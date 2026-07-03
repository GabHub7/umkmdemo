import { redirect } from "next/navigation";
import { getT } from "@/lib/i18n";
import { requireAdmin } from "@/lib/auth-guard";
import { getInitials } from "@/lib/utils";
import { AdminHeader } from "../admin-header";
import { AdminNav } from "../admin-nav";

const ROLE_STYLE: Record<string, string> = {
  ADMIN: "bg-rose-50 text-danger",
  SELLER: "bg-brand-50 text-brand",
  BUYER: "bg-sky-50 text-sky-600",
};

export default async function AdminUsersPage() {
  const { t } = await getT();
  const ctx = await requireAdmin();
  if (!ctx) redirect("/");
  const a = t.admin;

  const { data } = await ctx.service
    .from("users")
    .select("id, full_name, email, created_at, roles(name)")
    .order("created_at", { ascending: false })
    .limit(100);

  const users = (data ?? []).map((u) => {
    const rel = (u as Record<string, unknown>).roles;
    const rec = Array.isArray(rel) ? rel[0] : rel;
    return {
      id: (u as { id: string }).id,
      name: (u as { full_name?: string }).full_name ?? "—",
      email: (u as { email: string }).email,
      role: ((rec as { name?: string } | null)?.name ?? "BUYER") as string,
    };
  });

  return (
    <>
      <AdminHeader title={a.users} backToStore={a.backToStore} />
      <main className="px-3.5 pb-24 pt-4">
        <div className="space-y-2">
          {users.map((u) => (
            <div key={u.id} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-50 text-[13px] font-bold text-brand">
                {getInitials(u.name === "—" ? u.email : u.name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="clamp-1 text-[14px] font-semibold text-ink">{u.name}</p>
                <p className="clamp-1 text-[11px] text-soft">{u.email}</p>
              </div>
              <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${ROLE_STYLE[u.role] ?? ROLE_STYLE.BUYER}`}>{u.role}</span>
            </div>
          ))}
        </div>
      </main>
      <AdminNav labels={a} />
    </>
  );
}
