import { CATEGORY_COLORS, CATEGORY_LABELS, CHAIN_COLOR_MAP, COLORS } from "@/lib/constants";
import { fmt$, fmtDate, fmtMiles } from "@/lib/format";
import type { ServiceChain, ServiceRecord } from "@/lib/types";
import Badge from "./Badge";

export default function HistoryTab({
  records,
  chainsById,
  expandedRecord,
  onToggleExpand,
}: {
  records: ServiceRecord[];
  chainsById: Record<string, ServiceChain>;
  expandedRecord: string | null;
  onToggleExpand: (id: string | null) => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {records.map((record) => {
        const isExpanded = expandedRecord === record.id;
        const chain = record.service_chain_id ? chainsById[record.service_chain_id] : null;
        const chainColor = chain ? CHAIN_COLOR_MAP[chain.color_key] : null;
        const hasFlags = record.line_items.some((li) => li.flagged);

        return (
          <div
            key={record.id}
            style={{
              background: COLORS.surface,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 8,
              overflow: "hidden",
              borderLeft: chainColor
                ? `3px solid ${chainColor}`
                : hasFlags
                ? `3px solid ${COLORS.red}`
                : `3px solid transparent`,
            }}
          >
            <div
              onClick={() => onToggleExpand(isExpanded ? null : record.id)}
              style={{
                padding: "14px 18px",
                display: "flex",
                alignItems: "center",
                gap: 12,
                cursor: "pointer",
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{fmtDate(record.date)}</span>
                  {chain && chainColor && <Badge label={chain.label} color={chainColor} />}
                  {hasFlags && <Badge label="Review" color={COLORS.red} />}
                </div>
                <div style={{ fontSize: 12, color: COLORS.textSecondary }}>
                  {record.dealer} · {fmtMiles(record.mileage)} · Invoice #{record.invoice_no ?? "—"}
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontSize: 18,
                    fontWeight: 700,
                    color: record.total > 2000 ? COLORS.red : record.total > 500 ? COLORS.amber : COLORS.textPrimary,
                  }}
                >
                  {fmt$(record.total)}
                </div>
                <div style={{ fontSize: 11, color: COLORS.textMuted }}>
                  L: {fmt$(record.labor_total)} · P: {fmt$(record.parts_total)}
                </div>
              </div>
              <span style={{ color: COLORS.textMuted, fontSize: 12, marginLeft: 8 }}>{isExpanded ? "▲" : "▼"}</span>
            </div>

            {isExpanded && (
              <div style={{ borderTop: `1px solid ${COLORS.border}` }}>
                {record.line_items.map((li) => (
                  <div
                    key={li.id}
                    style={{
                      padding: "10px 18px 10px 24px",
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 10,
                      borderBottom: `1px solid ${COLORS.border}22`,
                      background: li.flagged ? COLORS.red + "08" : "transparent",
                    }}
                  >
                    <Badge label={CATEGORY_LABELS[li.category]} color={CATEGORY_COLORS[li.category]} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, color: COLORS.textPrimary }}>{li.description}</div>
                      {li.flagged && (
                        <div style={{ fontSize: 11, color: COLORS.red, marginTop: 3 }}>⚠ {li.flag_reason}</div>
                      )}
                    </div>
                    <div
                      style={{
                        textAlign: "right",
                        fontFamily: "monospace",
                        fontSize: 12,
                        color: COLORS.textSecondary,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {li.total > 0 ? fmt$(li.total) : <span style={{ color: COLORS.textMuted }}>N/C</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
