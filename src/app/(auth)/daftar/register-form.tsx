"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, Mail, Smartphone, Lock, Eye, EyeOff } from "lucide-react";
import { Field, FieldLabel } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SocialButtons } from "../social-buttons";
import { registerAction } from "@/features/auth/actions";
import type { Dictionary } from "@/lib/i18n";

export function RegisterForm({ d }: { d: Dictionary["auth"] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [show, setShow] = useState(false);
  const [show2, setShow2] = useState(false);
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    confirm_password: "",
  });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    start(async () => {
      const r = await registerAction({ ...form, agree });
      if (r.success) {
        router.push("/");
        router.refresh();
      } else {
        setErrors(r.errors ?? { _: r.message });
      }
    });
  }

  return (
    <form onSubmit={submit} className="mt-5">
      <div className="space-y-4">
        <div>
          <FieldLabel>{d.fullName}</FieldLabel>
          <Field icon={<User size={19} />} placeholder={d.fullNamePh} value={form.full_name} onChange={set("full_name")} required />
        </div>
        <div>
          <FieldLabel>{d.email}</FieldLabel>
          <Field icon={<Mail size={19} />} type="email" inputMode="email" autoCapitalize="none" placeholder={d.emailPh} value={form.email} onChange={set("email")} invalid={!!errors.email} required />
          {errors.email && <p className="mt-1 text-xs text-danger">{errors.email}</p>}
        </div>
        <div>
          <FieldLabel>{d.phone}</FieldLabel>
          <div className="flex items-center gap-2 rounded-2xl border border-line bg-white px-3 h-[54px] focus-within:border-brand">
            <Smartphone size={19} className="text-muted" />
            <span className="flex items-center gap-1.5 border-r border-line pr-2 text-[15px] font-semibold text-ink">
              <span className="rounded bg-paper-soft px-1 py-0.5 text-[10px] font-bold text-soft">ID</span> +62
            </span>
            <input
              className="flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted min-w-0"
              inputMode="tel"
              placeholder={d.phonePh}
              value={form.phone}
              onChange={set("phone")}
              required
            />
          </div>
        </div>
        <div>
          <FieldLabel>{d.password}</FieldLabel>
          <Field
            icon={<Lock size={19} />}
            type={show ? "text" : "password"}
            placeholder={d.createPassword}
            value={form.password}
            onChange={set("password")}
            invalid={!!errors.password}
            required
            trailing={
              <button type="button" onClick={() => setShow((s) => !s)} className="text-muted">
                {show ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            }
          />
          <p className="mt-1.5 text-xs text-muted">{d.passwordHint}</p>
        </div>
        <div>
          <FieldLabel>{d.confirmPassword}</FieldLabel>
          <Field
            icon={<Lock size={19} />}
            type={show2 ? "text" : "password"}
            placeholder={d.repeatPassword}
            value={form.confirm_password}
            onChange={set("confirm_password")}
            invalid={!!errors.confirm_password}
            required
            trailing={
              <button type="button" onClick={() => setShow2((s) => !s)} className="text-muted">
                {show2 ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            }
          />
          {errors.confirm_password && <p className="mt-1 text-xs text-danger">{errors.confirm_password}</p>}
        </div>
      </div>

      <label className="mt-4 flex items-start gap-2.5 text-[13px] leading-relaxed text-soft">
        <input
          type="checkbox"
          checked={agree}
          onChange={(e) => setAgree(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-brand)]"
        />
        <span>
          {d.agree} <span className="font-semibold text-brand-accent">{d.terms}</span> {d.and}{" "}
          <span className="font-semibold text-brand-accent">{d.privacy}</span> PasariaID
        </span>
      </label>

      {(errors._ || errors.agree) && (
        <p className="mt-3 text-sm font-medium text-danger">{errors._ ?? errors.agree}</p>
      )}

      <Button type="submit" size="block" loading={pending} className="mt-5">
        {d.register}
      </Button>

      <SocialButtons divider={d.orRegisterWith} google={d.registerGoogle} apple={d.registerApple} />

      <p className="mt-6 text-center text-sm text-soft">
        {d.haveAccount}{" "}
        <Link href="/login" className="font-bold text-brand-accent">
          {d.loginHere}
        </Link>
      </p>
    </form>
  );
}
