"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AppsSDKUIProvider } from "@openai/apps-sdk-ui/components/AppsSDKUIProvider";
import { Badge } from "@openai/apps-sdk-ui/components/Badge";
import { Button } from "@openai/apps-sdk-ui/components/Button";
import { EmptyMessage } from "@openai/apps-sdk-ui/components/EmptyMessage";
import { Input } from "@openai/apps-sdk-ui/components/Input";
import { Select } from "@openai/apps-sdk-ui/components/Select";
import { ShimmerText } from "@openai/apps-sdk-ui/components/ShimmerText";
import {
  KEBUMEN_DISTRICTS,
  formatIndonesianDate,
  formatSalaryRange,
} from "@kebumen-career/domain";
import type { PublicJobRecord } from "@/lib/public-jobs";

const DISTRICT_OPTIONS = [
  { value: "all", label: "Semua Kecamatan (26)" },
  ...[...KEBUMEN_DISTRICTS].sort().map((d) => ({
    value: d,
    label: d.charAt(0).toUpperCase() + d.slice(1),
  })),
];

const EMPLOYMENT_OPTIONS = [
  { value: "all", label: "Semua Tipe Kerja" },
  { value: "Full-Time", label: "Full-Time" },
  { value: "Part-Time", label: "Part-Time" },
  { value: "Kontrak", label: "Kontrak" },
  { value: "Magang", label: "Magang" },
  { value: "Shift", label: "Shift" },
];

export function JobsShell({
  initialJobs,
  initialQuery = "",
  initialDistrict = "all",
}: {
  initialJobs: PublicJobRecord[];
  initialQuery?: string;
  initialDistrict?: string;
}) {
  const [jobs, setJobs] = useState<PublicJobRecord[]>(initialJobs);
  const [query, setQuery] = useState(initialQuery);
  const [district, setDistrict] = useState(initialDistrict);
  const [employmentType, setEmploymentType] = useState("all");
  const [loading, setLoading] = useState(false);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (district !== "all") params.set("district", district);
      if (employmentType !== "all") params.set("employmentType", employmentType);
      const res = await fetch(`/api/v1/jobs?${params.toString()}`, { cache: "no-store" });
      if (res.ok) {
        const body = await res.json();
        setJobs(body.jobs ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [query, district, employmentType]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadJobs();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadJobs]);

  return (
    <AppsSDKUIProvider linkComponent={Link}>
      <div className="space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">Lowongan Kerja Kebumen</h1>
            <p className="text-sm text-secondary">
              Cari berdasarkan posisi, tipe kerja, atau 26 kecamatan di Kabupaten Kebumen.
            </p>
          </div>
          <Badge color="secondary" size="sm">
            {jobs.length} lowongan aktif
          </Badge>
        </header>

        <section
          aria-label="Pencarian dan filter"
          className="grid grid-cols-1 gap-3 sm:grid-cols-12"
        >
          <div className="sm:col-span-6">
            <Input
              aria-label="Cari posisi atau perusahaan"
              placeholder="Cari posisi lowongan..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="sm:col-span-3">
            <Select
              aria-label="Filter kecamatan"
              value={district}
              onChange={(opt) => setDistrict(opt?.value ?? "all")}
              options={DISTRICT_OPTIONS}
            />
          </div>
          <div className="sm:col-span-3">
            <Select
              aria-label="Filter tipe kerja"
              value={employmentType}
              onChange={(opt) => setEmploymentType(opt?.value ?? "all")}
              options={EMPLOYMENT_OPTIONS}
            />
          </div>
        </section>

        {loading ? (
          <div className="rounded-2xl border border-subtle p-8 text-center">
            <ShimmerText>Mencari lowongan aktif...</ShimmerText>
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-subtle p-8">
            <EmptyMessage>
              <EmptyMessage.Title>Tidak ada lowongan aktif yang cocok</EmptyMessage.Title>
              <EmptyMessage.Description>
                Coba ubah kata kunci atau pilih &ldquo;Semua Kecamatan&rdquo;. Direktori hanya
                menampilkan lowongan terverifikasi yang masih berlaku.
              </EmptyMessage.Description>
            </EmptyMessage>
            {(query || district !== "all" || employmentType !== "all") && (
              <div className="mt-4 flex justify-center">
                <Button
                  color="secondary"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setQuery("");
                    setDistrict("all");
                    setEmploymentType("all");
                  }}
                >
                  Reset Filter
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {jobs.map((job) => {
              const salary = formatSalaryRange(job.salaryMin, job.salaryMax, job.currency);
              const deadline = formatIndonesianDate(job.deadlineLocalDate);
              return (
                <Link
                  key={job.id}
                  href={`/jobs/${encodeURIComponent(job.slug)}`}
                  className="block rounded-2xl border border-subtle bg-surface p-4 hover:border-strong transition-colors"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <h2 className="text-base font-semibold leading-snug">{job.title}</h2>
                      <p className="text-xs text-secondary">
                        {job.companyName} · {job.location}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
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
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-subtle flex flex-wrap items-center justify-between gap-2 text-xs text-secondary">
                    <div className="flex flex-wrap items-center gap-3">
                      {job.educationLevel && <span>Pendidikan: {job.educationLevel}</span>}
                      {salary && <span>Gaji: {salary}</span>}
                    </div>
                    <span>{deadline ? `Batas: ${deadline}` : `Sumber: ${job.sourceName}`}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </AppsSDKUIProvider>
  );
}
