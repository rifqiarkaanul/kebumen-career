"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Alert } from "@openai/apps-sdk-ui/components/Alert";
import { Badge } from "@openai/apps-sdk-ui/components/Badge";
import { Button } from "@openai/apps-sdk-ui/components/Button";
import { EmptyMessage } from "@openai/apps-sdk-ui/components/EmptyMessage";
import { ShimmerText } from "@openai/apps-sdk-ui/components/ShimmerText";
import { formatHonestProgress } from "@kebumen-career/domain";
import { WorkflowStatusBadge } from "./WorkflowStatusBadge";
import { ConfirmDialog } from "./ConfirmDialog";

interface WorkflowRow {
  workflow_key: string;
  name: string;
  github_workflow_file: string;
  trigger_type: string;
  schedule_cron: string | null;
  enabled: boolean;
  supports_dispatch: boolean;
}

interface RunRow {
  id: string;
  workflow_key: string | null;
  workflow_id: string;
  trigger_source: string;
  effectiveStatus: string;
  isStale: boolean;
  staleReason: string | null;
  current_step: string | null;
  processed_count: number;
  total_count: number | null;
  retry_count: number;
  started_at: string;
  finished_at: string | null;
  redacted_error: string | null;
}

interface AutomationPayload {
  workflows: WorkflowRow[];
  runs: RunRow[];
  dispatchConfigured: boolean;
  generatedAt: string;
}

export function AutomationClient() {
  const [data, setData] = useState<AutomationPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: "info" | "danger"; text: string } | null>(null);
  const [confirmKey, setConfirmKey] = useState<string | null>(null);
  const [dispatching, setDispatching] = useState(false);

  const load = useCallback(async (isBg = false) => {
    if (isBg) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/admin/automation", { cache: "no-store" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error?.message || `HTTP ${res.status}`);
      }
      setData(await res.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data otomasi.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);

  // Conditional polling: poll every 12s ONLY while an active run is displayed & tab visible
  useEffect(() => {
    const hasActive = (data?.runs ?? []).some((r) =>
      ["queued", "running", "retrying"].includes(r.effectiveStatus)
    );
    if (!hasActive) return;
    const id = setInterval(() => {
      if (document.visibilityState === "visible") {
        void load(true);
      }
    }, 12_000);
    return () => clearInterval(id);
  }, [data, load]);

  async function handleDispatch(workflowKey: string) {
    setDispatching(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/v1/admin/automation/dispatch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workflowKey }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({
          kind: "danger",
          text: body?.error?.message || `Dispatch gagal (HTTP ${res.status}).`,
        });
      } else {
        setFeedback({
          kind: "info",
          text: `Workflow ${workflowKey} berhasil dikirim ke GitHub Actions (status: queued).`,
        });
        await load(true);
      }
    } finally {
      setDispatching(false);
      setConfirmKey(null);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold tracking-tight">Automation Monitoring</h1>
        <ShimmerText>Memuat katalog workflow dan riwayat eksekusi...</ShimmerText>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold tracking-tight">Automation Monitoring</h1>
        <Alert color="danger" title="Gagal memuat Automation" description={error ?? "Data kosong."} />
        <Button color="primary" size="sm" onClick={() => load(false)}>
          Coba Lagi
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Automation Monitoring</h1>
          <p className="text-xs text-secondary">
            Status real-time GitHub Actions + Supabase · Diperbarui{" "}
            {new Date(data.generatedAt).toLocaleString("id-ID")}
          </p>
        </div>
        <Button color="secondary" variant="outline" size="sm" disabled={refreshing} onClick={() => load(true)}>
          {refreshing ? "Menyegarkan..." : "Refresh"}
        </Button>
      </header>

      {!data.dispatchConfigured && (
        <Alert
          color="info"
          title="Manual Trigger Server Belum Dikonfigurasi"
          description="Set environment variable server-only GITHUB_DISPATCH_TOKEN (Fine-grained PAT dengan izin Actions: Read & Write) untuk mengaktifkan tombol Run Workflow dari dashboard."
        />
      )}

      {feedback && (
        <Alert
          color={feedback.kind}
          title={feedback.kind === "info" ? "Dispatch Terkirim" : "Aksi Tidak Dapat Dijalankan"}
          description={feedback.text}
        />
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold">Workflow Terdaftar ({data.workflows.length})</h2>
        <div className="overflow-x-auto rounded-lg border border-subtle">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-subtle text-xs text-secondary">
              <tr>
                <th className="px-3 py-2 font-medium">Workflow</th>
                <th className="px-3 py-2 font-medium">Trigger / Cron (UTC)</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Kontrol</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-subtle">
              {data.workflows.map((wf) => (
                <tr key={wf.workflow_key}>
                  <td className="px-3 py-2">
                    <p className="font-medium">{wf.name}</p>
                    <p className="text-xs text-secondary">{wf.github_workflow_file}</p>
                  </td>
                  <td className="px-3 py-2 text-xs text-secondary">
                    {wf.trigger_type} {wf.schedule_cron ? `(${wf.schedule_cron})` : ""}
                  </td>
                  <td className="px-3 py-2">
                    <Badge color={wf.enabled ? "success" : "secondary"}>
                      {wf.enabled ? "Enabled" : "Paused"}
                    </Badge>
                  </td>
                  <td className="px-3 py-2">
                    <Button
                      color="secondary"
                      variant="outline"
                      size="sm"
                      disabled={!wf.supports_dispatch || !data.dispatchConfigured}
                      onClick={() => setConfirmKey(wf.workflow_key)}
                    >
                      Run Workflow
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold">Riwayat Eksekusi ({data.runs.length})</h2>
        {data.runs.length === 0 ? (
          <EmptyMessage>
            <EmptyMessage.Title>Belum ada eksekusi tercatat</EmptyMessage.Title>
            <EmptyMessage.Description>
              Setiap eksekusi GitHub Actions yang melapor ke Supabase akan muncul di sini.
            </EmptyMessage.Description>
          </EmptyMessage>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-subtle">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-subtle text-xs text-secondary">
                <tr>
                  <th className="px-3 py-2 font-medium">Workflow</th>
                  <th className="px-3 py-2 font-medium">State</th>
                  <th className="px-3 py-2 font-medium">Step & Progress</th>
                  <th className="px-3 py-2 font-medium">Started</th>
                  <th className="px-3 py-2 font-medium">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-subtle">
                {data.runs.map((run) => {
                  const prog = formatHonestProgress({
                    processedCount: run.processed_count,
                    totalCount: run.total_count,
                  });
                  return (
                    <tr key={run.id}>
                      <td className="px-3 py-2">
                        <p className="font-medium">{run.workflow_key || run.workflow_id}</p>
                        <p className="text-xs text-secondary">{run.trigger_source}</p>
                      </td>
                      <td className="px-3 py-2 space-y-1">
                        <WorkflowStatusBadge status={run.effectiveStatus} />
                        {run.isStale && run.staleReason && (
                          <p className="text-xs text-danger">{run.staleReason}</p>
                        )}
                      </td>
                      <td className="px-3 py-2 text-xs">
                        <p className="font-medium">{run.current_step || "—"}</p>
                        <p className="text-secondary">{prog.label}</p>
                      </td>
                      <td className="px-3 py-2 text-xs text-secondary">
                        {new Date(run.started_at).toLocaleString("id-ID")}
                      </td>
                      <td className="px-3 py-2">
                        <Link href={`/admin/automation/${run.id}`} className="text-xs underline">
                          Timeline →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(confirmKey)}
        title="Konfirmasi Manual Trigger Workflow"
        description={`Jalankan workflow "${confirmKey}" melalui GitHub Actions sekarang? Aksi ini tercatat di audit log.`}
        confirmLabel="Jalankan"
        busy={dispatching}
        onConfirm={() => confirmKey && void handleDispatch(confirmKey)}
        onCancel={() => setConfirmKey(null)}
      />
    </div>
  );
}
