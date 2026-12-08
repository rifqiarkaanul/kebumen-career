"use client";

import Link from "next/link";
import { AppsSDKUIProvider } from "@openai/apps-sdk-ui/components/AppsSDKUIProvider";
import { Alert } from "@openai/apps-sdk-ui/components/Alert";
import { Badge } from "@openai/apps-sdk-ui/components/Badge";
import { Button } from "@openai/apps-sdk-ui/components/Button";
import { EmptyMessage } from "@openai/apps-sdk-ui/components/EmptyMessage";

export function HomeShell() {
  return (
    <AppsSDKUIProvider linkComponent={Link}>
      <div className="space-y-8">
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge color="info">Kabupaten Kebumen</Badge>
            <Badge color="secondary">Instagram-First</Badge>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">
            Temukan peluang, bangun karier di Kebumen.
          </h1>
          <p className="text-sm text-secondary max-w-2xl">
            Kebumen Career mengumpulkan dan memverifikasi informasi lowongan kerja resmi di Kabupaten
            Kebumen. Update harian dipublikasikan melalui Instagram dan direktori ini tanpa perlu
            membuat akun pelamar.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/jobs">
              <Button color="primary">Lihat Lowongan Aktif</Button>
            </Link>
            <Link href="/submit-job">
              <Button color="secondary" variant="outline">
                Kirim Info Lowongan
              </Button>
            </Link>
          </div>
        </section>

        <Alert
          color="info"
          title="Fondasi MVP Phase 01"
          description="Pipeline otomatis (Phase 02–03) belum diaktifkan di lingkungan ini. Tidak ada lowongan fiktif yang ditampilkan."
        />

        <section aria-label="Lowongan terbaru">
          <EmptyMessage>
            <EmptyMessage.Title>Belum ada lowongan aktif terpublikasi</EmptyMessage.Title>
            <EmptyMessage.Description>
              Lowongan yang telah lolos validasi sumber resmi akan tampil otomatis di sini.
            </EmptyMessage.Description>
          </EmptyMessage>
        </section>
      </div>
    </AppsSDKUIProvider>
  );
}
