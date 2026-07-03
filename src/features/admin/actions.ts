"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-guard";

async function setStoreStatus(storeId: string, status: "APPROVED" | "REJECTED") {
  const ctx = await requireAdmin();
  if (!ctx) return { success: false, message: "Tidak diizinkan." };
  await ctx.service.from("stores").update({ status }).eq("id", storeId);
  revalidatePath("/admin/toko");
  revalidatePath("/admin");
  return { success: true };
}

async function setProductStatus(productId: string, status: "APPROVED" | "REJECTED") {
  const ctx = await requireAdmin();
  if (!ctx) return { success: false, message: "Tidak diizinkan." };
  await ctx.service.from("products").update({ status }).eq("id", productId);
  revalidatePath("/admin/produk");
  revalidatePath("/admin");
  return { success: true };
}

export async function approveStore(id: string) {
  return setStoreStatus(id, "APPROVED");
}
export async function rejectStore(id: string) {
  return setStoreStatus(id, "REJECTED");
}
export async function approveProduct(id: string) {
  return setProductStatus(id, "APPROVED");
}
export async function rejectProduct(id: string) {
  return setProductStatus(id, "REJECTED");
}
