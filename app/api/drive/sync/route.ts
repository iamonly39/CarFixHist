import { NextRequest, NextResponse } from "next/server";
import { downloadFileAsBase64, getRedirectUri, listPdfsInFolder } from "@/lib/drive";
import { extractInvoiceFromPDF } from "@/lib/anthropic";
import { findMatchingVehicle, saveExtractedRecord } from "@/lib/records";
import { supabaseAdmin } from "@/lib/supabase";

export const maxDuration = 300;

export async function POST(req: NextRequest) {
  const supabase = supabaseAdmin();

  const [{ data: token }, { data: setting }] = await Promise.all([
    supabase
      .from("oauth_tokens")
      .select("refresh_token")
      .eq("provider", "google_drive")
      .maybeSingle(),
    supabase.from("app_settings").select("value").eq("key", "drive_folder_id").maybeSingle(),
  ]);

  if (!token?.refresh_token) {
    return NextResponse.json(
      { error: "Google Drive is not connected yet. Connect it first." },
      { status: 400 }
    );
  }
  const folderId = setting?.value;
  if (!folderId) {
    return NextResponse.json(
      { error: "No Drive folder configured yet. Set a folder ID first." },
      { status: 400 }
    );
  }

  const redirectUri = getRedirectUri(req.nextUrl.origin);

  const [files, { data: ingested }] = await Promise.all([
    listPdfsInFolder(token.refresh_token, redirectUri, folderId),
    supabase.from("service_records").select("drive_file_id").not("drive_file_id", "is", null),
  ]);

  const ingestedIds = new Set((ingested ?? []).map((r: any) => r.drive_file_id));
  const newFiles = files.filter((f) => !ingestedIds.has(f.id));

  let synced = 0;
  const errors: { file: string; error: string }[] = [];

  for (const file of newFiles) {
    try {
      const base64 = await downloadFileAsBase64(token.refresh_token, redirectUri, file.id);
      const extracted = await extractInvoiceFromPDF(base64);
      const matched = await findMatchingVehicle(extracted);
      if (!matched) {
        errors.push({ file: file.name, error: "Could not match this invoice to a known vehicle (VIN/year/make)" });
        continue;
      }
      await saveExtractedRecord(extracted, matched.id, "drive_sync", file.id);
      synced++;
    } catch (err: any) {
      errors.push({ file: file.name, error: err.message });
    }
  }

  return NextResponse.json({
    totalInFolder: files.length,
    skipped: files.length - newFiles.length,
    synced,
    errors,
  });
}
