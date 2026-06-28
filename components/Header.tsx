import { COLORS } from "@/lib/constants";
import type { Vehicle } from "@/lib/types";

export default function Header({
  vehicles,
  selectedVehicle,
  onSelect,
}: {
  vehicles: Vehicle[];
  selectedVehicle: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div
      style={{
        borderBottom: `1px solid ${COLORS.border}`,
        padding: "0 24px",
        display: "flex",
        alignItems: "center",
        gap: 16,
        height: 52,
      }}
    >
      <span
        style={{
          fontFamily: "monospace",
          fontSize: 16,
          fontWeight: 700,
          color: COLORS.amber,
          letterSpacing: "0.04em",
        }}
      >
        ⬡ GARAGE
      </span>
      <span style={{ color: COLORS.border }}>|</span>
      <span style={{ fontSize: 12, color: COLORS.textMuted }}>Vehicle Maintenance Intelligence</span>
      <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
        {vehicles.map((v) => (
          <button
            key={v.id}
            onClick={() => onSelect(v.id)}
            style={{
              padding: "5px 14px",
              borderRadius: 5,
              border: `1px solid`,
              borderColor: selectedVehicle === v.id ? COLORS.amber : COLORS.border,
              background: selectedVehicle === v.id ? COLORS.amber + "18" : "transparent",
              color: selectedVehicle === v.id ? COLORS.amber : COLORS.textSecondary,
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
              letterSpacing: "0.02em",
            }}
          >
            {v.year} {v.make} {v.model}
          </button>
        ))}
      </div>
    </div>
  );
}
