"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { loginSchema, registerSchema } from "@/schemas";

async function siteOrigin() {
  const h = await headers();
  const proto = h.get("x-forwarded-proto") ?? "https";
  const host = h.get("host");
  return `${proto}://${host}`;
}

export type ActionResult = {
  success: boolean;
  message: string;
  errors?: Record<string, string>;
};

export async function loginAction(raw: {
  email: string;
  password: string;
}): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, message: "Periksa kembali isian Anda." };
  }

  // Allow logging in with a bare username (e.g. "admin") — map it to the
  // demo email domain. Real emails (with "@") are used as-is.
  const identifier = parsed.data.email.trim();
  const email = identifier.includes("@") ? identifier : `${identifier}@pasaria.id`;

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password: parsed.data.password,
  });

  if (error) {
    return { success: false, message: "Email atau password salah." };
  }

  revalidatePath("/", "layout");
  return { success: true, message: "Berhasil masuk." };
}

export async function registerAction(raw: {
  full_name: string;
  email: string;
  phone: string;
  password: string;
  confirm_password: string;
  agree: boolean;
}): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      errors[String(issue.path[0])] = issue.message;
    }
    return { success: false, message: "Periksa kembali isian Anda.", errors };
  }

  const { full_name, email, phone, password } = parsed.data;
  const service = createServiceClient();

  // Create an already-confirmed user so the demo works without email setup.
  const { error } = await service.auth.admin.createUser({
    email: email.trim(),
    password,
    email_confirm: true,
    user_metadata: { full_name, phone },
  });

  if (error) {
    if (error.message.toLowerCase().includes("already")) {
      return {
        success: false,
        message: "Email sudah terdaftar.",
        errors: { email: "Email sudah terdaftar" },
      };
    }
    return { success: false, message: "Gagal mendaftar. Coba lagi." };
  }

  // Auto sign-in
  const supabase = await createClient();
  await supabase.auth.signInWithPassword({ email: email.trim(), password });

  revalidatePath("/", "layout");
  return { success: true, message: "Registrasi berhasil!" };
}

export async function forgotPasswordAction(raw: {
  email: string;
}): Promise<ActionResult> {
  const email = raw.email.trim();
  if (!email || !email.includes("@")) {
    return { success: false, message: "Masukkan email yang valid." };
  }

  const supabase = await createClient();
  const origin = await siteOrigin();

  // Always report success even if the email doesn't exist — avoids leaking
  // which addresses are registered.
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });

  return { success: true, message: "Jika email terdaftar, link reset password telah dikirim." };
}

export async function updatePasswordAction(raw: {
  password: string;
  confirm_password: string;
}): Promise<ActionResult> {
  if (raw.password.length < 8) {
    return { success: false, message: "Password minimal 8 karakter." };
  }
  if (raw.password !== raw.confirm_password) {
    return { success: false, message: "Konfirmasi password tidak cocok." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      success: false,
      message: "Link reset password sudah kedaluwarsa. Silakan minta link baru.",
    };
  }

  const { error } = await supabase.auth.updateUser({ password: raw.password });
  if (error) {
    return { success: false, message: "Gagal mengubah password. Coba lagi." };
  }

  return { success: true, message: "Password berhasil diubah." };
}

export async function logoutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
