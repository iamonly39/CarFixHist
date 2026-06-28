import { COLORS } from "@/lib/constants";

export type TabId = "history" | "insights" | "upload";

export default function Tabs({
  activeTab,
  onChange,
  alertCount,
}: {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
  alertCount: number;
}) {
  const tabs: { id: TabId; label: string }[] = [
    { id: "history", label: "Service History" },
    { id: "insights", label: `Insights ${alertCount > 0 ? `(${alertCount})` : ""}` },
    { id: "upload", label: "+ Add Invoice" },
  ];

  return (
    <div style={{ padding: "0 24px", borderBottom: `1px solid ${COLORS.border}`, display: "flex", gap: 0 }}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          style={{
            padding: "12px 18px",
            background: "transparent",
            border: "none",
            borderBottom: `2px solid ${activeTab === tab.id ? COLORS.amber : "transparent"}`,
            color: activeTab === tab.id ? COLORS.amber : COLORS.textSecondary,
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
