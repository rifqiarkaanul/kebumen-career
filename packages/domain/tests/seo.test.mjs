import test from "node:test";
import assert from "node:assert/strict";
import { buildJobPostingJsonLd, normalizeApplyLink } from "../dist/index.js";

const ACTIVE_JOB = {
  id: "11111111-1111-4111-8111-111111111111",
  slug: "staff-admin-kebumen-1234",
  title: "Staff Administrasi Operasional",
  companyName: "CV Karya Mandiri Nusantara",
  description: "Mengelola administrasi harian dan pembukuan cabang Kebumen.",
  location: "Jl. Pemuda No. 10, Kebumen",
  district: "Kebumen",
  employmentType: "Full-Time",
  salaryMin: 2500000,
  salaryMax: 3200000,
  currency: "IDR",
  deadlineLocalDate: "2026-12-31",
  publishedAt: "2026-12-09T01:00:00Z",
  publicationStatus: "published",
  freshnessStatus: "active",
};

test("seo: buildJobPostingJsonLd outputs valid Schema.org JobPosting for active published jobs", () => {
  const ld = buildJobPostingJsonLd(ACTIVE_JOB, { baseUrl: "https://kebumencareer.id" });
  assert.ok(ld);
  assert.equal(ld["@type"], "JobPosting");
  assert.equal(ld.title, "Staff Administrasi Operasional");
  assert.equal(ld.employmentType, "FULL_TIME");
  assert.equal(ld.validThrough, "2026-12-31T23:59:59+07:00");
  assert.equal(ld.url, "https://kebumencareer.id/jobs/staff-admin-kebumen-1234");
  assert.equal(ld.baseSalary.currency, "IDR");
});

test("seo: buildJobPostingJsonLd returns null for expired or unpublished jobs", () => {
  assert.equal(buildJobPostingJsonLd({ ...ACTIVE_JOB, freshnessStatus: "expired" }), null);
  assert.equal(buildJobPostingJsonLd({ ...ACTIVE_JOB, publicationStatus: "unpublished" }), null);
});

test("seo: normalizeApplyLink allows HTTPS and email, and blocks unsafe schemes", () => {
  assert.deepEqual(normalizeApplyLink("https://karir.example.id/apply"), {
    href: "https://karir.example.id/apply",
    isExternalUrl: true,
    label: "Lamar di Kanal Resmi",
  });
  assert.deepEqual(normalizeApplyLink("hrd@perusahaan.co.id"), {
    href: "mailto:hrd@perusahaan.co.id",
    isExternalUrl: false,
    label: "Kirim Lamaran via Email",
  });
  assert.equal(normalizeApplyLink("javascript:alert(1)").href, null);
});
