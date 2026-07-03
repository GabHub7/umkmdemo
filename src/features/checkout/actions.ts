"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth-guard";
import { createServiceClient } from "@/lib/supabase/server";
import { generateInvoiceNumber } from "@/lib/utils";

const FLAT_SHIPPING = 20000;

// Server-side source of truth for shipping cost by destination — mirrors the
// options shown in the checkout UI. Never trust a client-supplied amount
// directly; look it up here instead so it can't be tampered with.
const SHIPPING_BY_COUNTRY: Record<string, number> = {
  Indonesia: 20000,
  Singapore: 85000,
  Malaysia: 90000,
  Japan: 160000,
  Australia: 180000,
  "United States": 250000,
  Netherlands: 230000,
};

/** Creates an order from the user's *selected* cart items. */
export async function placeOrder(input: {
  voucherCode?: string;
  recipientName?: string;
  recipientPhone?: string;
  shippingAddress?: string;
  destinationCountry?: string;
}): Promise<{ success: boolean; orderId?: string; message?: string }> {
  const user = await getCurrentUser();
  if (!user) return { success: false, message: "Silakan masuk dulu." };

  const s = createServiceClient();

  const { data: rows } = await s
    .from("cart_items")
    .select("id, quantity, products(id, name, price, store_id, accent, images, stock)")
    .eq("user_id", user.id)
    .eq("selected", true);

  const items = (rows ?? []).filter((r) => r.products);
  if (items.length === 0) {
    return { success: false, message: "Tidak ada produk terpilih." };
  }

  let subtotal = 0;
  const orderItems = items.map((r) => {
    const p = r.products as unknown as {
      id: string;
      name: string;
      price: number;
      store_id: string;
      accent: string;
      images: string[];
    };
    const qty = r.quantity as number;
    const line = p.price * qty;
    subtotal += line;
    return {
      product_id: p.id,
      store_id: p.store_id,
      product_name: p.name,
      product_image: (p.images && p.images[0]) || null,
      product_accent: p.accent ?? "#eef1ee",
      price: p.price,
      quantity: qty,
      subtotal: line,
    };
  });

  // shipping cost is looked up server-side from the destination country —
  // never trust a client-supplied amount (that would let a request be
  // tampered with to under-report shipping cost).
  let discount = 0;
  let shipping = input.destinationCountry
    ? (SHIPPING_BY_COUNTRY[input.destinationCountry] ?? FLAT_SHIPPING)
    : FLAT_SHIPPING;
  if (input.voucherCode) {
    const { data: v } = await s
      .from("vouchers")
      .select("*")
      .eq("code", input.voucherCode.toUpperCase())
      .eq("active", true)
      .maybeSingle();
    if (v && subtotal >= (v.min_spend as number)) {
      if (v.type === "SHIPPING") shipping = 0;
      else if (v.type === "PERCENT") discount = Math.round((subtotal * (v.value as number)) / 100);
      else discount = v.value as number;
    }
  }

  // shipping address — fall back to the user's default address
  let recipientName = input.recipientName || user.fullName || "Penerima";
  let recipientPhone = input.recipientPhone || user.phone || "-";
  let shippingAddress = input.shippingAddress || "";
  if (!shippingAddress) {
    const { data: addr } = await s
      .from("addresses")
      .select("*")
      .eq("user_id", user.id)
      .order("is_default", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (addr) {
      recipientName = addr.recipient_name as string;
      recipientPhone = addr.phone as string;
      shippingAddress = `${addr.full_address}, ${addr.city} ${addr.postal_code ?? ""}`.trim();
    } else {
      shippingAddress = "Alamat belum diatur — lengkapi di menu Akun.";
    }
  }

  const total = Math.max(0, subtotal + shipping - discount);

  const { data: order, error } = await s
    .from("orders")
    .insert({
      invoice_number: generateInvoiceNumber(),
      user_id: user.id,
      status: "PENDING_PAYMENT",
      subtotal,
      shipping_cost: shipping,
      discount,
      total,
      recipient_name: recipientName,
      recipient_phone: recipientPhone,
      shipping_address: shippingAddress,
      note: input.destinationCountry ? `Tujuan: ${input.destinationCountry}` : null,
    })
    .select("id")
    .single();

  if (error || !order) {
    return { success: false, message: "Gagal membuat pesanan." };
  }

  await s.from("order_items").insert(orderItems.map((oi) => ({ ...oi, order_id: order.id })));

  // remove ordered items from cart
  await s
    .from("cart_items")
    .delete()
    .eq("user_id", user.id)
    .in(
      "id",
      items.map((r) => r.id as string)
    );

  revalidatePath("/", "layout");
  revalidatePath("/keranjang");
  revalidatePath("/pesanan");
  return { success: true, orderId: order.id as string };
}

/** Mock payment — marks the order paid & in processing, assigns a courier + resi. */
export async function payOrder(orderId: string) {
  const user = await getCurrentUser();
  if (!user) return { success: false };
  const s = createServiceClient();
  const resi = "JNE" + Math.floor(1000000000 + Math.random() * 8999999999);
  await s
    .from("orders")
    .update({
      status: "PROCESSING",
      paid_at: new Date().toISOString(),
      courier: "JNE Regular",
      tracking_number: resi,
    })
    .eq("id", orderId)
    .eq("user_id", user.id);

  // bump sold counts
  const { data: oitems } = await s
    .from("order_items")
    .select("product_id, quantity")
    .eq("order_id", orderId);
  for (const it of oitems ?? []) {
    const pid = (it as { product_id: string }).product_id;
    if (!pid) continue;
    const { data: p } = await s.from("products").select("sold_count, stock").eq("id", pid).maybeSingle();
    if (p) {
      await s
        .from("products")
        .update({
          sold_count: (p.sold_count as number) + (it as { quantity: number }).quantity,
          stock: Math.max(0, (p.stock as number) - (it as { quantity: number }).quantity),
        })
        .eq("id", pid);
    }
  }

  revalidatePath("/pesanan");
  revalidatePath(`/pesanan/${orderId}`);
  return { success: true };
}

export async function shipOrder(orderId: string) {
  const user = await getCurrentUser();
  if (!user) return { success: false };
  const s = createServiceClient();
  await s.from("orders").update({ status: "SHIPPED" }).eq("id", orderId).eq("user_id", user.id);
  revalidatePath(`/pesanan/${orderId}`);
  return { success: true };
}

export async function completeOrder(orderId: string, rating?: number, comment?: string) {
  const user = await getCurrentUser();
  if (!user) return { success: false };
  const s = createServiceClient();
  await s.from("orders").update({ status: "COMPLETED" }).eq("id", orderId).eq("user_id", user.id);
  if (rating) {
    await s.from("reviews").insert({ order_id: orderId, user_id: user.id, rating, comment });
    await s.from("users").update({ points: user.points + 50 }).eq("id", user.id);
  }
  revalidatePath("/pesanan");
  revalidatePath(`/pesanan/${orderId}`);
  return { success: true };
}
