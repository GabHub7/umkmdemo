"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NAV_ITEMS, type NavLabels } from "./nav-items";

/** Inline header nav links shown at lg: and up, replacing the bottom tab bar. */
export function DesktopNav({ labels }: { labels: NavLabels }) {
  const path = usePathname();

  return (
    <nav className="hidden items-center gap-1 lg:flex">
      {NAV_ITEMS.map((it) => {
        const active = it.match(path);
        return (
          <Link
            key={it.href}
            href={it.href}
            className={cn(
              "rounded-xl px-3 py-2 text-[13.5px] font-semibold transition-colors",
              active ? "bg-brand-50 text-brand" : "text-soft hover:bg-paper-soft hover:text-ink"
            )}
          >
            {labels[it.label]}
          </Link>
        );
      })}
    </nav>
  );
}
