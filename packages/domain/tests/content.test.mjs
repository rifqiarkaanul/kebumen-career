import test from "node:test";
import assert from "node:assert/strict";
import {
  generateContentPackage,
  generateInstagramCaption,
  buildCompanyMonogram,
  formatSalaryRange,
  escapePosterHtml,
  validateContentPackage,
  POSTER_SPEC,
} from "../dist/index.js";

const SAMPLE_JOB_A = {
  id: "job-1",
  title: "Staff Administrasi <script>alert(1)</script> Kebumen",
  companyName: "CV Karya Mandiri Nusantara",
  location: "Kecamatan Kebumen, Kabupaten Kebumen",
  district: "Kebumen",
  employmentType: "Full-Time",
  educationLevel: "SMA/SMK/D3",
  salaryMin: null,
  salaryMax: null,
  currency: "IDR",
  deadlineLocalDate: null,
};

const SAMPLE_JOB_B = {
  id: "job-2",
  title: "Barista & Kasir Coffee Shop",
  companyName: "Kopi Langit Gombong",
  location: "Kecamatan Gombong, Kabupaten Kebumen",
  district: "Gombong",
  employmentType: "Full-Time",
  educationLevel: "SMA/SMK",
  salaryMin: 2200000,
  salaryMax: 2600000,
  currency: "IDR",
  deadlineLocalDate: "2026-12-31",
};

test("content: single job package escapes HTML, omits missing fields, and passes QA", () => {
  const pkg = generateContentPackage({ jobs: [SAMPLE_JOB_A], theme: "editorial-dark" });
  assert.equal(pkg.templateKey, "single_job_v1");
  assert.equal(pkg.dimensions, "1080x1350");
  assert.equal(pkg.mime, "image/jpeg");
  assert.equal(pkg.slides.length, 1);
  assert.equal(pkg.qa.passed, true);

  // Strict HTML escaping (no raw <script>)
  assert.ok(!pkg.slides[0].html.includes("<script>"));
  assert.ok(pkg.slides[0].html.includes("&lt;script&gt;"));

  // Missing optional fields must NOT be invented
  assert.ok(!pkg.slides[0].html.includes("Estimasi Gaji"));
  assert.ok(!pkg.slides[0].html.includes("Batas Lamaran"));
  assert.ok(!pkg.caption.includes("[Posisi]"));
  assert.ok(pkg.caption.includes("#KebumenCareer"));
});

test("content: carousel caps at 10 slides (cover + max 8 jobs + CTA) and generates factual digest caption", () => {
  const twelveJobs = Array.from({ length: 12 }, (_, idx) => ({
    ...SAMPLE_JOB_B,
    id: `job-${idx + 1}`,
    title: `Posisi Kebumen #${idx + 1}`,
  }));

  const pkg = generateContentPackage({
    jobs: twelveJobs,
    theme: "editorial-light",
    slotLabel: "Slot Sore · 17:00 WIB",
  });

  assert.equal(pkg.templateKey, "carousel_digest_v1");
  assert.equal(pkg.slides.length, POSTER_SPEC.maxCarouselSlides); // 10 slides max
  assert.equal(pkg.slides[0].kind, "cover");
  assert.equal(pkg.slides[9].kind, "cta");
  assert.equal(pkg.jobIds.length, POSTER_SPEC.maxCarouselJobs); // 8 jobs max
  assert.equal(pkg.qa.passed, true);
  assert.ok(pkg.caption.includes("8 Lowongan Kerja di Kebumen"));
  assert.ok(pkg.caption.length <= POSTER_SPEC.maxCaptionChars);
});

test("content: helpers format salary, monograms, and QA detects placeholder or script violations", () => {
  assert.equal(buildCompanyMonogram("PT Mitra Sejahtera"), "MS");
  assert.equal(buildCompanyMonogram("CV Karya Mandiri"), "KM");
  assert.equal(formatSalaryRange(null, null, "IDR"), null);
  assert.match(formatSalaryRange(2500000, 3200000, "IDR") ?? "", /Rp2\.500\.000.*Rp3\.200\.000/);
  assert.equal(escapePosterHtml(`<b>"A&B"</b>`), "&lt;b&gt;&quot;A&amp;B&quot;&lt;/b&gt;");

  const badCaption = generateInstagramCaption([SAMPLE_JOB_B]) + " [Placeholder]";
  const basePkg = generateContentPackage({ jobs: [SAMPLE_JOB_B] });
  const badQa = validateContentPackage({ ...basePkg, caption: badCaption });
  assert.equal(badQa.passed, false);
  assert.equal(
    badQa.checks.find((c) => c.key === "caption_hygiene")?.status,
    "fail"
  );
});
