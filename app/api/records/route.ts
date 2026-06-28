import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { findMatchingVehicle, saveExtractedRecord } from "@/lib/records";
import type { ExtractedInvoice } from "@/lib/types";

export async function GET(req: NextRequest) {
  const vehicleId = req.nextUrl.searchParams.get("vehicleId");
  const supabase = supabaseAdmin();

  let query = supabase
    .from("service_records")
    .select("*, line_items(*)")
    .order("date", { ascending: false });
  if (vehicleId) query = query.eq("vehicle_id", vehicleId);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const extracted = body.extracted as ExtractedInvoice;
  const fallbackVehicleId = body.vehicleId as string | undefined;

  if (!extracted) {
    return NextResponse.json({ error: "Missing 'extracted' invoice data" }, { status: 400 });
  }

  const matched = await findMatchingVehicle(extracted);
  const vehicleId = matched?.id ?? fallbackVehicleId;
  if (!vehicleId) {
    return NextResponse.json(
      { error: "Could not match a vehicle and no fallback vehicleId was provided" },
      { status: 400 }
    );
  }

  try {
    const record = await saveExtractedRecord(extracted, vehicleId, "upload");
    return NextResponse.json(record, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
