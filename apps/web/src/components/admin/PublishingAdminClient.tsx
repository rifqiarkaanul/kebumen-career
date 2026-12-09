"use client";

import { useCallback, useEffect, useState } from "react";
import { Alert } from "@openai/apps-sdk-ui/components/Alert";
import { Badge } from "@openai/apps-sdk-ui/components/Badge";
import { Button } from "@openai/apps-sdk-ui/components/Button";
import { EmptyMessage } from "@openai/apps-sdk-ui/components/EmptyMessage";
import { ShimmerText } from "@openai/apps-sdk-ui/components/ShimmerText";
import type { InstagramPublishPlan, UpcomingSlot } from "@kebumen-career/domain";

interface QueueRow {
  id: string;
  local_date: string;
  slot_key: "morning" | "evening";
  idempotency_key: string;
  state: string;
  planned_at: string;
  attempts: number;
  last_error_code: string | null;
  provider_container_id: string | null;
  asset_manifest?: Array<{ slideNumber: number; url: string; mime: string }>;
}

interface HistoryRow {
  id: string;
  platform: string;
  provider_media_id: string | null;
  permalink: string | null;
  published_at: string | null;
  status: string;
}

function stateBadgeColor(state: string): "success" | "warning" | "danger" | "info" | "secondary" {
  switch (state) {
    case "published":
    case "ready":
      return "success";
    case "scheduled":
    case "claimed":
    case "rendering":
    case "publishing":
      return "info";
    case "reconcile_required":
    case "retry_wait":
      return "warning";
    case "failed":
      return "danger";
    default:
      return "secondary";
  }
}

export function PublishingAdminClient() {
  const [mode, setMode] = useState<"live" | "preview">("preview");
  const [publishingEnabled, setPublishingEnabled] = useState(false);
  const [wibTime, setWibTime] = useState<string>("");
  const [slots, setSlots] = useState<UpcomingSlot[]>([]);
  const [queue, setQueue] = useState<QueueRow[]>([]);
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [dryRunPlan, setDryRunPlan] = useState<InstagramPublishPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/admin/publishing", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = await res.json();
      setMode(body.mode ?? "preview");
      setPublishingEnabled(Boolean(body.publishingEnabled));
      setWibTime(
        body.wibNow ? `${body.wibNow.localDate} · ${body.wibNow.formattedTimeWib}` : ""
      );
      setSlots(body.upcomingSlots ?? []);
      setQueue(body.queue ?? []);
      setHistory(body.history ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data publishing.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function inspectDryRun(imageUrls?: string[]) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/v1/admin/publishing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "dry_run_plan",
          imageUrls:
            imageUrls && imageUrls.length > 0
              ? imageUrls
              : [
                  "https://storage.supabase.placeholder/posters/drafts/sample/slide-01.jpg",
                  "https://storage.supabase.placeholder/posters/drafts/sample/slide-02.jpg",
                  "https://storage.supabase.placeholder/posters/drafts/sample/slide-03.jpg",
                ],
        }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error?.message || `HTTP ${res.status}`);
      setDryRunPlan(body.plan);
      setNotice(
        `Simulasi dry-run ${body.plan.mediaType} (${body.plan.slideCount} slide, ${body.plan.steps.length} langkah API) berhasil disusun tanpa publikasi live.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal membuat simulasi dry-run.");
    } finally {
      setBusy(false);
    }
  }

  async function scheduleSlot(slot: UpcomingSlot) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/v1/admin/publishing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "schedule_slot",
          localDate: slot.localDate,
          slotKey: slot.slotKey,
        }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error?.message || `HTTP ${res.status}`);
      setNotice(`Slot ${slot.localDate} (${slot.label}) berhasil dijadwalkan.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menjadwalkan slot.");
    } finally {
      setBusy(false);
    }
  }

  async function cancelSlot(queueId: string) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/v1/admin/publishing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel_slot", queueId }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error?.message || `HTTP ${res.status}`);
      setNotice("Antrean slot berhasil dibatalkan.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal membatalkan antrean.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">Publishing</h1>
            <Badge color={publishingEnabled ? "success" : "secondary"} size="sm">
              {publishingEnabled ? "IG Publish: ON" : "IG Publish: OFF (Dry-Run)"}
            </Badge>
            <Badge color={mode === "live" ? "info" : "warning"} size="sm">
              {mode === "live" ? "Live DB" : "Mode Preview"}
            </Badge>
          </div>
          <p className="text-xs text-secondary mt-1">
            Kalender 2 slot harian Instagram (07:00 &amp; 17:00 WIB), antrean idempoten, dan inspektor payload dry-run · {wibTime}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button color="primary" size="sm" disabled={busy} onClick={() => inspectDryRun()}>
            Simulasi Payload Dry-Run
          </Button>
          <Button color="secondary" variant="outline" size="sm" onClick={() => load()}>
            Segarkan
          </Button>
        </div>
      </header>

      <Alert
        color="info"
        variant="soft"
        title="Publikasi Live Instagram Dinonaktifkan (D-027)"
        description="Sesuai kebijakan keamanan MVP, tidak ada posting yang dikirim ke akun Instagram live. Slot tanpa lowongan layak akan dilewati secara otomatis tanpa membuat konten fiktif."
      />

      {error && <Alert color="danger" variant="soft" title="Terjadi kendala" description={error} />}
      {notice && <Alert color="success" variant="soft" title="Berhasil" description={notice} />}

      {loading ? (
        <div className="rounded-2xl border border-subtle p-8 text-center">
          <ShimmerText>Memuat jadwal &amp; antrean publikasi...</ShimmerText>
        </div>
      ) : (
        <div className="space-y-6">
          {/* 2-Slot Daily Schedule Grid */}
          <section className="space-y-3">
            <div>
              <h2 className="text-sm font-semibold">Kalender Slot Harian (07:00 &amp; 17:00 WIB)</h2>
              <p className="text-xs text-secondary">
                Jendela toleransi cron GitHub Actions: 06:40–07:45 WIB (Pagi) dan 16:40–17:45 WIB (Sore)
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {slots.map((slot) => {
                const matched = queue.find((q) => q.idempotency_key === slot.idempotencyKey);
                return (
                  <div
                    key={slot.idempotencyKey}
                    className="rounded-2xl border border-subtle bg-surface p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono text-secondary">{slot.localDate}</span>
                        <Badge
                          color={matched ? stateBadgeColor(matched.state) : "secondary"}
                          size="sm"
                        >
                          {matched ? matched.state : "kosong"}
                        </Badge>
                      </div>
                      <div className="text-sm font-semibold">{slot.label}</div>
                      <div className="text-xs text-secondary">
                        Grace window: {slot.graceWindowWib}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-subtle">
                      {!matched && mode === "live" ? (
                        <Button
                          color="secondary"
                          variant="outline"
                          size="sm"
                          disabled={busy}
                          onClick={() => scheduleSlot(slot)}
                        >
                          Reservasi Slot
                        </Button>
                      ) : (
                        <Button
                          color="secondary"
                          variant="outline"
                          size="sm"
                          disabled={busy}
                          onClick={() =>
                            inspectDryRun(matched?.asset_manifest?.map((m) => m.url))
                          }
                        >
                          Inspeksi Dry-Run
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Dry-Run Meta API Plan Inspector */}
          {dryRunPlan && (
            <section className="rounded-2xl border border-subtle bg-surface p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold">
                    Inspektor Rencana API Instagram ({dryRunPlan.mediaType} · {dryRunPlan.slideCount} Slide)
                  </h2>
                  <p className="text-xs text-secondary">
                    Host: {dryRunPlan.graphHost} · 0 panggilan jaringan live
                  </p>
                </div>
                <Badge color="info" size="sm">
                  {dryRunPlan.mode}
                </Badge>
              </div>
              <div className="space-y-2">
                {dryRunPlan.steps.map((step) => (
                  <div
                    key={step.order}
                    className="rounded-xl border border-subtle bg-surface-secondary/40 px-3.5 py-2.5 text-xs space-y-1"
                  >
                    <div className="flex items-center gap-2 font-mono">
                      <Badge color="secondary" size="sm">
                        {step.order}. {step.method}
                      </Badge>
                      <span className="truncate">{step.endpoint}</span>
                    </div>
                    <div className="text-secondary">{step.description}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Publishing Queue Table */}
          <section className="rounded-2xl border border-subtle bg-surface p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Antrean Publikasi</h2>
              <Badge color="secondary" size="sm">
                {queue.length} item
              </Badge>
            </div>
            {queue.length === 0 ? (
              <EmptyMessage>
                <EmptyMessage.Title>Antrean publikasi kosong</EmptyMessage.Title>
                <EmptyMessage.Description>
                  Reservasi slot dari kalender di atas atau buat draft aset di Content Studio.
                </EmptyMessage.Description>
              </EmptyMessage>
            ) : (
              <div className="divide-y divide-subtle">
                {queue.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">
                          {item.local_date} · {item.slot_key === "morning" ? "07:00 WIB" : "17:00 WIB"}
                        </span>
                        <Badge color={stateBadgeColor(item.state)} size="sm">
                          {item.state}
                        </Badge>
                      </div>
                      <div className="text-xs text-secondary font-mono truncate">
                        {item.idempotency_key} · percobaan: {item.attempts} ·{" "}
                        {item.asset_manifest?.length ?? 0} slide JPEG
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        color="secondary"
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() =>
                          inspectDryRun(item.asset_manifest?.map((m) => m.url))
                        }
                      >
                        Plan Dry-Run
                      </Button>
                      {mode === "live" &&
                        (item.state === "scheduled" || item.state === "ready") && (
                          <Button
                            color="danger"
                            variant="outline"
                            size="sm"
                            disabled={busy}
                            onClick={() => cancelSlot(item.id)}
                          >
                            Batalkan
                          </Button>
                        )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Publication History */}
          <section className="rounded-2xl border border-subtle bg-surface p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Riwayat Publikasi</h2>
              <Badge color="secondary" size="sm">
                {history.length} catatan
              </Badge>
            </div>
            {history.length === 0 ? (
              <p className="text-xs text-secondary">
                Belum ada riwayat publikasi live. Catatan akan muncul setelah pengujian terkontrol P00-06 disetujui pemilik platform.
              </p>
            ) : (
              <div className="divide-y divide-subtle">
                {history.map((h) => (
                  <div key={h.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <span className="font-mono">{h.provider_media_id || h.id}</span>
                    <Badge color={stateBadgeColor(h.status)} size="sm">
                      {h.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
