import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

// Fallbacks keep the clients from throwing when env vars are missing (e.g. a
// fresh Vercel deploy before Supabase is configured). Calls then just fail
// gracefully (empty data / no session) instead of 500-ing every route.
const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
const SUPABASE_ANON =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "public-anon-placeholder";
const SUPABASE_SERVICE =
  process.env.SUPABASE_SERVICE_ROLE_KEY || "service-role-placeholder";

/**
 * Session-bound client — respects the logged-in user's cookies + RLS.
 * Use for anything scoped to "the current user".
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    SUPABASE_URL,
    SUPABASE_ANON,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Server Component cannot set cookies — middleware handles refresh.
          }
        },
      },
    }
  );
}

/**
 * Service-role client — bypasses RLS. Admin/seed/background only.
 * Not bound to cookies, so it works in webhooks/cron too.
 */
export function createServiceClient() {
  return createSupabaseClient(SUPABASE_URL, SUPABASE_SERVICE, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export type SupabaseServiceClient = ReturnType<typeof createServiceClient>;
