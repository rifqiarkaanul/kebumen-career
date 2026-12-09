import crypto from "node:crypto";
import { validateJobCandidate, type ExtractedJob } from "@kebumen-career/domain";
import { discoverEmakaryo, type DiscoveredRecord } from "./adapters/emakaryo.js";
import { extractJobWithGemini } from "./extractor.js";
import {
  PipelineObservabilityReporter,
  resolveDiscoveryFinalStatus,
  type StepDefinition,
} from "./observability.js";
import { createPipelineSupabaseClient, persistExtractedJob } from "./persister.js";
import { sendTelegramAlert } from "./telegram.js";

const STEPS: Record<string, StepDefinition> = {
  fetch: { key: "fetch_sources", order: 1, label: "Ambil lowongan dari sumber resmi" },
  extract: { key: "extract_ai", order: 2, label: "Ekstraksi AI Gemini (tanpa PII)" },
  persist: { key: "validate_and_persist", order: 3, label: "Validasi deterministik & simpan" },
  finalize: { key: "notify_and_finalize", order: 4, label: "Notifikasi & finalisasi eksekusi" },
};

function resolveTriggerSource(): string {
  const eventName = process.env.GITHUB_EVENT_NAME;
  if (eventName === "schedule") return "github_schedule";
  if (eventName === "workflow_dispatch") return "github_workflow_dispatch";
  return "cli_local";
}

function resolveGithubRunUrl(): string | undefined {
  const server = process.env.GITHUB_SERVER_URL;
  const repo = process.env.GITHUB_REPOSITORY;
  const runId = process.env.GITHUB_RUN_ID;
  if (server && repo && runId) {
    return `${server}/${repo}/actions/runs/${runId}`;
  }
  return undefined;
}

async function main() {
  const dryRun =
    process.argv.includes("--dry-run") || process.env.PIPELINE_DRY_RUN === "true";
  const limit = Number(process.env.DISCOVERY_LIMIT || "3");
  const correlationId = crypto.randomUUID();
  const geminiKey = process.env.GEMINI_API_KEY;

  const supabase = dryRun ? null : createPipelineSupabaseClient();
  const reporter = new PipelineObservabilityReporter({
    supabase,
    workflowKey: "discovery-pipeline",
    correlationId,
    triggerSource: resolveTriggerSource(),
    githubRunId: process.env.GITHUB_RUN_ID,
    githubRunUrl: resolveGithubRunUrl(),
    totalSteps: 4,
  });

  const summary = {
    correlationId,
    runId: null as string | null,
    dryRun,
    discovered: 0,
    extracted: 0,
    approved: 0,
    quarantined: 0,
    rejectedOrSkipped: 0,
    errors: 0,
    status: "running" as string,
  };

  try {
    summary.runId = await reporter.startRun(STEPS.fetch.key);

    // Step 1: Discover records from authorized sources
    await reporter.startStep(STEPS.fetch);
    const records = await discoverEmakaryo({ limit });
    summary.discovered = records.length;
    await reporter.finishStep(STEPS.fetch, "completed", {
      processedCount: records.length,
      totalCount: limit,
      successCount: records.length,
      summaryJson: { source: "emakaryo_kebumen", discovered: records.length, limit },
    });
    await reporter.emitEvent({
      stepKey: STEPS.fetch.key,
      eventType: "discovery.fetched",
      message: `Ditemukan ${records.length} kandidat lowongan dari sumber resmi.`,
    });

    // Step 2: AI Extraction (PII-redacted Gemini Free Tier)
    await reporter.startStep(STEPS.extract);
    const extractedPairs: Array<{ record: DiscoveredRecord; extracted: ExtractedJob }> = [];
    let extractFailures = 0;

    if (!geminiKey) {
      summary.rejectedOrSkipped += records.length;
      await reporter.finishStep(STEPS.extract, "skipped", {
        processedCount: 0,
        totalCount: records.length,
        summaryJson: { reason: "GEMINI_API_KEY not configured" },
      });
      await reporter.emitEvent({
        stepKey: STEPS.extract.key,
        severity: "warn",
        eventType: "extract.skipped_missing_key",
        message: "GEMINI_API_KEY belum tersedia; tahap ekstraksi dilewati secara aman.",
      });
    } else {
      for (let i = 0; i < records.length; i++) {
        const rec = records[i];
        try {
          const extracted = await extractJobWithGemini({
            apiKey: geminiKey,
            rawText: rec.rawText,
            sourceUrl: rec.canonicalUrl,
          });
          extractedPairs.push({ record: rec, extracted });
          summary.extracted += 1;
        } catch (err) {
          extractFailures += 1;
          summary.errors += 1;
          await reporter.emitEvent({
            stepKey: STEPS.extract.key,
            severity: "error",
            eventType: "extract.record_failed",
            message: err instanceof Error ? err.message : String(err),
            recordRef: rec.externalId ?? undefined,
          });
        }

        await reporter.heartbeat(STEPS.extract.key);
        if (i < records.length - 1) {
          // Free Tier RPM pacing (5s between Gemini calls)
          await new Promise((r) => setTimeout(r, 5000));
        }
      }

      await reporter.finishStep(
        STEPS.extract,
        extractFailures > 0 && extractedPairs.length === 0 ? "failed" : "completed",
        {
          processedCount: records.length,
          totalCount: records.length,
          successCount: extractedPairs.length,
          failedCount: extractFailures,
          summaryJson: { extracted: extractedPairs.length, failed: extractFailures },
        }
      );
    }

    // Step 3: Deterministic Validation & Persistence
    await reporter.startStep(STEPS.persist);
    if (extractedPairs.length === 0) {
      await reporter.finishStep(STEPS.persist, "skipped", {
        processedCount: 0,
        totalCount: 0,
        summaryJson: { reason: "No extracted records to validate" },
      });
    } else {
      let persistFailures = 0;
      for (const { record, extracted } of extractedPairs) {
        try {
          if (dryRun || !supabase) {
            const res = validateJobCandidate({
              sourceApproved: true,
              title: extracted.title,
              companyName: extracted.companyName,
              location: extracted.location,
              description: extracted.summary,
              applicationTarget: extracted.applicationTarget || record.canonicalUrl,
              deadlineLocalDate: extracted.deadlineLocalDate,
            });
            if (res.status === "approved") summary.approved += 1;
            else if (res.status === "needs_review") summary.quarantined += 1;
            else summary.rejectedOrSkipped += 1;
          } else {
            const { data: src } = await supabase
              .from("job_sources")
              .select("id, name, permission_status, enabled")
              .eq("code", record.sourceCode)
              .single();

            if (!src || !src.enabled || src.permission_status !== "approved") {
              summary.rejectedOrSkipped += 1;
              continue;
            }

            const persisted = await persistExtractedJob({
              supabase,
              sourceId: src.id,
              sourceName: src.name,
              record,
              extracted,
            });
            if (persisted.status === "approved") summary.approved += 1;
            else if (persisted.status === "needs_review") summary.quarantined += 1;
            else summary.rejectedOrSkipped += 1;
          }
        } catch (err) {
          persistFailures += 1;
          summary.errors += 1;
          await reporter.emitEvent({
            stepKey: STEPS.persist.key,
            severity: "error",
            eventType: "persist.record_failed",
            message: err instanceof Error ? err.message : String(err),
            recordRef: record.externalId ?? undefined,
          });
        }
        await reporter.heartbeat(STEPS.persist.key);
      }

      await reporter.finishStep(
        STEPS.persist,
        persistFailures > 0 && summary.approved === 0 && summary.quarantined === 0
          ? "failed"
          : "completed",
        {
          processedCount: extractedPairs.length,
          totalCount: extractedPairs.length,
          successCount: extractedPairs.length - persistFailures,
          failedCount: persistFailures,
          summaryJson: {
            approved: summary.approved,
            quarantined: summary.quarantined,
            rejectedOrSkipped: summary.rejectedOrSkipped,
          },
        }
      );
    }

    // Step 4: Notifications & Run Finalization
    await reporter.startStep(STEPS.finalize);
    if (summary.quarantined > 0) {
      await sendTelegramAlert(
        `Discovery run ${correlationId}: ${summary.quarantined} lowongan masuk karantina (needs_review).`
      );
    }
    await reporter.finishStep(STEPS.finalize, "completed", {
      processedCount: 1,
      totalCount: 1,
      successCount: 1,
      summaryJson: { telegramAlertSent: summary.quarantined > 0 },
    });

    const finalResolution = resolveDiscoveryFinalStatus(summary);
    summary.status = finalResolution.status;
    await reporter.finishRun(
      finalResolution.status,
      finalResolution.outcome,
      `Discovery selesai (${finalResolution.status}): discovered=${summary.discovered}, extracted=${summary.extracted}, approved=${summary.approved}, quarantined=${summary.quarantined}, errors=${summary.errors}.`
    );

    console.log(
      JSON.stringify(
        {
          ...summary,
          stepsRecorded: reporter.steps.length,
          eventsRecorded: reporter.events.length,
        },
        null,
        2
      )
    );
  } catch (err) {
    summary.errors += 1;
    summary.status = "failed";
    const msg = err instanceof Error ? err.message : String(err);
    await reporter.finishRun("failed", "error", `Discovery pipeline gagal: ${msg}`);
    await sendTelegramAlert(`Discovery run ${correlationId} FAILED: ${msg}`);
    console.error(JSON.stringify({ ...summary, error: msg }, null, 2));
    process.exitCode = 1;
  }
}

main();
