"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppsSDKUIProvider } from "@openai/apps-sdk-ui/components/AppsSDKUIProvider";
import { Badge } from "@openai/apps-sdk-ui/components/Badge";
import { Button } from "@openai/apps-sdk-ui/components/Button";
import { EmptyMessage } from "@openai/apps-sdk-ui/components/EmptyMessage";
import { Input } from "@openai/apps-sdk-ui/components/Input";
import { formatIndonesianDate, formatSalaryRange } from "@kebumen-career/domain";
import type { PublicJobRecord } from "@/lib/public-jobs";

const POPULAR_DISTRICTS = [
  "kebumen",
  "gombong",
  "karanganyar",
  "kutowinangun",
  "prembun",
  "pejagoan",
  "sempor",
  "petanahan",
];

export function HomeShell({ initialJobs }: { initialJobs: PublicJobRecord[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/jobs?q=${encodeURIComponent(q)}` : "/jobs");
  }

  return (
    <AppsSDKUIProvider linkComponent={Link}>
      <div className="space-y-10">
        {/* Hero */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge color="info">Kabupaten Kebumen</Badge>
            <Badge color="secondary">Terverifikasi · Tanpa Akun Pelamar</Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
            Temukan peluang, bangun karier di Kebumen.
          </h1>
          <p className="text-sm text-secondary max-w-2xl leading-relaxed">
            Kebumen Career mengumpulkan dan memverifikasi informasi lowongan kerja resmi di 26
            kecamatan Kabupaten Kebumen. Update harian dipublikasikan melalui Instagram dan
            direktori ini — langsung lamar ke kanal resmi perusahaan.
          </p>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5 max-w-xl">
            <div className="flex-1">
              <Input
                aria-label="Cari posisi lowongan di Kebumen"
                placeholder="Cari posisi, mis. Administrasi, Operator, Barista..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button type="submit" color="primary">
              Cari Lowongan
            </Button>
          </form>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-secondary mr-1">Kecamatan populer:</span>
            {POPULAR_DISTRICTS.map((d) => (
              <Link
                key={d}
                href={`/jobs?district=${encodeURIComponent(d)}`}
                className="text-xs rounded-full border border-subtle px-3 py-1 hover:bg-surface-secondary transition-colors"
              >
                {d.charAt(0).toUpperCase() + d.slice(1)}
              </Link>
            ))}
          </div>
        </section>

        {/* Instagram-First CTA Banner */}
        <section className="rounded-2xl border border-subtle bg-surface-secondary/50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold">Ikuti Update Harian di Instagram</span>
              <Badge color="secondary" size="sm">
                07:00 &amp; 17:00 WIB
              </Badge>
            </div>
            <p className="text-xs text-secondary max-w-xl">
              Ringkasan poster lowongan lokal Kebumen terverifikasi hadir 2 kali sehari saat
              tersedia lowongan layak. Tanpa lowongan fiktif dan tanpa pungutan biaya.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link href="/jobs">
              <Button color="secondary" variant="outline" size="sm">
                Jelajahi Direktori
              </Button>
            </Link>
            <Link href="/submit-job">
              <Button color="primary" size="sm">
                Kirim Info Lowongan
              </Button>
            </Link>
          </div>
        </section>

        {/* Latest Verified Jobs */}
        <section aria-label="Lowongan terbaru" className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Lowongan Aktif Terbaru</h2>
              <p className="text-xs text-secondary">
                Hanya menampilkan lowongan yang lolos verifikasi wilayah &amp; sumber resmi
              </p>
            </div>
            <Link href="/jobs" className="text-xs font-medium hover:underline">
              Lihat semua →
            </Link>
          </div>

          {initialJobs.length === 0 ? (
            <div className="rounded-2xl border border-subtle p-6">
              <EmptyMessage>
                <EmptyMessage.Title>Belum ada lowongan aktif terpublikasi</EmptyMessage.Title>
                <EmptyMessage.Description>
                  Lowongan yang telah lolos validasi sumber resmi akan tampil otomatis di sini.
                  Perusahaan lokal dapat mengirimkan info lowongan melalui halaman Kirim Lowongan.
                </EmptyMessage.Description>
              </EmptyMessage>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {initialJobs.map((job) => {
                const salary = formatSalaryRange(job.salaryMin, job.salaryMax, job.currency);
                const deadline = formatIndonesianDate(job.deadlineLocalDate);
                return (
                  <Link
                    key={job.id}
                    href={`/jobs/${encodeURIComponent(job.slug)}`}
                    className="rounded-2xl border border-subtle bg-surface p-4 hover:border-strong transition-colors flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {job.employmentType && (
                          <Badge color="secondary" size="sm">
                            {job.employmentType}
                          </Badge>
                        )}
                        {job.district && (
                          <Badge color="info" size="sm">
                            {job.district}
                          </Badge>
                        )}
                      </div>
                      <h3 className="text-base font-semibold leading-snug line-clamp-2">
                        {job.title}
                      </h3>
                      <p className="text-xs text-secondary">{job.companyName}</p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-subtle text-xs text-secondary">
                      <span>{salary || job.location}</span>
                      {deadline && <span>Batas: {deadline}</span>}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AppsSDKUIProvider>
  );
}
