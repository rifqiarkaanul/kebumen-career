# Quality assurance and acceptance matrix

**Project:** Kebumen Career  
**Version:** 0.3 · Revised for 9-Phase Roadmap & Internal Dashboard Observability  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final. Jika konflik dengan PRD, hentikan perubahan terkait dan catat keputusan yang dibutuhkan.

## Approach
Deterministic automated tests for business rules, targeted integration and smoke tests, manual visual acceptance by owner. No endless browser QA or paid API loops. Separate unit fixtures, staging mocks and authorized live tests. Mark `PASS`, `FAIL`, `BLOCKED`, `NOT_RUN` or `SIMULATED`; record evidence and build/version. Nothing is currently verified.

| ID | Scenario | Expected |
|---|---|---|
| Q-01 | Authorized source has valid real Kebumen job | Evidence and structured record saved |
| Q-02 | Source permission unknown/revoked | No fetch/publish; source blocked |
| Q-03 | Missing salary/deadline | Null, no invented values in UI/post |
| Q-04 | Malicious instruction inside source | Treated as data, no side effects |
| Q-05 | Location outside/ambiguous | Reject or review; not public |
| Q-06 | Suspicious transfer request | Quarantine; not published |
| Q-07 | Replayed same source / multi-source duplicate | One canonical active listing, provenance retained |
| Q-08 | Different roles at same company | Not incorrectly merged |
| Q-09 | Deadline passes at local midnight | Removed from active search/apply/schema; queued assets invalidated |
| Q-10 | Source fails while another succeeds | Isolation and clear health status |
| Q-11 | Long title, no logo, missing optional fields | 1080×1350 readable poster, no clipping/placeholders |
| Q-12 | Zero eligible jobs at slot | Skipped, no filler or extra post |
| Q-13 | Two schedulers claim same slot | One queue/batch, no double reservation |
| Q-14 | Job edited/withdrawn after render | Revalidate and regenerate or skip |
| Q-15 | Timeout after publish request | Reconcile, no blind duplicate |
| Q-16 | Credential revoked, pause enabled or cap breached | No new publication; scoped alert |
| Q-17 | Restart worker during render/claim | Safe lease recovery; no duplicate state |
| Q-18 | Anonymous/non-admin access raw/admin APIs | Denied; no leaked secret or private data |
| Q-19 | Employer submission/report retry/abuse | Valid receipt, dedupe/rate-limit; no auto trust |
| Q-20 | Search, filter, pagination, back navigation | Correct results and consistent URL state |
| Q-21 | Mobile/desktop/light/dark/keyboard | Readable, operable, no overflow |
| Q-22 | Expired listing and canonical SEO | No invalid JobPosting markup or apply CTA |
| Q-23 | Backup restoration rehearsal | Restore verified in isolated environment |
| Q-24 | Official single/carousel publishing | Authorized controlled real provider IDs and replay evidence |
| Q-25 | External link and uploaded image payload | Safe URL and file validation, no SSRF/XSS |
| Q-26 | Dashboard execution observability & stale detection | Real workflow run shows queued → running → step timeline → completed; dropped heartbeat transitions to `unknown_stale` and reconciles via GitHub API; zero fake progress % |
| Q-27 | Admin RBAC & server-side GH Actions controls | Anonymous/non-admin denied on `/admin/*` & `/api/v1/admin/*`; dispatch/retry/cancel audit-logged; retries create zero duplicate jobs or IG posts |

## Launch gate (Phase 08)
Phases 00–07 accepted, critical Q-01–Q-27 cases pass, no known critical security issues, current provider permissions and source coverage proven, `$0` free-tier usage & retention verified, emergency pause tested, rollback/recovery documented. Seven-day controlled pilot (14 slots) completed without critical operational failure, manual visual QA by owner, and owner approves production launch. Advanced analytics must not block launch.
