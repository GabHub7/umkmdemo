import { createServiceClient } from "@/lib/supabase/server";
import type { Category, Product, Store, CartItem, Order } from "@/types";

const PRODUCT_SELECT =
  "id, store_id, category_id, slug, name, description, price, original_price, stock, weight_gram, material, size, images, emoji, accent, rating, rating_count, sold_count, is_featured, status, created_at, stores(id, name, slug, city, province, rating, rating_count, chat_response_rate, status), categories(id, slug, name_id, name_en, icon, sort_order)";

function mapProduct(row: Record<string, unknown>): Product {
  const storeRel = row.stores as Record<string, unknown> | null;
  const catRel = row.categories as Record<string, unknown> | null;
  return {
    id: row.id as string,
    store_id: row.store_id as string,
    category_id: (row.category_id as string | null) ?? null,
    slug: row.slug as string,
    name: row.name as string,
    description: (row.description as string | null) ?? null,
    price: row.price as number,
    original_price: (row.original_price as number | null) ?? null,
    stock: row.stock as number,
    weight_gram: row.weight_gram as number,
    material: (row.material as string | null) ?? null,
    size: (row.size as string | null) ?? null,
    images: (row.images as string[]) ?? [],
    accent: (row.accent as string) ?? "#eef1ee",
    rating: Number(row.rating ?? 5),
    rating_count: (row.rating_count as number) ?? 0,
    sold_count: (row.sold_count as number) ?? 0,
    is_featured: Boolean(row.is_featured),
    status: row.status as Product["status"],
    created_at: row.created_at as string,
    store: storeRel
      ? ({
          id: storeRel.id,
          name: storeRel.name,
          slug: storeRel.slug,
          city: storeRel.city,
          province: storeRel.province,
          rating: Number(storeRel.rating ?? 5),
          rating_count: storeRel.rating_count,
          chat_response_rate: storeRel.chat_response_rate,
          status: storeRel.status,
        } as Store)
      : undefined,
    category: catRel ? (catRel as unknown as Category) : undefined,
  } as Product & { accent: string };
}

export async function getCategories(): Promise<Category[]> {
  const s = createServiceClient();
  const { data } = await s.from("categories").select("*").order("sort_order");
  return (data as Category[]) ?? [];
}

export type SortKey = "newest" | "best" | "price_asc" | "price_desc" | "rating";

export async function getProducts(opts?: {
  categorySlug?: string;
  search?: string;
  sort?: SortKey;
  featured?: boolean;
  limit?: number;
}): Promise<Product[]> {
  const s = createServiceClient();
  let q = s.from("products").select(PRODUCT_SELECT).eq("status", "APPROVED");

  if (opts?.featured) q = q.eq("is_featured", true);
  if (opts?.search) q = q.ilike("name", `%${opts.search}%`);
  if (opts?.categorySlug && opts.categorySlug !== "semua") {
    const { data: cat } = await s
      .from("categories")
      .select("id")
      .eq("slug", opts.categorySlug)
      .maybeSingle();
    if (cat?.id) q = q.eq("category_id", cat.id);
  }

  switch (opts?.sort) {
    case "price_asc":
      q = q.order("price", { ascending: true });
      break;
    case "price_desc":
      q = q.order("price", { ascending: false });
      break;
    case "rating":
      q = q.order("rating", { ascending: false });
      break;
    case "best":
      q = q.order("sold_count", { ascending: false });
      break;
    default:
      q = q.order("created_at", { ascending: false });
  }

  if (opts?.limit) q = q.limit(opts.limit);
  const { data } = await q;
  return (data ?? []).map((r) => mapProduct(r as Record<string, unknown>));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const s = createServiceClient();
  const { data } = await s
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("slug", slug)
    .maybeSingle();
  if (!data) return null;
  return mapProduct(data as Record<string, unknown>);
}

export async function getCart(userId: string): Promise<CartItem[]> {
  const s = createServiceClient();
  const { data } = await s
    .from("cart_items")
    .select(`id, product_id, quantity, selected, products(${PRODUCT_SELECT})`)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return (data ?? []).map((row) => {
    const r = row as Record<string, unknown>;
    return {
      id: r.id as string,
      product_id: r.product_id as string,
      quantity: r.quantity as number,
      selected: Boolean(r.selected),
      product: mapProduct(r.products as Record<string, unknown>),
    };
  });
}

export async function getCartCount(userId: string): Promise<number> {
  const s = createServiceClient();
  const { data } = await s.from("cart_items").select("quantity").eq("user_id", userId);
  return (data ?? []).reduce((n, r) => n + ((r as { quantity: number }).quantity ?? 0), 0);
}

export async function getOrders(userId: string): Promise<Order[]> {
  const s = createServiceClient();
  const { data } = await s
    .from("orders")
    .select("*, items:order_items(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return (data as unknown as Order[]) ?? [];
}

export async function getOrderById(id: string, userId: string): Promise<Order | null> {
  const s = createServiceClient();
  const { data } = await s
    .from("orders")
    .select("*, items:order_items(*)")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();
  return (data as unknown as Order) ?? null;
}

export async function getVouchers() {
  const s = createServiceClient();
  const { data } = await s.from("vouchers").select("*").eq("active", true);
  return data ?? [];
}

export async function getStoreBySlug(slug: string): Promise<Store | null> {
  const s = createServiceClient();
  const { data } = await s.from("stores").select("*").eq("slug", slug).maybeSingle();
  return (data as Store) ?? null;
}

// ---------- seller ----------
export async function getStoreProducts(storeId: string): Promise<Product[]> {
  const s = createServiceClient();
  const { data } = await s
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("store_id", storeId)
    .order("created_at", { ascending: false });
  return (data ?? []).map((r) => mapProduct(r as Record<string, unknown>));
}

export async function getSellerStats(storeId: string) {
  const s = createServiceClient();
  const [{ count: total }, { count: pending }, { data: orderItems }] = await Promise.all([
    s.from("products").select("id", { count: "exact", head: true }).eq("store_id", storeId),
    s
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("store_id", storeId)
      .eq("status", "PENDING"),
    s.from("order_items").select("subtotal, quantity").eq("store_id", storeId),
  ]);
  const revenue = (orderItems ?? []).reduce(
    (n, r) => n + ((r as { subtotal: number }).subtotal ?? 0),
    0
  );
  const orders = (orderItems ?? []).length;
  return { total: total ?? 0, pending: pending ?? 0, orders, revenue };
}

// ---------- admin ----------
export async function getPendingStores() {
  const s = createServiceClient();
  const { data } = await s
    .from("stores")
    .select("*, users(full_name, email)")
    .eq("status", "PENDING")
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getPendingProducts() {
  const s = createServiceClient();
  const { data } = await s
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("status", "PENDING")
    .order("created_at", { ascending: false });
  return (data ?? []).map((r) => mapProduct(r as Record<string, unknown>));
}

export async function getAllOrders() {
  const s = createServiceClient();
  const { data } = await s
    .from("orders")
    .select("*, users(full_name, email), items:order_items(id)")
    .order("created_at", { ascending: false })
    .limit(100);
  return data ?? [];
}

export async function getAdminStats() {
  const s = createServiceClient();
  const [stores, products, users, orders] = await Promise.all([
    s.from("stores").select("id", { count: "exact", head: true }).eq("status", "PENDING"),
    s.from("products").select("id", { count: "exact", head: true }).eq("status", "PENDING"),
    s.from("users").select("id", { count: "exact", head: true }),
    s.from("orders").select("total"),
  ]);
  const revenue = (orders.data ?? []).reduce(
    (n, r) => n + ((r as { total: number }).total ?? 0),
    0
  );
  return {
    pendingStores: stores.count ?? 0,
    pendingProducts: products.count ?? 0,
    totalUsers: users.count ?? 0,
    revenue,
  };
}
