export type Category =
  | "routine_maintenance"
  | "repair"
  | "diagnostic"
  | "inspection"
  | "recall"
  | "discount";

export type RecordSource = "manual" | "upload" | "drive_sync";

export type ChainColorKey = "red" | "amber" | "blue" | "green";

export interface Vehicle {
  id: string;
  year: number;
  make: string;
  model: string;
  vin: string;
  color: string | null;
  license_plate: string | null;
}

export interface ServiceChain {
  id: string;
  vehicle_id: string;
  label: string;
  color_key: ChainColorKey;
}

export interface LineItem {
  id: string;
  record_id: string;
  description: string;
  category: Category;
  labor: number;
  parts: number;
  total: number;
  flagged: boolean;
  flag_reason: string | null;
}

export interface ServiceRecord {
  id: string;
  vehicle_id: string;
  service_chain_id: string | null;
  date: string;
  mileage: number;
  dealer: string;
  invoice_no: string | null;
  total: number;
  labor_total: number;
  parts_total: number;
  tax_total: number;
  source: RecordSource;
  drive_file_id: string | null;
  line_items: LineItem[];
}

export interface ExtractedLineItem {
  description: string;
  category: Category;
  labor: number;
  parts: number;
  total: number;
}

export interface ExtractedInvoice {
  vehicleYear: number | null;
  vehicleMake: string | null;
  vehicleModel: string | null;
  vin: string | null;
  mileage: number;
  date: string;
  dealer: string;
  invoiceNo: string | null;
  lineItems: ExtractedLineItem[];
  laborTotal: number;
  partsTotal: number;
  taxTotal: number;
  grandTotal: number;
}

export interface NewRecordInput extends ExtractedInvoice {
  vehicleId?: string;
  source?: RecordSource;
  driveFileId?: string;
}
