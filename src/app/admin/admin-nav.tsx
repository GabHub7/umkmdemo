"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Store, Package, Users, ClipboardList } from "lucide-react";
import { cn } from "@/lib/utils";

export function AdminNav({
  labels,
}: {
  labels: { dashboard: string; stores: string; products: string; users: string; orders: string };
}) {
  const path = usePathname();
  const items = [
    { href: "/admin", icon: LayoutDashboard, label: labels.dashboard, match: (p: string) => p === "/admin" },
    { href: "/admin/toko", icon: Store, label: labels.stores, match: (p: string) => p.startsWith("/admin/toko") },
    { href: "/admin/produk", icon: Package, label: labels.products, match: (p: string) => p.startsWith("/admin/produk") },
    { href: "/admin/pesanan", icon: ClipboardList, label: labels.orders, match: (p: string) => p.startsWith("/admin/pesanan") },
    { href: "/admin/pengguna", icon: Users, label: labels.users, match: (p: string) => p.startsWith("/admin/pengguna") },
  ];
  return (
    <nav className="fixed-bar z-40 border-t border-line bg-white sm:max-w-[720px] lg:max-w-[1180px] 2xl:max-w-[1360px]">
      <div className="grid grid-cols-5 px-1 pb-[env(safe-area-inset-bottom)] pt-1.5">
        {items.map((it) => {
          const active = it.match(path);
          const Icon = it.icon;
          return (
            <Link key={it.href} href={it.href} className={cn("flex flex-col items-center gap-1 py-1.5 text-[10.5px] font-medium", active ? "text-brand" : "text-muted")}>
              <Icon size={21} strokeWidth={active ? 2.4 : 2} />
              {it.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
