import Link from "next/link";
import { Clock, Globe2, Coffee, Layers, ShoppingBag, Package, type LucideIcon } from "lucide-react";
import { getT } from "@/lib/i18n";
import { BottomNav } from "@/components/store/bottom-nav";

const ARTICLES: { icon: LucideIcon; accent: string; tag: string; titleId: string; titleEn: string; min: number }[] = [
  { icon: Globe2, accent: "#e7efe6", tag: "Ekspor", titleId: "5 Langkah UMKM Tembus Pasar Global", titleEn: "5 Steps for MSMEs to Reach Global Markets", min: 5 },
  { icon: Coffee, accent: "#efe7df", tag: "Kopi", titleId: "Kisah Kopi Gayo Mendunia dari Dataran Tinggi Aceh", titleEn: "How Gayo Coffee Conquered the World", min: 4 },
  { icon: Layers, accent: "#ece9f1", tag: "Batik", titleId: "Merawat Batik Tulis agar Awet Bertahun-tahun", titleEn: "Caring for Hand-drawn Batik for Years", min: 3 },
  { icon: ShoppingBag, accent: "#f3ece0", tag: "Kerajinan", titleId: "Tren Anyaman Rotan di Pasar Eropa 2026", titleEn: "Rattan Weaving Trends in Europe 2026", min: 6 },
  { icon: Package, accent: "#e8f1ea", tag: "Tips", titleId: "Panduan Packing Aman untuk Pengiriman Internasional", titleEn: "Safe Packing Guide for International Shipping", min: 4 },
];

export default async function ArticlesPage() {
  const { locale, t } = await getT();
  const FeaturedIcon = ARTICLES[0].icon;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-white px-3.5 py-3.5">
        <h1 className="text-center text-[17px] font-bold text-ink">{t.nav.articles}</h1>
      </header>

      <main className="px-3.5 pb-24 pt-4">
        <p className="text-[13px] text-soft">{t.explore.subtitle}</p>

        {/* featured */}
        <Link href="/artikel" className="mt-3 block overflow-hidden rounded-2xl border border-line">
          <div className="hero-grad flex h-40 items-center justify-center">
            <FeaturedIcon size={48} strokeWidth={1.3} className="text-white/70" />
          </div>
          <div className="p-4">
            <span className="rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand">Ekspor</span>
            <h2 className="mt-2 text-[16px] font-bold leading-snug text-ink">
              {locale === "en" ? ARTICLES[0].titleEn : ARTICLES[0].titleId}
            </h2>
            <p className="mt-1.5 flex items-center gap-1 text-[11px] text-soft"><Clock size={12} /> {ARTICLES[0].min} min · PasariaID</p>
          </div>
        </Link>

        <div className="mt-4 space-y-3">
          {ARTICLES.slice(1).map((art, i) => {
            const Icon = art.icon;
            return (
              <Link key={i} href="/artikel" className="flex gap-3 rounded-2xl border border-line p-3">
                <span className="grid h-20 w-20 shrink-0 place-items-center rounded-xl" style={{ background: art.accent }}>
                  <Icon size={26} strokeWidth={1.4} className="text-black/35" />
                </span>
                <div className="flex flex-1 flex-col justify-center">
                  <span className="w-fit rounded bg-brand-50 px-1.5 py-0.5 text-[10px] font-bold text-brand">{art.tag}</span>
                  <h3 className="clamp-2 mt-1 text-[14px] font-semibold leading-snug text-ink">{locale === "en" ? art.titleEn : art.titleId}</h3>
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-soft"><Clock size={11} /> {art.min} min</p>
                </div>
              </Link>
            );
          })}
        </div>
      </main>

      <BottomNav labels={t.nav} />
    </>
  );
}
