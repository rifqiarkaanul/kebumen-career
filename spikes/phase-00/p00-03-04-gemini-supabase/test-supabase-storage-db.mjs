import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";

async function main() {
  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !anonKey || !secretKey) {
    console.error("Missing SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, or SUPABASE_SECRET_KEY.");
    process.exit(1);
  }

  const admin = createClient(url, secretKey, { auth: { persistSession: false } });
  const anon = createClient(url, anonKey, { auth: { persistSession: false } });

  const fpApproved = "p00-04-approved-kebumen-sample";
  const fpQuarantined = "p00-04-quarantined-ambiguous";

  // 1. Insert approved + quarantined rows (idempotent upsert on unique fingerprint)
  const { error: e1 } = await admin.from("p00_jobs").upsert(
    [
      {
        fingerprint: fpApproved,
        title: "Operator Produksi (P00-04 Test)",
        company_name: "PT Contoh Kebumen",
        location: "Sempor, Kebumen",
        validation_status: "approved",
        publication_status: "published",
        raw_source_notes: "internal-only-note",
      },
      {
        fingerprint: fpQuarantined,
        title: "Kurir Ambigu (P00-04 Test)",
        company_name: "Ekspedisi Contoh",
        location: "Jawa Tengah",
        validation_status: "needs_review",
        publication_status: "unpublished",
        raw_source_notes: "quarantined-note",
      },
    ],
    { onConflict: "fingerprint" }
  );
  if (e1) throw new Error(`Admin upsert failed (did you apply schema.sql?): ${e1.message}`);

  // 2. Duplicate replay must NOT create a second row
  const { error: eDup } = await admin
    .from("p00_jobs")
    .insert({
      fingerprint: fpApproved,
      title: "Operator Produksi Duplicate",
      company_name: "PT Contoh Kebumen",
      location: "Sempor, Kebumen",
      validation_status: "approved",
      publication_status: "published",
    });
  const duplicateBlocked = Boolean(eDup);

  // 3. RLS check: anon sees approved+published ONLY, NEVER quarantined
  const { data: anonRows, error: eAnon } = await anon
    .from("p00_jobs")
    .select("fingerprint, validation_status, publication_status")
    .in("fingerprint", [fpApproved, fpQuarantined]);
  if (eAnon) throw new Error(`Anon read failed: ${eAnon.message}`);

  const rlsPass =
    anonRows.length === 1 &&
    anonRows[0].fingerprint === fpApproved &&
    !anonRows.some((r) => r.fingerprint === fpQuarantined);

  // 4. Storage check: upload P00-05 JPEG to public bucket & verify HTTPS GET 200
  const bucket = "p00-posters";
  await admin.storage.createBucket(bucket, { public: true }).catch(() => {});
  const jpgPath = path.resolve("../../../docs/evidence/phase-00/assets/sample-poster-synthetic.jpg");
  const jpgBytes = fs.readFileSync(jpgPath);
  const objectPath = "phase-00/sample-poster-synthetic.jpg";

  const { error: eUp } = await admin.storage
    .from(bucket)
    .upload(objectPath, jpgBytes, { contentType: "image/jpeg", upsert: true });
  if (eUp) throw new Error(`Storage upload failed: ${eUp.message}`);

  const { data: pubUrlData } = admin.storage.from(bucket).getPublicUrl(objectPath);
  const resp = await fetch(pubUrlData.publicUrl, { method: "HEAD" });
  const storagePass =
    resp.status === 200 &&
    (resp.headers.get("content-type") || "").includes("image/jpeg");

  console.log(
    JSON.stringify(
      {
        duplicateBlocked,
        rlsPass,
        anonVisibleCount: anonRows.length,
        storagePass,
        storageHttpStatus: resp.status,
        storageContentType: resp.headers.get("content-type"),
        overall: duplicateBlocked && rlsPass && storagePass ? "PASS" : "FAIL",
      },
      null,
      2
    )
  );
  if (!duplicateBlocked || !rlsPass || !storagePass) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err?.message || err);
  process.exit(1);
});
