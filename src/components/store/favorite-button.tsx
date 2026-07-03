"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

/** Cosmetic favorite toggle matching the reference design's mini product cards. */
export function FavoriteButton({ className }: { className?: string }) {
  const [on, setOn] = useState(false);
  return (
    <button
      aria-label="Favorit"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setOn((v) => !v);
      }}
      className={cn(
        "absolute right-2 top-2 z-10 grid h-7 w-7 place-items-center rounded-full bg-white/90 shadow-sm transition-transform active:scale-90",
        className
      )}
    >
      <Heart size={14} className={on ? "fill-danger text-danger" : "text-soft"} />
    </button>
  );
}
