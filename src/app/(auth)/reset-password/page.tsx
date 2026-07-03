import { getT } from "@/lib/i18n";
import { AuthChrome } from "../auth-chrome";
import { ResetPasswordForm } from "./reset-password-form";

export default async function ResetPasswordPage() {
  const { locale, t } = await getT();

  return (
    <>
      <AuthChrome locale={locale} tagline={t.common.tagline} compact />
      <div className="mt-6 text-center">
        <h1 className="text-[24px] font-bold text-ink">
          {locale === "en" ? "Set a new password" : "Buat Password Baru"}
        </h1>
        <p className="mx-auto mt-2 max-w-[330px] text-[14px] leading-relaxed text-soft">
          {locale === "en"
            ? "Enter a new password for your account below."
            : "Masukkan password baru untuk akun Anda di bawah ini."}
        </p>
      </div>
      <ResetPasswordForm locale={locale} />
    </>
  );
}
