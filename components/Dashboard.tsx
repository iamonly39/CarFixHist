"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { COLORS } from "@/lib/constants";
import type { ExtractedInvoice, ServiceChain, ServiceRecord, Vehicle } from "@/lib/types";
import Header from "./Header";
import OdometerStrip from "./OdometerStrip";
import Tabs, { TabId } from "./Tabs";
import HistoryTab from "./HistoryTab";
import InsightsTab from "./InsightsTab";
import UploadTab, { DriveStatus, SyncResult } from "./UploadTab";

export default function Dashboard() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<string>("");
  const [records, setRecords] = useState<ServiceRecord[]>([]);
  const [chains, setChains] = useState<ServiceChain[]>([]);
  const [activeTab, setActiveTab] = useState<TabId>("history");
  const [expandedRecord, setExpandedRecord] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<ExtractedInvoice | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [driveStatus, setDriveStatus] = useState<DriveStatus | null>(null);
  const [driveBanner, setDriveBanner] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<SyncResult | null>(null);

  const refreshDriveStatus = useCallback(async () => {
    const res = await fetch("/api/drive/status");
    setDriveStatus(await res.json());
  }, []);

  const refreshRecords = useCallback(async (vehicleId: string) => {
    const [recordsRes, chainsRes] = await Promise.all([
      fetch(`/api/records?vehicleId=${vehicleId}`),
      fetch(`/api/chains?vehicleId=${vehicleId}`),
    ]);
    setRecords(await recordsRes.json());
    setChains(await chainsRes.json());
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const drive = params.get("drive");
    if (drive === "connected") setDriveBanner("Google Drive connected.");
    else if (drive === "no_refresh_token")
      setDriveBanner("Already authorized — revoke access at myaccount.google.com/permissions and reconnect.");
    else if (drive === "error") setDriveBanner("Could not connect Google Drive.");
    if (drive) window.history.replaceState({}, "", window.location.pathname);

    (async () => {
      try {
        const res = await fetch("/api/vehicles");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load vehicles");
        setVehicles(data);
        if (data.length > 0) setSelectedVehicle(data[0].id);
        await refreshDriveStatus();
      } catch (err: any) {
        setLoadError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [refreshDriveStatus]);

  useEffect(() => {
    if (selectedVehicle) refreshRecords(selectedVehicle);
  }, [selectedVehicle, refreshRecords]);

  const sortedRecords = useMemo(
    () => [...records].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [records]
  );
  const chainsById = useMemo(() => Object.fromEntries(chains.map((c) => [c.id, c])), [chains]);

  const totalSpend = sortedRecords.reduce((s, r) => s + r.total, 0);
  const latestMileage = sortedRecords[0]?.mileage || 0;
  const flaggedCount = sortedRecords.flatMap((r) => r.line_items.filter((li) => li.flagged)).length;
  const activeChainCount = chains.filter((c) => sortedRecords.some((r) => r.service_chain_id === c.id)).length;

  const handleFileSelected = useCallback(async (file: File) => {
    setUploading(true);
    setUploadResult(null);
    setUploadError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setUploadResult(data);
    } catch (err: any) {
      setUploadError(err.message);
    } finally {
      setUploading(false);
    }
  }, []);

  const saveExtracted = useCallback(async () => {
    if (!uploadResult) return;
    const res = await fetch("/api/records", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ extracted: uploadResult, vehicleId: selectedVehicle }),
    });
    if (!res.ok) {
      const data = await res.json();
      setUploadError(data.error || "Could not save record");
      return;
    }
    setUploadResult(null);
    setActiveTab("history");
    await refreshRecords(selectedVehicle);
  }, [uploadResult, selectedVehicle, refreshRecords]);

  const handleSaveFolderId = useCallback(
    async (folderId: string) => {
      await fetch("/api/drive/folder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folderId }),
      });
      await refreshDriveStatus();
    },
    [refreshDriveStatus]
  );

  const handleSyncDrive = useCallback(async () => {
    setSyncing(true);
    setSyncResult(null);
    try {
      const res = await fetch("/api/drive/sync", { method: "POST" });
      const data = await res.json();
      setSyncResult(data);
      if (selectedVehicle) await refreshRecords(selectedVehicle);
    } finally {
      setSyncing(false);
    }
  }, [selectedVehicle, refreshRecords]);

  if (loading) {
    return (
      <div style={{ background: COLORS.bg, minHeight: "100vh", color: COLORS.textSecondary, padding: 24 }}>
        Loading…
      </div>
    );
  }

  if (loadError) {
    return (
      <div style={{ background: COLORS.bg, minHeight: "100vh", color: COLORS.red, padding: 24 }}>
        Could not load data from Supabase: {loadError}
      </div>
    );
  }

  if (vehicles.length === 0) {
    return (
      <div style={{ background: COLORS.bg, minHeight: "100vh", color: COLORS.textSecondary, padding: 24 }}>
        No vehicles yet. Apply the Supabase seed data or add a vehicle to get started.
      </div>
    );
  }

  return (
    <div
      style={{
        background: COLORS.bg,
        minHeight: "100vh",
        color: COLORS.textPrimary,
        fontFamily: "'Inter', -apple-system, sans-serif",
        fontSize: 14,
      }}
    >
      <Header vehicles={vehicles} selectedVehicle={selectedVehicle} onSelect={setSelectedVehicle} />

      <OdometerStrip
        totalSpend={totalSpend}
        latestMileage={latestMileage}
        recordCount={sortedRecords.length}
        alertCount={flaggedCount}
        chainCount={activeChainCount}
      />

      {driveBanner && (
        <div
          style={{
            padding: "10px 24px",
            background: COLORS.blue + "15",
            borderBottom: `1px solid ${COLORS.blue}44`,
            color: COLORS.blue,
            fontSize: 13,
          }}
        >
          {driveBanner}
        </div>
      )}

      <Tabs activeTab={activeTab} onChange={setActiveTab} alertCount={flaggedCount} />

      <div style={{ padding: 24, maxWidth: 960, margin: "0 auto" }}>
        {activeTab === "history" && (
          <HistoryTab
            records={sortedRecords}
            chainsById={chainsById}
            expandedRecord={expandedRecord}
            onToggleExpand={setExpandedRecord}
          />
        )}

        {activeTab === "insights" && <InsightsTab records={sortedRecords} chains={chains} />}

        {activeTab === "upload" && (
          <UploadTab
            uploading={uploading}
            uploadResult={uploadResult}
            uploadError={uploadError}
            onFileSelected={handleFileSelected}
            onSave={saveExtracted}
            onDiscard={() => {
              setUploadResult(null);
              setUploadError(null);
            }}
            driveStatus={driveStatus}
            onSaveFolderId={handleSaveFolderId}
            syncing={syncing}
            syncResult={syncResult}
            onSyncDrive={handleSyncDrive}
          />
        )}
      </div>
    </div>
  );
}
