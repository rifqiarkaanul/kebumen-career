"use client";

import { useCallback, useEffect, useState } from "react";
import { Alert } from "@openai/apps-sdk-ui/components/Alert";
import { Badge } from "@openai/apps-sdk-ui/components/Badge";
import { Button } from "@openai/apps-sdk-ui/components/Button";
import { EmptyMessage } from "@openai/apps-sdk-ui/components/EmptyMessage";
import { Select } from "@openai/apps-sdk-ui/components/Select";
import { ShimmerText } from "@openai/apps-sdk-ui/components/ShimmerText";
import type {
  ContentJobInput,
  GeneratedContentPackage,
  PosterTheme,
} from "@kebumen-career/domain";

interface StoredAssetRow {
  id: string;
  content_hash: string;
  mime: string;
  dimensions: string;
  caption: string | null;
  status: string;
  created_at: string;
  input_snapshot?: {
    templateKey?: string;
    slideCount?: number;
    theme?: string;
  } | null;
}

const THEME_OPTIONS = [
  { value: "editorial-dark", label: "Editorial Dark (Default)" },
  { value: "editorial-light", label: "Editorial Light" },
];

const SLOT_OPTIONS = [
  { value: "Slot Pagi · 07:00 WIB", label: "Slot Pagi · 07:00 WIB" },
  { value: "Slot Sore · 17:00 WIB", label: "Slot Sore · 17:00 WIB" },
  { value: "Update Loker Kebumen", label: "Update Loker Kebumen" },
];

export function ContentStudioClient() {
  const [mode, setMode] = useState<"live" | "preview" | "preview_empty_db">("preview");
  const [publishingEnabled, setPublishingEnabled] = useState(false);
  const [jobs, setJobs] = useState<ContentJobInput[]>([]);
  const [assets, setAssets] = useState<StoredAssetRow[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [theme, setTheme] = useState<PosterTheme>("editorial-dark");
  const [slotLabel, setSlotLabel] = useState("Slot Pagi · 07:00 WIB");
  const [pkg, setPkg] = useState<GeneratedContentPackage | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/admin/content", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = await res.json();
      setMode(body.mode ?? "preview");
      setPublishingEnabled(Boolean(body.publishingEnabled));
      const fetchedJobs: ContentJobInput[] = body.jobs ?? [];
      setJobs(fetchedJobs);
      setAssets(body.assets ?? []);
      if (fetchedJobs.length > 0) {
        setSelectedIds((prev) => (prev.length > 0 ? prev : [fetchedJobs[0].id]));
      }
      if (body.initialPackage) {
        setPkg(body.initialPackage);
        setSlideIdx(0);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat Content Studio.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function toggleJob(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 8) return prev; // Max 8 jobs -> 10 carousel slides
      return [...prev, id];
    });
  }

  async function handleGenerate(persist: boolean) {
    if (selectedIds.length === 0) {
      setError("Pilih minimal satu lowongan untuk dibuat pratinjau poster.");
      return;
    }
    setGenerating(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/v1/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobIds: selectedIds,
          theme,
          slotLabel,
          persist,
        }),
      });
      const body = await res.json();
      if (!res.ok) {
        throw new Error(body?.error?.message || `HTTP ${res.status}`);
      }
      setPkg(body.package);
      setSlideIdx(0);
      if (body.persistedAssetId) {
        setNotice(`Draft aset konten tersimpan (${body.package.contentHash}). Instagram publishing tetap OFF.`);
        await load();
      } else {
        setNotice(
          `Pratinjau ${body.package.templateKey} (${body.package.slides.length} slide, 1080×1350 JPEG) siap diperiksa.`
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal membuat paket konten.");
    } finally {
      setGenerating(false);
    }
  }

  async function handleCopyCaption() {
    if (!pkg?.caption) return;
    try {
      await navigator.clipboard.writeText(pkg.caption);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Tidak dapat menyalin caption ke clipboard.");
    }
  }

  const activeSlide = pkg?.slides[slideIdx] ?? pkg?.slides[0] ?? null;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">Content Studio</h1>
            <Badge color={publishingEnabled ? "success" : "secondary"} size="sm">
              {publishingEnabled ? "IG Publish: ON" : "IG Publish: OFF (Dry-Run)"}
            </Badge>
            <Badge color={mode === "live" ? "info" : "warning"} size="sm">
              {mode === "live" ? "Live DB" : "Mode Preview"}
            </Badge>
          </div>
          <p className="text-xs text-secondary mt-1">
            Generator poster 1080×1350 sRGB JPEG (single &amp; carousel ≤10 slide), caption faktual, dan validasi QA otomatis
          </p>
        </div>
        <Button color="secondary" variant="outline" size="sm" onClick={() => load()}>
          Segarkan
        </Button>
      </header>

      {mode !== "live" && (
        <Alert
          color="info"
          variant="soft"
          title="Mode Preview / Dry-Run Aktif"
          description="Menampilkan contoh lowongan terverifikasi Kebumen agar pratinjau template 1080×1350, carousel, caption, dan QA dapat diuji tanpa kredensial produksi."
        />
      )}

      {error && <Alert color="danger" variant="soft" title="Terjadi kendala" description={error} />}
      {notice && <Alert color="success" variant="soft" title="Konten diperbarui" description={notice} />}

      {loading ? (
        <div className="rounded-2xl border border-subtle p-8 text-center">
          <ShimmerText>Memuat Content Studio...</ShimmerText>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Job Selection, Controls & Automated QA */}
          <div className="lg:col-span-5 space-y-5">
            <section className="rounded-2xl border border-subtle bg-surface p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold">1. Pilih Lowongan Terverifikasi</h2>
                  <p className="text-xs text-secondary">
                    1 lowongan = Single Poster · 2–8 lowongan = Carousel (maks 10 slide)
                  </p>
                </div>
                <Badge color="secondary" size="sm">
                  {selectedIds.length} / 8 dipilih
                </Badge>
              </div>

              {jobs.length === 0 ? (
                <EmptyMessage>
                  <EmptyMessage.Title>Belum ada lowongan approved</EmptyMessage.Title>
                  <EmptyMessage.Description>
                    Setujui lowongan terlebih dahulu di menu Lowongan Kerja.
                  </EmptyMessage.Description>
                </EmptyMessage>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {jobs.map((job) => {
                    const checked = selectedIds.includes(job.id);
                    return (
                      <label
                        key={job.id}
                        className={`flex items-start gap-3 rounded-xl border p-3 cursor-pointer transition-colors ${
                          checked
                            ? "border-strong bg-surface-secondary"
                            : "border-subtle hover:bg-surface-secondary/50"
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="mt-1 h-4 w-4 rounded"
                          checked={checked}
                          onChange={() => toggleJob(job.id)}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium leading-snug line-clamp-2">
                            {job.title}
                          </div>
                          <div className="text-xs text-secondary mt-0.5 truncate">
                            {job.companyName} · {job.district || job.location}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-subtle">
                <div className="space-y-1">
                  <span className="text-xs font-medium text-secondary">Tema Poster</span>
                  <Select
                    aria-label="Pilih tema poster"
                    value={theme}
                    onChange={(opt) =>
                      setTheme((opt?.value as PosterTheme) ?? "editorial-dark")
                    }
                    options={THEME_OPTIONS}
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-medium text-secondary">Label Slot</span>
                  <Select
                    aria-label="Pilih label slot"
                    value={slotLabel}
                    onChange={(opt) => setSlotLabel(opt?.value ?? "Slot Pagi · 07:00 WIB")}
                    options={SLOT_OPTIONS}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <Button
                  color="primary"
                  size="sm"
                  disabled={generating || selectedIds.length === 0}
                  onClick={() => handleGenerate(false)}
                >
                  {generating ? "Menyusun..." : "Buat Pratinjau Konten"}
                </Button>
                {mode === "live" && (
                  <Button
                    color="secondary"
                    variant="outline"
                    size="sm"
                    disabled={generating || selectedIds.length === 0}
                    onClick={() => handleGenerate(true)}
                  >
                    Simpan ke Draft Aset
                  </Button>
                )}
              </div>
            </section>

            {/* Automated QA Checklist */}
            {pkg && (
              <section className="rounded-2xl border border-subtle bg-surface p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold">2. Validasi QA Otomatis</h2>
                  <Badge color={pkg.qa.passed ? "success" : "danger"} size="sm">
                    {pkg.qa.passed ? "QA Lulus" : "Perlu Perbaikan"}
                  </Badge>
                </div>
                <div className="space-y-2">
                  {pkg.qa.checks.map((check) => (
                    <div
                      key={check.key}
                      className="flex items-start justify-between gap-3 rounded-xl border border-subtle px-3 py-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium">{check.label}</div>
                        <div className="text-xs text-secondary mt-0.5">{check.detail}</div>
                      </div>
                      <Badge
                        color={
                          check.status === "pass"
                            ? "success"
                            : check.status === "warn"
                              ? "warning"
                              : "danger"
                        }
                        size="sm"
                      >
                        {check.status.toUpperCase()}
                      </Badge>
                    </div>
                  ))}
                </div>
                <div className="text-[11px] text-secondary pt-1 font-mono truncate">
                  Hash: {pkg.contentHash} · {pkg.templateKey} ({pkg.templateVersion})
                </div>
              </section>
            )}
          </div>

          {/* Right Column: Live 1080x1350 Preview + Caption + History */}
          <div className="lg:col-span-7 space-y-5">
            {pkg && activeSlide ? (
              <>
                <section className="rounded-2xl border border-subtle bg-surface p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-semibold">
                        Pratinjau Poster 4:5 (1080×1350 JPEG)
                      </h2>
                      <p className="text-xs text-secondary">
                        Slide {activeSlide.slideNumber} dari {pkg.slides.length} · {activeSlide.title}
                      </p>
                    </div>
                    {pkg.slides.length > 1 && (
                      <div className="flex items-center gap-2">
                        <Button
                          color="secondary"
                          variant="outline"
                          size="sm"
                          disabled={slideIdx === 0}
                          onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                        >
                          Sebelumnya
                        </Button>
                        <Button
                          color="secondary"
                          variant="outline"
                          size="sm"
                          disabled={slideIdx >= pkg.slides.length - 1}
                          onClick={() =>
                            setSlideIdx((i) => Math.min(pkg.slides.length - 1, i + 1))
                          }
                        >
                          Berikutnya
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Scaled 1080x1350 isolated iframe preview (400x500 display box) */}
                  <div className="flex justify-center rounded-xl border border-subtle bg-surface-secondary/50 p-4 overflow-hidden">
                    <div
                      className="relative overflow-hidden rounded-lg shadow-md border border-subtle"
                      style={{ width: 360, height: 450 }}
                    >
                      <iframe
                        title={`Poster Slide ${activeSlide.slideNumber}`}
                        sandbox=""
                        srcDoc={activeSlide.html}
                        style={{
                          width: 1080,
                          height: 1350,
                          border: 0,
                          transform: "scale(0.333333)",
                          transformOrigin: "top left",
                          pointerEvents: "none",
                        }}
                      />
                    </div>
                  </div>
                </section>

                {/* Caption Preview */}
                <section className="rounded-2xl border border-subtle bg-surface p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-semibold">Caption Instagram (Faktual)</h2>
                      <p className="text-xs text-secondary">
                        {pkg.caption.length} / 2.200 karakter · Bebas placeholder &amp; fakta fiktif
                      </p>
                    </div>
                    <Button color="secondary" variant="outline" size="sm" onClick={handleCopyCaption}>
                      {copied ? "Tersalin" : "Salin Caption"}
                    </Button>
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed rounded-xl border border-subtle bg-surface-secondary/50 p-3.5 text-primary">
                    {pkg.caption}
                  </pre>
                </section>
              </>
            ) : (
              <div className="rounded-2xl border border-subtle p-8">
                <EmptyMessage>
                  <EmptyMessage.Title>Belum ada pratinjau konten</EmptyMessage.Title>
                  <EmptyMessage.Description>
                    Pilih satu atau beberapa lowongan di sebelah kiri lalu klik Buat Pratinjau Konten.
                  </EmptyMessage.Description>
                </EmptyMessage>
              </div>
            )}

            {/* Stored Content Assets History */}
            <section className="rounded-2xl border border-subtle bg-surface p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">Riwayat Aset Konten Tersimpan</h2>
                <Badge color="secondary" size="sm">
                  {assets.length} aset
                </Badge>
              </div>
              {assets.length === 0 ? (
                <p className="text-xs text-secondary">
                  Belum ada aset konten tersimpan di database. Gunakan tombol Simpan ke Draft Aset saat Supabase aktif.
                </p>
              ) : (
                <div className="divide-y divide-subtle">
                  {assets.map((asset) => (
                    <div key={asset.id} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-medium font-mono truncate">
                          {asset.content_hash}
                        </div>
                        <div className="text-[11px] text-secondary mt-0.5">
                          {asset.input_snapshot?.templateKey || "poster"} · {asset.dimensions} {asset.mime} ·{" "}
                          {asset.input_snapshot?.slideCount ?? 1} slide
                        </div>
                      </div>
                      <Badge
                        color={asset.status === "ready" ? "success" : "secondary"}
                        size="sm"
                      >
                        {asset.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
