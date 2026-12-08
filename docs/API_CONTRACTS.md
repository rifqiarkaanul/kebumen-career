# API and event contracts

**Project:** Kebumen Career  
**Version:** 0.2 · Revised for Lightweight Directory & GitHub Actions  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD_T3.md](KEBUMEN_CAREER_PRD_T3.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final. Jika konflik dengan PRD, hentikan perubahan terkait dan catat keputusan yang dibutuhkan.

## Conventions
Proposed versioned server endpoints. JSON UTF-8, timestamps ISO 8601 UTC, local dates `YYYY-MM-DD`, opaque UUIDs, bounded payloads. No raw provider response or private fields in public DTOs. Validate input and output against shared runtime schemas. Final framework paths may differ; preserve semantics.

| Method and route | Actor | Contract |
|---|---|---|
| GET /api/v1/jobs | Public | q, district, category, type, education, cursor, limit; eligible rows only; deterministic published_at/id sort |
| GET /api/v1/jobs/:slug | Public | Public detail or safe 404/expired representation; never raw record |
| POST /api/v1/submissions | Public | Validated employer details + attestation; returns receipt, not approval |
| POST /api/v1/jobs/:id/reports | Public | Reason code, optional message/contact; rate-limited |
| GET /api/v1/admin/jobs | Admin | Filter states, cursor, evidence summaries |
| POST /api/v1/admin/jobs/:id/actions | Admin | approve/reject/withdraw/expire + reason + expected version |
| GET /api/v1/admin/queue | Admin | Slot, job snapshot, state, retry/reconcile status |
| POST /api/v1/admin/queue/:id/actions | Admin | cancel/retry/reconcile (state-aware, no blind publish) |
| POST /api/v1/admin/sources/:id/actions | Admin | enable/disable/trigger; permission gate |
| POST /api/v1/admin/settings | Admin | Validated nonsecret setting patch (e.g., global publishing pause, schedule), expected version and audit |
| GitHub Actions Direct DB / Dispatch | Pipeline | Scheduled workflows write directly to Supabase via server-only `SUPABASE_SECRET_KEY`; optional `repository_dispatch` for admin manual trigger (no public internal webhook needed) |

Proposed default pagination: 20, max 50; validate during implementation. Cursor opaque; prevent arbitrary DB field selection. Mutations use idempotency key where applicable, version conflict 409, authorization 401/403, validation 400/422, rate limit 429, unavailable 503. Avoid leaking existence of private records.

## Example public DTO (synthetic)
```json
{"id":"example-id","slug":"contoh-staf-toko","title":"Staf Toko","companyName":"Perusahaan Contoh","location":"Kebumen","district":null,"employmentType":null,"salary":null,"deadline":null,"sourceUrl":"https://example.com/job","publishedAt":"2026-12-09T00:00:00Z"}
```
Example only, never published as a real vacancy. Full detail adds sanitized descriptions, requirements, application method/target and provenance. Use safe outbound links; allow only approved schemes and validate destinations.

## Error envelope
```json
{"error":{"code":"VERSION_CONFLICT","message":"Data telah berubah. Muat ulang sebelum melanjutkan.","requestId":"example-request"}}
```

## Domain events
| Event | Producer | Consumer |
|---|---|---|
| source.record_discovered | WF-01/11 | WF-02 |
| job.extracted | WF-02 | WF-03 |
| job.validated | WF-03 | WF-04 |
| job.published / job.withdrawn | WF-04/07/admin | Cache invalidation, eligibility |
| content.prepared | WF-05 | WF-06 |
| publication.confirmed | WF-06 | History, metrics |
| workflow.failed | Any | WF-09/10 |

Envelope fields: eventId, type, schemaVersion, occurredAt, correlationId, entityId, dedupeKey, payload. Prefer identifiers/version to sensitive content. Delivery is at-least-once; consume idempotently, validate version, dead-letter incompatible payload. Admin actions are audited. Sign and verify internal requests with a server-only credential; decide transport in Phase 00. Never expose these interfaces publicly without access controls.
