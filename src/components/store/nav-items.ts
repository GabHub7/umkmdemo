import { Home, Compass, ClipboardList, Newspaper, User, type LucideIcon } from "lucide-react";

export interface NavLabels {
  home: string;
  explore: string;
  orders: string;
  articles: string;
  account: string;
}

export interface NavItem {
  href: string;
  icon: LucideIcon;
  label: keyof NavLabels;
  match: (path: string) => boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/", icon: Home, label: "home", match: (p) => p === "/" },
  { href: "/jelajahi", icon: Compass, label: "explore", match: (p) => p.startsWith("/jelajahi") },
  { href: "/pesanan", icon: ClipboardList, label: "orders", match: (p) => p === "/pesanan" },
  { href: "/artikel", icon: Newspaper, label: "articles", match: (p) => p.startsWith("/artikel") },
  { href: "/akun", icon: User, label: "account", match: (p) => p.startsWith("/akun") },
];
