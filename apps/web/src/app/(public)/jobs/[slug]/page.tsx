import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  buildJobPostingJsonLd,
  formatIndonesianDate,
  formatSalaryRange,
  normalizeApplyLink,
} from "@kebumen-career/domain";
import { fetchPublicJobBySlug } from "@/lib/public-jobs";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const job = await fetchPublicJobBySlug(slug);
  if (!job) {
    return { title: "Lowongan Tidak Ditemukan" };
  }
  return {
    title: `${job.title} — ${job.companyName}`,
    description: `Lowongan ${job.title} di ${job.companyName}, ${job.location}. Informasi resmi terverifikasi oleh Kebumen Career.`,
  };
}

export default async function PublicJobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const job = await fetchPublicJobBySlug(slug);
  if (!job) {
    notFound();
  }

  const salary = formatSalaryRange(job.salaryMin, job.salaryMax, job.currency);
  const deadline = formatIndonesianDate(job.deadlineLocalDate);
  const applyLink = normalizeApplyLink(job.applicationTarget);
  const jsonLd = buildJobPostingJsonLd(job, {
    baseUrl: process.env.APP_BASE_URL || "https://kebumencareer.vercel.app",
  });

  return (
    <article className="space-y-6 max-w-3xl">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}

      <div>
        <Link href="/jobs" className="text-xs text-secondary hover:underline">
          ← Kembali ke Daftar Lowongan
        </Link>
      </div>

      <header className="space-y-2 border-b border-subtle pb-5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {job.employmentType && (
            <span className="rounded-full border border-subtle px-2.5 py-0.5 font-medium">
              {job.employmentType}
            </span>
          )}
          {job.district && (
            <span className="rounded-full border border-subtle px-2.5 py-0.5 text-secondary">
              Kec. {job.district}
            </span>
          )}
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">{job.title}</h1>
        <p className="text-sm text-secondary">{job.companyName}</p>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl border border-subtle bg-surface-secondary/40 p-4 text-sm">
        <div>
          <div className="text-xs text-secondary">Lokasi</div>
          <div className="font-medium mt-0.5">{job.location}</div>
        </div>
        {job.educationLevel && (
          <div>
            <div className="text-xs text-secondary">Pendidikan</div>
            <div className="font-medium mt-0.5">{job.educationLevel}</div>
          </div>
        )}
        {salary && (
          <div>
            <div className="text-xs text-secondary">Estimasi Gaji</div>
            <div className="font-medium mt-0.5">{salary}</div>
          </div>
        )}
        {deadline && (
          <div>
            <div className="text-xs text-secondary">Batas Lamaran</div>
            <div className="font-medium mt-0.5">{deadline}</div>
          </div>
        )}
        <div>
          <div className="text-xs text-secondary">Metode Lamaran</div>
          <div className="font-medium mt-0.5">{job.applicationMethod}</div>
        </div>
        <div>
          <div className="text-xs text-secondary">Sumber Informasi</div>
          <div className="font-medium mt-0.5">{job.sourceName}</div>
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold">Deskripsi &amp; Informasi Lowongan</h2>
        <div className="whitespace-pre-wrap text-sm leading-relaxed text-primary rounded-2xl border border-subtle p-4">
          {job.description}
        </div>
      </section>

      <section className="rounded-2xl border border-subtle p-4 space-y-3">
        <h2 className="text-sm font-semibold">Cara Melamar (Kanal Resmi)</h2>
        <p className="text-xs text-secondary">
          Kebumen Career tidak mengumpulkan CV atau memproses lamaran di dalam platform. Silakan
          lamar langsung melalui kanal resmi perusahaan berikut:
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {applyLink.href ? (
            <a
              href={applyLink.href}
              target={applyLink.isExternalUrl ? "_blank" : undefined}
              rel={applyLink.isExternalUrl ? "noopener noreferrer nofollow" : undefined}
              className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity"
            >
              {applyLink.label}
            </a>
          ) : (
            <div className="text-sm font-medium">{applyLink.label}</div>
          )}
          {job.sourceUrl && job.sourceUrl.startsWith("https://") && (
            <a
              href={job.sourceUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="text-xs text-secondary hover:underline"
            >
              Lihat sumber asli ↗
            </a>
          )}
        </div>
      </section>

      <aside className="rounded-xl border border-subtle bg-surface-secondary/30 p-3.5 text-xs text-secondary">
        <strong>Peringatan Keamanan:</strong> Proses rekrutmen resmi tidak memungut biaya
        pendaftaran, transfer uang, atau pengiriman data sensitif seperti PIN/rekening pribadi.
      </aside>
    </article>
  );
}
