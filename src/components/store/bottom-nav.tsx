"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NAV_ITEMS, type NavLabels } from "./nav-items";

export function BottomNav({ labels }: { labels: NavLabels }) {
  const path = usePathname();

  return (
    <nav className="fixed-bar z-40 border-t border-line bg-white/95 backdrop-blur sm:max-w-[720px] lg:hidden">
      <div className="grid grid-cols-5 px-1 pb-[env(safe-area-inset-bottom)] pt-1.5">
        {NAV_ITEMS.map((it) => {
          const active = it.match(path);
          const Icon = it.icon;
          return (
            <Link
              key={it.href}
              href={it.href}
              className={cn(
                "flex flex-col items-center gap-1 py-1.5 text-[10.5px] font-medium transition-colors",
                active ? "text-brand" : "text-muted"
              )}
            >
              <Icon
                size={22}
                strokeWidth={active ? 2.4 : 2}
                className={cn("transition-transform duration-200", active ? "scale-110 -translate-y-0.5" : "")}
              />
              {labels[it.label]}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
