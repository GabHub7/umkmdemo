"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Camera } from "lucide-react";

export function SearchBar({
  placeholder,
  cariLabel,
  initial,
}: {
  placeholder: string;
  cariLabel: string;
  initial?: string;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initial ?? "");

  function go(e: React.FormEvent) {
    e.preventDefault();
    const term = q.trim();
    if (!term) return;
    try {
      const prev: string[] = JSON.parse(localStorage.getItem("pasaria_recent") ?? "[]");
      const next = [term, ...prev.filter((x) => x !== term)].slice(0, 6);
      localStorage.setItem("pasaria_recent", JSON.stringify(next));
    } catch {}
    router.push(`/jelajahi?q=${encodeURIComponent(term)}`);
  }

  return (
    <form
      onSubmit={go}
      className="flex items-center gap-2 rounded-2xl border border-line bg-white px-4 h-[52px] focus-within:border-brand"
    >
      <Search size={19} className="text-muted" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        className="flex-1 bg-transparent text-[14px] outline-none placeholder:text-muted min-w-0"
      />
      <Camera size={19} className="text-muted" />
      <button type="submit" className="text-[14px] font-bold text-brand">
        {cariLabel}
      </button>
    </form>
  );
}
