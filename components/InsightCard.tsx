import { COLORS } from "@/lib/constants";

type Severity = "warn" | "alert" | "info";

export default function InsightCard({
  icon,
  title,
  body,
  severity,
}: {
  icon: string;
  title: string;
  body: string;
  severity?: Severity;
}) {
  const colors: Record<Severity, string> = { warn: COLORS.amber, alert: COLORS.red, info: COLORS.blue };
  const c = (severity && colors[severity]) || COLORS.textSecondary;
  return (
    <div
      style={{
        background: COLORS.surface,
        border: `1px solid ${c}44`,
        borderLeft: `3px solid ${c}`,
        borderRadius: 8,
        padding: "14px 16px",
        display: "flex",
        gap: 12,
        alignItems: "flex-start",
      }}
    >
      <span style={{ fontSize: 18, lineHeight: 1.3 }}>{icon}</span>
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.textPrimary, marginBottom: 4 }}>{title}</div>
        <div style={{ fontSize: 12, color: COLORS.textSecondary, lineHeight: 1.5 }}>{body}</div>
      </div>
    </div>
  );
}
