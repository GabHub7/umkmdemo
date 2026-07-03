"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";
import { useToast } from "@/components/providers";
import { approveStore, rejectStore, approveProduct, rejectProduct } from "@/features/admin/actions";

export function ApprovalButtons({
  id,
  kind,
  approveLabel,
  rejectLabel,
}: {
  id: string;
  kind: "store" | "product";
  approveLabel: string;
  rejectLabel: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();

  function run(action: "approve" | "reject") {
    start(async () => {
      if (kind === "store") action === "approve" ? await approveStore(id) : await rejectStore(id);
      else action === "approve" ? await approveProduct(id) : await rejectProduct(id);
      toast(action === "approve" ? approveLabel : rejectLabel);
      router.refresh();
    });
  }

  return (
    <div className="flex gap-2">
      <button onClick={() => run("reject")} disabled={pending} className="press flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border border-line text-[13px] font-semibold text-danger hover:bg-rose-50 active:scale-95 disabled:opacity-50">
        <X size={15} /> {rejectLabel}
      </button>
      <button onClick={() => run("approve")} disabled={pending} className="press flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-b from-brand-light to-brand text-[13px] font-semibold text-white shadow-[0_6px_16px_-8px_rgba(21,102,61,0.8)] hover:-translate-y-0.5 active:scale-95 disabled:opacity-50">
        <Check size={15} /> {approveLabel}
      </button>
    </div>
  );
}
