"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser, getMyStore } from "@/lib/auth-guard";
import { createServiceClient } from "@/lib/supabase/server";
import { storeSchema, productSchema } from "@/schemas";
import { slugify } from "@/lib/utils";

function rand() {
  return Math.random().toString(36).slice(2, 7);
}

export async function registerStore(raw: {
  name: string;
  description: string;
  city: string;
  province: string;
}) {
  const user = await getCurrentUser();
  if (!user) return { success: false, message: "Silakan masuk dulu." };

  const parsed = storeSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const s = createServiceClient();

  const existing = await getMyStore(user.id);
  if (existing) {
    return { success: false, message: "Anda sudah memiliki toko." };
  }

  const { error } = await s.from("stores").insert({
    owner_id: user.id,
    name: parsed.data.name,
    slug: slugify(parsed.data.name) + "-" + rand(),
    description: parsed.data.description,
    city: parsed.data.city,
    province: parsed.data.province,
    status: "PENDING",
  });

  if (error) return { success: false, message: "Gagal mendaftarkan toko." };

  // promote to SELLER role
  const { data: sellerRole } = await s.from("roles").select("id").eq("name", "SELLER").single();
  if (sellerRole) {
    await s.from("users").update({ role_id: sellerRole.id }).eq("id", user.id);
  }

  revalidatePath("/seller");
  revalidatePath("/akun");
  return { success: true, message: "Toko berhasil didaftarkan! Menunggu persetujuan admin." };
}

export async function createProduct(raw: {
  name: string;
  description: string;
  price: number;
  original_price?: number;
  stock: number;
  weight_gram: number;
  category_id: string;
  image_url: string;
  material?: string;
  size?: string;
}) {
  const user = await getCurrentUser();
  if (!user) return { success: false, message: "Silakan masuk dulu." };

  const store = await getMyStore(user.id);
  if (!store) return { success: false, message: "Daftarkan toko terlebih dahulu." };
  if (store.status !== "APPROVED") {
    return { success: false, message: "Toko Anda belum disetujui admin." };
  }

  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }
  const d = parsed.data;

  const s = createServiceClient();
  const { error } = await s.from("products").insert({
    store_id: store.id,
    category_id: d.category_id,
    slug: slugify(d.name) + "-" + rand(),
    name: d.name,
    description: d.description,
    price: d.price,
    original_price: d.original_price || null,
    stock: d.stock,
    weight_gram: d.weight_gram,
    material: d.material || null,
    size: d.size || null,
    images: d.image_url ? [d.image_url] : [],
    accent: "#eef1ee",
    status: "PENDING",
  });

  if (error) return { success: false, message: "Gagal menyimpan produk." };

  revalidatePath("/seller/produk");
  return { success: true, message: "Produk disimpan! Menunggu persetujuan admin." };
}
