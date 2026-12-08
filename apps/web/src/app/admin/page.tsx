import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin",
};

export default function AdminPage() {
  return (
    <div className="space-y-4 max-w-2xl">
      <h1 className="text-2xl font-semibold tracking-tight">Admin Monitoring (Lightweight)</h1>
      <p className="text-sm text-secondary">
        Akses terbatas untuk administrator terotorisasi melalui Supabase Auth (`admin_users`).
        Digunakan untuk review karantina, kontrol pause publikasi Instagram, dan status sumber.
      </p>
    </div>
  );
}
