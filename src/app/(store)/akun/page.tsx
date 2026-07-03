import Link from "next/link";
import {
  Settings,
  Bell,
  ChevronRight,
  Crown,
  Heart,
  Clock,
  Ticket,
  MapPin,
  CreditCard,
  UserCog,
  HelpCircle,
  Percent,
  Store,
  LayoutDashboard,
  ShieldCheck,
  LogOut,
  Wallet,
  Box,
  Truck,
  PackageCheck,
  RotateCcw,
} from "lucide-react";
import { getT } from "@/lib/i18n";
import { getCurrentUser, getMyStore } from "@/lib/auth-guard";
import { getOrders, getProducts, getCartCount } from "@/lib/data";
import { BottomNav } from "@/components/store/bottom-nav";
import { CartIcon } from "@/components/store/store-header";
import { BrandLogo } from "@/components/brand-logo";
import { ProductCardMini } from "@/components/store/product-card";
import { getInitials } from "@/lib/utils";
import { logoutAction } from "@/features/auth/actions";

export default async function AccountPage() {
  const { t } = await getT();
  const a = t.account;
  const user = await getCurrentUser();
  const suggestions = await getProducts({ sort: "best", limit: 6 });

  if (!user) {
    return (
      <>
        <header className="flex items-center justify-between border-b border-line bg-white px-3.5 py-3.5">
          <BrandLogo size={24} textClass="text-base" />
        </header>
        <main className="px-3.5 pb-24 pt-10">
          <div className="rounded-2xl border border-line p-6 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-brand"><UserCog size={30} /></span>
            <h1 className="mt-4 text-[18px] font-bold text-ink">{a.guestTitle}</h1>
            <p className="mt-1.5 text-[13px] text-soft">{a.guestDesc}</p>
            <Link href="/login" className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-2xl bg-brand font-bold text-white">{a.loginOrRegister}</Link>
          </div>
        </main>
        <BottomNav labels={t.nav} />
      </>
    );
  }

  const [orders, store, cartCount] = await Promise.all([
    getOrders(user.id),
    user.roleName === "SELLER" || user.roleName === "ADMIN" ? getMyStore(user.id) : Promise.resolve(null),
    getCartCount(user.id),
  ]);
  const count = (s: string) => orders.filter((o) => o.status === s).length;

  const orderStatuses = [
    { icon: Wallet, label: a.waitingPay, n: count("PENDING_PAYMENT") },
    { icon: Box, label: a.inProcess, n: count("PROCESSING") + count("PAID") },
    { icon: Truck, label: a.shipped, n: count("SHIPPED") },
    { icon: PackageCheck, label: a.done, n: count("COMPLETED") },
    { icon: RotateCcw, label: a.returRefund, n: 0 },
  ];

  const menu = [
    { icon: Heart, label: a.favorites, href: "/jelajahi" },
    { icon: Clock, label: a.lastSeen, href: "/jelajahi" },
    { icon: Ticket, label: a.myVoucher, href: "/akun" },
    { icon: MapPin, label: a.myAddress, href: "/akun" },
    { icon: CreditCard, label: a.payMethod, href: "/akun" },
    { icon: UserCog, label: a.accountSettings, href: "/akun" },
    { icon: HelpCircle, label: a.helpCenter, href: "/akun" },
  ];

  return (
    <>
      <header className="flex items-center justify-between border-b border-line bg-white px-3.5 py-3">
        <BrandLogo size={24} textClass="text-base" />
        <div className="flex items-center gap-3.5 text-soft">
          <Settings size={21} />
          <Bell size={21} />
          <CartIcon count={cartCount} />
        </div>
      </header>

      <main className="px-3.5 pb-24 pt-4">
        {/* profile */}
        <div className="flex items-center gap-3 rounded-2xl border border-line p-4">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand-50 text-[18px] font-bold text-brand">
            {user.fullName ? getInitials(user.fullName) : "U"}
          </span>
          <div className="min-w-0 flex-1">
            <p className="clamp-1 text-[17px] font-bold text-ink">{user.fullName ?? "Pengguna"}</p>
            <span className="mt-0.5 inline-flex items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 text-[11px] font-bold text-amber-600"><Crown size={12} /> {a.goldMember}</span>
          </div>
          <div className="rounded-xl bg-brand-50 px-3 py-2 text-right">
            <p className="text-[10px] text-soft">{a.points}</p>
            <p className="text-[16px] font-extrabold text-brand">{user.points.toLocaleString("id-ID")}</p>
          </div>
        </div>

        {/* order statuses */}
        <section className="mt-3 rounded-2xl border border-line p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[15px] font-bold text-ink">{a.myOrders}</h2>
            <Link href="/pesanan" className="flex items-center text-[12px] font-semibold text-brand-accent">{t.common.seeAll} ›</Link>
          </div>
          <div className="grid grid-cols-5 gap-1">
            {orderStatuses.map((s) => {
              const Icon = s.icon;
              return (
                <Link key={s.label} href="/pesanan" className="flex flex-col items-center gap-1 text-center">
                  <span className="relative grid h-11 w-11 place-items-center rounded-full bg-paper-soft text-brand">
                    <Icon size={20} />
                    {s.n > 0 && <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[9px] font-bold text-white">{s.n}</span>}
                  </span>
                  <span className="text-[9.5px] font-medium leading-tight text-soft">{s.label}</span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* promo */}
        <div className="mt-3 flex items-center gap-3 rounded-2xl bg-brand-50 p-4">
          <Percent size={22} className="text-brand" />
          <div className="flex-1">
            <p className="text-[13.5px] font-bold text-brand">{a.promoTitle}</p>
            <p className="text-[11px] text-soft">{a.promoDesc}</p>
          </div>
          <Link href="/jelajahi" className="rounded-xl bg-brand px-3.5 py-2 text-[12px] font-bold text-white">{a.seePromo}</Link>
        </div>

        {/* seller / admin entry */}
        <section className="mt-3 overflow-hidden rounded-2xl border border-line">
          {user.roleName === "ADMIN" && (
            <MenuRow icon={<ShieldCheck size={19} className="text-brand" />} label={a.adminPanel} href="/admin" highlight />
          )}
          {user.roleName === "SELLER" && store && (
            <MenuRow icon={<LayoutDashboard size={19} className="text-brand" />} label={a.sellerDashboard} href="/seller" highlight />
          )}
          {user.roleName === "BUYER" && (
            <Link href="/seller/daftar" className="flex items-center gap-3 bg-brand p-4 text-white">
              <Store size={20} />
              <div className="flex-1">
                <p className="text-[14px] font-bold">{a.becomeSeller}</p>
                <p className="text-[11px] text-white/80">{a.becomeSellerDesc}</p>
              </div>
              <ChevronRight size={18} />
            </Link>
          )}
        </section>

        {/* main menu */}
        <section className="mt-3">
          <h2 className="mb-2 px-1 text-[15px] font-bold text-ink">{a.mainMenu}</h2>
          <div className="overflow-hidden rounded-2xl border border-line">
            {menu.map((m, i) => {
              const Icon = m.icon;
              return (
                <Link key={m.label} href={m.href} className={`flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-paper-soft active:bg-brand-50 ${i < menu.length - 1 ? "border-b border-line-soft" : ""}`}>
                  <Icon size={19} className="text-soft" />
                  <span className="flex-1 text-[14px] text-ink">{m.label}</span>
                  <ChevronRight size={17} className="text-muted" />
                </Link>
              );
            })}
          </div>
        </section>

        {/* logout */}
        <form action={logoutAction} className="mt-3">
          <button className="flex w-full items-center justify-center gap-2 rounded-2xl border border-line py-3.5 text-[14px] font-semibold text-danger">
            <LogOut size={18} /> {a.logout}
          </button>
        </form>

        {/* recommendations */}
        <section className="mt-5">
          <div className="mb-2 flex items-center justify-between px-1">
            <h2 className="text-[15px] font-bold text-ink">{t.home.recommend}</h2>
            <Link href="/jelajahi" className="text-[12px] font-semibold text-brand-accent">{t.common.seeAll} ›</Link>
          </div>
          <div className="no-scrollbar -mx-3.5 flex gap-3 overflow-x-auto px-3.5">
            {suggestions.map((p) => <ProductCardMini key={p.id} product={p} soldLabel={t.common.perPcs} />)}
          </div>
        </section>
      </main>

      <BottomNav labels={t.nav} />
    </>
  );
}

function MenuRow({ icon, label, href, highlight }: { icon: React.ReactNode; label: string; href: string; highlight?: boolean }) {
  return (
    <Link href={href} className={`flex items-center gap-3 px-4 py-4 ${highlight ? "bg-brand-50" : ""}`}>
      {icon}
      <span className="flex-1 text-[14px] font-semibold text-ink">{label}</span>
      <ChevronRight size={17} className="text-muted" />
    </Link>
  );
}
