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

interface RunDetailPayload {
  run: {
    id: string;
    workflow_key: string | null;
    workflow_id: string;
    trigger_source: string;
    correlation_id: string;
    github_run_id: string | null;
    github_run_url: string | null;
    effectiveStatus: string;
    isStale: boolean;
    staleReason: string | null;
    current_step: string | null;
    processed_count: number;
    total_count: number | null;
    success_count: number;
    failed_count: number;
    retry_count: number;
    started_at: string;
    last_heartbeat_at: string | null;
    finished_at: string | null;
    redacted_error: string | null;
  };
  steps: Array<{
    id: string;
    step_key: string;
    step_order: number;
    label: string;
    status: string;
    duration_ms: number | null;
    processed_count: number;
    total_count: number | null;
    success_count: number;
    failed_count: number;
    error_message: string | null;
  }>;
  events: Array<{
    id: string;
    severity: string;
    step_key: string | null;
    event_type: string;
    message: string;
    occurred_at: string;
  }>;
}

export function RunDetailClient({ runId }: { runId: string }) {
  const [data, setData] = useState<RunDetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch(`/api/v1/admin/automation/${encodeURIComponent(runId)}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error?.message || `HTTP ${res.status}`);
      }
      setData(await res.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat detail eksekusi.");
    } finally {
      setLoading(false);
    }
  }, [runId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return <ShimmerText>Memuat timeline eksekusi...</ShimmerText>;
  }

  if (error || !data) {
    return (
      <div className="space-y-4">
        <Link href="/admin/automation" className="text-xs underline">
          ← Kembali ke Automation
        </Link>
        <Alert color="danger" title="Execution tidak ditemukan" description={error ?? "Data tidak tersedia."} />
      </div>
    );
  }

  const { run, steps, events } = data;
  const completedSteps = steps.filter((s) => s.status === "completed").length;
  const progress = formatHonestProgress({
    processedCount: run.processed_count,
    totalCount: run.total_count,
    completedSteps,
    totalSteps: steps.length,
  });

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link href="/admin/automation" className="text-xs text-secondary hover:underline">
          ← Kembali ke Automation
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight">
                {run.workflow_key || run.workflow_id}
              </h1>
              <WorkflowStatusBadge status={run.effectiveStatus} />
            </div>
            <p className="text-xs text-secondary font-mono">
              Run ID: {run.id} · Trigger: {run.trigger_source} · {progress.label}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {run.github_run_url && (
              <a
                href={run.github_run_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs underline"
              >
                GitHub Actions Run ↗
              </a>
            )}
            <Button color="secondary" variant="outline" size="sm" onClick={() => load()}>
              Refresh
            </Button>
          </div>
        </div>
      </div>

      {run.isStale && (
        <Alert
          color="warning"
          title="Eksekusi Terdeteksi Stale / Terputus"
          description={run.staleReason || "Heartbeat tidak diperbarui melewati batas waktu."}
        />
      )}

      {run.redacted_error && (
        <Alert color="danger" title="Error Eksekusi (Tersanitasi)" description={run.redacted_error} />
      )}

      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="rounded-lg border border-subtle p-3">
          <p className="text-secondary">Started</p>
          <p className="font-medium mt-0.5">{new Date(run.started_at).toLocaleString("id-ID")}</p>
        </div>
        <div className="rounded-lg border border-subtle p-3">
          <p className="text-secondary">Last Heartbeat</p>
          <p className="font-medium mt-0.5">
            {run.last_heartbeat_at ? new Date(run.last_heartbeat_at).toLocaleString("id-ID") : "—"}
          </p>
        </div>
        <div className="rounded-lg border border-subtle p-3">
          <p className="text-secondary">Success / Failed</p>
          <p className="font-medium mt-0.5 tabular-nums">
            {run.success_count} ok / {run.failed_count} fail
          </p>
        </div>
        <div className="rounded-lg border border-subtle p-3">
          <p className="text-secondary">Retries</p>
          <p className="font-medium mt-0.5 tabular-nums">{run.retry_count}</p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold">Step-by-Step Timeline ({steps.length})</h2>
        {steps.length === 0 ? (
          <EmptyMessage>
            <EmptyMessage.Title>Belum ada step tercatat</EmptyMessage.Title>
            <EmptyMessage.Description>
              Step timeline akan tampil begitu runner mulai mengirim event langkah ke Supabase.
            </EmptyMessage.Description>
          </EmptyMessage>
        ) : (
          <ol className="space-y-2">
            {steps.map((step) => (
              <li
                key={step.id}
                className="rounded-lg border border-subtle p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-secondary">#{step.step_order}</span>
                    <span className="text-sm font-medium">{step.label}</span>
                    <WorkflowStatusBadge status={step.status} />
                  </div>
                  {step.error_message && (
                    <p className="text-xs text-danger">{step.error_message}</p>
                  )}
                </div>
                <div className="text-xs text-secondary tabular-nums">
                  {step.duration_ms != null ? `${step.duration_ms} ms` : "—"} ·{" "}
                  {step.processed_count}
                  {step.total_count != null ? ` / ${step.total_count}` : ""} rec
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold">Structured Logs ({events.length})</h2>
        {events.length === 0 ? (
          <p className="text-xs text-secondary">Belum ada event log untuk run ini.</p>
        ) : (
          <div className="rounded-lg border border-subtle divide-y divide-subtle text-xs">
            {events.map((ev) => (
              <div key={ev.id} className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Badge
                      color={
                        ev.severity === "error" || ev.severity === "critical"
                          ? "danger"
                          : ev.severity === "warn"
                          ? "warning"
                          : "secondary"
                      }
                    >
                      {ev.severity}
                    </Badge>
                    <span className="font-mono text-secondary">{ev.event_type}</span>
                  </div>
                  <p>{ev.message}</p>
                </div>
                <span className="text-secondary shrink-0">
                  {new Date(ev.occurred_at).toLocaleTimeString("id-ID")}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
