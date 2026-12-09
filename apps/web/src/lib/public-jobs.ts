import { createPublicSupabaseClient } from "./supabase";

export interface PublicJobRecord {
  id: string;
  slug: string;
  title: string;
  companyName: string;
  location: string;
  district: string | null;
  employmentType: string | null;
  educationLevel: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  currency: string | null;
  description: string;
  applicationMethod: string;
  applicationTarget: string;
  sourceName: string;
  sourceUrl: string;
  deadlineLocalDate: string | null;
  publishedAt: string | null;
  publicationStatus: string;
  freshnessStatus: string;
}

function mapPublicJobRow(row: Record<string, unknown>): PublicJobRecord {
  return {
    id: String(row.id),
    slug: String(row.slug),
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
    description: String(row.description || "Lihat informasi lengkap pada kanal resmi perusahaan."),
    applicationMethod: String(row.application_method || "Portal Resmi"),
    applicationTarget: String(row.application_target || row.source_url || ""),
    sourceName: String(row.source_name || "Sumber Resmi"),
    sourceUrl: String(row.source_url || ""),
    deadlineLocalDate: (row.deadline_local_date as string | null) ?? null,
    publishedAt: (row.published_at as string | null) ?? null,
    publicationStatus: String(row.publication_status || "published"),
    freshnessStatus: String(row.freshness_status || "active"),
  };
}

export async function fetchPublicJobs(params: {
  q?: string;
  district?: string;
  employmentType?: string;
  limit?: number;
} = {}): Promise<{ jobs: PublicJobRecord[]; configured: boolean }> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return { jobs: [], configured: false };
  }

  let query = supabase
    .from("jobs")
    .select(
      "id, slug, title, district, location_text, employment_type, education_level, salary_min, salary_max, currency, description, application_method, application_target, source_name, source_url, deadline_local_date, published_at, publication_status, freshness_status, companies(canonical_name)"
    )
    .eq("validation_status", "approved")
    .eq("publication_status", "published")
    .eq("freshness_status", "active")
    .order("published_at", { ascending: false })
    .limit(Math.min(50, Math.max(1, params.limit ?? 24)));

  if (params.q && params.q.trim()) {
    query = query.ilike("title", `%${params.q.trim()}%`);
  }
  if (params.district && params.district !== "all") {
    query = query.ilike("district", `%${params.district.trim()}%`);
  }
  if (params.employmentType && params.employmentType !== "all") {
    query = query.ilike("employment_type", `%${params.employmentType.trim()}%`);
  }

  const { data, error } = await query;
  if (error) {
    return { jobs: [], configured: true };
  }

  return {
    jobs: (data ?? []).map((row) => mapPublicJobRow(row as Record<string, unknown>)),
    configured: true,
  };
}

export async function fetchPublicJobBySlug(slug: string): Promise<PublicJobRecord | null> {
  const supabase = createPublicSupabaseClient();
  if (!supabase || !slug) return null;

  const { data, error } = await supabase
    .from("jobs")
    .select(
      "id, slug, title, district, location_text, employment_type, education_level, salary_min, salary_max, currency, description, application_method, application_target, source_name, source_url, deadline_local_date, published_at, publication_status, freshness_status, companies(canonical_name)"
    )
    .eq("slug", slug)
    .eq("validation_status", "approved")
    .eq("publication_status", "published")
    .eq("freshness_status", "active")
    .maybeSingle();

  if (error || !data) return null;
  return mapPublicJobRow(data as Record<string, unknown>);
}
