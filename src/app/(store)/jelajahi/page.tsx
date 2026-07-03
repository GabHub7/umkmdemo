import Link from "next/link";
import { ChevronDown, ChevronRight, LayoutGrid, List } from "lucide-react";
import { getT } from "@/lib/i18n";
import { getCurrentUser } from "@/lib/auth-guard";
import { getCategories, getProducts, getCartCount, type SortKey } from "@/lib/data";
import { StoreHeader } from "@/components/store/store-header";
import { BottomNav } from "@/components/store/bottom-nav";
import { CategoryIcon } from "@/components/store/category-icon";
import { ProductCard } from "@/components/store/product-card";
import { SearchBar } from "./search-bar";
import { RecentSearches } from "./recent-searches";

const POPULAR = ["Batik Tulis", "Kopi Arabica", "Tas Rotan", "Kerajinan Kayu", "Tenun"];

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string; q?: string; sort?: SortKey }>;
}) {
  const { locale, t } = await getT();
  const sp = await searchParams;
  const user = await getCurrentUser();

  const [categories, products, cartCount] = await Promise.all([
    getCategories(),
    getProducts({ categorySlug: sp.kategori, search: sp.q, sort: sp.sort ?? "newest" }),
    user ? getCartCount(user.id) : Promise.resolve(0),
  ]);

  const catName = (c: { name_id: string; name_en: string }) =>
    locale === "en" ? c.name_en : c.name_id;
  const active = sp.kategori;
  const buildHref = (over: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const merged = { kategori: sp.kategori, q: sp.q, sort: sp.sort, ...over };
    Object.entries(merged).forEach(([k, v]) => v && params.set(k, v));
    const s = params.toString();
    return `/jelajahi${s ? `?${s}` : ""}`;
  };

  const filterRows = [
    [t.explore.category, t.explore.allCategory],
    [t.explore.location, t.explore.allLocation],
    [t.explore.price, t.explore.allPrice],
    [t.explore.rating, t.explore.allRating],
    [t.explore.moreFilter, t.explore.moreFilterVal],
  ];
  const sortPills: [string, SortKey][] = [
    [t.home.newest, "newest"],
    [t.home.bestSelling, "best"],
    [t.home.priceLowHigh, "price_asc"],
    [t.home.priceHighLow, "price_desc"],
    [t.home.topRated, "rating"],
  ];
  const isSearching = !!sp.q || !!sp.kategori;

  return (
    <>
      <StoreHeader locale={locale} searchPlaceholder={t.common.search} cartCount={cartCount} navLabels={t.nav} />

      <main className="pb-24 lg:px-8 lg:pb-14">
        <div className="wrap px-3.5 pt-4 lg:px-0">
          <h1 className="text-[22px] font-extrabold text-ink lg:text-[26px]">{t.explore.title}</h1>
          <p className="mt-0.5 text-[13px] text-soft">{t.explore.subtitle}</p>
          <div className="mt-3 lg:max-w-xl">
            <SearchBar placeholder={t.common.search} cariLabel={t.common.cari} initial={sp.q} />
          </div>
        </div>

        {/* Popular */}
        <section className="mt-5 px-3.5 lg:px-0">
          <div className="wrap">
            <h2 className="mb-2 text-[15px] font-bold text-ink">{t.explore.popular}</h2>
            <div className="flex flex-wrap gap-2">
              {POPULAR.map((p) => (
                <Link
                  key={p}
                  href={`/jelajahi?q=${encodeURIComponent(p)}`}
                  className="rounded-xl border border-line bg-white px-3.5 py-2 text-[13px] font-medium text-soft"
                >
                  {p}
                </Link>
              ))}
              <span className="grid h-9 w-9 place-items-center rounded-xl border border-line text-muted">
                <ChevronDown size={16} />
              </span>
            </div>
          </div>
        </section>

        {!isSearching && <RecentSearches title={t.explore.recent} clearLabel={t.explore.clearAll} />}

        {/* Categories grid */}
        <section className="mt-6 px-3.5 lg:px-0">
          <div className="wrap">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-ink">{t.explore.categories}</h2>
              <Link href="/jelajahi" className="text-xs font-semibold text-brand-accent">
                {t.common.seeAll}
              </Link>
            </div>
            <div className="grid grid-cols-5 gap-y-4 sm:grid-cols-6 lg:grid-cols-10">
              <CategoryCell href="/jelajahi" active={!active} icon="grid" label={locale === "en" ? "All" : "Semua"} />
              {categories.map((c) => (
                <CategoryCell
                  key={c.id}
                  href={`/jelajahi?kategori=${c.slug}`}
                  active={active === c.slug}
                  icon={c.icon}
                  label={catName(c)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Filter list */}
        <section className="mt-6 px-3.5 lg:px-0">
          <div className="wrap">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-ink">{t.explore.filterProduct}</h2>
              <Link href="/jelajahi" className="text-xs font-semibold text-brand-accent">
                {t.common.reset}
              </Link>
            </div>
            <div className="rounded-2xl border border-line lg:max-w-2xl">
              {filterRows.map(([label, value], i) => (
                <div
                  key={label}
                  className={`flex items-center justify-between px-4 py-3.5 ${i < filterRows.length - 1 ? "border-b border-line-soft" : ""}`}
                >
                  <span className="text-[14px] font-medium text-ink">{label}</span>
                  <span className="flex items-center gap-1 text-[13px] text-soft">
                    {value} <ChevronRight size={15} className="text-muted" />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Sort */}
        <section className="mt-6 px-3.5 lg:px-0">
          <div className="wrap">
            <h2 className="mb-2 text-[15px] font-bold text-ink">{t.common.sort}</h2>
            <div className="no-scrollbar -mx-3.5 flex items-center gap-2 overflow-x-auto px-3.5 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
              {sortPills.map(([label, key]) => {
                const on = (sp.sort ?? "newest") === key;
                return (
                  <Link
                    key={key}
                    href={buildHref({ sort: key })}
                    className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold ${on ? "border-brand bg-brand-50 text-brand" : "border-line text-soft"}`}
                  >
                    {label}
                  </Link>
                );
              })}
              <span className="ml-1 flex shrink-0 items-center gap-1 rounded-xl border border-line p-1.5">
                <LayoutGrid size={16} className="text-brand" />
                <List size={16} className="text-muted" />
              </span>
            </div>
          </div>
        </section>

        {/* Results */}
        <section className="mt-6 px-3.5 lg:px-0">
          <div className="wrap">
            {products.length === 0 ? (
              <p className="py-10 text-center text-sm text-soft">{t.explore.empty}</p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} soldLabel={t.common.perPcs} addToast={t.product.addedToCart} />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <BottomNav labels={t.nav} />
    </>
  );
}

function CategoryCell({
  href,
  active,
  icon,
  label,
}: {
  href: string;
  active: boolean;
  icon: string;
  label: string;
}) {
  return (
    <Link href={href} className="flex flex-col items-center gap-1.5">
      <span
        className={`grid h-14 w-14 place-items-center rounded-full ${active ? "bg-brand text-white" : "bg-paper-soft text-brand"}`}
      >
        <CategoryIcon icon={icon} />
      </span>
      <span className={`w-16 text-center text-[11px] font-medium leading-tight clamp-2 ${active ? "text-brand" : "text-soft"}`}>
        {label}
      </span>
    </Link>
  );
}
