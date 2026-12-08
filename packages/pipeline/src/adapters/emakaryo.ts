import crypto from "node:crypto";

export interface DiscoveredRecord {
  sourceCode: string;
  externalId: string | null;
  canonicalUrl: string;
  fingerprint: string;
  observedAt: string;
  rawText: string;
}

const ALLOWED_HOSTS = new Set([
  "bursakerja.jatengprov.go.id",
  "karirhub.kemnaker.go.id",
  "universitasputrabangsa.ac.id",
  "rs.pkugombong.com",
]);

export function assertSafeSourceUrl(rawUrl: string): URL {
  const url = new URL(rawUrl);
  if (url.protocol !== "https:") {
    throw new Error(`SSRF guard: only HTTPS allowed (got ${url.protocol})`);
  }
  if (!ALLOWED_HOSTS.has(url.hostname)) {
    throw new Error(`SSRF guard: host not in authorized allowlist (${url.hostname})`);
  }
  return url;
}

export function stripHtmlToText(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function hashContent(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export async function politeFetchText(
  rawUrl: string,
  { timeoutMs = 10_000, maxBytes = 512_000 } = {}
): Promise<string> {
  const url = assertSafeSourceUrl(rawUrl);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url.toString(), {
      method: "GET",
      headers: {
        "User-Agent": "KebumenCareerBot/0.1 (+https://github.com/rifqiarkaanul/kebumen-career)",
        Accept: "text/html,application/xml,text/xml;q=0.9,*/*;q=0.8",
      },
      redirect: "follow",
      signal: controller.signal,
    });
    // Re-validate final redirect destination against SSRF allowlist
    assertSafeSourceUrl(res.url);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} fetching ${url.hostname}`);
    }
    const text = await res.text();
    return text.slice(0, maxBytes);
  } finally {
    clearTimeout(timer);
  }
}

export function extractEmakaryoDetailLinks(listingHtml: string, limit = 10): string[] {
  const matches = listingHtml.matchAll(
    /href=["'](https:\/\/bursakerja\.jatengprov\.go\.id\/depan\/detail_loker\/[^"']+)["']/gi
  );
  const unique = new Set<string>();
  for (const m of matches) {
    if (m[1]) unique.add(m[1]);
    if (unique.size >= limit) break;
  }
  return [...unique];
}

export async function discoverEmakaryo({ limit = 5 } = {}): Promise<DiscoveredRecord[]> {
  const listingHtml = await politeFetchText("https://bursakerja.jatengprov.go.id/depan/lowongan");
  const links = extractEmakaryoDetailLinks(listingHtml, limit);
  const records: DiscoveredRecord[] = [];

  for (const link of links) {
    const detailHtml = await politeFetchText(link);
    const rawText = stripHtmlToText(detailHtml).slice(0, 6000);
    const externalId = link.split("/").pop() ?? null;
    records.push({
      sourceCode: "SRC-001",
      externalId,
      canonicalUrl: link,
      fingerprint: hashContent(`${link}|${rawText}`),
      observedAt: new Date().toISOString(),
      rawText,
    });
    // Polite pacing between requests
    await new Promise((r) => setTimeout(r, 800));
  }
  return records;
}
