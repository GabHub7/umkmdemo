import { getT } from "@/lib/i18n";
import { AuthChrome } from "../auth-chrome";
import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const { locale, t } = await getT();
  const sp = await searchParams;

  return (
    <>
      <AuthChrome locale={locale} tagline={t.common.tagline} />
      <div className="mt-7 text-center">
        <h1 className="text-[26px] font-bold text-ink">{t.auth.loginTitle}</h1>
        <p className="mx-auto mt-2 max-w-[330px] text-[14px] leading-relaxed text-soft">
          {t.auth.loginSubtitle}
        </p>
      </div>
      <LoginForm d={t.auth} redirect={sp.redirect ?? "/"} />
    </>
  );
}
