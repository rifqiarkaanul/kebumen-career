import { NextResponse } from "next/server";
import { fetchPublicJobs } from "@/lib/public-jobs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? undefined;
  const district = searchParams.get("district") ?? undefined;
  const employmentType = searchParams.get("employmentType") ?? undefined;
  const limitParam = Number(searchParams.get("limit") || "24");
  const limit = Number.isFinite(limitParam) ? Math.min(50, Math.max(1, limitParam)) : 24;

  const { jobs, configured } = await fetchPublicJobs({
    q,
    district,
    employmentType,
    limit,
  });

  return NextResponse.json({
    jobs,
    total: jobs.length,
    configured,
  });
}
