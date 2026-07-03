import { redirect } from "next/navigation";
import { getT } from "@/lib/i18n";
import { requireUser, getMyStore } from "@/lib/auth-guard";
import { SellerHeader } from "../seller-header";
import { RegisterStoreForm } from "./register-store-form";

export default async function SellerRegisterPage() {
  const { t } = await getT();
  const user = await requireUser("/login?redirect=/seller/daftar");
  const store = await getMyStore(user.id);
  if (store) redirect("/seller");

  return (
    <>
      <SellerHeader title={t.seller.registerTitle} />
      <main className="px-3.5 py-4">
        <RegisterStoreForm d={t.seller} />
      </main>
    </>
  );
}
