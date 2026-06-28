import { supabaseAdmin } from "./supabase";
import type { ExtractedInvoice, RecordSource, Vehicle } from "./types";

export async function findMatchingVehicle(
  extracted: ExtractedInvoice
): Promise<Vehicle | null> {
  const supabase = supabaseAdmin();
  const { data: vehicles } = await supabase.from("vehicles").select("*");
  if (!vehicles) return null;

  const byVin = extracted.vin
    ? vehicles.find((v: any) => v.vin === extracted.vin)
    : null;
  if (byVin) return byVin as Vehicle;

  const byYearMake = vehicles.find(
    (v: any) =>
      v.year === extracted.vehicleYear &&
      v.make?.toLowerCase() === extracted.vehicleMake?.toLowerCase()
  );
  return (byYearMake as Vehicle) ?? null;
}

export async function saveExtractedRecord(
  extracted: ExtractedInvoice,
  vehicleId: string,
  source: RecordSource,
  driveFileId?: string
) {
  const supabase = supabaseAdmin();

  const { data: record, error: recordError } = await supabase
    .from("service_records")
    .insert({
      vehicle_id: vehicleId,
      date: extracted.date,
      mileage: extracted.mileage,
      dealer: extracted.dealer,
      invoice_no: extracted.invoiceNo,
      total: extracted.grandTotal,
      labor_total: extracted.laborTotal,
      parts_total: extracted.partsTotal,
      tax_total: extracted.taxTotal,
      source,
      drive_file_id: driveFileId ?? null,
    })
    .select()
    .single();

  if (recordError || !record) {
    throw new Error(recordError?.message ?? "Failed to insert service record");
  }

  if (extracted.lineItems.length > 0) {
    const { error: lineItemsError } = await supabase.from("line_items").insert(
      extracted.lineItems.map((li) => ({
        record_id: record.id,
        description: li.description,
        category: li.category,
        labor: li.labor,
        parts: li.parts,
        total: li.total,
        flagged: false,
      }))
    );
    if (lineItemsError) throw new Error(lineItemsError.message);
  }

  return record;
}
