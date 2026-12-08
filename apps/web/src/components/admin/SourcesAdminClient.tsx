"use client";

import { useEffect, useState, useCallback } from "react";
import { Alert } from "@openai/apps-sdk-ui/components/Alert";
import { Badge } from "@openai/apps-sdk-ui/components/Badge";
import { Button } from "@openai/apps-sdk-ui/components/Button";
import { EmptyMessage } from "@openai/apps-sdk-ui/components/EmptyMessage";
import { ShimmerText } from "@openai/apps-sdk-ui/components/ShimmerText";

interface SourceRow {
  id: string;
  code: string;
  name: string;
  source_type: string;
  base_url: string;
  permission_status: string;
  enabled: boolean;
  last_success_at: string | null;
  last_error: string | null;
}

export function SourcesAdminClient() {
  const [sources, setSources] = useState<SourceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/admin/sources", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = await res.json();
      setSources(body.sources ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data sumber.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function toggleSource(id: string, nextEnabled: boolean) {
    setError(null);
    const res = await fetch("/api/v1/admin/sources", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, enabled: nextEnabled }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body?.error?.message || "Gagal mengubah status sumber.");
      return;
    }
    await load();
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Sumber Data Lowongan</h1>
          <p className="text-xs text-secondary mt-0.5">
            Hanya sumber berizin resmi (approved) yang diizinkan berjalan di pipeline otomatis
          </p>
        </div>
        <Button color="secondary" variant="outline" size="sm" onClick={() => load()}>
          Segarkan
        </Button>
      </header>

      {error && <Alert color="danger" title="Peringatan" description={error} />}

      {loading ? (
        <ShimmerText>Memuat daftar sumber lowongan...</ShimmerText>
      ) : sources.length === 0 ? (
        <EmptyMessage>
          <EmptyMessage.Title>Belum ada sumber terdaftar di database</EmptyMessage.Title>
          <EmptyMessage.Description>
            Tambahkan sumber resmi (mis. E-Makaryo Jateng, Karirhub Kemnaker) ke tabel job_sources setelah izin dikonfirmasi.
          </EmptyMessage.Description>
        </EmptyMessage>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {sources.map((src) => (
            <div
              key={src.id}
              className="rounded-xl border border-black/[0.08] dark:border-white/[0.1] p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold">{src.name}</h2>
                  <Badge
                    color={
                      src.permission_status === "approved"
                        ? "success"
                        : src.permission_status === "blocked"
                        ? "danger"
                        : "warning"
                    }
                  >
                    {src.permission_status}
                  </Badge>
                </div>
                <p className="text-xs text-secondary truncate">{src.base_url}</p>
                {src.last_error && (
                  <p className="text-xs text-red-600 dark:text-red-400">Error: {src.last_error}</p>
                )}
              </div>
              <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
                <span className="text-xs text-secondary">
                  {src.enabled ? "Aktif" : "Nonaktif"} ·{" "}
                  {src.last_success_at
                    ? `Sukses ${new Date(src.last_success_at).toLocaleDateString("id-ID")}`
                    : "Belum pernah fetch"}
                </span>
                <Button
                  color="secondary"
                  variant="outline"
                  size="sm"
                  disabled={!src.enabled && src.permission_status !== "approved"}
                  onClick={() => void toggleSource(src.id, !src.enabled)}
                >
                  {src.enabled ? "Nonaktifkan" : "Aktifkan"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
