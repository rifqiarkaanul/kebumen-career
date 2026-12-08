import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { validateJobCandidate, type ExtractedJob } from "@kebumen-career/domain";
import type { DiscoveredRecord } from "./adapters/emakaryo.js";

export function slugifyJob(title: string, company: string, fingerprint: string): string {
  const base = `${title}-${company}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return `${base || "lowongan"}-${fingerprint.slice(0, 8)}`;
}

export function normalizeCompanyName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function createPipelineSupabaseClient(): SupabaseClient {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SECRET_KEY for pipeline persister.");
  }
  return createClient(url, secret, { auth: { persistSession: false } });
}

export async function persistExtractedJob(params: {
  supabase: SupabaseClient;
  sourceId: string;
  sourceName: string;
  record: DiscoveredRecord;
  extracted: ExtractedJob;
}): Promise<{ status: string; jobId?: string; reasonCodes: string[] }> {
  const { supabase, sourceId, sourceName, record, extracted } = params;

  // 1. Store source record (unique source_id + fingerprint)
  const { data: sourceRec, error: recErr } = await supabase
    .from("job_source_records")
    .upsert(
      {
        source_id: sourceId,
        external_id: record.externalId,
        canonical_url: record.canonicalUrl,
        fingerprint: record.fingerprint,
        observed_at: record.observedAt,
        extraction_status: "extracted",
        extracted_json: extracted,
      },
      { onConflict: "source_id,fingerprint" }
    )
    .select("id")
    .single();
  if (recErr) throw new Error(`job_source_records upsert failed: ${recErr.message}`);

  // 2. Load existing job dedupe fingerprints
  const { data: existingJobs } = await supabase
    .from("jobs")
    .select("dedupe_fingerprint")
    .limit(500);
  const existingFingerprints = new Set(
    (existingJobs ?? []).map((r: { dedupe_fingerprint: string }) => r.dedupe_fingerprint)
  );

  // 3. Deterministic validation (fail-closed)
  const decision = validateJobCandidate(
    {
      sourceApproved: true,
      title: extracted.title,
      companyName: extracted.companyName,
      location: extracted.location,
      description: extracted.summary,
      applicationTarget: extracted.applicationTarget || record.canonicalUrl,
      deadlineLocalDate: extracted.deadlineLocalDate,
    },
    { existingFingerprints }
  );

  if (decision.status === "rejected" || decision.status === "duplicate" || decision.status === "expired") {
    return { status: decision.status, reasonCodes: decision.reasonCodes };
  }

  // 4. Upsert company
  const companyName = extracted.companyName || "Perusahaan Tidak Diketahui";
  const normalizedName = normalizeCompanyName(companyName);
  const { data: company, error: compErr } = await supabase
    .from("companies")
    .upsert(
      { canonical_name: companyName, normalized_name: normalizedName },
      { onConflict: "normalized_name" }
    )
    .select("id")
    .single();
  if (compErr) throw new Error(`companies upsert failed: ${compErr.message}`);

  // 5. Upsert job (ONLY approved jobs auto-publish to website)
  const fingerprint = decision.fingerprint!;
  const title = extracted.title || "Lowongan Tanpa Judul";
  const isApproved = decision.status === "approved";
  const { data: jobRow, error: jobErr } = await supabase
    .from("jobs")
    .upsert(
      {
        company_id: company.id,
        primary_source_record_id: sourceRec.id,
        slug: slugifyJob(title, companyName, fingerprint),
        dedupe_fingerprint: fingerprint,
        title,
        district: extracted.district,
        location_text: extracted.location || "Kabupaten Kebumen",
        employment_type: extracted.employmentType,
        education_level: extracted.educationLevel,
        salary_min: extracted.salaryMin,
        salary_max: extracted.salaryMax,
        currency: extracted.currency,
        description: extracted.summary || "Lihat detail lowongan pada sumber resmi.",
        application_method: extracted.applicationMethod || "Portal Resmi",
        application_target: extracted.applicationTarget || record.canonicalUrl,
        source_name: sourceName,
        source_url: record.canonicalUrl,
        deadline_local_date: extracted.deadlineLocalDate,
        validation_status: decision.status,
        publication_status: isApproved ? "published" : "unpublished",
        freshness_status: "active",
        published_at: isApproved ? new Date().toISOString() : null,
        last_verified_at: new Date().toISOString(),
      },
      { onConflict: "dedupe_fingerprint" }
    )
    .select("id")
    .single();
  if (jobErr) throw new Error(`jobs upsert failed: ${jobErr.message}`);

  // 6. Audit validation decision
  await supabase.from("job_validations").insert({
    job_id: jobRow.id,
    record_id: sourceRec.id,
    rule_version: "v1",
    decision: decision.status,
    reason_codes: decision.reasonCodes,
    evidence_summary: { sourceUrl: record.canonicalUrl },
  });

  return { status: decision.status, jobId: jobRow.id, reasonCodes: decision.reasonCodes };
}
