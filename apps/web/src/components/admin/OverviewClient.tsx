"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Alert } from "@openai/apps-sdk-ui/components/Alert";
import { Badge } from "@openai/apps-sdk-ui/components/Badge";
import { Button } from "@openai/apps-sdk-ui/components/Button";
import { EmptyMessage } from "@openai/apps-sdk-ui/components/EmptyMessage";
import { ShimmerText } from "@openai/apps-sdk-ui/components/ShimmerText";
import { WorkflowStatusBadge } from "./WorkflowStatusBadge";

interface OverviewData {
  metrics: {
    activeJobs: number;
    discoveredToday: number;
    quarantinedJobs: number;
    rejectedOrDuplicateJobs: number;
    runningWorkflows: number;
    staleWorkflows: number;
    scheduledPosts: number;
    publishedPosts: number;
    automationSuccessNumerator: number;
    automationSuccessDenominator: number;
  };
  settings: {
    publishingEnabled: boolean;
    slotsWib: string[];
  };
  recentRuns: Array<{
    id: string;
    workflow_key: string | null;
    workflow_id: string;
    effectiveStatus: string;
    isStale: boolean;
    started_at: string;
    processed_count: number;
  }>;
  criticalErrors: Array<{
    id: string;
    workflow_key: string | null;
    severity: string;
    message: string;
    occurred_at: string;
  }>;
  generatedAt: string;
}

export function OverviewClient() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (isBg = false) => {
    if (isBg) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/admin/overview", { cache: "no-store" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error?.message || `HTTP ${res.status}`);
      }
      setData(await res.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data overview.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);

  if (loading) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold tracking-tight">Overview</h1>
        <ShimmerText>Memuat ringkasan operasional dari Supabase...</ShimmerText>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold tracking-tight">Overview</h1>
        <Alert color="danger" title="Gagal memuat overview" description={error ?? "Data tidak tersedia."} />
        <Button color="primary" size="sm" onClick={() => load(false)}>
          Coba Lagi
        </Button>
      </div>
    );
  }

  const m = data.metrics;
  const successRateLabel =
    m.automationSuccessDenominator > 0
      ? `${m.automationSuccessNumerator} / ${m.automationSuccessDenominator} runs`
      : "Belum ada run selesai";

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Overview</h1>
          <p className="text-xs text-secondary">
            Data aktual Supabase · Diperbarui {new Date(data.generatedAt).toLocaleString("id-ID")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge color={data.settings.publishingEnabled ? "success" : "warning"}>
            {data.settings.publishingEnabled ? "IG Publishing: ON" : "IG Publishing: PAUSED (Dry-Run)"}
          </Badge>
          <Button color="secondary" variant="outline" size="sm" disabled={refreshing} onClick={() => load(true)}>
            {refreshing ? "Menyegarkan..." : "Refresh"}
          </Button>
        </div>
      </header>

      {m.staleWorkflows > 0 && (
        <Alert
          color="warning"
          title={`${m.staleWorkflows} workflow terdeteksi stale / terputus`}
          description="Periksa modul Automation untuk melihat status heartbeat dan melakukan rekonsiliasi."
        />
      )}

      <section aria-label="Metrik operasional" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Active Jobs", value: String(m.activeJobs) },
          { label: "Discovered Today", value: String(m.discoveredToday) },
          { label: "Needs Review", value: String(m.quarantinedJobs) },
          { label: "Rejected / Dup", value: String(m.rejectedOrDuplicateJobs) },
          { label: "Running Now", value: String(m.runningWorkflows) },
          { label: "Scheduled IG", value: String(m.scheduledPosts) },
          { label: "Published IG", value: String(m.publishedPosts) },
          { label: "Success Rate", value: successRateLabel },
        ].map((item) => (
          <div key={item.label} className="rounded-lg border border-subtle p-3.5 space-y-1">
            <p className="text-xs text-secondary">{item.label}</p>
            <p className="text-lg font-semibold tabular-nums">{item.value}</p>
          </div>
        ))}
      </section>

      <section className="rounded-lg border border-subtle p-4 space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Jadwal Slot Instagram (WIB) & Biaya</h2>
          <Badge color="info">Target $0/mo Free Tier</Badge>
        </div>
        <p className="text-xs text-secondary">
          Slot harian: {Array.isArray(data.settings.slotsWib) ? data.settings.slotsWib.join(" & ") : "07:00 & 17:00"} WIB
          · Otomatis dilewati bila 0 lowongan eligible.
        </p>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Eksekusi Workflow Terbaru</h2>
          <Link href="/admin/automation" className="text-xs underline">
            Buka Automation →
          </Link>
        </div>
        {data.recentRuns.length === 0 ? (
          <EmptyMessage>
            <EmptyMessage.Title>Belum ada riwayat eksekusi</EmptyMessage.Title>
            <EmptyMessage.Description>
              Jalankan workflow dari modul Automation atau GitHub Actions untuk melihat log nyata.
            </EmptyMessage.Description>
          </EmptyMessage>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-subtle">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-subtle text-xs text-secondary">
                <tr>
                  <th className="px-3 py-2 font-medium">Workflow</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 font-medium">Processed</th>
                  <th className="px-3 py-2 font-medium">Started</th>
                  <th className="px-3 py-2 font-medium">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-subtle">
                {data.recentRuns.map((run) => (
                  <tr key={run.id}>
                    <td className="px-3 py-2 font-medium">{run.workflow_key || run.workflow_id}</td>
                    <td className="px-3 py-2">
                      <WorkflowStatusBadge status={run.effectiveStatus} />
                    </td>
                    <td className="px-3 py-2 tabular-nums">{run.processed_count}</td>
                    <td className="px-3 py-2 text-xs text-secondary">
                      {new Date(run.started_at).toLocaleString("id-ID")}
                    </td>
                    <td className="px-3 py-2">
                      <Link href={`/admin/automation/${run.id}`} className="text-xs underline">
                        Inspect
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {data.criticalErrors.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold">Error Kritis Terbaru</h2>
          <div className="space-y-2">
            {data.criticalErrors.map((err) => (
              <Alert
                key={err.id}
                color="danger"
                title={`${err.workflow_key || "system"} · ${new Date(err.occurred_at).toLocaleString("id-ID")}`}
                description={err.message}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
