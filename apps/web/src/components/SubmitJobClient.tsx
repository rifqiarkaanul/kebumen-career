"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AppsSDKUIProvider } from "@openai/apps-sdk-ui/components/AppsSDKUIProvider";
import { Alert } from "@openai/apps-sdk-ui/components/Alert";
import { Button } from "@openai/apps-sdk-ui/components/Button";
import { Input } from "@openai/apps-sdk-ui/components/Input";
import { Select } from "@openai/apps-sdk-ui/components/Select";
import { KEBUMEN_DISTRICTS } from "@kebumen-career/domain";

const DISTRICT_OPTIONS = [...KEBUMEN_DISTRICTS].sort().map((d) => ({
  value: d.charAt(0).toUpperCase() + d.slice(1),
  label: `Kecamatan ${d.charAt(0).toUpperCase() + d.slice(1)}`,
}));

const EMPLOYMENT_OPTIONS = [
  { value: "Full-Time", label: "Full-Time" },
  { value: "Part-Time", label: "Part-Time" },
  { value: "Kontrak", label: "Kontrak" },
  { value: "Magang", label: "Magang" },
  { value: "Shift", label: "Shift" },
];

export function SubmitJobClient() {
  const [companyName, setCompanyName] = useState("");
  const [employerContactPrivate, setEmployerContactPrivate] = useState("");
  const [title, setTitle] = useState("");
  const [district, setDistrict] = useState("Kebumen");
  const [location, setLocation] = useState("Kabupaten Kebumen");
  const [employmentType, setEmploymentType] = useState("Full-Time");
  const [educationLevel, setEducationLevel] = useState("SMA/SMK");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [deadlineLocalDate, setDeadlineLocalDate] = useState("");
  const [applicationMethod, setApplicationMethod] = useState("Website / Form Resmi");
  const [applicationTarget, setApplicationTarget] = useState("");
  const [description, setDescription] = useState("");
  const [attestedAccurate, setAttestedAccurate] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ submissionId: string; status: string; message: string } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (!attestedAccurate) {
      setError("Anda wajib mencentang pernyataan keakuratan data lowongan.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        companyName: companyName.trim(),
        employerContactPrivate: employerContactPrivate.trim(),
        title: title.trim(),
        district,
        location: location.trim(),
        employmentType,
        educationLevel: educationLevel.trim() || undefined,
        salaryMin: salaryMin.trim() ? Number(salaryMin) : null,
        salaryMax: salaryMax.trim() ? Number(salaryMax) : null,
        deadlineLocalDate: deadlineLocalDate.trim() || null,
        applicationMethod: applicationMethod.trim(),
        applicationTarget: applicationTarget.trim(),
        description: description.trim(),
        attestedAccurate: true as const,
      };

      const res = await fetch("/api/v1/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json();
      if (!res.ok) {
        const issueMsg = body?.error?.issues?.[0]?.message;
        throw new Error(issueMsg || body?.error?.message || `HTTP ${res.status}`);
      }
      setResult({
        submissionId: body.submissionId,
        status: body.status,
        message: body.message,
      });
      setTitle("");
      setDescription("");
      setApplicationTarget("");
      setAttestedAccurate(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim informasi lowongan.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppsSDKUIProvider linkComponent={Link}>
      <div className="space-y-6 max-w-2xl">
        <header className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight">Kirim Informasi Lowongan</h1>
          <p className="text-sm text-secondary">
            Khusus perusahaan, UMKM, dan instansi resmi di Kabupaten Kebumen. Setiap kiriman
            akan melalui validasi wilayah &amp; keamanan sebelum tayang di website dan Instagram
            Kebumen Career.
          </p>
        </header>

        <Alert
          color="info"
          variant="soft"
          title="Privasi &amp; Ketentuan"
          description="Kontak PIC hanya digunakan untuk verifikasi internal dan tidak dipublikasikan. Kebumen Career tidak memungut biaya dan tidak menerima file CV pelamar."
        />

        {error && <Alert color="danger" variant="soft" title="Periksa formulir" description={error} />}
        {result && (
          <Alert
            color="success"
            variant="soft"
            title={`Kiriman Diterima (${result.submissionId})`}
            description={result.message}
          />
        )}

        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-subtle bg-surface p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1 block">
              <span className="text-xs font-medium">Nama Perusahaan / UMKM *</span>
              <Input
                required
                placeholder="Contoh: CV Karya Mandiri Nusantara"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </label>
            <label className="space-y-1 block">
              <span className="text-xs font-medium">Kontak PIC (Privat / Internal) *</span>
              <Input
                required
                placeholder="Email atau WhatsApp HRD"
                value={employerContactPrivate}
                onChange={(e) => setEmployerContactPrivate(e.target.value)}
              />
            </label>
          </div>

          <label className="space-y-1 block">
            <span className="text-xs font-medium">Posisi Lowongan *</span>
            <Input
              required
              placeholder="Contoh: Staff Administrasi Operasional"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <span className="text-xs font-medium block">Kecamatan di Kebumen *</span>
              <Select
                aria-label="Pilih kecamatan"
                value={district}
                onChange={(opt) => setDistrict(opt?.value ?? "Kebumen")}
                options={DISTRICT_OPTIONS}
              />
            </div>
            <label className="space-y-1 block">
              <span className="text-xs font-medium">Alamat / Lokasi Kerja *</span>
              <Input
                required
                placeholder="Jalan / Desa, Kabupaten Kebumen"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <span className="text-xs font-medium block">Tipe Kerja</span>
              <Select
                aria-label="Pilih tipe kerja"
                value={employmentType}
                onChange={(opt) => setEmploymentType(opt?.value ?? "Full-Time")}
                options={EMPLOYMENT_OPTIONS}
              />
            </div>
            <label className="space-y-1 block">
              <span className="text-xs font-medium">Pendidikan Minimal</span>
              <Input
                placeholder="Contoh: SMA/SMK, D3, S1"
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value)}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="space-y-1 block">
              <span className="text-xs font-medium">Gaji Min (Opsional, Rp)</span>
              <Input
                type="number"
                min={0}
                placeholder="2500000"
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value)}
              />
            </label>
            <label className="space-y-1 block">
              <span className="text-xs font-medium">Gaji Maks (Opsional, Rp)</span>
              <Input
                type="number"
                min={0}
                placeholder="3500000"
                value={salaryMax}
                onChange={(e) => setSalaryMax(e.target.value)}
              />
            </label>
            <label className="space-y-1 block">
              <span className="text-xs font-medium">Batas Lamaran (Opsional)</span>
              <Input
                type="date"
                value={deadlineLocalDate}
                onChange={(e) => setDeadlineLocalDate(e.target.value)}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1 block">
              <span className="text-xs font-medium">Metode Lamaran *</span>
              <Input
                required
                placeholder="Email / Portal Resmi / Datang Langsung"
                value={applicationMethod}
                onChange={(e) => setApplicationMethod(e.target.value)}
              />
            </label>
            <label className="space-y-1 block">
              <span className="text-xs font-medium">Tautan / Email Lamaran Resmi *</span>
              <Input
                required
                placeholder="https://... atau hrd@perusahaan.co.id"
                value={applicationTarget}
                onChange={(e) => setApplicationTarget(e.target.value)}
              />
            </label>
          </div>

          <label className="space-y-1 block">
            <span className="text-xs font-medium">Deskripsi &amp; Kualifikasi (min. 20 karakter) *</span>
            <textarea
              required
              minLength={20}
              rows={5}
              className="w-full rounded-xl border border-subtle bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              placeholder="Jelaskan tanggung jawab, kualifikasi, jam kerja, dan berkas yang disiapkan pelamar..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>

          <label className="flex items-start gap-2.5 pt-2 cursor-pointer">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 rounded"
              checked={attestedAccurate}
              onChange={(e) => setAttestedAccurate(e.target.checked)}
            />
            <span className="text-xs text-secondary leading-relaxed">
              Saya menyatakan bahwa informasi lowongan ini resmi, akurat, berlokasi di Kabupaten
              Kebumen, dan tidak memungut biaya apa pun dari pelamar.
            </span>
          </label>

          <div className="pt-2">
            <Button type="submit" color="primary" disabled={submitting}>
              {submitting ? "Mengirim..." : "Kirim Lowongan untuk Verifikasi"}
            </Button>
          </div>
        </form>
      </div>
    </AppsSDKUIProvider>
  );
}
