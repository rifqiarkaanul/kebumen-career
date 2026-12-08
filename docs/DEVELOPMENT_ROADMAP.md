# Development Roadmap (Revised v0.3 — 9-Phase Observability-First Sequence)

**Project:** Kebumen Career  
**Version:** 0.3 · Revised 9-Phase Roadmap (`Phase 00` – `Phase 08`)  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final. Jika konflik dengan PRD, hentikan perubahan terkait dan catat keputusan yang dibutuhkan.

## 9-Phase Delivery Sequence
| Phase | Name | Depends On | Key Deliverables & Exit Evidence |
|---|---|---|---|
| **Phase 00** | Research & Technical Validation | None | Verified free-tier stack, sources, Gemini Free extraction, Playwright JPEG, Instagram API specs/dry-run, `@openai/apps-sdk-ui`, GitHub Actions execution & **dispatch (`P00-10`)**, execution event persistence, dashboard progress monitoring, **admin auth/RBAC (`P00-11`)**, and monthly resource estimates. |
| **Phase 01** | Core Foundation | Phase 00 accepted | Git repo (`rifqiarkaanul`), Next.js + TypeScript + `@openai/apps-sdk-ui`, Supabase foundational + observability schema, admin auth & `admin_users` RBAC, `.env.example`, GitHub Actions CI, Vercel Hobby staging, and public + `/admin/*` route skeleton. |
| **Phase 02** | **Internal Dashboard Foundation** | Phase 01 | Dashboard shell & sidebar (`Workspace` + `System`), Overview (`/admin`), Automation Monitoring (`/admin/automation`), Execution Detail (`/admin/automation/[runId]`), execution event contracts, persistent monitoring, **safe test workflow connected end-to-end**, and all 11 UI states (incl. stale detection). *(Build observability BEFORE full pipeline).* |
| **Phase 03** | Job Discovery & AI Processing | Phase 02 | Authorized source adapters, discovery schedules (`discovery-pipeline.yml`), PII-stripped Gemini extraction, 26-kecamatan geo/dedupe/scam/expiry validation, persistent job records, Job Management (`/admin/jobs`) & Source Management (`/admin/sources`) integrated with real execution progress. |
| **Phase 04** | Automated Content Generation | Phase 03 | Kebumen Career visual identity, reusable `1080×1350` sRGB JPEG templates (single & ≤10 carousel), Playwright rendering, caption generation, Supabase Storage + render validation, Content Studio (`/admin/content`), and content execution events. |
| **Phase 05** | Instagram Publishing & Scheduling | Phase 04 | Official Instagram API integration, publishing queue, 2 daily slots (07:00 & 17:00 WIB with cron-jitter grace window), single/carousel support, retries & `reconcile_required`, duplicate prevention, Publishing Management (`/admin/publishing`), and dashboard monitoring. *(No live IG publish without explicit owner authorization).* |
| **Phase 06** | Public Website | Phase 03 + 05 gate | Lightweight public job directory: homepage (`/`), `/jobs` search & filters, `/jobs/[slug]` detail + external apply link, `/submit-job`, Instagram CTA, essential supporting pages, responsive layouts, and SEO (`JobPosting` JSON-LD for active jobs only). |
| **Phase 07** | Operational Monitoring & Reliability | Phase 02–06 | Complete operational dashboard: structured Execution Logs (`/admin/logs`), Telegram Notifications (`/admin/notifications`), Resource Usage (`/admin/usage`), supported automation controls (trigger/retry/cancel/pause/resume), lightweight Analytics (`/admin/analytics`), retention & cleanup policies, stale reconciliation, and failure-recovery tests. |
| **Phase 08** | Testing & Production Launch | Phase 01–07 | End-to-end testing, security & RBAC audit, automation reliability, publishing idempotency, resource consumption audit, manual visual QA by owner, controlled **7-day operational pilot** (14 slots), critical issue resolution, and production deploy after owner approval. *(Advanced analytics must not block launch).* |

*Post-MVP (Growth & Monetization): Separate product scope after Phase 08 stabilization; requires mandatory commercial hosting upgrade (e.g., Vercel Pro) before paid listings or ads.*

## Rules
- Preserve existing valid Phase 01/02 code already in the repository (`packages/domain`, `packages/pipeline`, `apps/web`, `supabase/migrations/0001_initial_schema.sql`), integrating and aligning it with the 9-phase sequence rather than restarting from scratch.
- Do not mark untested capabilities (such as GitHub Actions server-side dispatch, execution event persistence, or admin RBAC) as verified without recorded evidence.
- Do not provision paid resources, deploy production infrastructure, or publish live Instagram content without explicit owner approval.
