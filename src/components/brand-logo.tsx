import { cn } from "@/lib/utils";

/** Builds a near-full circle arc that leaves a small gap centred on `gapDeg`. */
function ringArc(cx: number, cy: number, r: number, gapDeg: number, gapW: number) {
  const pt = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  };
  // major arc (large-arc=1, sweep=1) so it wraps around, skipping the gap
  return `M ${pt(gapDeg + gapW / 2)} A ${r} ${r} 0 1 1 ${pt(gapDeg - gapW / 2)}`;
}

/**
 * PasariaID interlocking-knot mark — two woven rings.
 * Each ring has a gap where the other passes over it, creating the over/under weave.
 */
export function BrandMark({
  size = 30,
  className,
  color = "var(--color-brand)",
  strokeWidth = 8,
}: {
  size?: number;
  className?: string;
  color?: string;
  strokeWidth?: number;
}) {
  const r = 23;
  const cy = 50;
  const gap = 26;
  // left ring: gap at its top-right crossing (right ring weaves over it there)
  const left = ringArc(37, cy, r, -57.5, gap);
  // right ring: gap at its bottom-left crossing (left ring weaves over it there)
  const right = ringArc(63, cy, r, 122.5, gap);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      role="img"
      aria-label="PasariaID"
    >
      <path d={left} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <path d={right} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </svg>
  );
}

export function BrandLogo({
  size = 30,
  textClass,
  className,
  color = "var(--color-brand)",
}: {
  size?: number;
  textClass?: string;
  className?: string;
  color?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <BrandMark size={size} color={color} />
      <span className={cn("font-bold tracking-tight", textClass)} style={{ color }}>
        PasariaID
      </span>
    </span>
  );
}
