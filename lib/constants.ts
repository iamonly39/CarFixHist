import type { Category, ChainColorKey } from "./types";

// ── Design tokens ──────────────────────────────────────────────────────────
// Palette: near-black garage floor + amber instrument cluster + steel midtones
export const COLORS = {
  bg: "#0e0f11",
  surface: "#16181c",
  surfaceHover: "#1e2026",
  border: "#2a2d35",
  amber: "#f5a623",
  amberDim: "#7a5010",
  red: "#e05252",
  green: "#4caf82",
  blue: "#5b9bd5",
  textPrimary: "#e8eaf0",
  textSecondary: "#8a8f9e",
  textMuted: "#52566a",
};

export const CHAIN_COLOR_MAP: Record<ChainColorKey, string> = {
  red: COLORS.red,
  amber: COLORS.amber,
  blue: COLORS.blue,
  green: COLORS.green,
};

export const CATEGORY_LABELS: Record<Category, string> = {
  routine_maintenance: "Routine",
  repair: "Repair",
  diagnostic: "Diagnostic",
  inspection: "Inspection",
  recall: "Recall",
  discount: "Discount",
};

export const CATEGORY_COLORS: Record<Category, string> = {
  routine_maintenance: COLORS.green,
  repair: COLORS.amber,
  diagnostic: COLORS.blue,
  inspection: COLORS.textMuted,
  recall: COLORS.blue,
  discount: COLORS.textMuted,
};

export const CATEGORIES: Category[] = [
  "routine_maintenance",
  "repair",
  "diagnostic",
  "inspection",
  "recall",
  "discount",
];
