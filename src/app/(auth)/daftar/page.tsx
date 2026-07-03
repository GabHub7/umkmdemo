import { getT } from "@/lib/i18n";
import { AuthChrome } from "../auth-chrome";
import { RegisterForm } from "./register-form";

export default async function RegisterPage() {
  const { locale, t } = await getT();
  return (
    <>
      <AuthChrome locale={locale} tagline={t.common.tagline} compact />
      <div className="mt-5 text-center">
        <h1 className="text-[26px] font-bold text-ink">{t.auth.registerTitle}</h1>
        <p className="mx-auto mt-2 max-w-[340px] text-[14px] leading-relaxed text-soft">
          {t.auth.registerSubtitle}
        </p>
      </div>
      <RegisterForm d={t.auth} />
    </>
  );
}
