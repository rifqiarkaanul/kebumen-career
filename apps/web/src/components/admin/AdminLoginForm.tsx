"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AppsSDKUIProvider } from "@openai/apps-sdk-ui/components/AppsSDKUIProvider";
import { Alert } from "@openai/apps-sdk-ui/components/Alert";
import { Button } from "@openai/apps-sdk-ui/components/Button";
import { Input } from "@openai/apps-sdk-ui/components/Input";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error?.message || "Gagal login administrator.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Koneksi gagal. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppsSDKUIProvider linkComponent={Link}>
      <div className="min-h-screen w-full flex items-center justify-center px-4 bg-[#f9f9f9] dark:bg-[#171717]">
        <div className="w-full max-w-sm rounded-2xl border border-subtle bg-surface p-6 shadow-sm space-y-6">
          <header className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-black text-white dark:bg-white dark:text-black text-xs font-bold">
                KC
              </span>
              <span className="text-sm font-semibold">Kebumen Career</span>
            </div>
            <h1 className="text-xl font-semibold tracking-tight pt-1">Internal Dashboard</h1>
            <p className="text-xs text-secondary">
              Masuk dengan akun administrator terotorisasi (`admin_users`).
            </p>
          </header>

          {error && <Alert color="danger" title="Akses Ditolak" description={error} />}

          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="block text-sm font-medium">
                Email Administrator
              </label>
              <Input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                placeholder="admin@kebumencareer.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-sm font-medium">
                Password
              </label>
              <Input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <Button color="primary" type="submit" disabled={loading} className="w-full">
              {loading ? "Memverifikasi..." : "Masuk ke Dashboard"}
            </Button>
          </form>

          <div className="pt-2 border-t border-subtle text-center">
            <Link href="/" className="text-xs text-secondary hover:underline">
              ← Kembali ke Website Publik
            </Link>
          </div>
        </div>
      </div>
    </AppsSDKUIProvider>
  );
}
