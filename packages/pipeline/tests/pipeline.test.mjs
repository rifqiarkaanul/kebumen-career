import test from "node:test";
import assert from "node:assert/strict";
import {
  assertSafeSourceUrl,
  stripHtmlToText,
  extractEmakaryoDetailLinks,
  slugifyJob,
  normalizeCompanyName,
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
