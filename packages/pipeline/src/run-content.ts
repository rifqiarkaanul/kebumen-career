import crypto from "node:crypto";
import {
  generateContentPackage,
  type ContentJobInput,
  type PosterTheme,
} from "@kebumen-career/domain";
import { PipelineObservabilityReporter, type StepDefinition } from "./observability.js";
import { createPipelineSupabaseClient } from "./persister.js";

const CONTENT_STEPS: Record<string, StepDefinition> = {
  select: { key: "select_approved_jobs", order: 1, label: "Pilih lowongan terverifikasi" },
  build: { key: "generate_templates_caption", order: 2, label: "Susun template 1080×1350 & caption" },
  qa: { key: "validate_content_qa", order: 3, label: "Validasi kualitas & kontrak JPEG" },
  persist: { key: "persist_content_assets", order: 4, label: "Simpan metadata aset konten" },
};

const DRY_RUN_SAMPLE_JOBS: ContentJobInput[] = [
  {
    id: "sample-job-1",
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
    sourceName: "e-Makaryo Kebumen (Dry-Run Sample)",
  },
  {
    id: "sample-job-2",
    slug: "operator-produksi-sempor-kebumen",
    title: "Operator Produksi & Quality Control",
    companyName: "PT Mitra Sejahtera Kebumen",
    location: "Kecamatan Sempor, Kabupaten Kebumen",
    district: "Sempor",
    employmentType: "Full-Time",
    educationLevel: "SMK/SMA",
    salaryMin: null,
    salaryMax: null,
    currency: "IDR",
    deadlineLocalDate: null,
    sourceName: "e-Makaryo Kebumen (Dry-Run Sample)",
  },
];

async function main() {
  const dryRun =
    process.argv.includes("--dry-run") || process.env.PIPELINE_DRY_RUN === "true";
  const theme = (process.env.CONTENT_THEME === "editorial-light"
    ? "editorial-light"
    : "editorial-dark") as PosterTheme;
  const correlationId = crypto.randomUUID();

  const supabase = dryRun ? null : createPipelineSupabaseClient();
  const reporter = new PipelineObservabilityReporter({
    supabase,
    workflowKey: "instagram-publish",
    correlationId,
    triggerSource: process.env.GITHUB_EVENT_NAME ? `github_${process.env.GITHUB_EVENT_NAME}` : "cli_local",
    githubRunId: process.env.GITHUB_RUN_ID,
    totalSteps: 4,
  });

  try {
    const runId = await reporter.startRun(CONTENT_STEPS.select.key);

    // Step 1: Select approved jobs
    await reporter.startStep(CONTENT_STEPS.select);
    let jobs: ContentJobInput[] = [];

    if (dryRun || !supabase) {
      jobs = DRY_RUN_SAMPLE_JOBS;
    } else {
      const { data, error } = await supabase
        .from("jobs")
        .select(
          "id, slug, title, district, location_text, employment_type, education_level, salary_min, salary_max, currency, deadline_local_date, source_name, companies(canonical_name)"
        )
        .eq("validation_status", "approved")
        .eq("freshness_status", "active")
        .order("created_at", { ascending: false })
        .limit(8);

      if (error) throw new Error(`Gagal membaca lowongan approved: ${error.message}`);
      jobs = (data ?? []).map((row: Record<string, unknown>) => ({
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
      }));
    }

    if (jobs.length === 0) {
      await reporter.finishStep(CONTENT_STEPS.select, "skipped", {
        summaryJson: { reason: "Tidak ada lowongan approved aktif untuk dibuat konten." },
      });
      await reporter.finishRun("skipped", "no_eligible_jobs", "Tidak ada lowongan layak; slot dilewati tanpa membuat konten fiktif.");
      console.log(JSON.stringify({ correlationId, runId, dryRun, status: "skipped", selectedJobs: 0 }, null, 2));
      return;
    }

    await reporter.finishStep(CONTENT_STEPS.select, "completed", {
      processedCount: jobs.length,
      totalCount: jobs.length,
      successCount: jobs.length,
    });

    // Step 2: Generate deterministic HTML slides & caption
    await reporter.startStep(CONTENT_STEPS.build);
    const pkg = generateContentPackage({
      jobs,
      theme,
      slotLabel: "Update Loker Kebumen",
    });
    await reporter.finishStep(CONTENT_STEPS.build, "completed", {
      processedCount: pkg.slides.length,
      totalCount: pkg.slides.length,
      successCount: pkg.slides.length,
      summaryJson: {
        templateKey: pkg.templateKey,
        templateVersion: pkg.templateVersion,
        slideCount: pkg.slides.length,
        contentHash: pkg.contentHash,
      },
    });

    // Step 3: Automated QA validation
    await reporter.startStep(CONTENT_STEPS.qa);
    await reporter.finishStep(CONTENT_STEPS.qa, pkg.qa.passed ? "completed" : "failed", {
      processedCount: pkg.qa.checks.length,
      totalCount: pkg.qa.checks.length,
      successCount: pkg.qa.checks.filter((c) => c.status !== "fail").length,
      failedCount: pkg.qa.checks.filter((c) => c.status === "fail").length,
      summaryJson: { passed: pkg.qa.passed, checks: pkg.qa.checks },
    });

    if (!pkg.qa.passed) {
      await reporter.finishRun("failed", "qa_failed", "Validasi QA konten gagal; aset tidak disimpan.");
      process.exitCode = 1;
      return;
    }

    // Step 4: Persist metadata (never publishes to Instagram)
    await reporter.startStep(CONTENT_STEPS.persist);
    let assetId: string | null = null;
    if (!dryRun && supabase) {
      const { data: asset, error: assetErr } = await supabase
        .from("content_assets")
        .insert({
          input_snapshot: {
            templateKey: pkg.templateKey,
            templateVersion: pkg.templateVersion,
            theme: pkg.theme,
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
      if (assetErr) throw new Error(`Gagal menyimpan content_assets: ${assetErr.message}`);
      assetId = asset?.id ?? null;
    }

    await reporter.finishStep(CONTENT_STEPS.persist, "completed", {
      processedCount: 1,
      totalCount: 1,
      successCount: 1,
      summaryJson: { dryRun, assetId, publishingEnabled: false },
    });

    await reporter.finishRun(
      "completed",
      "success",
      `Paket konten ${pkg.templateKey} (${pkg.slides.length} slide, ${pkg.contentHash}) selesai dibuat (Instagram publishing OFF).`
    );

    console.log(
      JSON.stringify(
        {
          correlationId,
          runId,
          dryRun,
          assetId,
          templateKey: pkg.templateKey,
          theme: pkg.theme,
          contentHash: pkg.contentHash,
          slideCount: pkg.slides.length,
          captionLength: pkg.caption.length,
          qaPassed: pkg.qa.passed,
          publishingEnabled: false,
        },
        null,
        2
      )
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    await reporter.finishRun("failed", "error", `Content generator gagal: ${msg}`);
    console.error(JSON.stringify({ correlationId, dryRun, error: msg }, null, 2));
    process.exitCode = 1;
  }
}

main();
