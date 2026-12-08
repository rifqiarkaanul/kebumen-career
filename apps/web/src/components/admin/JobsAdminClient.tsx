"use client";

import { useEffect, useState, useCallback } from "react";
import { Alert } from "@openai/apps-sdk-ui/components/Alert";
import { Badge } from "@openai/apps-sdk-ui/components/Badge";
import { Button } from "@openai/apps-sdk-ui/components/Button";
import { EmptyMessage } from "@openai/apps-sdk-ui/components/EmptyMessage";
import { Input } from "@openai/apps-sdk-ui/components/Input";
import { Select } from "@openai/apps-sdk-ui/components/Select";
import { ShimmerText } from "@openai/apps-sdk-ui/components/ShimmerText";
import { ConfirmDialog } from "./ConfirmDialog";

interface AdminJobRow {
  id: string;
  slug: string;
  title: string;
  district: string | null;
  location_text: string;
  employment_type: string | null;
  source_name: string;
  source_url: string;
  validation_status: string;
  publication_status: string;
  freshness_status: string;
  created_at: string;
  companies?: { canonical_name: string } | null;
}

const STATUS_OPTIONS = [
  { value: "all", label: "Semua Status" },
  { value: "needs_review", label: "Perlu Review (Karantina)" },
  { value: "approved", label: "Disetujui" },
  { value: "rejected", label: "Ditolak" },
  { value: "duplicate", label: "Duplikat" },
];

export function JobsAdminClient() {
  const [jobs, setJobs] = useState<AdminJobRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<{ id: string; title: string; action: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (query.trim()) params.set("q", query.trim());
      const res = await fetch(`/api/v1/admin/jobs?${params.toString()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = await res.json();
      setJobs(body.jobs ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat lowongan.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, query]);

  useEffect(() => {
    void load();
  }, [load]);

  async function executeAction() {
    if (!pendingAction) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/v1/admin/jobs/${pendingAction.id}/actions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: pendingAction.action }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error?.message || "Aksi gagal.");
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memperbarui status lowongan.");
    } finally {
      setBusy(false);
      setPendingAction(null);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Lowongan Kerja</h1>
          <p className="text-xs text-secondary mt-0.5">
            Kelola hasil discovery otomatis, review karantina, dan status tayang website
          </p>
        </div>
        <Button color="secondary" variant="outline" size="sm" onClick={() => load()}>
          Segarkan
        </Button>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <Input
            aria-label="Cari judul lowongan"
            placeholder="Cari posisi lowongan..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Select
          aria-label="Filter status validasi"
          value={statusFilter}
          onChange={(opt) => setStatusFilter(opt?.value ?? "all")}
          options={STATUS_OPTIONS}
        />
      </div>

      {error && <Alert color="danger" title="Terjadi Kesalahan" description={error} />}

      {loading ? (
        <ShimmerText>Memuat daftar lowongan...</ShimmerText>
      ) : jobs.length === 0 ? (
        <EmptyMessage>
          <EmptyMessage.Title>Belum ada lowongan pada filter ini</EmptyMessage.Title>
          <EmptyMessage.Description>
            Lowongan dari sumber resmi dan form kirim lowongan akan muncul otomatis di sini.
          </EmptyMessage.Description>
        </EmptyMessage>
      ) : (
        <div className="rounded-xl border border-black/[0.08] dark:border-white/[0.1] divide-y divide-black/[0.06] dark:divide-white/[0.08]">
          {jobs.map((job) => (
            <div key={job.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold truncate">{job.title}</p>
                  <Badge
                    color={
                      job.validation_status === "approved"
                        ? "success"
                        : job.validation_status === "needs_review"
                        ? "warning"
                        : "danger"
                    }
                  >
                    {job.validation_status}
                  </Badge>
                  <Badge color={job.publication_status === "published" ? "info" : "secondary"}>
                    {job.publication_status}
                  </Badge>
                </div>
                <p className="text-xs text-secondary">
                  {job.companies?.canonical_name || "Perusahaan"} · {job.location_text} · Sumber:{" "}
                  <a href={job.source_url} target="_blank" rel="noopener noreferrer" className="underline">
                    {job.source_name}
                  </a>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {job.validation_status === "needs_review" && (
                  <Button
                    color="primary"
                    size="sm"
                    onClick={() => setPendingAction({ id: job.id, title: job.title, action: "approve" })}
                  >
                    Setujui & Tayangkan
                  </Button>
                )}
                {job.publication_status === "published" && (
                  <Button
                    color="secondary"
                    variant="outline"
                    size="sm"
                    onClick={() => setPendingAction({ id: job.id, title: job.title, action: "unpublish" })}
                  >
                    Tarik
                  </Button>
                )}
                {job.validation_status !== "rejected" && (
                  <Button
                    color="secondary"
                    variant="outline"
                    size="sm"
                    onClick={() => setPendingAction({ id: job.id, title: job.title, action: "reject" })}
                  >
                    Tolak
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingAction)}
        title="Konfirmasi Perubahan Status Lowongan"
        description={
          pendingAction
            ? `Jalankan aksi "${pendingAction.action}" pada lowongan "${pendingAction.title}"?`
            : ""
        }
        busy={busy}
        onConfirm={() => void executeAction()}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
