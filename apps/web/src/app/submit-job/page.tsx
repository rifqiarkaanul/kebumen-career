import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kirim Lowongan",
};

export default function SubmitJobPage() {
  return (
    <div className="space-y-4 max-w-2xl">
      <h1 className="text-2xl font-semibold tracking-tight">Kirim Informasi Lowongan</h1>
      <p className="text-sm text-secondary">
        Form pengiriman lowongan resmi untuk perusahaan, UMKM, dan instansi di Kabupaten Kebumen
        akan diaktifkan pada Phase 02/04 dengan validasi otomatis dan konfirmasi keakuratan data.
      </p>
    </div>
  );
}
