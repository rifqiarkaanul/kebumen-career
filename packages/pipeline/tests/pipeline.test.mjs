import test from "node:test";
import assert from "node:assert/strict";
import {
  assertSafeSourceUrl,
  stripHtmlToText,
  extractEmakaryoDetailLinks,
  slugifyJob,
  normalizeCompanyName,
  PipelineObservabilityReporter,
  resolveDiscoveryFinalStatus,
} from "../dist/index.js";

test("pipeline: SSRF guard allows official allowlisted HTTPS hosts and blocks private/unlisted hosts", () => {
  assert.doesNotThrow(() =>
    assertSafeSourceUrl("https://bursakerja.jatengprov.go.id/depan/lowongan")
  );
  assert.throws(() => assertSafeSourceUrl("http://127.0.0.1/admin"), /SSRF guard/);
  assert.throws(() => assertSafeSourceUrl("https://evil.example.com/job"), /SSRF guard/);
});

test("pipeline: HTML stripping removes scripts/styles and extracts clean text", () => {
  const html = `<html><head><style>body{color:red}</style></head><body><script>alert(1)</script><h1>Operator Produksi</h1><p>Sempor, Kebumen</p></body></html>`;
  const text = stripHtmlToText(html);
  assert.equal(text, "Operator Produksi Sempor, Kebumen");
});

test("pipeline: extractEmakaryoDetailLinks deduplicates and caps links", () => {
  const html = `
    <a href="https://bursakerja.jatengprov.go.id/depan/detail_loker/AAA">1</a>
    <a href="https://bursakerja.jatengprov.go.id/depan/detail_loker/AAA">dup</a>
    <a href="https://bursakerja.jatengprov.go.id/depan/detail_loker/BBB">2</a>
    <a href="https://bursakerja.jatengprov.go.id/depan/detail_loker/CCC">3</a>
  `;
  const links = extractEmakaryoDetailLinks(html, 2);
  assert.deepEqual(links, [
    "https://bursakerja.jatengprov.go.id/depan/detail_loker/AAA",
    "https://bursakerja.jatengprov.go.id/depan/detail_loker/BBB",
  ]);
});

test("pipeline: slugifyJob and normalizeCompanyName produce deterministic identifiers", () => {
  const slug = slugifyJob("Operator Produksi (Sempor)", "PT. Mitra Prasmitha", "abcdef1234567890");
  assert.equal(slug, "operator-produksi-sempor-pt-mitra-prasmitha-abcdef12");
  assert.equal(normalizeCompanyName("PT. Mitra  Prasmitha!"), "pt mitra prasmitha");
});

test("pipeline: resolveDiscoveryFinalStatus maps honest run statuses", () => {
  assert.deepEqual(
    resolveDiscoveryFinalStatus({ discovered: 3, extracted: 3, approved: 2, quarantined: 1, errors: 0 }),
    { status: "completed", outcome: "success" }
  );
  assert.deepEqual(
    resolveDiscoveryFinalStatus({ discovered: 3, extracted: 2, approved: 1, quarantined: 0, errors: 1 }),
    { status: "partially_completed", outcome: "partial_success" }
  );
  assert.deepEqual(
    resolveDiscoveryFinalStatus({ discovered: 2, extracted: 0, approved: 0, quarantined: 0, errors: 2 }),
    { status: "failed", outcome: "failed" }
  );
  assert.deepEqual(
    resolveDiscoveryFinalStatus({ discovered: 2, extracted: 0, approved: 0, quarantined: 0, errors: 0 }),
    { status: "skipped", outcome: "no_eligible_items" }
  );
});

test("pipeline: PipelineObservabilityReporter tracks steps, events, and Supabase persistence", async () => {
  const ops = [];
  const mockSupabase = {
    from(table) {
      return {
        insert(payload) {
          ops.push({ op: "insert", table, payload });
          return {
            select() {
              return {
                single: async () => ({ data: { id: "run-uuid-1" }, error: null }),
              };
            },
          };
        },
        upsert(payload) {
          ops.push({ op: "upsert", table, payload });
          return Promise.resolve({ error: null });
        },
        update(payload) {
          ops.push({ op: "update", table, payload });
          return {
            eq() {
              return Promise.resolve({ error: null });
            },
          };
        },
      };
    },
  };

  const reporter = new PipelineObservabilityReporter({
    supabase: mockSupabase,
    workflowKey: "discovery-pipeline",
    correlationId: "corr-1234",
    triggerSource: "github_workflow_dispatch",
    githubRunId: "999",
    githubRunUrl: "https://github.com/rifqiarkaanul/kebumen-career/actions/runs/999",
    totalSteps: 2,
  });

  const runId = await reporter.startRun("fetch_sources");
  assert.equal(runId, "run-uuid-1");

  const step1 = { key: "fetch_sources", order: 1, label: "Fetch" };
  await reporter.startStep(step1);
  await reporter.heartbeat(step1.key);
  await reporter.finishStep(step1, "completed", { processedCount: 2, totalCount: 2, successCount: 2 });
  await reporter.emitEvent({ stepKey: step1.key, eventType: "discovery.fetched", message: "Fetched 2" });
  await reporter.finishRun("completed", "success", "Done");

  assert.equal(reporter.steps.length, 1);
  assert.equal(reporter.steps[0].status, "completed");
  assert.equal(reporter.events.length, 2);
  assert.equal(reporter.finalStatus, "completed");
  assert.ok(ops.some((o) => o.table === "automation_runs" && o.op === "insert"));
  assert.ok(ops.some((o) => o.table === "automation_run_steps" && o.op === "upsert"));
  assert.ok(ops.some((o) => o.table === "automation_events" && o.op === "insert"));
});
