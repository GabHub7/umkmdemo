import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Handles the redirect-back step for both:
//  - Google OAuth login (SocialButtons -> signInWithOAuth)
//  - "Forgot password" email links (resetPasswordForEmail)
// Supabase sends the browser here with a `?code=...` (PKCE) param; we swap
// it for a real session (cookies get set by the server client), then send
// the user wherever they were headed (`next`, default "/").
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}
