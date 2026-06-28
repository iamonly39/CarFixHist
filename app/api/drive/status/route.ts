import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = supabaseAdmin();

  const [{ data: token }, { data: setting }] = await Promise.all([
    supabase.from("oauth_tokens").select("provider").eq("provider", "google_drive").maybeSingle(),
    supabase.from("app_settings").select("value").eq("key", "drive_folder_id").maybeSingle(),
  ]);

  return NextResponse.json({
    connected: !!token,
    folderId: setting?.value ?? null,
  });
}
