import Link from "next/link";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-subtle">
        <div className="mx-auto max-w-4xl px-4 py-4 flex items-center justify-between gap-4">
          <Link href="/" className="font-semibold text-base tracking-tight">
            Kebumen Career
          </Link>
          <nav aria-label="Navigasi utama" className="flex items-center gap-4 text-sm">
            <Link href="/jobs" className="hover:underline">
              Lowongan
            </Link>
            <Link href="/submit-job" className="hover:underline">
              Kirim Lowongan
            </Link>
            <Link href="/admin" className="text-secondary hover:underline">
              Admin
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-8">{children}</main>
      <footer className="border-t border-subtle">
        <div className="mx-auto max-w-4xl px-4 py-6 text-xs text-secondary flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p>Kebumen Career · Kabupaten Kebumen, Jawa Tengah</p>
          <p>Direktori informasi lowongan lokal. Selalu lamar melalui kanal resmi perusahaan.</p>
        </div>
      </footer>
    </div>
  );
}
