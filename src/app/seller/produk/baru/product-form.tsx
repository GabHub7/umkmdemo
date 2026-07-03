"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/providers";
import { createProduct } from "@/features/seller/actions";
import type { Dictionary } from "@/lib/i18n";

type Cat = { id: string; name_id: string; name_en: string };

export function ProductForm({ d, categories, locale }: { d: Dictionary["seller"]; categories: Cat[]; locale: string }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [f, setF] = useState({
    name: "",
    description: "",
    price: "",
    original_price: "",
    stock: "",
    weight_gram: "",
    category_id: categories[0]?.id ?? "",
    image_url: "",
    material: "",
    size: "",
  });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF((s) => ({ ...s, [k]: e.target.value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    start(async () => {
      const r = await createProduct({
        name: f.name,
        description: f.description,
        price: Number(f.price),
        original_price: f.original_price ? Number(f.original_price) : undefined,
        stock: Number(f.stock),
        weight_gram: Number(f.weight_gram),
        category_id: f.category_id,
        image_url: f.image_url || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=70",
        material: f.material,
        size: f.size,
      });
      if (r.success) {
        toast(r.message);
        router.push("/seller/produk");
        router.refresh();
      } else setError(r.message);
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <L label={d.productName}><input value={f.name} onChange={set("name")} placeholder={d.productNamePh} required className="field" /></L>
      <L label={d.productDesc}><textarea value={f.description} onChange={set("description")} rows={3} required className="field resize-none" /></L>
      <div className="grid grid-cols-2 gap-3">
        <L label={d.priceLabel}><input value={f.price} onChange={set("price")} inputMode="numeric" required className="field" /></L>
        <L label={d.originalPrice}><input value={f.original_price} onChange={set("original_price")} inputMode="numeric" className="field" /></L>
        <L label={d.stockLabel}><input value={f.stock} onChange={set("stock")} inputMode="numeric" required className="field" /></L>
        <L label={d.weightLabel}><input value={f.weight_gram} onChange={set("weight_gram")} inputMode="numeric" required className="field" /></L>
      </div>
      <L label={d.categoryLabel}>
        <select value={f.category_id} onChange={set("category_id")} className="field">
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{locale === "en" ? c.name_en : c.name_id}</option>
          ))}
        </select>
      </L>
      <div className="grid grid-cols-2 gap-3">
        <L label={d.materialLabel}><input value={f.material} onChange={set("material")} className="field" /></L>
        <L label={d.sizeLabel}><input value={f.size} onChange={set("size")} className="field" /></L>
      </div>
      <L label={d.imageUrl}><input value={f.image_url} onChange={set("image_url")} placeholder={d.imageUrlPh} className="field" /></L>

      {error && <p className="text-sm font-medium text-danger">{error}</p>}

      <Button type="submit" size="block" loading={pending}>{d.saveProduct}</Button>
      <p className="text-center text-[11px] text-soft">{d.productPending} setelah dikirim.</p>

      <style>{`.field{width:100%;border:1px solid var(--color-line);border-radius:14px;padding:12px 14px;font-size:14px;outline:none;background:#fff}.field:focus{border-color:var(--color-brand)}`}</style>
    </form>
  );
}

function L({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-[13.5px] font-semibold text-ink">{label}</label>
      {children}
    </div>
  );
}
