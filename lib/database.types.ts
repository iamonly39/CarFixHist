type Relationships = [];

export interface Database {
  public: {
    Tables: {
      vehicles: {
        Row: {
          id: string;
          year: number;
          make: string;
          model: string;
          vin: string;
          color: string | null;
          license_plate: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["vehicles"]["Row"]> & {
          year: number;
          make: string;
          model: string;
          vin: string;
        };
        Update: Partial<Database["public"]["Tables"]["vehicles"]["Row"]>;
        Relationships: Relationships;
      };
      service_chains: {
        Row: {
          id: string;
          vehicle_id: string;
          label: string;
          color_key: "red" | "amber" | "blue" | "green";
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["service_chains"]["Row"]> & {
          vehicle_id: string;
          label: string;
        };
        Update: Partial<Database["public"]["Tables"]["service_chains"]["Row"]>;
        Relationships: Relationships;
      };
      service_records: {
        Row: {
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
          source: "manual" | "upload" | "drive_sync";
          drive_file_id: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["service_records"]["Row"]> & {
          vehicle_id: string;
          date: string;
          mileage: number;
          dealer: string;
        };
        Update: Partial<Database["public"]["Tables"]["service_records"]["Row"]>;
        Relationships: Relationships;
      };
      line_items: {
        Row: {
          id: string;
          record_id: string;
          description: string;
          category: "routine_maintenance" | "repair" | "diagnostic" | "inspection" | "recall" | "discount";
          labor: number;
          parts: number;
          total: number;
          flagged: boolean;
          flag_reason: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["line_items"]["Row"]> & {
          record_id: string;
          description: string;
          category: Database["public"]["Tables"]["line_items"]["Row"]["category"];
        };
        Update: Partial<Database["public"]["Tables"]["line_items"]["Row"]>;
        Relationships: Relationships;
      };
      oauth_tokens: {
        Row: {
          provider: string;
          refresh_token: string;
          access_token: string | null;
          access_token_expires_at: string | null;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["oauth_tokens"]["Row"]> & {
          provider: string;
          refresh_token: string;
        };
        Update: Partial<Database["public"]["Tables"]["oauth_tokens"]["Row"]>;
        Relationships: Relationships;
      };
      app_settings: {
        Row: {
          key: string;
          value: string | null;
        };
        Insert: { key: string; value?: string | null };
        Update: Partial<Database["public"]["Tables"]["app_settings"]["Row"]>;
        Relationships: Relationships;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
}
