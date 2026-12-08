import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kebumen Career — P00-07 UI Compatibility Spike",
  description: "Isolated Next.js 16 + React 19 + Tailwind v4 + @openai/apps-sdk-ui@0.2.2 build spike",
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
