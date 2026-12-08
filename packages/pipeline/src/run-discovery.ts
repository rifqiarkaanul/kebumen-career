import crypto from "node:crypto";
import { validateJobCandidate } from "@kebumen-career/domain";
import { discoverEmakaryo } from "./adapters/emakaryo.js";
import { extractJobWithGemini } from "./extractor.js";
import { createPipelineSupabaseClient, persistExtractedJob } from "./persister.js";
import { sendTelegramAlert } from "./telegram.js";

async function main() {
  const dryRun =
    process.argv.includes("--dry-run") || process.env.PIPELINE_DRY_RUN === "true";
  const limit = Number(process.env.DISCOVERY_LIMIT || "3");
  const correlationId = crypto.randomUUID();
  const geminiKey = process.env.GEMINI_API_KEY;

  const summary = {
    correlationId,
    dryRun,
    discovered: 0,
    extracted: 0,
    approved: 0,
    quarantined: 0,
    rejectedOrSkipped: 0,
    errors: 0,
  };

  try {
    const records = await discoverEmakaryo({ limit });
    summary.discovered = records.length;

    const supabase = dryRun ? null : createPipelineSupabaseClient();

    for (const rec of records) {
      if (!geminiKey) {
        summary.rejectedOrSkipped += 1;
        continue;
      }

      const extracted = await extractJobWithGemini({
        apiKey: geminiKey,
        rawText: rec.rawText,
        sourceUrl: rec.canonicalUrl,
      });
      summary.extracted += 1;

      if (dryRun || !supabase) {
        const res = validateJobCandidate({
          sourceApproved: true,
          title: extracted.title,
          companyName: extracted.companyName,
          location: extracted.location,
          description: extracted.summary,
          applicationTarget: extracted.applicationTarget || rec.canonicalUrl,
          deadlineLocalDate: extracted.deadlineLocalDate,
        });
        if (res.status === "approved") summary.approved += 1;
        else if (res.status === "needs_review") summary.quarantined += 1;
        else summary.rejectedOrSkipped += 1;
      } else {
        // Resolve enabled & approved source in DB
        const { data: src } = await supabase
          .from("job_sources")
          .select("id, name, permission_status, enabled")
          .eq("code", rec.sourceCode)
          .single();

        if (!src || !src.enabled || src.permission_status !== "approved") {
          summary.rejectedOrSkipped += 1;
          continue;
        }

        const persisted = await persistExtractedJob({
          supabase,
          sourceId: src.id,
          sourceName: src.name,
          record: rec,
          extracted,
        });
        if (persisted.status === "approved") summary.approved += 1;
        else if (persisted.status === "needs_review") summary.quarantined += 1;
        else summary.rejectedOrSkipped += 1;
      }

      // Free Tier RPM pacing (5s between Gemini calls)
      await new Promise((r) => setTimeout(r, 5000));
    }

    if (summary.quarantined > 0) {
      await sendTelegramAlert(
        `Discovery run ${correlationId}: ${summary.quarantined} lowongan masuk karantina (needs_review).`
      );
    }

    console.log(JSON.stringify(summary, null, 2));
  } catch (err) {
    summary.errors += 1;
    const msg = err instanceof Error ? err.message : String(err);
    await sendTelegramAlert(`Discovery run ${correlationId} FAILED: ${msg}`);
    console.error(JSON.stringify({ ...summary, error: msg }, null, 2));
    process.exitCode = 1;
  }
}

main();
