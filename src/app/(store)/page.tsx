import Link from "next/link";
import { Filter, ChevronDown, LayoutGrid, List, Flame, Gift, Globe2, Trophy } from "lucide-react";
import { getT } from "@/lib/i18n";
import { getCurrentUser } from "@/lib/auth-guard";
import { getCategories, getProducts, getCartCount } from "@/lib/data";
import { StoreHeader } from "@/components/store/store-header";
import { BottomNav } from "@/components/store/bottom-nav";
import { CategoryIcon } from "@/components/store/category-icon";
import { ProductCard } from "@/components/store/product-card";
import { GlobeRoutesGraphic } from "@/components/store/globe-routes-graphic";
import { FlashCountdown } from "@/components/store/flash-countdown";

export default async function HomePage() {
  const { locale, t } = await getT();
  const user = await getCurrentUser();
  const [categories, products, cartCount] = await Promise.all([
    getCategories(),
    getProducts({ sort: "best", limit: 12 }),
    user ? getCartCount(user.id) : Promise.resolve(0),
  ]);

  const catName = (c: { name_id: string; name_en: string }) =>
    locale === "en" ? c.name_en : c.name_id;

  const sortPills = [t.home.newest, t.home.bestSelling, t.home.priceLowHigh, t.home.priceHighLow, t.home.topRated];

  return (
    <>
      <StoreHeader locale={locale} searchPlaceholder={t.common.search} cartCount={cartCount} navLabels={t.nav} />

      <main className="pb-24 lg:pb-14">
        {/* Hero */}
        <section className="px-3.5 pt-3.5 lg:px-8 lg:pt-6">
          <div className="wrap">
            <div className="hero-grad relative overflow-hidden rounded-2xl p-5 text-white lg:rounded-3xl lg:p-12">
              <div className="relative z-10 max-w-[62%] lg:max-w-[46%]">
                <h1 className="whitespace-pre-line text-[22px] font-extrabold leading-tight lg:text-[40px]">
                  {t.home.heroTitle}
                </h1>
                <p className="mt-2 text-[12.5px] leading-relaxed text-white/85 lg:mt-4 lg:text-[16px]">{t.home.heroDesc}</p>
                <Link
                  href="/jelajahi"
                  className="mt-4 inline-flex h-10 items-center rounded-xl bg-white px-5 text-[13px] font-bold text-brand lg:mt-7 lg:h-12 lg:px-7 lg:text-[15px]"
                >
                  {t.home.heroCta}
                </Link>
              </div>
              <div className="absolute -right-6 bottom-0 top-0 z-0 flex w-[46%] items-center justify-center opacity-90 lg:w-[42%]">
                <GlobeRoutesGraphic className="h-full w-full max-h-56 max-w-56" />
              </div>
            </div>
          </div>
          <div className="mt-2.5 flex justify-center gap-1.5 lg:hidden">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className={i === 0 ? "h-1.5 w-4 rounded-full bg-brand" : "h-1.5 w-1.5 rounded-full bg-line"}
              />
            ))}
          </div>
        </section>

        {/* Categories rail */}
        <section className="mt-4 lg:px-8">
          <div className="wrap">
            <div className="no-scrollbar flex gap-4 overflow-x-auto px-3.5 lg:flex-wrap lg:justify-center lg:overflow-visible lg:px-0">
              <Link href="/jelajahi" className="flex shrink-0 flex-col items-center gap-1.5">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand text-white lg:h-16 lg:w-16">
                  <CategoryIcon icon="grid" />
                </span>
                <span className="text-[11px] font-medium text-brand">{locale === "en" ? "All" : "Semua"}</span>
              </Link>
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/jelajahi?kategori=${c.slug}`}
                  className="flex shrink-0 flex-col items-center gap-1.5"
                >
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-paper-soft text-brand lg:h-16 lg:w-16">
                    <CategoryIcon icon={c.icon} />
                  </span>
                  <span className="w-16 text-center text-[11px] font-medium leading-tight text-soft clamp-2">
                    {catName(c)}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Sort rail */}
        <section className="mt-4 lg:px-8">
          <div className="wrap no-scrollbar flex items-center gap-2 overflow-x-auto px-3.5 lg:px-0">
            <button className="flex shrink-0 items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-xs font-semibold text-ink">
              <Filter size={14} /> {t.common.filter}
            </button>
            <span className="flex shrink-0 items-center gap-1 rounded-xl border border-brand bg-brand-50 px-3 py-2 text-xs font-semibold text-brand">
              {t.home.newest} <ChevronDown size={14} />
            </span>
            {sortPills.slice(1).map((p) => (
              <span key={p} className="shrink-0 rounded-xl border border-line px-3 py-2 text-xs font-medium text-soft">
                {p}
              </span>
            ))}
            <span className="ml-1 flex shrink-0 items-center gap-1 rounded-xl border border-line p-1.5">
              <LayoutGrid size={16} className="text-brand" />
              <List size={16} className="text-muted" />
            </span>
          </div>
        </section>

        {/* Promo special */}
        <section className="mt-5 px-3.5 lg:px-8">
          <div className="wrap">
            <div className="mb-2.5 flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-[15px] font-bold text-ink lg:text-[18px]">
                <Flame size={17} className="text-danger" /> {t.home.promoTitle}
              </h2>
              <Link href="/jelajahi" className="text-xs font-semibold text-brand-accent">
                {t.common.seeAll} ›
              </Link>
            </div>
            <div className="no-scrollbar -mx-3.5 flex gap-3 overflow-x-auto px-3.5 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">
              <PromoCard
                tone="rose"
                icon={<Flame size={16} className="text-rose-500" />}
                title={t.home.flashSale}
                desc={t.home.flashDesc}
                footer={<FlashCountdown />}
              />
              <PromoCard
                tone="sky"
                icon={<Globe2 size={16} className="text-sky-500" />}
                title={t.home.freeShip}
                desc={t.home.freeShipDesc}
                footer={<Gift size={26} className="text-sky-400" />}
              />
              <PromoCard
                tone="amber"
                icon={<Trophy size={16} className="text-amber-500" />}
                title={t.home.bestSeller}
                desc={t.home.bestSellerDesc}
                footer={<Trophy size={26} className="text-amber-400" />}
              />
            </div>
          </div>
        </section>

        {/* Recommendation grid */}
        <section className="mt-5 px-3.5 lg:px-8">
          <div className="wrap">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-[15px] font-bold text-ink lg:text-[18px]">
                <Flame size={17} className="text-danger" /> {t.home.recommend}
              </h2>
              <Link href="/jelajahi" className="text-xs font-semibold text-brand-accent">
                {t.common.seeAll} ›
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} soldLabel={t.common.perPcs} addToast={t.product.addedToCart} />
              ))}
            </div>
          </div>
        </section>
      </main>

      <BottomNav labels={t.nav} />
    </>
  );
}

function PromoCard({
  tone,
  icon,
  title,
  desc,
  footer,
}: {
  tone: "rose" | "sky" | "amber";
  icon: React.ReactNode;
  title: string;
  desc: string;
  footer: React.ReactNode;
}) {
  const bg = {
    rose: "bg-rose-50",
    sky: "bg-sky-50",
    amber: "bg-amber-50",
  }[tone];
  return (
    <div className={`flex w-[150px] shrink-0 flex-col justify-between rounded-2xl ${bg} p-3.5 lg:w-full lg:p-6`}>
      <div>
        <div className="flex items-center gap-1.5">{icon}</div>
        <h3 className="mt-1.5 text-[13px] font-extrabold leading-tight text-ink">{title}</h3>
        <p className="mt-0.5 text-[11px] text-soft">{desc}</p>
      </div>
      <div className="mt-3">{footer}</div>
    </div>
  );
}
