import { NextRequest, NextResponse } from "next/server";
import { getAuthUrl, getRedirectUri } from "@/lib/drive";

export async function GET(req: NextRequest) {
  const redirectUri = getRedirectUri(req.nextUrl.origin);
  const url = getAuthUrl(redirectUri);
  return NextResponse.redirect(url);
}
