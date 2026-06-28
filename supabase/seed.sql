-- Seed data ported from the original SEED_VEHICLES / SEED_RECORDS / SERVICE_CHAINS
-- prototype. UUIDs are hardcoded (rather than gen_random_uuid()) so that the
-- foreign keys between vehicles -> chains -> records -> line_items line up
-- within this single script.

-- ── vehicles ────────────────────────────────────────────────────────────────
insert into vehicles (id, year, make, model, vin, color, license_plate) values
  ('11111111-1111-1111-1111-111111111111', 2017, 'Honda', 'Pilot', '5FNYF6H54HB045928', 'Black', '2HE161'),
  ('22222222-2222-2222-2222-222222222222', 2017, 'RAM', '1500 SLT', '3C6RR7LT1HG660770', 'Black', '51BV71')
on conflict (id) do nothing;

-- ── service_chains ──────────────────────────────────────────────────────────
insert into service_chains (id, vehicle_id, label, color_key) values
  ('c1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'Transmission Issues', 'red'),
  ('c2222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'Output Shaft Speed Sensor', 'amber'),
  ('c3333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', 'Water Pump History', 'blue')
on conflict (id) do nothing;

-- ── service_records ──────────────────────────────────────────────────────────
-- Honda Pilot (v1)
insert into service_records (id, vehicle_id, service_chain_id, date, mileage, dealer, invoice_no, total, labor_total, parts_total, tax_total, source) values
  ('a0000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', null, '2023-12-26', 121854, 'Route 128 Honda', '631931', 1046.00, 507.04, 527.51, 34.13, 'manual'),
  ('a0000000-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', null, '2024-08-21', 131306, 'Route 128 Honda', '649967', 510.41, 332.81, 132.16, 45.44, 'manual'),
  ('a0000000-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', null, '2025-03-15', 141269, 'Route 128 Honda', '667760', 1607.27, 662.74, 799.49, 54.84, 'manual'),
  ('a0000000-0000-0000-0000-000000000004', '11111111-1111-1111-1111-111111111111', null, '2025-04-08', 143000, 'Route 128 Honda', '618424', 612.00, 380.00, 200.00, 32.00, 'manual'),
  ('a0000000-0000-0000-0000-000000000005', '11111111-1111-1111-1111-111111111111', 'c1111111-1111-1111-1111-111111111111', '2025-12-13', 151745, 'Route 128 Honda', '686303', 5533.00, 3611.59, 1671.91, 249.50, 'manual'),
  ('a0000000-0000-0000-0000-000000000006', '11111111-1111-1111-1111-111111111111', 'c2222222-2222-2222-2222-222222222222', '2026-06-16', 159098, 'Route 128 Honda', '698926', 84.99, 45.26, 39.73, 0, 'manual'),
  ('a0000000-0000-0000-0000-000000000007', '11111111-1111-1111-1111-111111111111', 'c2222222-2222-2222-2222-222222222222', '2026-06-27', 159176, 'Route 128 Honda', '699145', 454.28, 358.50, 64.08, 31.70, 'manual')
on conflict (id) do nothing;

-- RAM 1500 (v2)
insert into service_records (id, vehicle_id, service_chain_id, date, mileage, dealer, invoice_no, total, labor_total, parts_total, tax_total, source) values
  ('a0000000-0000-0000-0000-000000000008', '22222222-2222-2222-2222-222222222222', 'c3333333-3333-3333-3333-333333333333', '2024-01-29', 62058, 'Sudbay CDJR — Gloucester', '14442', 327.02, 97.26, 88.14, 19.25, 'manual'),
  ('a0000000-0000-0000-0000-000000000009', '22222222-2222-2222-2222-222222222222', null, '2024-07-09', 68711, 'Sudbay CDJR — Gloucester', '16608', 406.00, 280.00, 88.00, 38.00, 'manual'),
  ('a0000000-0000-0000-0000-000000000010', '22222222-2222-2222-2222-222222222222', null, '2025-11-19', 85326, 'Lee Auto Malls — Westbrook ME', 'DOCS916653', 1309.06, 770.80, 447.99, 27.57, 'manual'),
  ('a0000000-0000-0000-0000-000000000011', '22222222-2222-2222-2222-222222222222', 'c3333333-3333-3333-3333-333333333333', '2025-12-02', 84533, 'Sudbay CDJR — Gloucester', '24094', 2181.39, 922.79, 1135.97, 51.63, 'manual')
on conflict (id) do nothing;

-- ── line_items ──────────────────────────────────────────────────────────────
-- r1
insert into line_items (record_id, description, category, labor, parts, total, flagged, flag_reason) values
  ('a0000000-0000-0000-0000-000000000001', 'Oil Change (Synthetic)', 'routine_maintenance', 45.26, 39.73, 84.99, false, null),
  ('a0000000-0000-0000-0000-000000000001', 'Tire Rotation', 'routine_maintenance', 39.99, 0, 39.99, false, null),
  ('a0000000-0000-0000-0000-000000000001', 'Multipoint Inspection', 'inspection', 0, 0, 0, false, null),
  ('a0000000-0000-0000-0000-000000000001', 'Brake Fluid Service', 'routine_maintenance', 134.99, 40.00, 174.99, false, null),
  ('a0000000-0000-0000-0000-000000000001', 'Spark Plugs (6-cyl, 100k)', 'repair', 286.80, 447.78, 734.58, true, 'High labor rate for spark plug replacement'),

  -- r2
  ('a0000000-0000-0000-0000-000000000002', 'Oil Change (Synthetic)', 'routine_maintenance', 45.26, 39.73, 84.99, false, null),
  ('a0000000-0000-0000-0000-000000000002', 'Tire Rotation', 'routine_maintenance', 39.99, 0, 39.99, false, null),
  ('a0000000-0000-0000-0000-000000000002', 'Rear Differential Fluid Service', 'routine_maintenance', 123.83, 41.16, 164.99, false, null),
  ('a0000000-0000-0000-0000-000000000002', 'Cabin Air Filter', 'routine_maintenance', 30.00, 30.00, 75.00, false, null),
  ('a0000000-0000-0000-0000-000000000002', 'Front Differential Fluid Service', 'routine_maintenance', 123.99, 21.44, 145.43, false, null),
  ('a0000000-0000-0000-0000-000000000002', '12% Loyalty Discount', 'discount', 0, 0, -300.00, false, null),

  -- r3
  ('a0000000-0000-0000-0000-000000000003', 'Oil Change (Synthetic)', 'routine_maintenance', 45.26, 39.73, 84.99, false, null),
  ('a0000000-0000-0000-0000-000000000003', 'Multipoint Inspection', 'inspection', 0, 0, 0, false, null),
  ('a0000000-0000-0000-0000-000000000003', 'Front Brake Pads & Rotors', 'repair', 296.99, 382.48, 679.47, false, null),
  ('a0000000-0000-0000-0000-000000000003', 'Rear Brake Pads & Rotors', 'repair', 296.99, 377.28, 674.27, false, null),

  -- r4
  ('a0000000-0000-0000-0000-000000000004', 'Oil Change (Synthetic)', 'routine_maintenance', 45.26, 39.73, 84.95, false, null),
  ('a0000000-0000-0000-0000-000000000004', 'Tire Rotation', 'routine_maintenance', 39.99, 0, 39.99, false, null),
  ('a0000000-0000-0000-0000-000000000004', 'Rear Differential Fluid Service', 'routine_maintenance', 123.83, 20.00, 143.83, false, null),
  ('a0000000-0000-0000-0000-000000000004', 'Engine Air Filter', 'routine_maintenance', 38.49, 35.00, 73.49, false, null),
  ('a0000000-0000-0000-0000-000000000004', 'Cabin Air Filter', 'routine_maintenance', 41.81, 35.00, 76.81, false, null),

  -- r5
  ('a0000000-0000-0000-0000-000000000005', 'Multipoint Inspection', 'inspection', 0, 0, 0, false, null),
  ('a0000000-0000-0000-0000-000000000005', 'Torque Converter Replacement', 'repair', 3372.60, 1612.68, 4985.28, true, 'Major repair — $4,985 for torque converter. Market range ~$1,500–$3,500 including labor.'),
  ('a0000000-0000-0000-0000-000000000005', 'Front Sway Bar Links (2)', 'repair', 239.00, 119.14, 358.14, false, null),

  -- r6
  ('a0000000-0000-0000-0000-000000000006', 'Oil Change (Synthetic)', 'routine_maintenance', 45.26, 39.73, 84.99, false, null),
  ('a0000000-0000-0000-0000-000000000006', 'Multipoint Inspection', 'inspection', 0, 0, 0, false, null),
  ('a0000000-0000-0000-0000-000000000006', 'P0723 Output Shaft Speed Sensor — Diagnosis', 'diagnostic', 0, 0, 0, false, null),
  ('a0000000-0000-0000-0000-000000000006', 'Rear Subframe Recall (26-031)', 'recall', 0, 0, 0, false, null),

  -- r7
  ('a0000000-0000-0000-0000-000000000007', 'Output Shaft Speed Sensor Replacement (P0723)', 'repair', 358.50, 64.08, 422.58, false, null),
  ('a0000000-0000-0000-0000-000000000007', 'Multipoint Inspection', 'inspection', 0, 0, 0, false, null),

  -- r8
  ('a0000000-0000-0000-0000-000000000008', 'Oil Change (Pennzoil Full Synthetic)', 'routine_maintenance', 22.72, 76.50, 99.22, false, null),
  ('a0000000-0000-0000-0000-000000000008', 'Tire Rotation', 'routine_maintenance', 52.41, 29.61, 82.02, false, null),
  ('a0000000-0000-0000-0000-000000000008', 'Cargo Light Bulbs (2)', 'repair', 0, 21.98, 21.98, false, null),
  ('a0000000-0000-0000-0000-000000000008', 'Water Pump & Coolant System Service', 'repair', 0, 45.00, 45.00, true, 'Water pump partially covered under warranty — verify all charges'),

  -- r9
  ('a0000000-0000-0000-0000-000000000009', 'Oil Change (Pennzoil Full Synthetic)', 'routine_maintenance', 22.72, 76.46, 99.22, false, null),
  ('a0000000-0000-0000-0000-000000000009', 'Tire Rotation', 'routine_maintenance', 52.41, 0, 52.41, false, null),
  ('a0000000-0000-0000-0000-000000000009', 'Exhaust Manifold Replacement', 'repair', 184.58, 44.72, 229.30, false, null),

  -- r10
  ('a0000000-0000-0000-0000-000000000010', 'Starter Motor Replacement', 'repair', 770.80, 447.99, 1218.79, false, null),

  -- r11
  ('a0000000-0000-0000-0000-000000000011', 'Water Pump Replacement', 'repair', 500.00, 1057.47, 1846.91, true, 'Water pump replaced again — also replaced Jan 2024 (invoice 14442). Two water pumps in under 2 years.'),
  ('a0000000-0000-0000-0000-000000000011', 'Coolant System Service', 'routine_maintenance', 133.35, 78.50, 211.85, false, null),
  ('a0000000-0000-0000-0000-000000000011', 'Clutch Fan & Harness', 'repair', 289.44, 0, 289.44, false, null);
