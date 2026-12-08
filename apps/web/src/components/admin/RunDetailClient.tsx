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

const WORKFLOW_TITLES: Record<string, string> = {
  "discovery-pipeline": "Pencarian & Validasi Lowongan",
  "instagram-publish": "Pembuatan Poster & Posting Instagram",
  "daily-maintenance": "Perawatan Harian & Cek Kedaluwarsa",
  "p00-observability-test": "Uji Koneksi & Observability Sistem",
};

function formatDuration(ms: number | null): string {
  if (ms == null) return "—";
  if (ms < 1000) return `${ms} ms`;
  return `${(ms / 1000).toFixed(1)} detik`;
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
    return <ShimmerText>Memuat detail langkah eksekusi...</ShimmerText>;
  }

  if (error || !data) {
    return (
      <div className="space-y-4">
        <Link href="/admin/automation" className="text-xs text-secondary hover:underline">
          ← Kembali ke Otomasi
        </Link>
        <Alert color="danger" title="Eksekusi tidak ditemukan" description={error ?? "Data tidak tersedia."} />
      </div>
    );
  }

  const { run, steps, events } = data;
  const key = run.workflow_key || run.workflow_id;
  const friendlyTitle = WORKFLOW_TITLES[key] || key;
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
          ← Kembali ke Otomasi
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight">{friendlyTitle}</h1>
              <WorkflowStatusBadge status={run.effectiveStatus} />
            </div>
            <p className="text-xs text-secondary">
              Progres: {progress.label} · Dimulai{" "}
              {new Date(run.started_at).toLocaleString("id-ID", {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {run.github_run_url && (
              <a
                href={run.github_run_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-secondary hover:underline"
              >
                Buka di GitHub ↗
              </a>
            )}
            <Button color="secondary" variant="outline" size="sm" onClick={() => load()}>
              Segarkan
            </Button>
          </div>
        </div>
      </div>

      {run.isStale && (
        <Alert
          color="warning"
          title="Proses Terdeteksi Terputus (Stale)"
          description={run.staleReason || "Tidak ada sinyal aktif melewati batas waktu."}
        />
      )}

      {run.redacted_error && (
        <Alert color="danger" title="Terjadi Kesalahan" description={run.redacted_error} />
      )}

      {/* Visual Step-by-Step Vertical Timeline */}
      <section className="rounded-xl border border-black/[0.08] dark:border-white/[0.1] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Tahapan Proses ({completedSteps} dari {steps.length} selesai)</h2>
          <span className="text-xs text-secondary">
            {run.success_count} berhasil · {run.failed_count} gagal
          </span>
        </div>

        {steps.length === 0 ? (
          <EmptyMessage>
            <EmptyMessage.Title>Menunggu langkah pertama</EmptyMessage.Title>
            <EmptyMessage.Description>
              Tahapan akan muncul otomatis begitu proses mulai berjalan.
            </EmptyMessage.Description>
          </EmptyMessage>
        ) : (
          <ol className="space-y-3">
            {steps.map((step) => {
              const dotColor =
                step.status === "completed"
                  ? "bg-emerald-500 text-white"
                  : step.status === "failed"
                  ? "bg-red-500 text-white"
                  : step.status === "running"
                  ? "bg-sky-500 text-white"
                  : "bg-neutral-200 dark:bg-neutral-800 text-secondary";
              return (
                <li
                  key={step.id}
                  className="flex items-start justify-between gap-3 rounded-lg bg-black/[0.02] dark:bg-white/[0.03] px-3.5 py-3"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${dotColor}`}
                    >
                      {step.status === "completed" ? "✓" : step.step_order}
                    </span>
                    <div className="space-y-0.5">
                      <p className="text-sm font-medium">{step.label}</p>
                      {step.error_message && (
                        <p className="text-xs text-red-600 dark:text-red-400">{step.error_message}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-xs text-secondary">
                    <span>{formatDuration(step.duration_ms)}</span>
                    <WorkflowStatusBadge status={step.status} />
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {/* Clean Activity Log */}
      {events.length > 0 && (
        <section className="rounded-xl border border-black/[0.08] dark:border-white/[0.1] p-5 space-y-3">
          <h2 className="text-sm font-semibold">Catatan Aktivitas</h2>
          <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08] text-xs">
            {events.map((ev) => (
              <div key={ev.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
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
                  <span className="truncate">{ev.message}</span>
                </div>
                <span className="text-secondary shrink-0">
                  {new Date(ev.occurred_at).toLocaleTimeString("id-ID", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                  })}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
