"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, Lock, Eye, EyeOff } from "lucide-react";
import { Field, FieldLabel } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SocialButtons } from "../social-buttons";
import { loginAction } from "@/features/auth/actions";
import type { Dictionary } from "@/lib/i18n";

export function LoginForm({ d, redirect }: { d: Dictionary["auth"]; redirect: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    start(async () => {
      const r = await loginAction({ email, password });
      if (r.success) {
        router.push(redirect || "/");
        router.refresh();
      } else {
        setError(r.message);
      }
    });
  }

  return (
    <form onSubmit={submit} className="mt-6">
      <div className="mb-4">
        <FieldLabel>{d.emailOrPhone}</FieldLabel>
        <Field
          icon={<User size={19} />}
          type="text"
          inputMode="email"
          autoCapitalize="none"
          placeholder={d.emailOrPhonePh}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div>
        <FieldLabel>{d.password}</FieldLabel>
        <Field
          icon={<Lock size={19} />}
          type={show ? "text" : "password"}
          placeholder={d.passwordPh}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          trailing={
            <button type="button" onClick={() => setShow((s) => !s)} className="text-muted">
              {show ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          }
        />
      </div>

      <div className="mt-2.5 text-right">
        <Link href="/lupa-password" className="text-sm font-semibold text-brand-accent">
          {d.forgot}
        </Link>
      </div>

      {error && <p className="mt-3 text-sm font-medium text-danger">{error}</p>}

      <Button type="submit" size="block" loading={pending} className="mt-5">
        {d.login}
      </Button>

      <SocialButtons divider={d.orLoginWith} google={d.google} apple={d.apple} />

      <p className="mt-6 text-center text-sm text-soft">
        {d.noAccount}{" "}
        <Link href="/daftar" className="font-bold text-brand-accent">
          {d.registerNow}
        </Link>
      </p>
    </form>
  );
}
