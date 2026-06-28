-- CarFixHist schema, extracted from the original seed dataset
-- (SEED_VEHICLES / SEED_RECORDS / SERVICE_CHAINS / CATEGORY_LABELS).

create extension if not exists "pgcrypto";

-- ── vehicles ────────────────────────────────────────────────────────────────
create table if not exists vehicles (
  id uuid primary key default gen_random_uuid(),
  year int not null,
  make text not null,
  model text not null,
  vin text not null unique,
  color text,
  license_plate text,
  created_at timestamptz not null default now()
);

-- ── service_chains ──────────────────────────────────────────────────────────
-- Groups related service_records together (e.g. a recurring issue
-- diagnosed and then repaired across multiple visits).
create table if not exists service_chains (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references vehicles(id) on delete cascade,
  label text not null,
  color_key text not null default 'blue'
    check (color_key in ('red', 'amber', 'blue', 'green')),
  created_at timestamptz not null default now()
);

-- ── service_records ──────────────────────────────────────────────────────────
create table if not exists service_records (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references vehicles(id) on delete cascade,
  service_chain_id uuid references service_chains(id) on delete set null,
  date date not null,
  mileage int not null,
  dealer text not null,
  invoice_no text,
  total numeric(10, 2) not null default 0,
  labor_total numeric(10, 2) not null default 0,
  parts_total numeric(10, 2) not null default 0,
  tax_total numeric(10, 2) not null default 0,
  source text not null default 'manual'
    check (source in ('manual', 'upload', 'drive_sync')),
  drive_file_id text unique,
  created_at timestamptz not null default now()
);

create index if not exists service_records_vehicle_id_idx on service_records(vehicle_id);
create index if not exists service_records_chain_id_idx on service_records(service_chain_id);

-- ── line_items ──────────────────────────────────────────────────────────────
create table if not exists line_items (
  id uuid primary key default gen_random_uuid(),
  record_id uuid not null references service_records(id) on delete cascade,
  description text not null,
  category text not null
    check (category in ('routine_maintenance', 'repair', 'diagnostic', 'inspection', 'recall', 'discount')),
  labor numeric(10, 2) not null default 0,
  parts numeric(10, 2) not null default 0,
  total numeric(10, 2) not null default 0,
  flagged boolean not null default false,
  flag_reason text,
  created_at timestamptz not null default now()
);

create index if not exists line_items_record_id_idx on line_items(record_id);

-- ── oauth_tokens ──────────────────────────────────────────────────────────────
-- Holds the refresh/access token for the Google Drive OAuth connection.
-- Single-user app: at most one row per provider.
create table if not exists oauth_tokens (
  provider text primary key,
  refresh_token text not null,
  access_token text,
  access_token_expires_at timestamptz,
  updated_at timestamptz not null default now()
);

-- ── app_settings ──────────────────────────────────────────────────────────────
-- Generic key/value store (e.g. the Google Drive folder ID to sync from).
create table if not exists app_settings (
  key text primary key,
  value text
);

-- This app runs server-side only with the Supabase service role key
-- (single-user, no client-side Supabase access), so RLS stays disabled.
