"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth-guard";
import { createServiceClient } from "@/lib/supabase/server";

export async function addToCart(productId: string, qty = 1) {
  const user = await getCurrentUser();
  if (!user) return { success: false, message: "Silakan masuk dulu." };

  const s = createServiceClient();
  const { data: existing } = await s
    .from("cart_items")
    .select("id, quantity")
    .eq("user_id", user.id)
    .eq("product_id", productId)
    .maybeSingle();

  if (existing) {
    await s
      .from("cart_items")
      .update({ quantity: (existing.quantity as number) + qty, selected: true })
      .eq("id", existing.id);
  } else {
    await s.from("cart_items").insert({
      user_id: user.id,
      product_id: productId,
      quantity: qty,
      selected: true,
    });
  }

  revalidatePath("/", "layout");
  revalidatePath("/keranjang");
  return { success: true, message: "Ditambahkan ke keranjang" };
}

export async function updateCartQty(itemId: string, qty: number) {
  const user = await getCurrentUser();
  if (!user) return { success: false };
  const s = createServiceClient();
  if (qty <= 0) {
    await s.from("cart_items").delete().eq("id", itemId).eq("user_id", user.id);
  } else {
    await s.from("cart_items").update({ quantity: qty }).eq("id", itemId).eq("user_id", user.id);
  }
  revalidatePath("/keranjang");
  revalidatePath("/", "layout");
  return { success: true };
}

export async function removeCartItem(itemId: string) {
  const user = await getCurrentUser();
  if (!user) return { success: false };
  const s = createServiceClient();
  await s.from("cart_items").delete().eq("id", itemId).eq("user_id", user.id);
  revalidatePath("/keranjang");
  revalidatePath("/", "layout");
  return { success: true };
}

export async function setCartSelected(itemId: string, selected: boolean) {
  const user = await getCurrentUser();
  if (!user) return { success: false };
  const s = createServiceClient();
  await s.from("cart_items").update({ selected }).eq("id", itemId).eq("user_id", user.id);
  revalidatePath("/keranjang");
  return { success: true };
}

export async function setAllSelected(selected: boolean) {
  const user = await getCurrentUser();
  if (!user) return { success: false };
  const s = createServiceClient();
  await s.from("cart_items").update({ selected }).eq("user_id", user.id);
  revalidatePath("/keranjang");
  return { success: true };
}
