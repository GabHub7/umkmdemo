"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Mail, CheckCircle2 } from "lucide-react";
import { Field } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { forgotPasswordAction } from "@/features/auth/actions";

export function ForgotForm({
  emailPh,
  submit,
  backLabel,
}: {
  emailPh: string;
  submit: string;
  backLabel: string;
}) {
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  if (sent) {
    return (
      <div className="mt-8 flex flex-col items-center text-center">
        <div className="grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-brand">
          <CheckCircle2 size={34} />
        </div>
        <p className="mt-4 max-w-[300px] text-[14px] text-soft">
          Jika email terdaftar, link reset password telah dikirim. Cek inbox (dan spam) Anda.
        </p>
        <Link href="/login" className="mt-6 font-bold text-brand-accent">
          ← {backLabel}
        </Link>
      </div>
    );
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    start(async () => {
      const r = await forgotPasswordAction({ email });
      if (r.success) {
        setSent(true);
      } else {
        setError(r.message);
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="mt-7">
      <Field
        icon={<Mail size={19} />}
        type="email"
        placeholder={emailPh}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      {error && <p className="mt-3 text-sm font-medium text-danger">{error}</p>}
      <Button type="submit" size="block" className="mt-5" loading={pending}>
        {submit}
      </Button>
      <p className="mt-6 text-center text-sm text-soft">
        <Link href="/login" className="font-bold text-brand-accent">
          ← {backLabel}
        </Link>
      </p>
    </form>
  );
}
