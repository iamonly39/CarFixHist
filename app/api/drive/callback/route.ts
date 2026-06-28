import { NextRequest, NextResponse } from "next/server";
import { exchangeCodeForTokens, getRedirectUri } from "@/lib/drive";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const appUrl = (process.env.APP_URL || req.nextUrl.origin).replace(/\/$/, "");

  if (!code) {
    return NextResponse.redirect(`${appUrl}/?drive=error`);
  }

  try {
    const redirectUri = getRedirectUri(req.nextUrl.origin);
    const tokens = await exchangeCodeForTokens(code, redirectUri);

    if (!tokens.refresh_token) {
      // Google only returns a refresh_token on the first consent. If the
      // user already authorized this app before, they need to revoke
      // access at https://myaccount.google.com/permissions and retry.
      return NextResponse.redirect(`${appUrl}/?drive=no_refresh_token`);
    }

    const supabase = supabaseAdmin();
    await supabase.from("oauth_tokens").upsert({
      provider: "google_drive",
      refresh_token: tokens.refresh_token,
      access_token: tokens.access_token ?? null,
      access_token_expires_at: tokens.expiry_date
        ? new Date(tokens.expiry_date).toISOString()
        : null,
      updated_at: new Date().toISOString(),
    });

    return NextResponse.redirect(`${appUrl}/?drive=connected`);
  } catch (err: any) {
    return NextResponse.redirect(`${appUrl}/?drive=error`);
  }
}
