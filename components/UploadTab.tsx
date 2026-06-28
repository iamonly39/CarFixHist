"use client";

import { useState } from "react";
import { CATEGORY_COLORS, CATEGORY_LABELS, COLORS } from "@/lib/constants";
import { fmt$, fmtMiles } from "@/lib/format";
import type { ExtractedInvoice } from "@/lib/types";
import Badge from "./Badge";

export interface DriveStatus {
  connected: boolean;
  folderId: string | null;
}

export interface SyncResult {
  totalInFolder: number;
  skipped: number;
  synced: number;
  errors: { file: string; error: string }[];
}

export default function UploadTab({
  uploading,
  uploadResult,
  uploadError,
  onFileSelected,
  onSave,
  onDiscard,
  driveStatus,
  onSaveFolderId,
  syncing,
  syncResult,
  onSyncDrive,
}: {
  uploading: boolean;
  uploadResult: ExtractedInvoice | null;
  uploadError: string | null;
  onFileSelected: (file: File) => void;
  onSave: () => void;
  onDiscard: () => void;
  driveStatus: DriveStatus | null;
  onSaveFolderId: (folderId: string) => void;
  syncing: boolean;
  syncResult: SyncResult | null;
  onSyncDrive: () => void;
}) {
  const [folderInput, setFolderInput] = useState(driveStatus?.folderId ?? "");

  return (
    <div style={{ maxWidth: 600, display: "flex", flexDirection: "column", gap: 36 }}>
      {/* Manual upload */}
      <div>
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>Add a Service Invoice</div>
          <div style={{ fontSize: 13, color: COLORS.textSecondary, lineHeight: 1.6 }}>
            Upload a PDF invoice and Claude will extract the service record automatically. Review before saving.
          </div>
        </div>

        {!uploadResult && (
          <label
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              padding: "48px 24px",
              border: `2px dashed ${COLORS.border}`,
              borderRadius: 10,
              cursor: uploading ? "wait" : "pointer",
              background: COLORS.surface,
            }}
          >
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onFileSelected(file);
                e.target.value = "";
              }}
              style={{ display: "none" }}
              disabled={uploading}
            />
            {uploading ? (
              <>
                <div style={{ fontSize: 28 }}>⚙️</div>
                <div style={{ fontSize: 13, color: COLORS.textSecondary }}>Parsing invoice with Claude…</div>
              </>
            ) : (
              <>
                <div style={{ fontSize: 28 }}>📄</div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>Drop a PDF invoice here</div>
                <div style={{ fontSize: 12, color: COLORS.textMuted }}>or click to browse</div>
              </>
            )}
          </label>
        )}

        {uploadError && (
          <div
            style={{
              marginTop: 16,
              padding: 14,
              background: COLORS.red + "15",
              border: `1px solid ${COLORS.red}44`,
              borderRadius: 8,
              fontSize: 13,
              color: COLORS.red,
            }}
          >
            {uploadError}
          </div>
        )}

        {uploadResult && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: 18 }}>
              <div
                style={{
                  fontSize: 11,
                  color: COLORS.textMuted,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  marginBottom: 12,
                }}
              >
                Extracted Data — Review Before Saving
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
                {[
                  ["Vehicle", `${uploadResult.vehicleYear ?? "—"} ${uploadResult.vehicleMake ?? ""} ${uploadResult.vehicleModel ?? ""}`],
                  ["VIN", uploadResult.vin || "—"],
                  ["Date", uploadResult.date],
                  ["Mileage", fmtMiles(uploadResult.mileage)],
                  ["Dealer", uploadResult.dealer],
                  ["Invoice #", uploadResult.invoiceNo || "—"],
                  ["Total", fmt$(uploadResult.grandTotal)],
                  ["Labor / Parts", `${fmt$(uploadResult.laborTotal)} / ${fmt$(uploadResult.partsTotal)}`],
                ].map(([label, val]) => (
                  <div key={label}>
                    <div style={{ fontSize: 10, color: COLORS.textMuted, textTransform: "uppercase", marginBottom: 2 }}>{label}</div>
                    <div style={{ fontSize: 13 }}>{val}</div>
                  </div>
                ))}
              </div>
              <div style={{ borderTop: `1px solid ${COLORS.border}`, paddingTop: 12 }}>
                <div style={{ fontSize: 11, color: COLORS.textMuted, textTransform: "uppercase", marginBottom: 8 }}>Line Items</div>
                {uploadResult.lineItems.map((li, i) => (
                  <div
                    key={i}
                    style={{ display: "flex", gap: 10, padding: "6px 0", borderBottom: `1px solid ${COLORS.border}22`, alignItems: "center" }}
                  >
                    <Badge label={CATEGORY_LABELS[li.category] ?? li.category} color={CATEGORY_COLORS[li.category] ?? COLORS.textMuted} />
                    <span style={{ flex: 1, fontSize: 13 }}>{li.description}</span>
                    <span style={{ fontFamily: "monospace", fontSize: 12, color: COLORS.textSecondary }}>
                      {li.total > 0 ? fmt$(li.total) : "N/C"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={onSave}
                style={{
                  flex: 1,
                  padding: "12px",
                  borderRadius: 7,
                  background: COLORS.amber,
                  border: "none",
                  color: "#000",
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                Save to Garage
              </button>
              <button
                onClick={onDiscard}
                style={{
                  padding: "12px 20px",
                  borderRadius: 7,
                  background: "transparent",
                  border: `1px solid ${COLORS.border}`,
                  color: COLORS.textSecondary,
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                Discard
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Google Drive ingestion */}
      <div style={{ borderTop: `1px solid ${COLORS.border}`, paddingTop: 28 }}>
        <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>Sync from Google Drive</div>
        <div style={{ fontSize: 13, color: COLORS.textSecondary, lineHeight: 1.6, marginBottom: 16 }}>
          Connect a Drive folder of invoice PDFs and sync new files automatically.
        </div>

        {!driveStatus?.connected ? (
          <a
            href="/api/drive/auth"
            style={{
              display: "inline-block",
              padding: "10px 18px",
              borderRadius: 7,
              background: COLORS.surface,
              border: `1px solid ${COLORS.border}`,
              color: COLORS.textPrimary,
              fontSize: 13,
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            Connect Google Drive
          </a>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Badge label="Connected" color={COLORS.green} />
            <div style={{ display: "flex", gap: 8 }}>
              <input
                value={folderInput}
                onChange={(e) => setFolderInput(e.target.value)}
                placeholder="Drive folder ID"
                style={{
                  flex: 1,
                  padding: "9px 12px",
                  borderRadius: 6,
                  border: `1px solid ${COLORS.border}`,
                  background: COLORS.surface,
                  color: COLORS.textPrimary,
                  fontSize: 13,
                }}
              />
              <button
                onClick={() => onSaveFolderId(folderInput)}
                style={{
                  padding: "9px 16px",
                  borderRadius: 6,
                  background: "transparent",
                  border: `1px solid ${COLORS.border}`,
                  color: COLORS.textSecondary,
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                Save
              </button>
            </div>
            <button
              onClick={onSyncDrive}
              disabled={syncing || !driveStatus.folderId}
              style={{
                padding: "10px 18px",
                borderRadius: 7,
                background: driveStatus.folderId ? COLORS.amber : COLORS.amberDim,
                border: "none",
                color: "#000",
                fontWeight: 700,
                fontSize: 13,
                cursor: driveStatus.folderId && !syncing ? "pointer" : "not-allowed",
                alignSelf: "flex-start",
              }}
            >
              {syncing ? "Syncing…" : "Sync Now"}
            </button>
            {!driveStatus.folderId && (
              <div style={{ fontSize: 12, color: COLORS.textMuted }}>Set a folder ID above before syncing.</div>
            )}
            {syncResult && (
              <div
                style={{
                  background: COLORS.surface,
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 8,
                  padding: 14,
                  fontSize: 12,
                  color: COLORS.textSecondary,
                }}
              >
                <div>
                  {syncResult.synced} synced · {syncResult.skipped} already ingested · {syncResult.totalInFolder} total in folder
                </div>
                {syncResult.errors.length > 0 && (
                  <div style={{ marginTop: 8, color: COLORS.red }}>
                    {syncResult.errors.map((e, i) => (
                      <div key={i}>
                        {e.file}: {e.error}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
