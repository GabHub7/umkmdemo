import {
  LayoutGrid,
  Shirt,
  Palette,
  Coffee,
  Leaf,
  Package,
  Lamp,
  Watch,
  Layers,
  Utensils,
  type LucideIcon,
} from "lucide-react";

const MAP: Record<string, LucideIcon> = {
  grid: LayoutGrid,
  shirt: Shirt,
  palette: Palette,
  coffee: Coffee,
  leaf: Leaf,
  package: Package,
  lamp: Lamp,
  watch: Watch,
  layers: Layers,
  utensils: Utensils,
};

export function CategoryIcon({
  icon,
  size = 22,
  className,
}: {
  icon: string;
  size?: number;
  className?: string;
}) {
  const Icon = MAP[icon] ?? Package;
  return <Icon size={size} className={className} strokeWidth={2} />;
}
