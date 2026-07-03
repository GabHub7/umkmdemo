"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, X } from "lucide-react";

export function RecentSearches({ title, clearLabel }: { title: string; clearLabel: string }) {
  const router = useRouter();
  const [items, setItems] = useState<string[]>([]);

  useEffect(() => {
    try {
      const stored: string[] = JSON.parse(localStorage.getItem("pasaria_recent") ?? "[]");
      if (stored.length === 0) {
        const seed = ["Batik Tulis Pekalongan", "Kopi Luwak Arabica Gayo", "Tas Anyaman Rotan Bali"];
        setItems(seed);
      } else setItems(stored);
    } catch {}
  }, []);

  function remove(term: string) {
    const next = items.filter((x) => x !== term);
    setItems(next);
    localStorage.setItem("pasaria_recent", JSON.stringify(next));
  }
  function clearAll() {
    setItems([]);
    localStorage.setItem("pasaria_recent", "[]");
  }

  if (items.length === 0) return null;

  return (
    <section className="mt-5 px-3.5">
      <div className="mb-1 flex items-center justify-between">
        <h2 className="text-[15px] font-bold text-ink">{title}</h2>
        <button onClick={clearAll} className="text-xs font-semibold text-brand-accent">
          {clearLabel}
        </button>
      </div>
      <ul>
        {items.map((it) => (
          <li key={it} className="flex items-center gap-3 border-b border-line-soft py-3">
            <Clock size={17} className="text-muted" />
            <button
              onClick={() => router.push(`/jelajahi?q=${encodeURIComponent(it)}`)}
              className="flex-1 text-left text-[14px] text-ink"
            >
              {it}
            </button>
            <button onClick={() => remove(it)} className="text-muted">
              <X size={17} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
