/**
 * Phase 00 (P00-06) — Official Instagram Publishing API Verification Harness
 *
 * SAFETY DEFAULT: Dry-run ONLY unless LIVE_PUBLISH_APPROVED="true" is explicitly set.
 * Supports:
 *   - Instagram Login host: https://graph.instagram.com/v22.0
 *   - Facebook/Unified Login host: https://graph.facebook.com/v22.0
 */

const GRAPH_HOST = process.env.IG_GRAPH_HOST || "https://graph.instagram.com/v22.0";
const IG_ACCOUNT_ID = process.env.INSTAGRAM_ACCOUNT_ID;
const ACCESS_TOKEN = process.env.INSTAGRAM_ACCESS_TOKEN;
const IMAGE_URL = process.env.TEST_IMAGE_URL;
const LIVE_APPROVED = process.env.LIVE_PUBLISH_APPROVED === "true";

async function graphFetch(path, options = {}) {
  const sep = path.includes("?") ? "&" : "?";
  const url = `${GRAPH_HOST}${path}${sep}access_token=${encodeURIComponent(ACCESS_TOKEN)}`;
  const res = await fetch(url, options);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`Instagram API ${res.status}: ${JSON.stringify(body?.error || body)}`);
  }
  return body;
}

async function pollContainerReady(containerId, maxAttempts = 10) {
  for (let i = 1; i <= maxAttempts; i++) {
    const status = await graphFetch(`/${containerId}?fields=status_code,status`);
    if (status.status_code === "FINISHED") return status;
    if (status.status_code === "ERROR" || status.status_code === "EXPIRED") {
      throw new Error(`Container ${containerId} failed: ${JSON.stringify(status)}`);
    }
    await new Promise((r) => setTimeout(r, 3000));
  }
  throw new Error(`Container ${containerId} timed out — move to reconcile_required, DO NOT blindly retry.`);
}

async function main() {
  if (!IG_ACCOUNT_ID || !ACCESS_TOKEN || !IMAGE_URL) {
    console.error("Missing INSTAGRAM_ACCOUNT_ID, INSTAGRAM_ACCESS_TOKEN, or TEST_IMAGE_URL.");
    process.exit(1);
  }

  // 1. Verify JPEG image URL is publicly reachable over HTTPS as image/jpeg
  const head = await fetch(IMAGE_URL, { method: "HEAD" });
  const contentType = head.headers.get("content-type") || "";
  if (head.status !== 200 || !contentType.includes("image/jpeg")) {
    throw new Error(`Invalid media URL (${head.status}, ${contentType}). Meta API requires public JPEG.`);
  }

  // 2. Check current 24h publishing quota (read-only)
  const quota = await graphFetch(`/${IG_ACCOUNT_ID}/content_publishing_limit?fields=quota_usage,config`);

  if (!LIVE_APPROVED) {
    console.log(
      JSON.stringify(
        {
          mode: "DRY_RUN",
          mediaCheck: { status: head.status, contentType },
          quota,
          note: "Set LIVE_PUBLISH_APPROVED=true only after explicit owner approval for controlled P00-06 publish.",
        },
        null,
        2
      )
    );
    return;
  }

  // 3. Controlled single-image JPEG publish (only when explicitly authorized)
  const container = await graphFetch(`/${IG_ACCOUNT_ID}/media`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      image_url: IMAGE_URL,
      caption:
        "[Controlled Phase 00 API Test — Kebumen Career]\nPengujian teknis otomatis publikasi JPEG 4:5 via Official Instagram API.",
    }),
  });

  const ready = await pollContainerReady(container.id);
  const published = await graphFetch(`/${IG_ACCOUNT_ID}/media_publish`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ creation_id: container.id }),
  });

  console.log(
    JSON.stringify(
      {
        mode: "CONTROLLED_LIVE_TEST",
        quotaBefore: quota,
        containerId: container.id,
        containerStatus: ready.status_code,
        providerMediaId: published.id,
        status: "PASS",
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err?.message || err);
  process.exit(1);
});
