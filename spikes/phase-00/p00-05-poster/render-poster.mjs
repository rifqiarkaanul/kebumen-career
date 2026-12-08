import { chromium } from "playwright";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const escapeHtml = (str) =>
  String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// Synthetic stress-test fixture (long Indonesian title, no logo, missing salary & deadline)
const SYNTHETIC_JOB = {
  isSynthetic: true,
  title:
    "Staff Administrasi Operasional, Pembukuan Keuangan Harian & Layanan Pelanggan Cabang Kebumen Kota",
  companyName: "CV Karya Mandiri Nusantara (Contoh Sintetis)",
  location: "Kecamatan Kebumen, Kabupaten Kebumen",
  employmentType: "Full-Time",
  educationLevel: "SMA/SMK/D3",
  salary: null, // intentionally missing -> must NOT be invented
  deadline: null, // intentionally missing -> must NOT be invented
  companyLogoUrl: null, // intentionally missing -> fallback monogram
  sourceName: "Contoh Sintetis Phase 00",
};

function buildPosterHtml(job) {
  const initials = job.companyName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  const facts = [
    { label: "Lokasi", value: job.location },
    job.employmentType ? { label: "Tipe Kerja", value: job.employmentType } : null,
    job.educationLevel ? { label: "Pendidikan", value: job.educationLevel } : null,
    job.salary ? { label: "Gaji", value: job.salary } : null,
    job.deadline ? { label: "Batas Lamaran", value: job.deadline } : null,
  ].filter(Boolean);

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1080px;
    height: 1350px;
    overflow: hidden;
    background: #0d1117;
    color: #f4f6f8;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  }
  .canvas {
    width: 1080px;
    height: 1350px;
    padding: 72px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: radial-gradient(circle at top right, #182635 0%, #0d1117 65%);
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid rgba(255,255,255,0.12);
    padding-bottom: 28px;
  }
  .brand {
    font-size: 28px;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: #ffffff;
  }
  .badge {
    font-size: 20px;
    font-weight: 600;
    padding: 10px 20px;
    border-radius: 999px;
    background: rgba(56, 189, 248, 0.16);
    color: #7dd3fc;
    border: 1px solid rgba(125, 211, 252, 0.35);
  }
  .main {
    display: flex;
    flex-direction: column;
    gap: 36px;
    margin: auto 0;
  }
  .company-row {
    display: flex;
    align-items: center;
    gap: 20px;
  }
  .monogram {
    width: 72px;
    height: 72px;
    border-radius: 18px;
    background: #1f2937;
    border: 1px solid rgba(255,255,255,0.16);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 26px;
    font-weight: 700;
    color: #e5e7eb;
    flex-shrink: 0;
  }
  .company-name {
    font-size: 28px;
    font-weight: 500;
    color: #cbd5e1;
    line-height: 1.3;
  }
  .title {
    font-size: 54px;
    font-weight: 800;
    line-height: 1.18;
    letter-spacing: -0.025em;
    color: #ffffff;
    display: -webkit-box;
    -webkit-line-clamp: 4;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .facts {
    display: grid;
    grid-template-columns: 1fr;
    gap: 18px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 24px;
    padding: 32px;
  }
  .fact {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .fact-label {
    font-size: 20px;
    color: #94a3b8;
    font-weight: 500;
  }
  .fact-value {
    font-size: 26px;
    color: #f8fafc;
    font-weight: 600;
  }
  .footer {
    border-top: 1px solid rgba(255,255,255,0.12);
    padding-top: 28px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 24px;
  }
  .cta {
    font-size: 24px;
    font-weight: 600;
    color: #e2e8f0;
  }
  .synthetic-note {
    font-size: 18px;
    color: #fbbf24;
    font-weight: 600;
  }
</style>
</head>
<body>
  <div class="canvas" id="canvas">
    <div class="header">
      <div class="brand">Kebumen Career</div>
      <div class="badge">Loker Kebumen</div>
    </div>
    <div class="main" id="main">
      <div class="company-row">
        <div class="monogram">${escapeHtml(initials)}</div>
        <div class="company-name">${escapeHtml(job.companyName)}</div>
      </div>
      <h1 class="title" id="job-title">${escapeHtml(job.title)}</h1>
      <div class="facts">
        ${facts
          .map(
            (f) => `<div class="fact">
          <div class="fact-label">${escapeHtml(f.label)}</div>
          <div class="fact-value">${escapeHtml(f.value)}</div>
        </div>`
          )
          .join("")}
      </div>
    </div>
    <div class="footer">
      <div class="cta">Info lengkap & cara melamar: lihat link di bio Kebumen Career</div>
      ${job.isSynthetic ? `<div class="synthetic-note">SYNTHETIC P00-05</div>` : ""}
    </div>
  </div>
</body>
</html>`;
}

function buildCaption(job) {
  const lines = [
    "Lowongan kerja di Kebumen",
    "",
    `${job.title} · ${job.companyName}`,
    `Lokasi: ${job.location}`,
  ];
  if (job.employmentType) lines.push(`Tipe: ${job.employmentType}`);
  if (job.educationLevel) lines.push(`Pendidikan: ${job.educationLevel}`);
  if (job.salary) lines.push(`Gaji: ${job.salary}`);
  if (job.deadline) lines.push(`Batas lamaran: ${job.deadline}`);
  lines.push(
    "",
    "Lihat informasi lengkap dan cara melamar resmi melalui link di bio Kebumen Career.",
    "#KebumenCareer #LokerKebumen #InfoKebumen"
  );
  return lines.join("\n");
}

async function main() {
  const outArg = process.argv.find((a) => a.startsWith("--out="));
  const outPath = outArg
    ? path.resolve(outArg.slice("--out=".length))
    : path.resolve("out/sample-poster-synthetic.jpg");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const startMs = Date.now();
  const launchOpts = { headless: true };
  if (process.env.PLAYWRIGHT_CHROME_PATH) {
    launchOpts.executablePath = process.env.PLAYWRIGHT_CHROME_PATH;
  }
  const browser = await chromium.launch(launchOpts);
  try {
    const page = await browser.newPage({
      viewport: { width: 1080, height: 1350 },
      deviceScaleFactor: 1,
    });
    await page.setContent(buildPosterHtml(SYNTHETIC_JOB), { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);

    // Automated overflow & dimension check
    const layoutCheck = await page.evaluate(() => {
      const canvas = document.getElementById("canvas");
      const title = document.getElementById("job-title");
      return {
        canvasScrollHeight: canvas.scrollHeight,
        canvasClientHeight: canvas.clientHeight,
        canvasScrollWidth: canvas.scrollWidth,
        canvasClientWidth: canvas.clientWidth,
        titleOverflowY: title.scrollHeight > title.clientHeight + 2,
      };
    });

    const buffer = await page.screenshot({
      type: "jpeg",
      quality: 92,
      fullPage: false,
    });

    fs.writeFileSync(outPath, buffer);
    const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");
    const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const sizeBytes = buffer.length;
    const elapsedMs = Date.now() - startMs;

    const caption = buildCaption(SYNTHETIC_JOB);

    const report = {
      status:
        isJpeg &&
        sizeBytes <= 8 * 1024 * 1024 &&
        layoutCheck.canvasScrollHeight <= layoutCheck.canvasClientHeight &&
        layoutCheck.canvasScrollWidth <= layoutCheck.canvasClientWidth &&
        !layoutCheck.titleOverflowY
          ? "PASS"
          : "FAIL",
      outPath,
      isJpeg,
      dimensions: "1080x1350",
      sizeBytes,
      sizeKB: Number((sizeBytes / 1024).toFixed(1)),
      sha256,
      elapsedMs,
      layoutCheck,
      captionPreview: caption,
    };

    console.log(JSON.stringify(report, null, 2));
    if (report.status !== "PASS") {
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
