import crypto from "node:crypto";

// Complete 26 Kecamatan of Kabupaten Kebumen, Jawa Tengah
export const KEBUMEN_DISTRICTS: ReadonlySet<string> = new Set([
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
  "prembun",
  "puring",
  "rowokele",
  "sadang",
  "sempor",
  "sruweng",
]);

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

const SCAM_PATTERNS: ReadonlyArray<{ code: string; regex: RegExp }> = [
  {
    code: "FEE_REQUEST",
    regex: /(biaya\s+admin|transfer\s+uang|uang\s+pendaftaran|biaya\s+pelatihan\s+awal|deposit)/i,
  },
  {
    code: "PII_REQUEST",
    regex: /(kirim\s+foto\s+ktp\s+dan\s+selfie|pin\s+atm|nomor\s+rekening\s+pribadi)/i,
  },
  {
    code: "SUSPICIOUS_URL",
    regex: /(bit\.ly|tinyurl\.com|s\.id)/i,
  },
];

export function redactPiiForFreeLlm(text: string): string {
  return String(text ?? "")
    .replace(/(?:\+?62[\s\-]?|0)8[1-9][0-9\-\s]{6,13}/g, "[REDACTED_PHONE]")
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[REDACTED_EMAIL]");
}

export function computeDedupeFingerprint(input: {
  companyName?: string | null;
  title?: string | null;
  location?: string | null;
}): string {
  const norm = (s: string | null | undefined) =>
    String(s ?? "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  const key = `${norm(input.companyName)}|${norm(input.title)}|${norm(input.location)}`;
  return crypto.createHash("sha256").update(key).digest("hex");
}

export function isExpiredAtWib(
  deadlineLocalDate: string | null | undefined,
  nowUtcIso: string
): boolean {
  if (!deadlineLocalDate) return false;
  const expiryUtcMs = Date.parse(`${deadlineLocalDate}T23:59:59+07:00`);
  return Date.parse(nowUtcIso) > expiryUtcMs;
}

export interface JobValidationInput {
  sourceApproved: boolean;
  title?: string | null;
  companyName?: string | null;
  location?: string | null;
  description?: string | null;
  applicationTarget?: string | null;
  deadlineLocalDate?: string | null;
}

export interface JobValidationResult {
  status: "approved" | "needs_review" | "rejected" | "duplicate" | "expired";
  fingerprint?: string;
  reasonCodes: string[];
}

export function validateJobCandidate(
  job: JobValidationInput,
  options: { existingFingerprints?: ReadonlySet<string>; nowUtcIso?: string } = {}
): JobValidationResult {
  const { existingFingerprints = new Set(), nowUtcIso = new Date().toISOString() } = options;
  const reasonCodes: string[] = [];

  if (!job.sourceApproved) {
    return { status: "rejected", reasonCodes: ["SOURCE_PERMISSION_UNKNOWN"] };
  }
  if (!job.title || !job.companyName || !job.location || !job.applicationTarget) {
    reasonCodes.push("MISSING_REQUIRED_FIELD");
  }

  const loc = String(job.location ?? "").toLowerCase();
  const hasKebumen =
    loc.includes("kebumen") || [...KEBUMEN_DISTRICTS].some((d) => loc.includes(d));
  const hasOutside = OUTSIDE_REGIONS.some((r) => loc.includes(r));

  if (hasOutside && !hasKebumen) {
    return { status: "rejected", reasonCodes: ["OUTSIDE_REGION"] };
  }
  if (!hasKebumen) {
    reasonCodes.push("LOCATION_AMBIGUOUS");
  }

  const combinedText = `${job.title ?? ""} ${job.description ?? ""} ${job.applicationTarget ?? ""}`;
  for (const p of SCAM_PATTERNS) {
    if (p.regex.test(combinedText)) {
      reasonCodes.push(p.code);
    }
  }

  if (isExpiredAtWib(job.deadlineLocalDate, nowUtcIso)) {
    return { status: "expired", reasonCodes: ["EXPIRED"] };
  }

  const fingerprint = computeDedupeFingerprint(job);
  if (existingFingerprints.has(fingerprint)) {
    return { status: "duplicate", fingerprint, reasonCodes: ["DUPLICATE_EXACT"] };
  }

  if (reasonCodes.length > 0) {
    return { status: "needs_review", fingerprint, reasonCodes };
  }
  return { status: "approved", fingerprint, reasonCodes: [] };
}

export function evaluateSlotWindow(params: {
  slotKey: "morning" | "evening";
  nowWibMinutes: number;
  eligibleJobIds: string[];
  claimedSlots: Set<string>;
}): { action: "publish"; jobIds: string[] } | { action: "skip_outside_window" | "noop_already_claimed" | "skipped_no_eligible_jobs" } {
  // 07:00 WIB (grace 06:40=400m..07:45=465m), 17:00 WIB (grace 16:40=1000m..17:45=1065m)
  const windows = {
    morning: { start: 400, end: 465 },
    evening: { start: 1000, end: 1065 },
  };
  const win = windows[params.slotKey];
  if (params.nowWibMinutes < win.start || params.nowWibMinutes > win.end) {
    return { action: "skip_outside_window" };
  }
  if (params.claimedSlots.has(params.slotKey)) {
    return { action: "noop_already_claimed" };
  }
  if (params.eligibleJobIds.length === 0) {
    return { action: "skipped_no_eligible_jobs" };
  }
  params.claimedSlots.add(params.slotKey);
  // Cap at 8 jobs (+ cover + CTA <= 10 Instagram API carousel limit)
  return { action: "publish", jobIds: params.eligibleJobIds.slice(0, 8) };
}
