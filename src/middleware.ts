import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED = ["/keranjang", "/checkout", "/pesanan", "/seller"];
const ADMIN = ["/admin"];
const AUTH = ["/login", "/daftar", "/lupa-password"];

function withSecurityHeaders(res: NextResponse) {
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  return res;
}

export async function middleware(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // If Supabase isn't configured yet (e.g. env vars not set on the host),
  // never crash the whole site — just serve it unauthenticated.
  if (!url || !anonKey) {
    return withSecurityHeaders(NextResponse.next({ request }));
  }

  let res = NextResponse.next({ request });

  try {
    const supabase = createServerClient(url, anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(toSet) {
          toSet.forEach(({ name, value }) => request.cookies.set(name, value));
          res = NextResponse.next({ request });
          toSet.forEach(({ name, value, options }) =>
            res.cookies.set(name, value, options)
          );
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();
    const path = request.nextUrl.pathname;

    if (user && AUTH.some((r) => path.startsWith(r))) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    if (!user && PROTECTED.some((r) => path.startsWith(r))) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", path);
      return NextResponse.redirect(loginUrl);
    }

    if (ADMIN.some((r) => path.startsWith(r))) {
      if (!user) {
        return NextResponse.redirect(new URL("/login?redirect=/admin", request.url));
      }
      const { data } = await supabase
        .from("users")
        .select("roles(name)")
        .eq("auth_id", user.id)
        .single();
      const rel = data?.roles;
      const rec = Array.isArray(rel) ? rel[0] : rel;
      const role = (rec as { name?: string } | null | undefined)?.name;
      if (role !== "ADMIN") {
        return NextResponse.redirect(new URL("/", request.url));
      }
    }
  } catch {
    // Auth backend unreachable/misconfigured — fail open as anonymous
    // rather than returning a 500 for every route.
    return withSecurityHeaders(NextResponse.next({ request }));
  }

  return withSecurityHeaders(res);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
