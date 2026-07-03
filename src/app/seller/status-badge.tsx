import type { Dictionary } from "@/lib/i18n";

export function StatusBadge({
  status,
  d,
  kind = "store",
  inverse,
}: {
  status: "PENDING" | "APPROVED" | "REJECTED";
  d: Dictionary;
  kind?: "store" | "product";
  inverse?: boolean;
}) {
  const labels =
    kind === "product"
      ? { PENDING: d.seller.productPending, APPROVED: d.seller.productApproved, REJECTED: d.seller.productRejected }
      : { PENDING: d.admin.pending, APPROVED: d.admin.approved, REJECTED: d.admin.rejected };

  if (inverse) {
    return <span className="font-semibold text-white/90">{labels[status]}</span>;
  }

  const style = {
    PENDING: "bg-amber-50 text-amber-600",
    APPROVED: "bg-brand-50 text-brand",
    REJECTED: "bg-rose-50 text-danger",
  }[status];

  return (
    <span className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-bold ${style}`}>
      {labels[status]}
    </span>
  );
}
