"use client";

import { useState } from "react";
import { AppsSDKUIProvider } from "@openai/apps-sdk-ui/components/AppsSDKUIProvider";
import { Alert } from "@openai/apps-sdk-ui/components/Alert";
import { Badge } from "@openai/apps-sdk-ui/components/Badge";
import { Button } from "@openai/apps-sdk-ui/components/Button";
import { Input } from "@openai/apps-sdk-ui/components/Input";
import { Select } from "@openai/apps-sdk-ui/components/Select";
import { EmptyMessage } from "@openai/apps-sdk-ui/components/EmptyMessage";

const SYNTHETIC_JOBS = [
  {
    id: "syn-1",
    title: "Staff Administrasi Operasional (Contoh Sintetis)",
    company: "CV Karya Mandiri Nusantara",
    district: "Kebumen",
    type: "Full-Time",
  },
  {
    id: "syn-2",
    title: "Barista Kedai Kopi (Contoh Sintetis)",
    company: "Kopi Alun-Alun",
    district: "Gombong",
    type: "Part-Time",
  },
];

export function DirectorySpike() {
  const [query, setQuery] = useState("");
  const [district, setDistrict] = useState<string>("all");

  const filtered = SYNTHETIC_JOBS.filter((job) => {
    const matchesQ =
      !query.trim() ||
      job.title.toLowerCase().includes(query.toLowerCase()) ||
      job.company.toLowerCase().includes(query.toLowerCase());
    const matchesD = district === "all" || job.district === district;
    return matchesQ && matchesD;
  });

  return (
    <AppsSDKUIProvider linkComponent="a">
      <main className="mx-auto max-w-3xl px-4 py-8 space-y-6">
        <header className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">Kebumen Career</h1>
            <Badge color="info">P00-07 Spike (Synthetic)</Badge>
          </div>
          <p className="text-sm text-secondary">
            Direktori lowongan kerja Kabupaten Kebumen — validasi @openai/apps-sdk-ui@0.2.2 + Next.js 16.
          </p>
        </header>

        <Alert
          color="info"
          title="Data Sintetis Phase 00"
          description="Contoh ini hanya untuk memvalidasi build Next.js App Router, Tailwind CSS v4, dan batas client component."
        />

        <section aria-label="Filter lowongan" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Input
              aria-label="Cari posisi atau perusahaan"
              placeholder="Cari posisi atau perusahaan..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Select
            aria-label="Filter kecamatan"
            value={district}
            onChange={(opt) => setDistrict(opt?.value ?? "all")}
            options={[
              { value: "all", label: "Semua Kecamatan" },
              { value: "Kebumen", label: "Kebumen" },
              { value: "Gombong", label: "Gombong" },
            ]}
          />
        </section>

        <section aria-label="Daftar lowongan" className="space-y-3">
          {filtered.length === 0 ? (
            <EmptyMessage>
              <EmptyMessage.Title>Tidak ada lowongan cocok</EmptyMessage.Title>
              <EmptyMessage.Description>
                Coba ubah kata kunci pencarian atau reset filter kecamatan.
              </EmptyMessage.Description>
              <EmptyMessage.ActionRow>
                <Button
                  color="primary"
                  onClick={() => {
                    setQuery("");
                    setDistrict("all");
                  }}
                >
                  Reset Filter
                </Button>
              </EmptyMessage.ActionRow>
            </EmptyMessage>
          ) : (
            filtered.map((job) => (
              <article
                key={job.id}
                className="rounded-xl border border-subtle p-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <h2 className="font-semibold text-base">{job.title}</h2>
                  <p className="text-sm text-secondary">
                    {job.company} · {job.district}, Kebumen
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge color="secondary">{job.type}</Badge>
                  <Button color="primary" size="sm">
                    Lihat Detail
                  </Button>
                </div>
              </article>
            ))
          )}
        </section>
      </main>
    </AppsSDKUIProvider>
  );
}
