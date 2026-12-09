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

const WORKFLOW_FRIENDLY_NAME: Record<string, string> = {
  "discovery-pipeline": "Pencarian & Validasi Lowongan",
  "instagram-publish": "Pembuatan Poster & Publikasi Instagram",
  "daily-maintenance": "Perawatan Harian & Cek Kedaluwarsa",
  "p00-observability-test": "Uji Koneksi & Observability Sistem",
};

export function OverviewClient() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activityFilter, setActivityFilter] = useState<"all" | "active" | "completed" | "attention">("all");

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
        <h1 className="text-2xl font-semibold tracking-tight">Ringkasan Operasional</h1>
        <ShimmerText>Memuat kondisi sistem dari Supabase...</ShimmerText>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight">Ringkasan Operasional</h1>
        <Alert color="danger" title="Gagal memuat data" description={error ?? "Data tidak tersedia."} />
        <Button color="primary" size="sm" onClick={() => load(false)}>
          Coba Lagi
        </Button>
      </div>
    );
  }

  const m = data.metrics;
  const healthOk = m.staleWorkflows === 0 && data.criticalErrors.length === 0;
  const successPct =
    m.automationSuccessDenominator > 0
      ? Math.round((m.automationSuccessNumerator / m.automationSuccessDenominator) * 100)
      : null;

  const pipelineStages = [
    {
      key: "discovered",
      title: "Ditemukan Hari Ini",
      value: m.discoveredToday,
      hint: "Lowongan baru dari sumber resmi",
      iconPath: "M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z",
      href: "/admin/sources",
    },
    {
      key: "review",
      title: "Perlu Review",
      value: m.quarantinedJobs,
      hint: m.quarantinedJobs > 0 ? "Butuh cek manual admin" : "Tidak ada antrean review",
      iconPath: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
      href: "/admin/jobs",
    },
    {
      key: "web",
      title: "Tayang di Website",
      value: m.activeJobs,
      hint: "Lowongan aktif & terverifikasi",
      iconPath: "M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418",
      href: "/admin/jobs",
    },
    {
      key: "instagram",
      title: "Post Instagram",
      value: m.publishedPosts,
      hint: `${m.scheduledPosts} dijadwalkan berikutnya`,
      iconPath: "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z",
      href: "/admin/publishing",
    },
  ];

  const slots = Array.isArray(data.settings.slotsWib) ? data.settings.slotsWib : ["07:00", "17:00"];
  const filteredRuns = data.recentRuns.filter((run) => {
    if (activityFilter === "active") return ["queued", "running", "retrying"].includes(run.effectiveStatus);
    if (activityFilter === "completed") return run.effectiveStatus === "completed";
    if (activityFilter === "attention") return run.isStale || ["failed", "unknown_stale", "partially_completed"].includes(run.effectiveStatus);
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Ringkasan Operasional</h1>
          <p className="text-xs text-secondary mt-0.5">
            Pantau kondisi otomatis Kebumen Career · Diperbarui{" "}
            {new Date(data.generatedAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} WIB
          </p>
        </div>
        <Button color="secondary" variant="outline" size="sm" disabled={refreshing} onClick={() => load(true)}>
          {refreshing ? "Menyegarkan..." : "Segarkan"}
        </Button>
      </header>

      {/* 1. Visual System Status Banner (Instant 3-second understanding) */}
      <section className="rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-[#fafafa] dark:bg-[#1a1a1a] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <span
            className={`mt-1 h-3 w-3 shrink-0 rounded-full ${
              healthOk ? "bg-emerald-500 ring-4 ring-emerald-500/20" : "bg-amber-500 ring-4 ring-amber-500/20"
            }`}
          />
          <div className="space-y-1">
            <p className="text-sm font-semibold">
              {healthOk
                ? "Sistem berjalan normal tanpa error"
                : `${m.staleWorkflows} workflow perlu perhatian · ${data.criticalErrors.length} error`}
            </p>
            <p className="text-xs text-secondary">
              {m.runningWorkflows > 0
                ? `${m.runningWorkflows} otomasi sedang aktif berjalan sekarang.`
                : "Tidak ada proses berat yang sedang berjalan saat ini."}
              {successPct !== null && ` · Keberhasilan otomasi: ${successPct}% (${m.automationSuccessNumerator}/${m.automationSuccessDenominator} run).`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Badge color={data.settings.publishingEnabled ? "success" : "warning"}>
            {data.settings.publishingEnabled ? "Instagram: Aktif" : "Instagram: Dry-Run (Aman)"}
          </Badge>
        </div>
      </section>

      {/* 2. Visual 4-Stage Pipeline Flow */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Alur Lowongan Otomatis</h2>
          <span className="text-xs text-secondary">
            {m.rejectedOrDuplicateJobs} ditolak / duplikat tersaring otomatis
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {pipelineStages.map((stage) => (
            <Link
              key={stage.key}
              href={stage.href}
              className="group rounded-2xl border border-black/[0.07] dark:border-white/[0.08] bg-white dark:bg-[#1c1c1f] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-black/20 dark:hover:border-white/20 hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] transition-all flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">{stage.title}</span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-neutral-100 dark:bg-white/[0.06] text-neutral-700 dark:text-neutral-200 group-hover:bg-neutral-900 group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-neutral-900 transition-colors">
                  <svg
                    className="h-3.5 w-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d={stage.iconPath} />
                  </svg>
                </span>
              </div>
              <div>
                <p className="text-3xl font-semibold tabular-nums tracking-tight">{stage.value}</p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">{stage.hint}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Visual Two-Column Split: Instagram Slots + Recent Automation Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Left: Today's 2 Instagram Slots */}
        <div className="lg:col-span-2 rounded-2xl border border-black/[0.07] dark:border-white/[0.08] bg-white dark:bg-[#1c1c1f] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Jadwal Instagram Hari Ini</h2>
            <Link href="/admin/publishing" className="text-xs text-secondary hover:underline">
              Kelola →
            </Link>
          </div>

          <div className="space-y-2.5">
            {slots.map((time, idx) => (
              <div
                key={time}
                className="rounded-xl border border-black/[0.05] dark:border-white/[0.06] bg-neutral-50/80 dark:bg-white/[0.03] px-3.5 py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white dark:bg-white/[0.07] ring-1 ring-black/[0.06] dark:ring-white/[0.08] text-neutral-700 dark:text-neutral-200"
                    aria-hidden="true"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d={
                          idx === 0
                            ? "M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                            : "M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                        }
                      />
                    </svg>
                  </span>
                  <div>
                    <p className="text-sm font-medium">
                      {idx === 0 ? "Slot Pagi" : "Slot Sore"} · {time} WIB
                    </p>
                    <p className="text-xs text-secondary">
                      {data.settings.publishingEnabled
                        ? "Otomatis skip jika belum ada loker baru"
                        : "Mode uji coba — belum posting live"}
                    </p>
                  </div>
                </div>
                <Badge color={data.settings.publishingEnabled ? "info" : "secondary"} size="sm">
                  {data.settings.publishingEnabled ? "Siap" : "Paused"}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Recent Automation Runs (History timeline with segmented filter) */}
        <div className="lg:col-span-3 rounded-2xl border border-black/[0.07] dark:border-white/[0.08] bg-white dark:bg-[#1c1c1f] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Riwayat Aktivitas Otomasi</h2>
            <div className="flex items-center gap-1 rounded-lg bg-neutral-100 dark:bg-white/[0.06] p-0.5 text-[11px]">
              {(
                [
                  ["all", "Semua"],
                  ["active", "Aktif"],
                  ["completed", "Selesai"],
                  ["attention", "Perhatian"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActivityFilter(key)}
                  className={`rounded-md px-2 py-1 font-medium transition-all ${
                    activityFilter === key
                      ? "bg-white dark:bg-[#26262a] text-neutral-950 dark:text-white shadow-xs"
                      : "text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {filteredRuns.length === 0 ? (
            <EmptyMessage>
              <EmptyMessage.Title>Belum ada aktivitas pada filter ini</EmptyMessage.Title>
              <EmptyMessage.Description>
                Riwayat setiap proses otomatis akan tampil di sini secara real-time.
              </EmptyMessage.Description>
            </EmptyMessage>
          ) : (
            <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
              {filteredRuns.slice(0, 5).map((run) => {
                const key = run.workflow_key || run.workflow_id;
                const label = WORKFLOW_FRIENDLY_NAME[key] || key;
                return (
                  <Link
                    key={run.id}
                    href={`/admin/automation/${run.id}`}
                    className="-mx-2 px-2 py-3 first:pt-1 last:pb-1 rounded-lg flex items-center justify-between gap-3 hover:bg-neutral-50 dark:hover:bg-white/[0.04] transition-colors"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-sm font-medium truncate">{label}</p>
                      <p className="text-xs text-secondary tabular-nums">
                        {run.processed_count} data diproses ·{" "}
                        {new Date(run.started_at).toLocaleString("id-ID", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <WorkflowStatusBadge status={run.effectiveStatus} />
                      <span className="text-xs text-neutral-400">→</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {data.criticalErrors.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold">Peringatan & Error Terbaru</h2>
          <div className="space-y-2">
            {data.criticalErrors.map((err) => (
              <Alert
                key={err.id}
                color="danger"
                title={`${WORKFLOW_FRIENDLY_NAME[err.workflow_key || ""] || err.workflow_key || "Sistem"}`}
                description={err.message}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
