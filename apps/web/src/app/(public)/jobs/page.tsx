import type { Metadata } from "next";
import { JobsShell } from "@/components/JobsShell";
import { fetchPublicJobs } from "@/lib/public-jobs";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Lowongan Kerja Kebumen",
  description:
    "Direktori lowongan kerja resmi dan terverifikasi di 26 kecamatan Kabupaten Kebumen.",
};

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; district?: string }>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const district = typeof params.district === "string" ? params.district : "all";
  const { jobs } = await fetchPublicJobs({ q, district, limit: 24 });

  return <JobsShell initialJobs={jobs} initialQuery={q} initialDistrict={district} />;
}
