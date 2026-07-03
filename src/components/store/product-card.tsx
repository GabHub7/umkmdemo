import Link from "next/link";
import { Star, MapPin } from "lucide-react";
import type { Product } from "@/types";
import { formatRupiah, discountPercent } from "@/lib/utils";
import { ProductImage } from "./product-image";
import { MiniAddButton } from "./add-to-cart-button";
import { FavoriteButton } from "./favorite-button";

export function ProductCard({
  product,
  soldLabel,
  addToast,
}: {
  product: Product;
  soldLabel: string;
  addToast: string;
}) {
  const disc = discountPercent(product.price, product.original_price);
  return (
    <Link
      href={`/produk/${product.slug}`}
      className="lift group flex flex-col overflow-hidden rounded-2xl border border-line bg-white"
    >
      <div className="relative">
        <ProductImage
          src={product.images?.[0]}
          accent={product.accent}
          alt={product.name}
          className="aspect-square w-full"
        />
        {disc && (
          <span className="absolute left-2 top-2 rounded-md bg-danger px-1.5 py-0.5 text-[11px] font-bold text-white">
            -{disc}%
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-2.5">
        <h3 className="clamp-2 text-[13px] font-medium leading-snug text-ink min-h-[34px]">
          {product.name}
        </h3>
        <div className="mt-1 text-[15px] font-bold text-brand">
          {formatRupiah(product.price)}
        </div>
        <div className="mt-1 flex items-center gap-1 text-[11px] text-soft">
          <Star size={12} className="fill-gold text-gold" />
          <span className="font-semibold text-ink">{product.rating.toFixed(1)}</span>
          <span className="text-muted">|</span>
          <span>
            {product.sold_count} {soldLabel}
          </span>
        </div>
        <div className="mt-1.5 flex items-end justify-between">
          {product.store?.city ? (
            <span className="flex items-center gap-0.5 text-[11px] text-muted">
              <MapPin size={11} /> {product.store.city}
            </span>
          ) : (
            <span />
          )}
          <MiniAddButton productId={product.id} toastMsg={addToast} />
        </div>
      </div>
    </Link>
  );
}

/** Compact card used in horizontal "you may like" rails (heart, no add btn). */
export function ProductCardMini({
  product,
  soldLabel,
}: {
  product: Product;
  soldLabel: string;
}) {
  return (
    <Link
      href={`/produk/${product.slug}`}
      className="lift group flex w-[150px] shrink-0 flex-col overflow-hidden rounded-2xl border border-line bg-white"
    >
      <div className="relative">
        <ProductImage
          src={product.images?.[0]}
          accent={product.accent}
          alt={product.name}
          className="aspect-square w-full"
        />
        <FavoriteButton />
      </div>
      <div className="p-2.5">
        <h3 className="clamp-2 text-[12.5px] font-medium leading-snug text-ink min-h-[32px]">
          {product.name}
        </h3>
        <div className="mt-1 text-sm font-bold text-brand">{formatRupiah(product.price)}</div>
        <div className="mt-1 flex items-center gap-1 text-[11px] text-soft">
          <Star size={11} className="fill-gold text-gold" />
          <span className="font-semibold text-ink">{product.rating.toFixed(1)}</span>
          <span className="text-muted">|</span>
          <span>
            {product.sold_count} {soldLabel}
          </span>
        </div>
      </div>
    </Link>
  );
}
