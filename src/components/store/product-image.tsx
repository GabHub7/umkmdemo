"use client";

import { useState } from "react";
import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Real photo with a neutral empty-state placeholder (never shows a broken image, no emoji). */
export function ProductImage({
  src,
  accent,
  alt,
  className,
  rounded,
  iconSize = 28,
}: {
  src?: string | null;
  accent?: string;
  alt: string;
  className?: string;
  rounded?: string;
  iconSize?: number;
}) {
  const [failed, setFailed] = useState(false);
  const showImg = src && !failed;

  return (
    <div
      className={cn("relative overflow-hidden flex items-center justify-center", rounded, className)}
      style={{ background: accent ?? "#eef1ee" }}
    >
      {showImg ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src!}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      ) : (
        <ImageIcon size={iconSize} strokeWidth={1.5} className="text-black/15" aria-hidden="true" />
      )}
    </div>
  );
}
