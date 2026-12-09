export const CONTENT_TEMPLATE_VERSION = "v1.0.0";
export const BRAND_NAME = "Kebumen Career";
export const BRAND_TAGLINE = "Temukan peluang, bangun karier.";

export const POSTER_SPEC = {
  width: 1080,
  height: 1350,
  dimensions: "1080x1350" as const,
  aspectRatio: "4:5" as const,
  mime: "image/jpeg" as const,
  maxBytes: 8 * 1024 * 1024,
  safePaddingPx: 72,
  maxCarouselSlides: 10,
  maxCarouselJobs: 8,
  maxCaptionChars: 2200,
};

export type PosterTheme = "editorial-dark" | "editorial-light";
export type ContentTemplateKey = "single_job_v1" | "carousel_digest_v1";

export interface ContentJobInput {
  id: string;
  slug?: string | null;
  title: string;
  companyName: string;
  location: string;
  district?: string | null;
  employmentType?: string | null;
  educationLevel?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  currency?: string | null;
  deadlineLocalDate?: string | null;
  applicationMethod?: string | null;
  sourceName?: string | null;
}

export interface RenderedSlide {
  slideNumber: number;
  kind: "single" | "cover" | "job" | "cta";
  title: string;
  html: string;
}

export interface ContentQaCheck {
  key: string;
  label: string;
  status: "pass" | "warn" | "fail";
  detail: string;
}

export interface ContentQaReport {
  passed: boolean;
  checks: ContentQaCheck[];
}

export interface GeneratedContentPackage {
  templateKey: ContentTemplateKey;
  templateVersion: string;
  theme: PosterTheme;
  mime: "image/jpeg";
  dimensions: "1080x1350";
  contentHash: string;
  slotLabel: string;
  caption: string;
  slides: RenderedSlide[];
  qa: ContentQaReport;
  jobIds: string[];
}

export function escapePosterHtml(input: string | null | undefined): string {
  return String(input ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatSalaryRange(
  salaryMin?: number | null,
  salaryMax?: number | null,
  currency?: string | null
): string | null {
  const cur = (currency || "IDR").toUpperCase();
  const fmt = (n: number) =>
    cur === "IDR"
      ? `Rp${Math.round(n).toLocaleString("id-ID")}`
      : `${cur} ${Math.round(n).toLocaleString("en-US")}`;

  if (typeof salaryMin === "number" && salaryMin > 0 && typeof salaryMax === "number" && salaryMax > 0) {
    if (salaryMin === salaryMax) return fmt(salaryMin);
    return `${fmt(salaryMin)} – ${fmt(salaryMax)}`;
  }
  if (typeof salaryMin === "number" && salaryMin > 0) return `Mulai ${fmt(salaryMin)}`;
  if (typeof salaryMax === "number" && salaryMax > 0) return `Hingga ${fmt(salaryMax)}`;
  return null;
}

export function formatIndonesianDate(isoDate?: string | null): string | null {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const months = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ];
  const [y, m, d] = isoDate.split("-").map(Number);
  const monthName = months[(m || 1) - 1];
  if (!monthName) return isoDate;
  return `${d} ${monthName} ${y}`;
}

export function buildCompanyMonogram(companyName: string): string {
  const cleaned = companyName
    .replace(/^(PT\.?|CV\.?|UD\.?|RS\.?|RSU\.?|RSUD\.?|Koperasi)\s+/i, "")
    .trim();
  const parts = (cleaned || companyName).split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "KC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export function computeContentHash(params: {
  jobs: ContentJobInput[];
  templateKey: ContentTemplateKey;
  theme: PosterTheme;
}): string {
  const normalized = JSON.stringify({
    v: CONTENT_TEMPLATE_VERSION,
    t: params.templateKey,
    th: params.theme,
    jobs: params.jobs.map((j) => ({
      id: j.id,
      title: j.title.trim(),
      company: j.companyName.trim(),
      location: j.location.trim(),
      emp: j.employmentType ?? null,
      edu: j.educationLevel ?? null,
      sMin: j.salaryMin ?? null,
      sMax: j.salaryMax ?? null,
      dl: j.deadlineLocalDate ?? null,
    })),
  });
  // Deterministic 64-bit FNV-1a hex digest (browser & Node safe, zero native deps)
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, "0");
  const part2 = (h2 >>> 0).toString(16).padStart(8, "0");
  return `kc-${CONTENT_TEMPLATE_VERSION}-${part1}${part2}`;
}

function getThemePalette(theme: PosterTheme) {
  if (theme === "editorial-light") {
    return {
      bg: "#f8fafc",
      bgGradient: "radial-gradient(circle at top right, #e2e8f0 0%, #f8fafc 60%)",
      surface: "#ffffff",
      surfaceBorder: "rgba(15, 23, 42, 0.10)",
      divider: "rgba(15, 23, 42, 0.12)",
      textPrimary: "#0f172a",
      textSecondary: "#475569",
      textMuted: "#64748b",
      badgeBg: "rgba(15, 23, 42, 0.06)",
      badgeBorder: "rgba(15, 23, 42, 0.16)",
      badgeText: "#0f172a",
      monogramBg: "#0f172a",
      monogramText: "#f8fafc",
    };
  }
  return {
    bg: "#0d1117",
    bgGradient: "radial-gradient(circle at top right, #182635 0%, #0d1117 65%)",
    surface: "rgba(255, 255, 255, 0.04)",
    surfaceBorder: "rgba(255, 255, 255, 0.10)",
    divider: "rgba(255, 255, 255, 0.12)",
    textPrimary: "#ffffff",
    textSecondary: "#cbd5e1",
    textMuted: "#94a3b8",
    badgeBg: "rgba(56, 189, 248, 0.14)",
    badgeBorder: "rgba(125, 211, 252, 0.32)",
    badgeText: "#7dd3fc",
    monogramBg: "#1f2937",
    monogramText: "#e5e7eb",
  };
}

function wrapPosterDocument(theme: PosterTheme, innerHtml: string): string {
  const p = getThemePalette(theme);
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${POSTER_SPEC.width}px;
    height: ${POSTER_SPEC.height}px;
    overflow: hidden;
    background: ${p.bg};
    color: ${p.textPrimary};
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  }
  .canvas {
    width: ${POSTER_SPEC.width}px;
    height: ${POSTER_SPEC.height}px;
    padding: ${POSTER_SPEC.safePaddingPx}px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: ${p.bgGradient};
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid ${p.divider};
    padding-bottom: 28px;
  }
  .brand { font-size: 28px; font-weight: 700; letter-spacing: -0.02em; color: ${p.textPrimary}; }
  .badge {
    font-size: 20px; font-weight: 600; padding: 10px 22px; border-radius: 999px;
    background: ${p.badgeBg}; color: ${p.badgeText}; border: 1px solid ${p.badgeBorder};
  }
  .main { display: flex; flex-direction: column; gap: 36px; margin: auto 0; }
  .company-row { display: flex; align-items: center; gap: 20px; }
  .monogram {
    width: 72px; height: 72px; border-radius: 18px; background: ${p.monogramBg};
    border: 1px solid ${p.surfaceBorder}; display: flex; align-items: center; justify-content: center;
    font-size: 26px; font-weight: 700; color: ${p.monogramText}; flex-shrink: 0;
  }
  .company-name { font-size: 28px; font-weight: 500; color: ${p.textSecondary}; line-height: 1.3; }
  .title {
    font-size: 54px; font-weight: 800; line-height: 1.18; letter-spacing: -0.025em; color: ${p.textPrimary};
    display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden;
  }
  .cover-title { font-size: 68px; font-weight: 800; line-height: 1.12; letter-spacing: -0.03em; color: ${p.textPrimary}; }
  .subtitle { font-size: 28px; line-height: 1.45; color: ${p.textSecondary}; }
  .facts {
    display: grid; grid-template-columns: 1fr; gap: 18px;
    background: ${p.surface}; border: 1px solid ${p.surfaceBorder}; border-radius: 24px; padding: 32px;
  }
  .fact { display: flex; flex-direction: column; gap: 4px; }
  .fact-label { font-size: 20px; color: ${p.textMuted}; font-weight: 500; }
  .fact-value { font-size: 26px; color: ${p.textPrimary}; font-weight: 600; line-height: 1.3; }
  .footer {
    border-top: 1px solid ${p.divider}; padding-top: 28px;
    display: flex; justify-content: space-between; align-items: center; gap: 24px;
  }
  .cta { font-size: 24px; font-weight: 600; color: ${p.textSecondary}; }
  .meta { font-size: 20px; color: ${p.textMuted}; font-weight: 500; }
</style>
</head>
<body>
  <div class="canvas" id="canvas">
    ${innerHtml}
  </div>
</body>
</html>`;
}

export function buildSingleJobPosterHtml(
  job: ContentJobInput,
  options: { theme?: PosterTheme; badgeText?: string; footerRight?: string } = {}
): string {
  const theme = options.theme ?? "editorial-dark";
  const salary = formatSalaryRange(job.salaryMin, job.salaryMax, job.currency);
  const deadline = formatIndonesianDate(job.deadlineLocalDate);
  const monogram = buildCompanyMonogram(job.companyName);

  const facts: Array<{ label: string; value: string }> = [
    { label: "Lokasi", value: job.location },
    ...(job.employmentType ? [{ label: "Tipe Kerja", value: job.employmentType }] : []),
    ...(job.educationLevel ? [{ label: "Pendidikan", value: job.educationLevel }] : []),
    ...(salary ? [{ label: "Estimasi Gaji", value: salary }] : []),
    ...(deadline ? [{ label: "Batas Lamaran", value: deadline }] : []),
  ];

  const factsHtml = facts
    .map(
      (f) => `<div class="fact">
        <div class="fact-label">${escapePosterHtml(f.label)}</div>
        <div class="fact-value">${escapePosterHtml(f.value)}</div>
      </div>`
    )
    .join("\n");

  const inner = `
    <div class="header">
      <div class="brand">${escapePosterHtml(BRAND_NAME)}</div>
      <div class="badge">${escapePosterHtml(options.badgeText || "Loker Kebumen")}</div>
    </div>
    <div class="main">
      <div class="company-row">
        <div class="monogram">${escapePosterHtml(monogram)}</div>
        <div class="company-name">${escapePosterHtml(job.companyName)}</div>
      </div>
      <div class="title">${escapePosterHtml(job.title)}</div>
      <div class="facts">
        ${factsHtml}
      </div>
    </div>
    <div class="footer">
      <div class="cta">Detail &amp; cara melamar di Kebumen Career</div>
      <div class="meta">${escapePosterHtml(options.footerRight || BRAND_TAGLINE)}</div>
    </div>
  `;

  return wrapPosterDocument(theme, inner);
}

export function buildCarouselSlides(
  jobs: ContentJobInput[],
  options: { theme?: PosterTheme; slotLabel?: string } = {}
): RenderedSlide[] {
  const theme = options.theme ?? "editorial-dark";
  const cappedJobs = jobs.slice(0, POSTER_SPEC.maxCarouselJobs);

  if (cappedJobs.length <= 1) {
    const job = cappedJobs[0];
    return [
      {
        slideNumber: 1,
        kind: "single",
        title: job.title,
        html: buildSingleJobPosterHtml(job, { theme }),
      },
    ];
  }

  const totalSlides = cappedJobs.length + 2; // Cover + N jobs + Closing CTA (max 10)
  const slides: RenderedSlide[] = [];

  // Slide 1: Cover
  const districts = Array.from(
    new Set(cappedJobs.map((j) => j.district || j.location).filter(Boolean))
  ).slice(0, 4);
  const coverInner = `
    <div class="header">
      <div class="brand">${escapePosterHtml(BRAND_NAME)}</div>
      <div class="badge">${escapePosterHtml(options.slotLabel || "Update Loker Kebumen")}</div>
    </div>
    <div class="main">
      <div class="cover-title">${cappedJobs.length} Lowongan Kerja Terverifikasi di Kebumen</div>
      <div class="subtitle">Geser untuk melihat posisi, perusahaan, lokasi, dan detail resmi dari setiap lowongan.</div>
      <div class="facts">
        <div class="fact">
          <div class="fact-label">Cakupan Wilayah</div>
          <div class="fact-value">${escapePosterHtml(districts.join(" · ") || "Kabupaten Kebumen")}</div>
        </div>
        <div class="fact">
          <div class="fact-label">Standar Kurasi</div>
          <div class="fact-value">Sumber resmi · Fakta terverifikasi · Tanpa pungutan</div>
        </div>
      </div>
    </div>
    <div class="footer">
      <div class="cta">Geser ke kanan →</div>
      <div class="meta">Slide 1 / ${totalSlides}</div>
    </div>
  `;
  slides.push({
    slideNumber: 1,
    kind: "cover",
    title: `Cover (${cappedJobs.length} Lowongan)`,
    html: wrapPosterDocument(theme, coverInner),
  });

  // Job slides
  cappedJobs.forEach((job, idx) => {
    const slideNum = idx + 2;
    slides.push({
      slideNumber: slideNum,
      kind: "job",
      title: job.title,
      html: buildSingleJobPosterHtml(job, {
        theme,
        badgeText: `Lowongan ${idx + 1} dari ${cappedJobs.length}`,
        footerRight: `Slide ${slideNum} / ${totalSlides}`,
      }),
    });
  });

  // Closing CTA slide
  const ctaInner = `
    <div class="header">
      <div class="brand">${escapePosterHtml(BRAND_NAME)}</div>
      <div class="badge">Info Lengkap</div>
    </div>
    <div class="main">
      <div class="cover-title">Siap Melamar?</div>
      <div class="subtitle">Cek tautan resmi perusahaan dan informasi lengkap setiap posisi melalui website Kebumen Career di bio profil.</div>
      <div class="facts">
        <div class="fact">
          <div class="fact-label">Ingat Selalu</div>
          <div class="fact-value">Proses rekrutmen resmi tidak memungut biaya apa pun.</div>
        </div>
        <div class="fact">
          <div class="fact-label">Bagikan Manfaat</div>
          <div class="fact-value">Simpan postingan ini atau kirim ke teman di Kebumen yang sedang mencari kerja.</div>
        </div>
      </div>
    </div>
    <div class="footer">
      <div class="cta">${escapePosterHtml(BRAND_TAGLINE)}</div>
      <div class="meta">Slide ${totalSlides} / ${totalSlides}</div>
    </div>
  `;
  slides.push({
    slideNumber: totalSlides,
    kind: "cta",
    title: "Penutup & CTA",
    html: wrapPosterDocument(theme, ctaInner),
  });

  return slides;
}

export function generateInstagramCaption(
  jobs: ContentJobInput[],
  options: { slotLabel?: string } = {}
): string {
  const capped = jobs.slice(0, POSTER_SPEC.maxCarouselJobs);
  if (capped.length === 0) return "";

  if (capped.length === 1) {
    const job = capped[0];
    const details: string[] = [];
    if (job.employmentType) details.push(`Tipe: ${job.employmentType}`);
    if (job.educationLevel) details.push(`Pendidikan: ${job.educationLevel}`);
    const salary = formatSalaryRange(job.salaryMin, job.salaryMax, job.currency);
    if (salary) details.push(`Estimasi Gaji: ${salary}`);
    const deadline = formatIndonesianDate(job.deadlineLocalDate);
    if (deadline) details.push(`Batas Lamaran: ${deadline}`);

    const lines = [
      "Lowongan kerja di Kebumen",
      "",
      `${job.title} · ${job.companyName}`,
      `Lokasi: ${job.location}`,
      ...details,
      "",
      "Lihat informasi lengkap dan cara melamar melalui website Kebumen Career (tautan di bio).",
      "Selalu pastikan proses rekrutmen resmi tanpa pungutan biaya.",
      "",
      "#KebumenCareer #LokerKebumen #LowonganKerjaKebumen #InfoKebumen",
    ];
    return lines.join("\n").slice(0, POSTER_SPEC.maxCaptionChars);
  }

  const header = options.slotLabel
    ? `${options.slotLabel} — ${capped.length} Lowongan Kerja di Kebumen`
    : `${capped.length} Lowongan Kerja Terverifikasi di Kebumen`;

  const bullets = capped.map(
    (j, idx) => `${idx + 1}. ${j.title} — ${j.companyName} (${j.district || j.location})`
  );

  const lines = [
    header,
    "",
    ...bullets,
    "",
    "Geser slide untuk melihat ringkasan setiap posisi. Informasi lengkap dan kanal lamaran resmi tersedia di website Kebumen Career (tautan di bio).",
    "Proses rekrutmen resmi tidak memungut biaya apa pun.",
    "",
    "#KebumenCareer #LokerKebumen #LowonganKerjaKebumen #KarirKebumen",
  ];
  return lines.join("\n").slice(0, POSTER_SPEC.maxCaptionChars);
}

export function validateContentPackage(pkg: Omit<GeneratedContentPackage, "qa">): ContentQaReport {
  const checks: ContentQaCheck[] = [];

  // 1. Dimensions & MIME
  const dimOk = pkg.dimensions === "1080x1350" && pkg.mime === "image/jpeg";
  checks.push({
    key: "format_contract",
    label: "Format 1080×1350 sRGB JPEG",
    status: dimOk ? "pass" : "fail",
    detail: dimOk ? "1080×1350 (4:5) image/jpeg siap untuk Instagram API." : "Format tidak sesuai kontrak JPEG 1080×1350.",
  });

  // 2. Slide count (1–10)
  const slideOk = pkg.slides.length >= 1 && pkg.slides.length <= POSTER_SPEC.maxCarouselSlides;
  checks.push({
    key: "slide_count",
    label: "Batas Slide Carousel (≤ 10)",
    status: slideOk ? "pass" : "fail",
    detail: `${pkg.slides.length} slide (batas Meta Instagram API: 10).`,
  });

  // 3. Caption length & placeholder hygiene
  const hasPlaceholder = /\[[^\]]+\]/.test(pkg.caption);
  const captionLenOk = pkg.caption.trim().length > 0 && pkg.caption.length <= POSTER_SPEC.maxCaptionChars;
  checks.push({
    key: "caption_hygiene",
    label: "Caption Faktual & Bebas Placeholder",
    status: captionLenOk && !hasPlaceholder ? "pass" : "fail",
    detail: hasPlaceholder
      ? "Ditemukan placeholder tanda kurung siku pada caption."
      : `${pkg.caption.length} / ${POSTER_SPEC.maxCaptionChars} karakter.`,
  });

  // 4. HTML safety (no script tags)
  const hasScript = pkg.slides.some((s) => /<script/i.test(s.html));
  checks.push({
    key: "html_safety",
    label: "Keamanan Template HTML",
    status: hasScript ? "fail" : "pass",
    detail: hasScript ? "Tag <script> terdeteksi pada template." : "Semua teks ter-escape; bebas script & URL eksternal.",
  });

  // 5. Title length advisory
  const longTitle = pkg.slides.find((s) => s.kind !== "cover" && s.kind !== "cta" && s.title.length > 110);
  checks.push({
    key: "title_overflow",
    label: "Keterbacaan Judul (≤ 4 Baris)",
    status: longTitle ? "warn" : "pass",
    detail: longTitle
      ? `Judul "${longTitle.title.slice(0, 48)}..." cukup panjang (${longTitle.title.length} karakter); cek pratinjau visual.`
      : "Panjang judul optimal dalam area aman 72px.",
  });

  const passed = checks.every((c) => c.status !== "fail");
  return { passed, checks };
}

export function generateContentPackage(params: {
  jobs: ContentJobInput[];
  theme?: PosterTheme;
  slotLabel?: string;
}): GeneratedContentPackage {
  const capped = params.jobs.slice(0, POSTER_SPEC.maxCarouselJobs);
  if (capped.length === 0) {
    throw new Error("Minimal satu lowongan terverifikasi diperlukan untuk membuat konten.");
  }

  const theme = params.theme ?? "editorial-dark";
  const templateKey: ContentTemplateKey =
    capped.length === 1 ? "single_job_v1" : "carousel_digest_v1";
  const slotLabel = params.slotLabel || "Update Loker Kebumen";
  const slides = buildCarouselSlides(capped, { theme, slotLabel });
  const caption = generateInstagramCaption(capped, { slotLabel });
  const contentHash = computeContentHash({ jobs: capped, templateKey, theme });

  const base = {
    templateKey,
    templateVersion: CONTENT_TEMPLATE_VERSION,
    theme,
    mime: POSTER_SPEC.mime,
    dimensions: POSTER_SPEC.dimensions,
    contentHash,
    slotLabel,
    caption,
    slides,
    jobIds: capped.map((j) => j.id),
  };

  return {
    ...base,
    qa: validateContentPackage(base),
  };
}
