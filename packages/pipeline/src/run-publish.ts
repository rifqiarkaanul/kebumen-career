import crypto from "node:crypto";
import {
  buildInstagramPublishPlan,
  buildSlotIdempotencyKey,
  evaluateSlotWindow,
  generateContentPackage,
  getWibDateAndMinutes,
  type PublishingSlotKey,
} from "@kebumen-career/domain";
import { PipelineObservabilityReporter, type StepDefinition } from "./observability.js";
import { createPipelineSupabaseClient } from "./persister.js";

const PUBLISH_STEPS: Record<string, StepDefinition> = {
  slot: { key: "evaluate_slot_window", order: 1, label: "Evaluasi jendela slot WIB & idempotency" },
  assets: { key: "prepare_jpeg_manifest", order: 2, label: "Validasi manifest JPEG 1080×1350" },
  plan: { key: "build_instagram_payload", order: 3, label: "Susun payload Official Instagram API" },
  finalize: { key: "finalize_dry_run_publish", order: 4, label: "Finalisasi publikasi (Dry-Run Guard)" },
};

function parseSlotArg(): PublishingSlotKey {
  const arg = process.argv.find((a) => a.startsWith("--slot="));
  const value = arg ? arg.split("=")[1] : process.env.PUBLISH_SLOT;
  return value === "evening" ? "evening" : "morning";
}

async function main() {
  // Hard safety lock per D-027: live publishing is OFF unless explicitly enabled
  const publishingEnabled = process.env.PUBLISHING_ENABLED === "true";
  const forceDryRun =
    !publishingEnabled ||
    process.argv.includes("--dry-run") ||
    process.env.PIPELINE_DRY_RUN === "true";

  const slotKey = parseSlotArg();
  const correlationId = crypto.randomUUID();
  const wib = getWibDateAndMinutes();
  const idempotencyKey = buildSlotIdempotencyKey({
    localDate: wib.localDate,
    slotKey,
  });

  const supabase = forceDryRun ? null : createPipelineSupabaseClient();
  const reporter = new PipelineObservabilityReporter({
    supabase,
    workflowKey: "instagram-publish",
    correlationId,
    triggerSource: process.env.GITHUB_EVENT_NAME ? `github_${process.env.GITHUB_EVENT_NAME}` : "cli_local",
    githubRunId: process.env.GITHUB_RUN_ID,
    totalSteps: 4,
  });

  try {
    const runId = await reporter.startRun(PUBLISH_STEPS.slot.key);

    // Step 1: Evaluate slot window (in dry-run CLI, simulate inside target window so payload can be inspected)
    await reporter.startStep(PUBLISH_STEPS.slot);
    const effectiveMinutes = forceDryRun
      ? slotKey === "morning"
        ? 420 // 07:00 WIB
        : 1020 // 17:00 WIB
      : wib.minutesSinceMidnight;

    const slotEval = evaluateSlotWindow({
      slotKey,
      nowWibMinutes: effectiveMinutes,
      eligibleJobIds: ["sample-job-1", "sample-job-2"],
      claimedSlots: new Set(),
    });

    if (slotEval.action !== "publish") {
      await reporter.finishStep(PUBLISH_STEPS.slot, "skipped", {
        summaryJson: { action: slotEval.action, slotKey, wibTime: wib.formattedTimeWib },
      });
      await reporter.finishRun(
        "skipped",
        slotEval.action,
        `Slot ${slotKey} dilewati (${slotEval.action}) — tidak ada konten fiktif yang dibuat.`
      );
      console.log(
        JSON.stringify(
          {
            correlationId,
            runId,
            mode: "DRY_RUN",
            publishingEnabled: false,
            slotKey,
            idempotencyKey,
            action: slotEval.action,
          },
          null,
          2
        )
      );
      return;
    }

    await reporter.finishStep(PUBLISH_STEPS.slot, "completed", {
      processedCount: slotEval.jobIds.length,
      totalCount: slotEval.jobIds.length,
      successCount: slotEval.jobIds.length,
      summaryJson: { slotKey, localDate: wib.localDate, idempotencyKey },
    });

    // Step 2: Prepare content package & JPEG URLs manifest
    await reporter.startStep(PUBLISH_STEPS.assets);
    const pkg = generateContentPackage({
      jobs: [
        {
          id: "sample-job-1",
          title: "Staff Administrasi Operasional & Keuangan Harian",
          companyName: "CV Karya Mandiri Nusantara",
          location: "Kecamatan Kebumen, Kabupaten Kebumen",
          district: "Kebumen",
          employmentType: "Full-Time",
          educationLevel: "SMA/SMK/D3",
        },
        {
          id: "sample-job-2",
          title: "Barista & Kasir Coffee Shop",
          companyName: "Kopi Langit Gombong",
          location: "Kecamatan Gombong, Kabupaten Kebumen",
          district: "Gombong",
          employmentType: "Full-Time",
          educationLevel: "SMA/SMK",
        },
      ],
      slotLabel: slotKey === "morning" ? "Slot Pagi · 07:00 WIB" : "Slot Sore · 17:00 WIB",
    });

    const imageUrls = pkg.slides.map(
      (s) =>
        `https://storage.supabase.placeholder/posters/drafts/${pkg.contentHash}/slide-${String(
          s.slideNumber
        ).padStart(2, "0")}.jpg`
    );

    await reporter.finishStep(PUBLISH_STEPS.assets, "completed", {
      processedCount: imageUrls.length,
      totalCount: imageUrls.length,
      successCount: imageUrls.length,
      summaryJson: { contentHash: pkg.contentHash, slideCount: imageUrls.length, mime: "image/jpeg" },
    });

    // Step 3: Build Meta Official Instagram API plan (single or carousel <= 10)
    await reporter.startStep(PUBLISH_STEPS.plan);
    const plan = buildInstagramPublishPlan({
      caption: pkg.caption,
      imageUrls,
      graphHost: process.env.IG_GRAPH_HOST || "https://graph.instagram.com/v22.0",
    });
    await reporter.finishStep(PUBLISH_STEPS.plan, "completed", {
      processedCount: plan.steps.length,
      totalCount: plan.steps.length,
      successCount: plan.steps.length,
      summaryJson: { mediaType: plan.mediaType, stepCount: plan.steps.length },
    });

    // Step 4: Finalize strictly in DRY_RUN mode (never publish live without owner authorization)
    await reporter.startStep(PUBLISH_STEPS.finalize);
    await reporter.emitEvent({
      stepKey: PUBLISH_STEPS.finalize.key,
      severity: "info",
      eventType: "publish.dry_run_complete",
      message: `Dry-run payload ${plan.mediaType} (${plan.slideCount} slide) siap untuk ${idempotencyKey}. Live publish tetap OFF.`,
    });
    await reporter.finishStep(PUBLISH_STEPS.finalize, "completed", {
      processedCount: 1,
      totalCount: 1,
      successCount: 1,
      summaryJson: { mode: "DRY_RUN", publishingEnabled: false, liveNetworkCalls: 0 },
    });

    await reporter.finishRun(
      "completed",
      "dry_run_success",
      `Dry-run publish ${slotKey} (${idempotencyKey}) berhasil divalidasi tanpa panggilan publikasi live.`
    );

    console.log(
      JSON.stringify(
        {
          correlationId,
          runId,
          mode: "DRY_RUN",
          publishingEnabled: false,
          liveNetworkCalls: 0,
          slotKey,
          localDate: wib.localDate,
          idempotencyKey,
          mediaType: plan.mediaType,
          slideCount: plan.slideCount,
          apiSteps: plan.steps.length,
        },
        null,
        2
      )
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    await reporter.finishRun("failed", "error", `Publisher dry-run gagal: ${msg}`);
    console.error(JSON.stringify({ correlationId, mode: "DRY_RUN", error: msg }, null, 2));
    process.exitCode = 1;
  }
}

main();
