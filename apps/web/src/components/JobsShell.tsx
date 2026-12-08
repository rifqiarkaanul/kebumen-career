"use client";

import { useState } from "react";
import Link from "next/link";
import { AppsSDKUIProvider } from "@openai/apps-sdk-ui/components/AppsSDKUIProvider";
import { Input } from "@openai/apps-sdk-ui/components/Input";
import { Select } from "@openai/apps-sdk-ui/components/Select";
import { EmptyMessage } from "@openai/apps-sdk-ui/components/EmptyMessage";
import { KEBUMEN_DISTRICTS } from "@kebumen-career/domain";

const DISTRICT_OPTIONS = [
  { value: "all", label: "Semua Kecamatan" },
  ...[...KEBUMEN_DISTRICTS].sort().map((d) => ({
    value: d,
    label: d.charAt(0).toUpperCase() + d.slice(1),
  })),
];

export function JobsShell() {
  const [query, setQuery] = useState("");
  const [district, setDistrict] = useState("all");

  return (
    <AppsSDKUIProvider linkComponent={Link}>
      <div className="space-y-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Lowongan Kerja Kebumen</h1>
          <p className="text-sm text-secondary">
            Filter berdasarkan posisi, perusahaan, atau 26 kecamatan di Kabupaten Kebumen.
          </p>
        </header>

        <section aria-label="Pencarian dan filter" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
            options={DISTRICT_OPTIONS}
          />
        </section>

        <EmptyMessage>
          <EmptyMessage.Title>Belum ada lowongan aktif</EmptyMessage.Title>
          <EmptyMessage.Description>
            Direktori terhubung ke Supabase RLS dan hanya menampilkan lowongan terverifikasi yang
            masih berlaku.
          </EmptyMessage.Description>
        </EmptyMessage>
      </div>
    </AppsSDKUIProvider>
  );
}
