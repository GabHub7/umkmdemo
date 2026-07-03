"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, Plus } from "lucide-react";
import { addToCart } from "@/features/cart/actions";
import { useToast } from "@/components/providers";
import { cn } from "@/lib/utils";

export function MiniAddButton({
  productId,
  toastMsg,
}: {
  productId: string;
  toastMsg: string;
}) {
  const [pending, start] = useTransition();
  const router = useRouter();
  const toast = useToast();

  return (
    <button
      aria-label="Tambah ke keranjang"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        start(async () => {
          const r = await addToCart(productId);
          if (r.success) toast(toastMsg);
          else {
            toast("Masuk dulu untuk belanja");
            router.push("/login");
          }
        });
      }}
      disabled={pending}
      className="grid h-9 w-9 place-items-center rounded-xl border border-brand-100 bg-brand-50 text-brand active:scale-95 disabled:opacity-50"
    >
      <Plus size={18} strokeWidth={2.5} />
    </button>
  );
}

export function WideAddButton({
  productId,
  label,
  toastMsg,
  className,
}: {
  productId: string;
  label: string;
  toastMsg: string;
  className?: string;
}) {
  const [pending, start] = useTransition();
  const router = useRouter();
  const toast = useToast();

  return (
    <button
      onClick={() => {
        start(async () => {
          const r = await addToCart(productId);
          if (r.success) toast(toastMsg);
          else router.push("/login");
        });
      }}
      disabled={pending}
      className={cn(
        "inline-flex h-[52px] items-center justify-center gap-2 rounded-2xl border border-brand bg-white text-[15px] font-semibold text-brand active:scale-[0.98] disabled:opacity-60",
        className
      )}
    >
      <ShoppingCart size={19} />
      {label}
    </button>
  );
}
