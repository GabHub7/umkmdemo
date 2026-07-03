import { redirect } from "next/navigation";
import { getT } from "@/lib/i18n";
import { requireUser, getMyStore } from "@/lib/auth-guard";
import { getCategories } from "@/lib/data";
import { SellerHeader } from "../../seller-header";
import { ProductForm } from "./product-form";

export default async function NewProductPage() {
  const { locale, t } = await getT();
  const user = await requireUser("/login?redirect=/seller/produk/baru");
  const store = await getMyStore(user.id);
  if (!store) redirect("/seller/daftar");
  if (store.status !== "APPROVED") redirect("/seller");

  const categories = await getCategories();

  return (
    <>
      <SellerHeader title={t.seller.addProduct} back="/seller/produk" />
      <main className="px-3.5 py-4">
        <ProductForm d={t.seller} categories={categories} locale={locale} />
      </main>
    </>
  );
}
