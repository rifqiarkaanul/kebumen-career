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

const WORKFLOW_COPY: Record<
  string,
  { title: string; desc: string; scheduleLabel: string; iconPath: string }
> = {
  "discovery-pipeline": {
    title: "Pencarian & Validasi Lowongan",
    desc: "Mencari lowongan resmi wilayah Kebumen, merapikan data dengan AI, dan menyaring duplikat atau indikasi penipuan.",
    scheduleLabel: "Otomatis setiap 3 jam",
    iconPath: "M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z",
  },
  "instagram-publish": {
    title: "Pembuatan Poster & Posting Instagram",
    desc: "Merender poster JPEG 4:5 otomatis, membuat caption, lalu memublikasikan ke Instagram (skip jika 0 loker baru).",
    scheduleLabel: "2× sehari · 07:00 & 17:00 WIB",
    iconPath: "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z",
  },
  "daily-maintenance": {
    title: "Perawatan Harian & Cek Kedaluwarsa",
    desc: "Menutup lowongan kedaluwarsa, membersihkan file poster >90 hari, cek kesehatan sumber, dan mengirim ringkasan Telegram.",
    scheduleLabel: "Setiap hari · 01:00 WIB",
    iconPath: "M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z",
  },
  "p00-observability-test": {
    title: "Uji Koneksi & Observability Sistem",
    desc: "Tes aman 3 langkah untuk memastikan GitHub Actions dan Supabase saling terhubung dengan normal.",
    scheduleLabel: "Hanya dijalankan manual",
    iconPath: "M3 12h4l3-9 4 18 3-9h4",
  },
};

function friendlyTrigger(source: string): string {
  if (source === "schedule") return "Otomatis terjadwal";
  if (source === "dashboard_manual" || source === "github_workflow_dispatch") return "Dijalankan manual";
  if (source === "manual_spike") return "Uji sistem";
  return source;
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

  // Conditional polling every 12s ONLY while an active run is displayed & tab visible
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
          text: body?.error?.message || `Gagal menjalankan otomasi (HTTP ${res.status}).`,
        });
      } else {
        setFeedback({
          kind: "info",
          text: `Perintah berhasil dikirim. Proses sedang masuk antrean dan akan segera berjalan.`,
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
        <h1 className="text-2xl font-semibold tracking-tight">Otomasi</h1>
        <ShimmerText>Memuat daftar proses otomatis dan riwayat terbaru...</ShimmerText>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight">Otomasi</h1>
        <Alert color="danger" title="Gagal memuat halaman Otomasi" description={error ?? "Data tidak tersedia."} />
        <Button color="primary" size="sm" onClick={() => load(false)}>
          Coba Lagi
        </Button>
      </div>
    );
  }

  const activeCount = data.runs.filter((r) =>
    ["queued", "running", "retrying"].includes(r.effectiveStatus)
  ).length;
  const staleCount = data.runs.filter((r) => r.isStale).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Otomasi</h1>
          <p className="text-xs text-secondary mt-0.5">
            Semua tugas otomatis yang berjalan di latar belakang · Diperbarui{" "}
            {new Date(data.generatedAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} WIB
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge color={activeCount > 0 ? "info" : "secondary"}>
            {activeCount > 0 ? `${activeCount} sedang berjalan` : "Semua idle"}
          </Badge>
          <Button color="secondary" variant="outline" size="sm" disabled={refreshing} onClick={() => load(true)}>
            {refreshing ? "Menyegarkan..." : "Segarkan"}
          </Button>
        </div>
      </header>

      {staleCount > 0 && (
        <Alert
          color="warning"
          title={`${staleCount} proses terdeteksi macet / terputus`}
          description="Proses tidak mengirim sinyal aktif (heartbeat) melebihi batas waktu. Klik proses terkait untuk melihat detailnya."
        />
      )}

      {feedback && (
        <Alert
          color={feedback.kind}
          title={feedback.kind === "info" ? "Berhasil Dikirim" : "Tidak Dapat Dijalankan"}
          description={feedback.text}
        />
      )}

      {/* 1. Visual Workflow Cards (Plain Indonesian, 2-column grid) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Daftar Tugas Otomatis</h2>
          {!data.dispatchConfigured && (
            <span className="text-xs text-secondary">
              Tombol &ldquo;Jalankan Sekarang&rdquo; aktif setelah token GitHub dipasang di server
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {data.workflows.map((wf) => {
            const copy = WORKFLOW_COPY[wf.workflow_key] ?? {
              title: wf.name,
              desc: "Tugas otomasi terdaftar.",
              scheduleLabel: wf.schedule_cron ? "Terjadwal otomatis" : "Manual",
              iconPath: "M13 10V3L4 14h7v7l9-11h-7z",
            };
            const lastRun = data.runs.find(
              (r) => (r.workflow_key || r.workflow_id) === wf.workflow_key
            );

            return (
              <div
                key={wf.workflow_key}
                className="rounded-xl border border-black/[0.08] dark:border-white/[0.1] p-4 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-black/[0.04] dark:bg-white/[0.07] text-neutral-700 dark:text-neutral-200">
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d={copy.iconPath} />
                        </svg>
                      </span>
                      <h3 className="text-sm font-semibold leading-snug">{copy.title}</h3>
                    </div>
                    <Badge color={wf.enabled ? "success" : "secondary"}>
                      {wf.enabled ? "Aktif" : "Dijeda"}
                    </Badge>
                  </div>
                  <p className="text-xs text-secondary leading-relaxed">{copy.desc}</p>
                </div>

                <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-secondary space-y-0.5">
                    <p className="font-medium text-primary/80">{copy.scheduleLabel}</p>
                    <p>
                      Terakhir:{" "}
                      {lastRun
                        ? new Date(lastRun.started_at).toLocaleString("id-ID", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Belum pernah jalan"}
                    </p>
                  </div>
                  <Button
                    color="secondary"
                    variant="outline"
                    size="sm"
                    disabled={!wf.supports_dispatch || !data.dispatchConfigured}
                    onClick={() => setConfirmKey(wf.workflow_key)}
                  >
                    Jalankan Sekarang
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Clean Visual Execution History */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold">Riwayat Eksekusi ({data.runs.length})</h2>
        {data.runs.length === 0 ? (
          <EmptyMessage>
            <EmptyMessage.Title>Belum ada riwayat eksekusi</EmptyMessage.Title>
            <EmptyMessage.Description>
              Setiap kali tugas otomatis berjalan, status dan langkah-langkahnya akan tercatat di sini.
            </EmptyMessage.Description>
          </EmptyMessage>
        ) : (
          <div className="rounded-xl border border-black/[0.08] dark:border-white/[0.1] divide-y divide-black/[0.06] dark:divide-white/[0.08]">
            {data.runs.map((run) => {
              const key = run.workflow_key || run.workflow_id;
              const title = WORKFLOW_COPY[key]?.title || key;
              const prog = formatHonestProgress({
                processedCount: run.processed_count,
                totalCount: run.total_count,
              });
              const dotColor =
                run.effectiveStatus === "completed"
                  ? "bg-emerald-500"
                  : run.effectiveStatus === "failed" || run.isStale
                  ? "bg-red-500"
                  : ["running", "queued", "retrying"].includes(run.effectiveStatus)
                  ? "bg-sky-500"
                  : "bg-neutral-400";

              return (
                <Link
                  key={run.id}
                  href={`/admin/automation/${run.id}`}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${dotColor}`} />
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-sm font-medium truncate">{title}</p>
                      <p className="text-xs text-secondary">
                        {friendlyTrigger(run.trigger_source)} · {prog.label} ·{" "}
                        {new Date(run.started_at).toLocaleString("id-ID", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                      {run.isStale && run.staleReason && (
                        <p className="text-xs text-red-600 dark:text-red-400">{run.staleReason}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
                    <WorkflowStatusBadge status={run.effectiveStatus} />
                    <span className="text-xs text-secondary">Lihat Detail →</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(confirmKey)}
        title="Jalankan Tugas Otomatis?"
        description={`Jalankan "${confirmKey ? WORKFLOW_COPY[confirmKey]?.title || confirmKey : ""}" sekarang? Aksi ini tercatat di log audit.`}
        confirmLabel="Ya, Jalankan"
        busy={dispatching}
        onConfirm={() => confirmKey && void handleDispatch(confirmKey)}
        onCancel={() => setConfirmKey(null)}
      />
    </div>
  );
}
