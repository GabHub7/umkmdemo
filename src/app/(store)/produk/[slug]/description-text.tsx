"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export function DescriptionText({ text, more }: { text: string; more: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <p className={`text-[13.5px] leading-relaxed text-soft ${open ? "" : "clamp-3"}`}>{text}</p>
      <button onClick={() => setOpen((o) => !o)} className="mt-2 flex items-center gap-1 text-[13px] font-semibold text-brand-accent">
        {more} <ChevronDown size={15} className={open ? "rotate-180 transition" : "transition"} />
      </button>
    </div>
  );
}
