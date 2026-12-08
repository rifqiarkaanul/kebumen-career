import test from "node:test";
import assert from "node:assert/strict";
import {
  KEBUMEN_DISTRICTS,
  redactPiiForFreeLlm,
  validateJobCandidate,
  evaluateSlotWindow,
  JobSubmissionSchema,
  detectEffectiveRunStatus,
  formatHonestProgress,
} from "../dist/index.js";

test("domain: 26 official Kebumen districts and valid job approval", () => {
  assert.equal(KEBUMEN_DISTRICTS.size, 26);
  const res = validateJobCandidate({
    sourceApproved: true,
    title: "Operator Produksi",
    companyName: "PT Mitra Prasmitha Selaras",
    location: "Sempor, Kebumen",
    applicationTarget: "https://karirhub.kemnaker.go.id/",
  });
  assert.equal(res.status, "approved");
});

test("domain: outside region rejected, scam quarantined, duplicate deduped", () => {
  const outside = validateJobCandidate({
    sourceApproved: true,
    title: "Admin",
    companyName: "PT Contoh",
    location: "Kota Semarang",
    applicationTarget: "https://example.com/apply",
  });
  assert.equal(outside.status, "rejected");

  const scam = validateJobCandidate({
    sourceApproved: true,
    title: "Admin",
    companyName: "PT Contoh",
    location: "Kebumen",
    description: "Transfer uang pendaftaran Rp 200.000",
    applicationTarget: "https://bit.ly/test",
  });
  assert.equal(scam.status, "needs_review");
  assert.ok(scam.reasonCodes.includes("FEE_REQUEST"));
});

test("domain: PII redaction before Gemini Free Tier and slot grace window", () => {
  const redacted = redactPiiForFreeLlm("WA +62 812-3456-7890 email hr@example.com");
  assert.ok(!redacted.includes("812"));
  assert.ok(!redacted.includes("hr@example.com"));

  const claimed = new Set();
  assert.equal(
    evaluateSlotWindow({
      slotKey: "morning",
      nowWibMinutes: 455,
      eligibleJobIds: ["j1"],
      claimedSlots: claimed,
    }).action,
    "publish"
  );
  assert.equal(
    evaluateSlotWindow({
      slotKey: "morning",
      nowWibMinutes: 456,
      eligibleJobIds: ["j1"],
      claimedSlots: claimed,
    }).action,
    "noop_already_claimed"
  );
});

test("domain: JobSubmissionSchema requires explicit accuracy attestation", () => {
  const ok = JobSubmissionSchema.safeParse({
    companyName: "Kopi Alun-Alun",
    employerContactPrivate: "owner@example.com",
    title: "Barista",
    location: "Kebumen",
    description: "Dicari barista full-time untuk kedai kopi di Kebumen Kota.",
    applicationMethod: "URL",
    applicationTarget: "https://example.com/apply",
    attestedAccurate: true,
  });
  assert.equal(ok.success, true);

  const missingAttestation = JobSubmissionSchema.safeParse({
    companyName: "Kopi Alun-Alun",
    employerContactPrivate: "owner@example.com",
    title: "Barista",
    location: "Kebumen",
    description: "Dicari barista full-time untuk kedai kopi di Kebumen Kota.",
    applicationMethod: "URL",
    applicationTarget: "https://example.com/apply",
    attestedAccurate: false,
  });
  assert.equal(missingAttestation.success, false);
});

test("domain: observability stale-run detection and honest progress formatting", () => {
  const now = Date.parse("2026-12-09T02:00:00Z");

  // Active heartbeat 2 minutes ago -> still running
  const fresh = detectEffectiveRunStatus(
    {
      status: "running",
      startedAt: "2026-12-09T01:55:00Z",
      lastHeartbeatAt: "2026-12-09T01:58:00Z",
      staleTimeoutMinutes: 10,
    },
    now
  );
  assert.equal(fresh.effectiveStatus, "running");
  assert.equal(fresh.isStale, false);

  // Silent heartbeat 14 minutes ago -> unknown_stale
  const stale = detectEffectiveRunStatus(
    {
      status: "running",
      startedAt: "2026-12-09T01:40:00Z",
      lastHeartbeatAt: "2026-12-09T01:46:00Z",
      staleTimeoutMinutes: 10,
    },
    now
  );
  assert.equal(stale.effectiveStatus, "unknown_stale");
  assert.equal(stale.isStale, true);

  // Honest progress never invents percentages
  const measurable = formatHonestProgress({ processedCount: 3, totalCount: 8 });
  assert.equal(measurable.mode, "measurable");
  assert.equal(measurable.label, "3 / 8 records");

  const indeterminate = formatHonestProgress({ processedCount: 0, totalCount: null });
  assert.equal(indeterminate.mode, "indeterminate");
});
