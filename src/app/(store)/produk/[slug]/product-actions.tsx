"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, Lock } from "lucide-react";
import { addToCart } from "@/features/cart/actions";
import { useToast } from "@/components/providers";

export function ProductActions({
  productId,
  addLabel,
  buyLabel,
  secureLabel,
  addToast,
}: {
  productId: string;
  addLabel: string;
  buyLabel: string;
  secureLabel: string;
  addToast: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [buying, startBuy] = useTransition();

  return (
    <div className="fixed-bar z-40 border-t border-line bg-white px-3.5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:max-w-[720px] lg:max-w-[1180px] lg:px-8 2xl:max-w-[1360px]">
      <div className="flex gap-3">
        <button
          onClick={() =>
            start(async () => {
              const r = await addToCart(productId);
              if (r.success) toast(addToast);
              else router.push("/login");
            })
          }
          disabled={pending}
          className="flex h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl border border-brand bg-white text-[14px] font-semibold text-brand active:scale-[0.98] disabled:opacity-60"
        >
          <ShoppingCart size={18} /> {addLabel}
        </button>
        <button
          onClick={() =>
            startBuy(async () => {
              const r = await addToCart(productId);
              if (r.success) router.push("/checkout");
              else router.push("/login");
            })
          }
          disabled={buying}
          className="flex h-[52px] flex-1 flex-col items-center justify-center rounded-2xl bg-brand text-white active:scale-[0.98] disabled:opacity-60"
        >
          <span className="text-[14px] font-bold leading-tight">{buyLabel}</span>
          <span className="flex items-center gap-1 text-[10px] text-white/80">
            <Lock size={10} /> {secureLabel}
          </span>
        </button>
      </div>
    </div>
  );
}
