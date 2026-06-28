import { COLORS } from "@/lib/constants";
import { fmt$, fmtDate } from "@/lib/format";
import type { ServiceChain, ServiceRecord } from "@/lib/types";
import InsightCard from "./InsightCard";
import StatCard from "./StatCard";

export default function InsightsTab({
  records,
  chains,
}: {
  records: ServiceRecord[];
  chains: ServiceChain[];
}) {
  const totalSpend = records.reduce((s, r) => s + r.total, 0);
  const flaggedItems = records.flatMap((r) =>
    r.line_items.filter((li) => li.flagged).map((li) => ({ ...li, record: r }))
  );
  const activeChains = chains.filter((c) => records.some((r) => r.service_chain_id === c.id));

  const repairSpend = records
    .flatMap((r) => r.line_items)
    .filter((li) => li.category === "repair")
    .reduce((s, li) => s + li.total, 0);

  const oilChangeByDealer = records
    .flatMap((r) => r.line_items.filter((li) => li.description.toLowerCase().includes("oil change") && li.total > 0).map((li) => ({ dealer: r.dealer, cost: li.total })))
    .reduce<Record<string, { total: number; count: number }>>((acc, { dealer, cost }) => {
      if (!acc[dealer]) acc[dealer] = { total: 0, count: 0 };
      acc[dealer].total += cost;
      acc[dealer].count += 1;
      return acc;
    }, {});

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <StatCard label="Total Spend" value={fmt$(totalSpend)} sub={`across ${records.length} visits`} accent={COLORS.amber} />
        <StatCard
          label="Avg per Visit"
          value={records.length ? fmt$(totalSpend / records.length) : "—"}
          sub="excluding free recall/inspection"
        />
        <StatCard
          label="Repairs vs Routine"
          value={totalSpend ? Math.round((repairSpend / totalSpend) * 100) + "%" : "—"}
          sub="of spend on repairs"
          accent={COLORS.red}
        />
        <StatCard
          label="Flagged Items"
          value={flaggedItems.length}
          sub="warrant a closer look"
          accent={flaggedItems.length > 0 ? COLORS.red : COLORS.green}
        />
      </div>

      {flaggedItems.length > 0 && (
        <div>
          <div style={{ fontSize: 11, color: COLORS.textMuted, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>
            Cost & Pattern Alerts
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {flaggedItems.map((li) => (
              <InsightCard
                key={li.id}
                icon="⚠️"
                title={`${li.description} — ${fmtDate(li.record.date)}`}
                body={li.flag_reason ?? ""}
                severity="warn"
              />
            ))}
          </div>
        </div>
      )}

      {activeChains.length > 0 && (
        <div>
          <div style={{ fontSize: 11, color: COLORS.textMuted, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>
            Related Service Chains
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {activeChains.map((chain) => {
              const chainRecords = records
                .filter((r) => r.service_chain_id === chain.id)
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
              const chainTotal = chainRecords.reduce((s, r) => s + r.total, 0);
              const firstDate = chainRecords[chainRecords.length - 1]?.date;
              const lastDate = chainRecords[0]?.date;
              return (
                <InsightCard
                  key={chain.id}
                  icon="🔗"
                  title={`${chain.label} — ${fmt$(chainTotal)} total across ${chainRecords.length} visit${chainRecords.length > 1 ? "s" : ""}`}
                  body={`${fmtDate(firstDate)}${firstDate !== lastDate ? ` → ${fmtDate(lastDate)}` : ""} · ${chainRecords
                    .map((r) => `Invoice #${r.invoice_no ?? "—"}`)
                    .join(", ")}`}
                  severity="info"
                />
              );
            })}
          </div>
        </div>
      )}

      <div>
        <div style={{ fontSize: 11, color: COLORS.textMuted, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>
          Oil Change Cost by Dealer
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {Object.entries(oilChangeByDealer).map(([dealer, { total, count }]) => {
            const avg = total / count;
            return (
              <div
                key={dealer}
                style={{
                  background: COLORS.surface,
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 6,
                  padding: "10px 14px",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <div style={{ flex: 1, fontSize: 13 }}>{dealer}</div>
                <div style={{ fontSize: 12, color: COLORS.textSecondary }}>{count}x · avg</div>
                <div style={{ fontFamily: "monospace", fontWeight: 700, color: avg > 100 ? COLORS.amber : COLORS.green }}>
                  {fmt$(avg)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
