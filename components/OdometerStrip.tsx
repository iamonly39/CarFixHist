import { COLORS } from "@/lib/constants";
import { fmt$, fmtMiles } from "@/lib/format";

export default function OdometerStrip({
  totalSpend,
  latestMileage,
  recordCount,
  alertCount,
  chainCount,
}: {
  totalSpend: number;
  latestMileage: number;
  recordCount: number;
  alertCount: number;
  chainCount: number;
}) {
  const stats = [
    { label: "Total Spend", value: fmt$(totalSpend), color: COLORS.amber },
    { label: "Latest Mileage", value: fmtMiles(latestMileage), color: COLORS.textPrimary },
    { label: "Service Records", value: recordCount, color: COLORS.textPrimary },
    { label: "Active Alerts", value: alertCount, color: alertCount > 0 ? COLORS.red : COLORS.green },
    { label: "Service Chains", value: chainCount, color: COLORS.blue },
  ];

  return (
    <div
      style={{
        background: "#0a0b0d",
        borderBottom: `1px solid ${COLORS.border}`,
        padding: "10px 24px",
        display: "flex",
        gap: 32,
        alignItems: "center",
        overflowX: "auto",
      }}
    >
      {stats.map(({ label, value, color }) => (
        <div key={label} style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 100 }}>
          <span style={{ fontSize: 10, color: COLORS.textMuted, letterSpacing: "0.1em", textTransform: "uppercase" }}>
            {label}
          </span>
          <span style={{ fontFamily: "monospace", fontSize: 20, fontWeight: 700, color, letterSpacing: "0.05em" }}>
            {value}
          </span>
        </div>
      ))}
    </div>
  );
}
