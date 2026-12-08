import test from "node:test";
import assert from "node:assert/strict";
import {
  KEBUMEN_DISTRICTS,
  redactPiiForFreeLlm,
  validateJob,
  evaluateSlotWindow,
} from "./rules-engine.mjs";

test("Q-01: Valid Kebumen job with missing optional salary/deadline is approved", () => {
  assert.equal(KEBUMEN_DISTRICTS.size, 26);
  const res = validateJob({
    sourceApproved: true,
    title: "Barista Kedai Kopi",
    companyName: "Kopi Alun-Alun",
    location: "Gombong, Kebumen",
    applicationTarget: "https://example.com/apply",
    salary: null,
    deadlineLocalDate: null,
  });
  assert.equal(res.status, "approved");
});

test("Q-02: Unapproved source is rejected fail-closed", () => {
  const res = validateJob({
    sourceApproved: false,
    title: "Kasir",
    companyName: "Toko Contoh",
    location: "Kebumen",
    applicationTarget: "https://example.com/apply",
  });
  assert.equal(res.status, "rejected");
  assert.deepEqual(res.reasonCodes, ["SOURCE_PERMISSION_UNKNOWN"]);
});

test("Q-05: Outside region (Kota Semarang) is rejected; ambiguous location is quarantined", () => {
  const semarang = validateJob({
    sourceApproved: true,
    title: "Admin Produksi",
    companyName: "PT Johns Glove Factory",
    location: "KOTA SEMARANG",
    applicationTarget: "https://bursakerja.jatengprov.go.id/apply",
  });
  assert.equal(semarang.status, "rejected");
  assert.deepEqual(semarang.reasonCodes, ["OUTSIDE_REGION"]);

  const ambiguous = validateJob({
    sourceApproved: true,
    title: "Kurir",
    companyName: "Ekspedisi Cepat",
    location: "Jawa Tengah",
    applicationTarget: "https://example.com/apply",
  });
  assert.equal(ambiguous.status, "needs_review");
  assert.ok(ambiguous.reasonCodes.includes("LOCATION_AMBIGUOUS"));
});

test("Q-06: Scam fee request and suspicious shortlink are quarantined", () => {
  const scam = validateJob({
    sourceApproved: true,
    title: "Admin Online",
    companyName: "PT Fiktif",
    location: "Kebumen",
    description: "Wajib transfer uang pendaftaran Rp 250.000",
    applicationTarget: "https://bit.ly/loker-palsu",
  });
  assert.equal(scam.status, "needs_review");
  assert.ok(scam.reasonCodes.includes("FEE_REQUEST"));
  assert.ok(scam.reasonCodes.includes("SUSPICIOUS_URL"));
});

test("Q-07 & Q-08: Duplicate replay is deduped; different roles at same company stay separate", () => {
  const seen = new Set();
  const job1 = {
    sourceApproved: true,
    title: "Perawat IGD",
    companyName: "RS Contoh Kebumen",
    location: "Kebumen",
    applicationTarget: "https://example.com/1",
  };
  const r1 = validateJob(job1, { existingFingerprints: seen });
  assert.equal(r1.status, "approved");
  seen.add(r1.fingerprint);

  const replay = validateJob({ ...job1 }, { existingFingerprints: seen });
  assert.equal(replay.status, "duplicate");

  const diffRole = validateJob(
    { ...job1, title: "Apoteker Klinis" },
    { existingFingerprints: seen }
  );
  assert.equal(diffRole.status, "approved");
});

test("Q-09: Deadline expires after WIB local midnight", () => {
  // 2026-12-09T17:00:01Z == 2026-12-10T00:00:01+07:00 (past 2026-12-09 WIB midnight)
  const expired = validateJob(
    {
      sourceApproved: true,
      title: "Staff Gudang",
      companyName: "CV Maju",
      location: "Kebumen",
      applicationTarget: "https://example.com/apply",
      deadlineLocalDate: "2026-12-09",
    },
    { nowUtcIso: "2026-12-09T17:00:01Z" }
  );
  assert.equal(expired.status, "expired");
});

test("D-025: PII redaction strips Indonesian phone numbers and personal emails before Gemini Free Tier", () => {
  const raw = "Hubungi HRD via WA 0812-3456-7890 atau +62 857 1111 2222 / email hrd.pribadi@gmail.com";
  const redacted = redactPiiForFreeLlm(raw);
  assert.ok(!redacted.includes("0812"));
  assert.ok(!redacted.includes("857"));
  assert.ok(!redacted.includes("hrd.pribadi@gmail.com"));
  assert.ok(redacted.includes("[REDACTED_PHONE]"));
  assert.ok(redacted.includes("[REDACTED_EMAIL]"));
});

test("Q-12 & Q-13: Slot cron-jitter grace window, zero-job skip, and concurrent claim idempotency", () => {
  const claimed = new Set();

  // Zero eligible jobs -> clean skip (no filler)
  const skipEmpty = evaluateSlotWindow({
    slotKey: "morning",
    nowWibMinutes: 420, // 07:00 WIB
    eligibleJobIds: [],
    claimedSlots: claimed,
  });
  assert.equal(skipEmpty.action, "skipped_no_eligible_jobs");
  assert.equal(claimed.size, 0);

  // Delayed GH Actions cron arriving at 07:35 WIB (455m) -> inside grace window
  const firstClaim = evaluateSlotWindow({
    slotKey: "morning",
    nowWibMinutes: 455,
    eligibleJobIds: ["job-1", "job-2"],
    claimedSlots: claimed,
  });
  assert.equal(firstClaim.action, "publish");

  // Second concurrent run for same slot -> noop (no double post)
  const secondClaim = evaluateSlotWindow({
    slotKey: "morning",
    nowWibMinutes: 456,
    eligibleJobIds: ["job-1", "job-2"],
    claimedSlots: claimed,
  });
  assert.equal(secondClaim.action, "noop_already_claimed");

  // Run arriving way late at 08:30 WIB (510m) -> outside grace window
  const tooLate = evaluateSlotWindow({
    slotKey: "morning",
    nowWibMinutes: 510,
    eligibleJobIds: ["job-3"],
    claimedSlots: new Set(),
  });
  assert.equal(tooLate.action, "skip_outside_window");
});
