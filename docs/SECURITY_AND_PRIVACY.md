# Security and privacy requirements

**Project:** Kebumen Career  
**Version:** 0.3 · Revised for Internal Dashboard RBAC & GitHub Actions Secrets  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final. Jika konflik dengan PRD, hentikan perubahan terkait dan catat keputusan yang dibutuhkan.

## Threat model and controls
| Risk | Required controls |
|---|---|
| Public access to internal records | RLS + explicit grants, safe DTOs, unexposed private schema, authorization tests |
| Admin account compromise | Restricted admin registration, strong auth/MFA where supported, audit, revocation |
| Service secret exposure | Server-only secret store, no NEXT_PUBLIC secrets, redacted logs, scoped rotation |
| Untrusted sources/AI prompt injection | Structured schema, no external text as instructions, model without action credentials |
| SSRF / malicious URLs | Approved source domains, validated DNS/IP and redirects, block private/local addresses, bounded fetch |
| XSS / file abuse | Escape text, safe links, size/type restrictions, isolate decode, no raw external HTML |
| Queue replay / double publication | Unique slot, atomic lease, idempotency, reconciliation |
| API abuse | Rate limit, size quotas, honeypot/CAPTCHA if validated, safe error envelope |
| Supply chain | Pinned lockfiles, dependency checks, approved licenses, minimal runtime permissions |
| Privacy and copyright | Authorized sources, data minimization, attribution, takedown, retention |

## Access and secrets
Only active `admin_users` membership (`public.is_active_admin()`) authorizes `/admin/*` and `/api/v1/admin/*`; authenticated non-admin users are denied (`403`). Never expose GitHub dispatch/cancel tokens, `SUPABASE_SECRET_KEY`, `GEMINI_API_KEY`, `INSTAGRAM_ACCESS_TOKEN`, or `TELEGRAM_BOT_TOKEN` to the browser or dashboard UI—`/admin/settings` displays connection health only, never raw credentials. Strip private employer PII before calling **Gemini API Free Tier** (`D-025`). All internal observability tables (`automation_*`, `notifications`, `resource_usage_snapshots`, `audit_logs`) enforce RLS with zero `anon` access. Every administrative control writes a sanitized `audit_logs` record. Public repo `rifqiarkaanul/kebumen-career` must never contain `.env` files, secrets, or raw PII.

## Data inventory and proposed retention
| Data | Access | Retention proposal (owner/legal review required) |
|---|---|---|
| Public job facts and attribution | Public eligible DTO | Active duration + approved archive policy |
| Raw authorized source evidence | Restricted worker/admin | 30 days unless needed for dispute/permission evidence |
| Employer contact/submission | Restricted admin | 90 days after resolution if no continuing legitimate need |
| Job reports | Restricted admin | 90 days after resolution, subject to dispute needs |
| Operational logs | Restricted admin | 30 days, redacted |
| Audit and publication metadata | Restricted admin | 180 days proposed; avoid unnecessary PII |
| Generated media | Restricted until publication | Delete failed/draft assets on approved lifecycle |

No applicant CV, ID documents or application tracking in MVP. If source contains unnecessary personal data, minimize before storage and AI processing. Employer form includes notice, purpose, contact and attestation; marketing consent separate if ever introduced. Document processors, cross-border transfers, user rights and incident response; review Indonesian personal data protection obligations and source licenses with qualified counsel before launch. These are engineering requirements, not legal advice or a compliance certification.

## Incident response
Pause affected workflows, isolate credentials, preserve redacted evidence, assess exposure and impacted records, rotate/revoke authorized credentials, restore verified safe configuration, notify owner and determine applicable notification obligations. Resume only after evidence and owner approval. Test access matrix, secret scanning, dependency checks, restore and audit before launch. Record retention deletion and backup lifecycle separately.
