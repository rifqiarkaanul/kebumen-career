import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Kebumen Career — Lowongan Kerja Kabupaten Kebumen",
    template: "%s · Kebumen Career",
  },
  description:
    "Platform informasi lowongan pekerjaan lokal terverifikasi untuk Kabupaten Kebumen, Jawa Tengah.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
