import crypto from "node:crypto";

// Complete 26 Kecamatan in Kabupaten Kebumen, Jawa Tengah
export const KEBUMEN_DISTRICTS = new Set([
  "adimulyo",
  "alian",
  "ambal",
  "ayah",
  "bonorowo",
  "buayan",
  "buluspesantren",
  "gombong",
  "karanganyar",
  "karanggayam",
  "karangsambung",
  "kebumen",
  "klirong",
  "kutowinangun",
  "kuwarasan",
  "mirit",
  "padureso",
  "pejagoan",
  "petanahan",
  "poncowarno",
  "prembuan", // common typo safeguard? No, stick to exact official spelling: prembun
  "prembun",
  "puring",
  "rowokele",
  "sadang",
  "sempor",
  "sruweng",
]);
KEBUMEN_DISTRICTS.delete("prembuan");

const OUTSIDE_REGIONS = [
  "semarang",
  "jakarta",
  "surabaya",
  "bandung",
  "yogyakarta",
  "purwokerto",
  "purworejo",
  "cilacap",
  "banyumas",
  "magelang",
  "solo",
  "surakarta",
];

const SCAM_PATTERNS = [
  { code: "FEE_REQUEST", regex: /(biaya\s+admin|transfer\s+uang|uang\s+pendaftaran|biaya\s+pelatihan\s+awal|deposit)/i },
  { code: "PII_REQUEST", regex: /(kirim\s+foto\s+ktp\s+dan\s+selfie|pin\s+atm|nomor\s+rekening\s+pribadi)/i },
  { code: "SUSPICIOUS_URL", regex: /(bit\.ly|tinyurl\.com|s\.id)/i },
];

export function redactPiiForFreeLlm(text) {
  return String(text ?? "")
    // Redact Indonesian phone / WhatsApp numbers (08xx, +62 8xx, 628xx)
    .replace(/(?:\+?62[\s\-]?|0)8[1-9][0-9\-\s]{6,13}/g, "[REDACTED_PHONE]")
    // Redact personal email addresses
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[REDACTED_EMAIL]");
}

export function computeDedupeFingerprint(job) {
  const norm = (s) =>
    String(s ?? "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  const key = `${norm(job.companyName)}|${norm(job.title)}|${norm(job.location)}`;
  return crypto.createHash("sha256").update(key).digest("hex");
}

export function isExpiredAtWib(deadlineLocalDate, nowUtcIso) {
  if (!deadlineLocalDate) return false; // Missing deadline is NOT invented expiry
  // Date-only deadline YYYY-MM-DD expires at next WIB midnight (00:00:00+07:00)
  const expiryUtcMs = Date.parse(`${deadlineLocalDate}T23:59:59+07:00`);
  return Date.parse(nowUtcIso) > expiryUtcMs;
}

export function validateJob(job, { existingFingerprints = new Set(), nowUtcIso = "2026-12-09T00:00:00Z" } = {}) {
  const reasonCodes = [];

  // Layer 1: Completeness
  if (!job.sourceApproved) {
    return { status: "rejected", reasonCodes: ["SOURCE_PERMISSION_UNKNOWN"] };
  }
  if (!job.title || !job.companyName || !job.location || !job.applicationTarget) {
    reasonCodes.push("MISSING_REQUIRED_FIELD");
  }

  // Layer 2: Geography (Kabupaten Kebumen)
  const loc = String(job.location ?? "").toLowerCase();
  const hasKebumen = loc.includes("kebumen") || [...KEBUMEN_DISTRICTS].some((d) => loc.includes(d));
  const hasOutside = OUTSIDE_REGIONS.some((r) => loc.includes(r));
  if (hasOutside && !hasKebumen) {
    return { status: "rejected", reasonCodes: ["OUTSIDE_REGION"] };
  }
  if (!hasKebumen) {
    reasonCodes.push("LOCATION_AMBIGUOUS");
  }

  // Layer 4: Scam Risk
  const combinedText = `${job.title ?? ""} ${job.description ?? ""} ${job.applicationTarget ?? ""}`;
  for (const p of SCAM_PATTERNS) {
    if (p.regex.test(combinedText)) {
      reasonCodes.push(p.code);
    }
  }

  // Layer 5: Expiry
  if (isExpiredAtWib(job.deadlineLocalDate, nowUtcIso)) {
    return { status: "expired", reasonCodes: ["EXPIRED"] };
  }

  // Layer 3: Dedupe
  const fingerprint = computeDedupeFingerprint(job);
  if (existingFingerprints.has(fingerprint)) {
    return { status: "duplicate", fingerprint, reasonCodes: ["DUPLICATE_EXACT"] };
  }

  if (reasonCodes.length > 0) {
    return { status: "needs_review", fingerprint, reasonCodes };
  }
  return { status: "approved", fingerprint, reasonCodes: [] };
}

export function evaluateSlotWindow({ slotKey, nowWibMinutes, eligibleJobIds, claimedSlots }) {
  // 07:00 WIB = 420m (grace window: 06:40=400m to 07:45=465m)
  // 17:00 WIB = 1020m (grace window: 16:40=1000m to 17:45=1065m)
  const windows = {
    morning: { start: 400, end: 465 },
    evening: { start: 1000, end: 1065 },
  };
  const win = windows[slotKey];
  if (!win || nowWibMinutes < win.start || nowWibMinutes > win.end) {
    return { action: "skip_outside_window" };
  }
  if (claimedSlots.has(slotKey)) {
    return { action: "noop_already_claimed" };
  }
  if (!eligibleJobIds || eligibleJobIds.length === 0) {
    return { action: "skipped_no_eligible_jobs" };
  }
  claimedSlots.add(slotKey);
  return { action: "publish", jobIds: eligibleJobIds.slice(0, 8) }; // <=8 jobs + cover + CTA <= 10 carousel limit
}
