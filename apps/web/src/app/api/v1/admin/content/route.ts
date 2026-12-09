import { NextResponse } from "next/server";
import {
  generateContentPackage,
  type ContentJobInput,
  type PosterTheme,
} from "@kebumen-career/domain";
import { requireAdminApi, recordAuditEvent } from "@/lib/admin-auth";
import { createServerAdminSupabaseClient } from "@/lib/supabase";

const PREVIEW_SAMPLE_JOBS: ContentJobInput[] = [
  {
    id: "preview-kebumen-01",
    slug: "staff-administrasi-operasional-kebumen",
    title: "Staff Administrasi Operasional & Keuangan Harian",
    companyName: "CV Karya Mandiri Nusantara",
    location: "Kecamatan Kebumen, Kabupaten Kebumen",
    district: "Kebumen",
    employmentType: "Full-Time",
    educationLevel: "SMA/SMK/D3",
    salaryMin: 2500000,
    salaryMax: 3200000,
    currency: "IDR",
    deadlineLocalDate: "2026-12-31",
    sourceName: "e-Makaryo Kebumen (Sample Preview)",
  },
  {
    id: "preview-kebumen-02",
    slug: "operator-produksi-sempor",
    title: "Operator Produksi & Quality Control",
    companyName: "PT Mitra Sejahtera Kebumen",
    location: "Kecamatan Sempor, Kabupaten Kebumen",
    district: "Sempor",
    employmentType: "Full-Time",
    educationLevel: "SMA/SMK",
    salaryMin: null,
    salaryMax: null,
    currency: "IDR",
    deadlineLocalDate: null,
    sourceName: "e-Makaryo Kebumen (Sample Preview)",
  },
  {
    id: "preview-kebumen-03",
    slug: "barista-kasir-gombong",
    title: "Barista & Kasir Coffee Shop",
    companyName: "Kopi Langit Gombong",
    location: "Kecamatan Gombong, Kabupaten Kebumen",
    district: "Gombong",
    employmentType: "Shift / Full-Time",
    educationLevel: "SMA/SMK",
    salaryMin: 2200000,
    salaryMax: 2600000,
    currency: "IDR",
    deadlineLocalDate: "2026-12-28",
    sourceName: "Submit Job Lokal (Sample Preview)",
  },
];

function mapDbJobToContentInput(row: Record<string, unknown>): ContentJobInput {
  return {
    id: String(row.id),
    slug: (row.slug as string | null) ?? null,
    title: String(row.title),
    companyName:
      ((row.companies as { canonical_name?: string } | null)?.canonical_name as string) ||
      "Perusahaan Kebumen",
    location: String(row.location_text || "Kabupaten Kebumen"),
    district: (row.district as string | null) ?? null,
    employmentType: (row.employment_type as string | null) ?? null,
    educationLevel: (row.education_level as string | null) ?? null,
    salaryMin: typeof row.salary_min === "number" ? row.salary_min : null,
    salaryMax: typeof row.salary_max === "number" ? row.salary_max : null,
    currency: (row.currency as string | null) ?? "IDR",
    deadlineLocalDate: (row.deadline_local_date as string | null) ?? null,
    sourceName: (row.source_name as string | null) ?? null,
  };
}

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const publishingEnabled = process.env.PUBLISHING_ENABLED === "true";
  const supabase = createServerAdminSupabaseClient();

  if (!supabase) {
    const initialPackage = generateContentPackage({
      jobs: PREVIEW_SAMPLE_JOBS.slice(0, 1),
      theme: "editorial-dark",
      slotLabel: "Slot Pagi · 07:00 WIB",
    });
    return NextResponse.json({
      mode: "preview",
      publishingEnabled,
      jobs: PREVIEW_SAMPLE_JOBS,
      assets: [],
      initialPackage,
    });
  }

  const [{ data: dbJobs, error: jobsErr }, { data: dbAssets }] = await Promise.all([
    supabase
      .from("jobs")
      .select(
        "id, slug, title, district, location_text, employment_type, education_level, salary_min, salary_max, currency, deadline_local_date, source_name, companies(canonical_name)"
      )
      .eq("validation_status", "approved")
      .eq("freshness_status", "active")
      .order("created_at", { ascending: false })
      .limit(24),
    supabase
      .from("content_assets")
      .select("id, content_hash, mime, dimensions, caption, status, created_at, input_snapshot")
      .order("created_at", { ascending: false })
      .limit(15),
  ]);

  if (jobsErr) {
    return NextResponse.json(
      { error: { code: "DB_ERROR", message: jobsErr.message } },
      { status: 500 }
    );
  }

  const mappedJobs = (dbJobs ?? []).map((r) => mapDbJobToContentInput(r as Record<string, unknown>));
  const usePreviewFallback = mappedJobs.length === 0;
  const selectableJobs = usePreviewFallback ? PREVIEW_SAMPLE_JOBS : mappedJobs;

  const initialPackage =
    selectableJobs.length > 0
      ? generateContentPackage({
          jobs: selectableJobs.slice(0, 1),
          theme: "editorial-dark",
          slotLabel: "Slot Pagi · 07:00 WIB",
        })
      : null;

  return NextResponse.json({
    mode: usePreviewFallback ? "preview_empty_db" : "live",
    publishingEnabled,
    jobs: selectableJobs,
    assets: dbAssets ?? [],
    initialPackage,
  });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const jobIds = Array.isArray(body?.jobIds)
    ? body.jobIds.filter((id: unknown): id is string => typeof id === "string" && id.trim().length > 0)
    : [];
  const theme: PosterTheme =
    body?.theme === "editorial-light" ? "editorial-light" : "editorial-dark";
  const slotLabel =
    typeof body?.slotLabel === "string" && body.slotLabel.trim().length > 0
      ? body.slotLabel.trim().slice(0, 60)
      : "Update Loker Kebumen";
  const persist = body?.persist === true;

  if (jobIds.length === 0) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Pilih minimal satu lowongan terverifikasi." } },
      { status: 400 }
    );
  }

  const supabase = createServerAdminSupabaseClient();
  let selectedJobs: ContentJobInput[] = [];
  let isPreviewData = false;

  if (!supabase || jobIds.every((id: string) => id.startsWith("preview-"))) {
    isPreviewData = true;
    selectedJobs = PREVIEW_SAMPLE_JOBS.filter((j) => jobIds.includes(j.id));
  } else {
    const { data, error } = await supabase
      .from("jobs")
      .select(
        "id, slug, title, district, location_text, employment_type, education_level, salary_min, salary_max, currency, deadline_local_date, source_name, companies(canonical_name)"
      )
      .in("id", jobIds)
      .eq("validation_status", "approved");

    if (error) {
      return NextResponse.json(
        { error: { code: "DB_ERROR", message: error.message } },
        { status: 500 }
      );
    }
    selectedJobs = (data ?? []).map((r) => mapDbJobToContentInput(r as Record<string, unknown>));
  }

  if (selectedJobs.length === 0) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "Lowongan approved tidak ditemukan." } },
      { status: 404 }
    );
  }

  const pkg = generateContentPackage({
    jobs: selectedJobs,
    theme,
    slotLabel,
  });

  let persistedAssetId: string | null = null;
  if (persist && supabase && !isPreviewData && pkg.qa.passed) {
    const { data: inserted, error: insertErr } = await supabase
      .from("content_assets")
      .insert({
        input_snapshot: {
          templateKey: pkg.templateKey,
          templateVersion: pkg.templateVersion,
          theme: pkg.theme,
          slotLabel: pkg.slotLabel,
          jobIds: pkg.jobIds,
          slideCount: pkg.slides.length,
          qa: pkg.qa,
        },
        content_hash: pkg.contentHash,
        storage_bucket: "posters",
        object_key: `drafts/${pkg.contentHash}/slide-01.jpg`,
        mime: "image/jpeg",
        dimensions: "1080x1350",
        caption: pkg.caption,
        status: "ready",
      })
      .select("id")
      .single();

    if (insertErr) {
      return NextResponse.json(
        { error: { code: "DB_ERROR", message: insertErr.message } },
        { status: 500 }
      );
    }
    persistedAssetId = inserted?.id ?? null;

    await recordAuditEvent({
      actor: auth.session.userId,
      action: "content.generate_draft",
      targetId: persistedAssetId ?? pkg.contentHash,
      redactedChange: {
        templateKey: pkg.templateKey,
        slideCount: pkg.slides.length,
        contentHash: pkg.contentHash,
      },
    });
  }

  return NextResponse.json({
    ok: true,
    mode: isPreviewData ? "preview" : "live",
    publishingEnabled: process.env.PUBLISHING_ENABLED === "true",
    persistedAssetId,
    package: pkg,
  });
}
