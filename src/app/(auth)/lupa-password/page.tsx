import { getT } from "@/lib/i18n";
import { AuthChrome } from "../auth-chrome";
import { ForgotForm } from "./forgot-form";

export default async function ForgotPage() {
  const { locale, t } = await getT();
  return (
    <>
      <AuthChrome locale={locale} tagline={t.common.tagline} compact />
      <div className="mt-6 text-center">
        <h1 className="text-[24px] font-bold text-ink">{t.auth.forgot}</h1>
        <p className="mx-auto mt-2 max-w-[330px] text-[14px] leading-relaxed text-soft">
          {t.auth.emailOrPhone}
        </p>
      </div>
      <ForgotForm emailPh={t.auth.emailPh} submit={t.auth.login} backLabel={t.auth.loginHere} />
    </>
  );
}
