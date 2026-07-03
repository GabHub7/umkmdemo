"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Lock, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import { Field } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { updatePasswordAction } from "@/features/auth/actions";
import type { Locale } from "@/lib/i18n";

export function ResetPasswordForm({ locale }: { locale: Locale }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [show, setShow] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const en = locale === "en";

  if (done) {
    return (
      <div className="mt-8 flex flex-col items-center text-center">
        <div className="grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-brand">
          <CheckCircle2 size={34} />
        </div>
        <p className="mt-4 max-w-[300px] text-[14px] text-soft">
          {en ? "Your password has been updated." : "Password Anda berhasil diubah."}
        </p>
        <Button className="mt-6" onClick={() => router.push("/login")}>
          {en ? "Sign in now" : "Masuk sekarang"}
        </Button>
      </div>
    );
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    start(async () => {
      const r = await updatePasswordAction({ password, confirm_password: confirm });
      if (r.success) {
        setDone(true);
      } else {
        setError(r.message);
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="mt-7">
      <div className="mb-4">
        <Field
          icon={<Lock size={19} />}
          type={show ? "text" : "password"}
          placeholder={en ? "New password" : "Password baru"}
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
      <Field
        icon={<Lock size={19} />}
        type={show ? "text" : "password"}
        placeholder={en ? "Confirm new password" : "Konfirmasi password baru"}
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        required
      />
      {error && <p className="mt-3 text-sm font-medium text-danger">{error}</p>}
      <Button type="submit" size="block" className="mt-5" loading={pending}>
        {en ? "Update password" : "Ubah password"}
      </Button>
    </form>
  );
}
