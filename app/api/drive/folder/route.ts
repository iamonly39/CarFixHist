import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  const { folderId } = await req.json();
  if (!folderId || typeof folderId !== "string") {
    return NextResponse.json({ error: "folderId is required" }, { status: 400 });
  }

  const supabase = supabaseAdmin();
  const { error } = await supabase
    .from("app_settings")
    .upsert({ key: "drive_folder_id", value: folderId });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
