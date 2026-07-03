"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/providers";
import { registerStore } from "@/features/seller/actions";
import type { Dictionary } from "@/lib/i18n";

export function RegisterStoreForm({ d }: { d: Dictionary["seller"] }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [f, setF] = useState({ name: "", description: "", city: "", province: "" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF((s) => ({ ...s, [k]: e.target.value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    start(async () => {
      const r = await registerStore(f);
      if (r.success) {
        toast(r.message);
        router.push("/seller");
        router.refresh();
      } else setError(r.message);
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex items-center gap-3 rounded-2xl bg-brand-50 p-4">
        <Store size={22} className="text-brand" />
        <p className="text-[12.5px] leading-relaxed text-soft">{d.registerDesc}</p>
      </div>

      <Labeled label={d.storeName}>
        <input value={f.name} onChange={set("name")} placeholder={d.storeNamePh} required className="field" />
      </Labeled>
      <Labeled label={d.storeDesc}>
        <textarea value={f.description} onChange={set("description")} placeholder={d.storeDescPh} required rows={3} className="field resize-none" />
      </Labeled>
      <div className="grid grid-cols-2 gap-3">
        <Labeled label={d.city}>
          <input value={f.city} onChange={set("city")} placeholder={d.cityPh} required className="field" />
        </Labeled>
        <Labeled label={d.province}>
          <input value={f.province} onChange={set("province")} placeholder={d.provincePh} required className="field" />
        </Labeled>
      </div>

      {error && <p className="text-sm font-medium text-danger">{error}</p>}

      <Button type="submit" size="block" loading={pending}>{d.submit}</Button>

      <style>{`.field{width:100%;border:1px solid var(--color-line);border-radius:14px;padding:12px 14px;font-size:14px;outline:none;background:#fff}.field:focus{border-color:var(--color-brand)}`}</style>
    </form>
  );
}

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-[14px] font-semibold text-ink">{label}</label>
      {children}
    </div>
  );
}
