import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Star,
  Share2,
  Heart,
  ShieldCheck,
  Truck,
  Globe2,
  Scale,
  Layers,
  Ruler,
  Tag,
  ChevronRight,
  MessageCircle,
} from "lucide-react";
import { getT } from "@/lib/i18n";
import { getCurrentUser } from "@/lib/auth-guard";
import { getProductBySlug, getCartCount } from "@/lib/data";
import { formatRupiah, formatCompact, discountPercent } from "@/lib/utils";
import { CartIcon } from "@/components/store/store-header";
import { ProductImage } from "@/components/store/product-image";
import { CategoryIcon } from "@/components/store/category-icon";
import { BrandMark } from "@/components/brand-logo";
import { ProductActions } from "./product-actions";
import { DescriptionText } from "./description-text";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { locale, t } = await getT();
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const user = await getCurrentUser();
  const cartCount = user ? await getCartCount(user.id) : 0;
  const disc = discountPercent(product.price, product.original_price);
  const store = product.store;
  const catName = product.category
    ? locale === "en"
      ? product.category.name_en
      : product.category.name_id
    : "";

  const specs = [
    { icon: Scale, label: t.product.weight, value: `${product.weight_gram} gram` },
    { icon: Layers, label: t.product.material, value: product.material ?? "-" },
    { icon: Ruler, label: t.product.size, value: product.size ?? "-" },
    { icon: Tag, label: t.product.category, value: catName },
  ];

  return (
    <>
      {/* header */}
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-white px-3.5 py-2.5 lg:px-8">
        <Link href="/" className="grid h-9 w-9 place-items-center rounded-full hover:bg-paper-soft lg:hidden" aria-label="Kembali">
          <ArrowLeft size={21} />
        </Link>
        <Link href="/" className="mr-auto">
          <BrandMark size={24} />
        </Link>
        <CartIcon count={cartCount} />
        <Link href="/akun" className="text-soft"><MessageCircle size={20} /></Link>
        <button className="text-soft"><Share2 size={20} /></button>
        <button className="text-soft"><Heart size={20} /></button>
      </header>

      <main className="pb-28 lg:px-8 lg:pb-16 lg:pt-6">
        <div className="lg:flex lg:items-start lg:gap-10">
          {/* ---------- gallery column ---------- */}
          <div className="lg:sticky lg:top-24 lg:w-[440px] lg:shrink-0">
            <div className="relative">
              <ProductImage
                src={product.images?.[0]}
                accent={product.accent}
                alt={product.name}
                className="aspect-square w-full lg:rounded-2xl"
                iconSize={56}
              />
              {disc && (
                <span className="absolute left-3 top-3 rounded-lg bg-danger px-2 py-1 text-xs font-bold text-white">
                  -{disc}%
                </span>
              )}
              <span className="absolute right-3 top-3 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-semibold text-ink">
                {t.common.stock}: {product.stock} pcs
              </span>
              <span className="absolute bottom-3 left-3 rounded-md bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white">
                1/6
              </span>
            </div>

            {/* thumbnails */}
            <div className="no-scrollbar flex gap-2 overflow-x-auto px-3.5 py-3 lg:px-0">
              {[0, 1, 2, 3, 4].map((i) => (
                <ProductImage
                  key={i}
                  src={product.images?.[0]}
                  accent={product.accent}
                  alt=""
                  className={`h-16 w-16 shrink-0 rounded-xl border ${i === 0 ? "border-brand" : "border-line"}`}
                />
              ))}
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-xl border border-line text-center text-[11px] font-medium text-soft">
                {t.product.seeAllPhotos}
              </span>
            </div>
          </div>

          {/* ---------- info column ---------- */}
          <div className="lg:min-w-0 lg:flex-1">
            <div className="px-3.5 lg:px-0">
              <h1 className="text-[19px] font-bold leading-snug text-ink lg:text-[24px]">{product.name}</h1>
              <div className="mt-2 flex items-center gap-2 text-[13px]">
                {catName && <span className="rounded-md bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand">{catName}</span>}
                {store?.city && <span className="text-soft">Dari {store.city}, {store.province}</span>}
              </div>
              <div className="mt-2 flex items-center gap-2 text-[13px] text-soft">
                <Star size={15} className="fill-gold text-gold" />
                <span className="font-bold text-ink">{product.rating.toFixed(1)}</span>
                <span className="text-muted">|</span>
                <span>{product.rating_count} {t.product.reviews}</span>
                <span className="text-muted">|</span>
                <span>{t.product.sold} {product.sold_count}+</span>
              </div>
              <div className="mt-3 flex items-center gap-2.5">
                <span className="text-[26px] font-extrabold text-brand lg:text-[32px]">{formatRupiah(product.price)}</span>
                {product.original_price && (
                  <span className="text-sm text-muted line-through">{formatRupiah(product.original_price)}</span>
                )}
                {disc && <span className="rounded bg-rose-50 px-1.5 py-0.5 text-xs font-bold text-danger">-{disc}%</span>}
              </div>
            </div>

            {/* trust badges */}
            <div className="mx-3.5 mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-brand-50 p-3 lg:mx-0">
              <Trust icon={<ShieldCheck size={18} className="text-brand" />} title={t.product.localProduct} desc={t.product.localDesc} />
              <Trust icon={<Truck size={18} className="text-brand" />} title={t.product.freeShip} desc={t.product.freeShipDesc} />
              <Trust icon={<Globe2 size={18} className="text-brand" />} title={t.product.intlShip} desc={t.product.intlShipDesc} />
            </div>

            {/* specs */}
            <div className="mt-4 px-3.5 lg:px-0">
              {specs.map((s, i) => {
                const Icon = s.icon;
                return (
                  <div key={s.label} className={`flex items-center gap-3 py-3 ${i < specs.length - 1 ? "border-b border-line-soft" : ""}`}>
                    <Icon size={18} className="text-muted" />
                    <span className="w-24 text-[13px] text-soft">{s.label}</span>
                    <span className="flex-1 text-[13.5px] font-medium text-ink">{s.value}</span>
                    <ChevronRight size={16} className="text-muted" />
                  </div>
                );
              })}
            </div>

            {/* store card */}
            {store && (
              <div className="mx-3.5 mt-3 flex items-center gap-3 rounded-2xl border border-line p-3.5 lg:mx-0">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand">
                  <CategoryIcon icon="palette" size={22} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-ink">{store.name}</p>
                  <p className="text-xs text-soft">{store.city}, {store.province}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] text-soft">
                    <Star size={11} className="fill-gold text-gold" />
                    <span className="font-semibold text-ink">{store.rating.toFixed(1)}</span>
                    <span className="text-muted">|</span> {formatCompact(store.rating_count)} {t.product.reviews}
                    <span className="text-muted">|</span> {store.chat_response_rate}% {t.product.chatReplied}
                  </p>
                </div>
                <Link href={`/jelajahi`} className="rounded-xl border border-brand px-3 py-2 text-xs font-semibold text-brand">
                  {t.product.viewStore}
                </Link>
              </div>
            )}

            {/* description */}
            <div className="mt-5 px-3.5 lg:px-0">
              <h2 className="mb-2 text-[16px] font-bold text-ink">{t.product.description}</h2>
              <DescriptionText text={product.description ?? ""} more={t.product.readMore} />
            </div>
          </div>
        </div>
      </main>

      <ProductActions
        productId={product.id}
        addLabel={t.product.addToCart}
        buyLabel={t.product.buyNow}
        secureLabel={t.common.secure}
        addToast={t.product.addedToCart}
      />
    </>
  );
}

function Trust({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      {icon}
      <p className="text-[11px] font-bold leading-tight text-ink">{title}</p>
      <p className="text-[10px] leading-tight text-soft">{desc}</p>
    </div>
  );
}
