# Logical database schema and state model

**Project:** Kebumen Career  
**Version:** 0.2 · Revised for Supabase Free (DB + Auth + Storage) & GitHub Actions  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD_T3.md](KEBUMEN_CAREER_PRD_T3.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final. Jika konflik dengan PRD, hentikan perubahan terkait dan catat keputusan yang dibutuhkan.

## Scope
Logical design, not an executable migration. Use PostgreSQL UUID identifiers and `timestamptz` for event times. Final data types, enum implementation, policies and SQL must be validated in Phase 01. All proposed tables have `created_at`; mutable tables also have `updated_at`.

| Table | Primary fields / constraints |
|---|---|
| companies | id, canonical_name, normalized_name, website_url?, logo_asset_id?, identity_status |
| job_categories | id, slug unique, label, enabled |
| jobs | id, company_id FK, category_id FK?, slug unique, title, district?, location_text, employment_type?, education_level?, salary_min/max?, currency?, description, requirements, responsibilities, application_method, application_target, deadline_at?, deadline_local_date?, source_published_at?, validation_status, publication_status, freshness_status, first_seen_at, last_verified_at?, next_recheck_at?, published_at?, content_version |
| job_sources | id, name, type, base_url, permission_status, permission_ref, enabled, schedule, config_version, last_success_at?; no inline secrets |
| job_source_records | id, source_id FK, external_id?, canonical_url, fingerprint, observed_at, raw_ref?, extraction_status, extracted_json?, schema_version; unique source_id+fingerprint |
| job_source_links (proposed) | job_id FK, record_id FK, is_primary, field_provenance; unique pair |
| job_submissions | id, private contact ref, payload, attachment_ref?, status, consent/attestation_at, job_id? |
| job_validations | id, job_id FK, record_id?, rule_version, decision, reason_codes, confidence?, evidence_refs, checked_at |
| content_templates | id, key, version, render_config, enabled; unique key+version |
| content_assets | id, template_id FK, input_snapshot, content_hash, storage_bucket, object_key (Supabase Storage `.jpg`), mime (`image/jpeg`), dimensions (`1080x1350`), caption?, expires_at (90d cleanup), status |
| publishing_queue | id, platform, account_key, local_date, slot_key, idempotency_key unique, state, planned_at, lease_until?, attempts, next_attempt_at?, last_error_code?, provider_container_id?, asset_manifest |
| publishing_queue_jobs (proposed) | queue_id FK, job_id FK, job_version, position; unique queue_id+job_id, unique queue_id+position |
| publication_history | id, queue_id FK unique, provider_media_id unique per account, permalink?, published_at, payload_hash |
| automation_runs | id, workflow_id, correlation_id, started_at, finished_at?, outcome, metrics, redacted_error |
| job_reports | id, job_id FK, reason, description?, private contact ref?, status |
| admin_users | user_id FK auth identity, role, active; no self-assignment |
| platform_settings | key unique, value, version, changed_by; non-secret settings only |
| audit_events (proposed) | id, actor, action, target_id, redacted change, correlation_id, occurred_at |
| outbox_events (proposed) | id, event_type, schema_version, payload, dedupe_key unique, state, available_at, attempts |

`?` means nullable. Salary must not be invented; min/max nonnegative and max >= min when both present; currency/period included when known. Never combine date-only deadline and precise instant inconsistently. Slugs immutable after publication or redirected if changed. Canonical URLs strip only known tracking parameters, not identity-bearing query fields.

## Orthogonal states
- Validation: `pending`, `approved`, `needs_review`, `rejected`, `duplicate`. Duplicate points to canonical job; it is not a public active listing.
- Publication: `unpublished`, `published`, `withdrawn`.
- Freshness: `active`, `unknown`, `expired` (plus optional stale policy determined in Phase 00). Public eligibility = approved + published + active + deadline not passed + not withdrawn. A missing deadline is not an invented deadline: require recheck policy; unknown or unverifiable status blocks new posting.
- Queue: `scheduled` → `claimed` → `rendering` → `ready` → `publishing` → `published`; exception states `retry_wait`, `reconcile_required`, `failed`, `skipped`, `cancelled`. Rendering may happen before slot; no provider publish until due. Unknown provider outcome never directly retries publish.

## Integrity and concurrency
- Unique `(platform, account_key, local_date, slot_key)` ensures one batch per slot. Use transaction locks/unique constraints to reserve jobs; do not include an already published or unresolved-reserved job in another batch unless a separate approved repost policy exists.
- Use atomic claims with lease and fencing/version token; stale worker cannot finalize a newer claim. Use provider ID and queue uniqueness for reconciliation. No claim of distributed exactly-once delivery without provider support.
- Index public eligibility + published date, slug, company/category/district, source next check, queue state/planned time and validation job/time. Evaluate search indexes from actual query plans.
- Transactionally persist outbox events with state changes. Consumers dedupe by event ID/business key.

## Access model
| Actor | Access |
|---|---|
| Anonymous | Read safe public DTOs of eligible jobs/categories only; submit/report through rate-limited server endpoint |
| Authenticated non-admin | No admin rights merely because signed in |
| Admin | Authorized server actions, reviewed scope; never direct client access to service keys |
| Worker | Narrow server-side permissions for assigned workflows |

Enable RLS on exposed tables, restrict column grants/DTO projections and keep raw sources/private contacts in unexposed schema. Verify explicit grants separately from RLS; views can bypass RLS unless configured safely. Never trust user-editable metadata for roles. Privileged RPCs need explicit grants, fixed search path, authorization and tests. Test anonymous, non-admin, admin, worker, cross-role denial and expiry before applying production migrations. See `SECURITY_AND_PRIVACY.md`.
