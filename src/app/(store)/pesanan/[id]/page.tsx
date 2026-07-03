import { redirect } from "next/navigation";
import { getT } from "@/lib/i18n";
import { requireUser } from "@/lib/auth-guard";
import { getOrderById, getProducts } from "@/lib/data";
import { OrderSuccessView } from "./order-success-view";
import { OrderCompletedView } from "./order-completed-view";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { locale, t } = await getT();
  const user = await requireUser("/login?redirect=/pesanan");
  const order = await getOrderById(id, user.id);
  if (!order) redirect("/pesanan");

  if (order.status === "COMPLETED") {
    const suggestions = await getProducts({ sort: "best", limit: 6 });
    return (
      <OrderCompletedView
        order={order}
        suggestions={suggestions}
        d={t}
        userName={user.fullName ?? "Sahabat"}
        locale={locale}
      />
    );
  }

  return <OrderSuccessView order={order} d={t} locale={locale} />;
}
