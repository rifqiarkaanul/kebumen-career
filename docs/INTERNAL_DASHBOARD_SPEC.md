# Internal Dashboard Specification — Kebumen Career

**Project:** Kebumen Career  
**Version:** 1.0 (Mandatory Core MVP Control Center)  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md)  
**Observability reference:** [AUTOMATION_OBSERVABILITY.md](AUTOMATION_OBSERVABILITY.md)

---

## 1. Purpose & Scope
The Internal Dashboard is a **mandatory core MVP pillar** of Kebumen Career. It lives inside the same Next.js App Router application (`apps/web`) under `/admin/*`, reusing the same Supabase Free database/auth/storage, `@openai/apps-sdk-ui` design system, and Vercel Hobby deployment.

**Core Objective:** Enable the platform owner to monitor and control the entire Kebumen Career automation lifecycle—from job discovery to Instagram publishing—without manually inspecting GitHub Actions, Supabase, Gemini AI Studio, or Meta Developer Dashboard individually.

---

## 2. Information Architecture & Sidebar Navigation

### Navigation Groups
| Group | Nav Item | Route | Priority |
|---|---|---|---|
| **Workspace** | Overview | `/admin` | MVP (Phase 02) |
| **Workspace** | Automation | `/admin/automation` | **MVP Highest Priority (Phase 02)** |
| **Workspace** | Execution Detail | `/admin/automation/[runId]` | **MVP Highest Priority (Phase 02)** |
| **Workspace** | Job Listings | `/admin/jobs` | MVP (Phase 03) |
| **Workspace** | Data Sources | `/admin/sources` | MVP (Phase 03) |
| **Workspace** | Content Studio | `/admin/content` | MVP (Phase 04) |
| **Workspace** | Publishing | `/admin/publishing` | MVP (Phase 05) |
| **Workspace** | Analytics | `/admin/analytics` | Lightweight MVP / Non-blocking (Phase 07) |
| **System** | Execution Logs | `/admin/logs` | MVP (Phase 07) |
| **System** | Notifications | `/admin/notifications` | MVP (Phase 07) |
| **System** | Resource Usage | `/admin/usage` | MVP (Phase 07) |
| **System** | Settings | `/admin/settings` | MVP (Phase 02/07) |

---

## 3. Screen Inventory & Functional Requirements

### 3.1 Overview (`/admin`)
- **Displays (from actual DB records only — never hardcoded):** Total active jobs, jobs discovered today, validated jobs, rejected/duplicate jobs, jobs requiring manual review (`needs_review`), automation success rate, currently running workflows (distinguishing genuinely running vs stale), scheduled Instagram posts, published posts, next publishing slot (07:00 / 17:00 WIB), recent operational activity, critical errors, resource consumption summary, estimated operational cost (`$0` target).
- **Summaries:** Daily and weekly operational summaries derived from `automation_runs`, `jobs`, and `publication_history`.

### 3.2 Automation Monitoring (`/admin/automation`) — Highest Priority
- **Workflows Tracked:** Job Discovery, AI Data Extraction, Job Validation, Duplicate Detection, Database Publication, Poster Generation, Caption Generation, Instagram Publishing, Job Expiration, Source Health Monitoring, Error Recovery, Operational Summary.
- **Per-Workflow Fields:** Workflow name, current status, trigger type (`schedule`, `workflow_dispatch`, `retry`, `system`), last execution, next scheduled execution, duration, success/failure counts, processed record count, current step, retry count, error details.
- **11 Supported Execution States:** `pending`, `queued`, `running`, `completed`, `partially_completed`, `failed`, `cancelled`, `skipped`, `retrying`, `paused`, `unknown_stale`.
- **Stale vs Running Distinction:** Visually differentiates a genuinely active run (recent heartbeat) from a `unknown_stale` / disconnected execution (missed heartbeat threshold).

### 3.3 Workflow Execution Detail (`/admin/automation/[runId]`)
- **Header:** Unique execution ID, workflow name, trigger source, start/finish timestamps, duration, current step, GitHub Actions run reference link.
- **Step-by-Step Timeline:** Ordered steps (e.g., Discover sources → Collect records → Gemini extraction → Validate → Deduplicate → Save approved → Prepare publishing candidates → Complete), each with actual status, duration, and processed/remaining counts where measurable.
- **Honest Progress Rule:** Never fabricate percentages; use measurable counts (`processed / total`) or completed step count (`step 3 of 8`), and display an indeterminate indicator when total work is unknown.
- **Diagnostics:** Sanitized input/output summaries, structured step logs, error messages/codes, retry history, and links to generated artifacts (e.g., poster JPEG preview) when available.

### 3.4 Operational Controls
- **Supported Server-Side Actions:**
  - Manually trigger supported workflows (`workflow_dispatch` via server-side GitHub API proxy).
  - Retry eligible failed executions (idempotent; never creates duplicate jobs or Instagram posts).
  - Cancel supported running GitHub Actions executions (server-side cancel API).
  - Pause/resume scheduled automation globally (`platform_settings.publishing_enabled` / `automation_paused`).
  - Enable/disable individual workflows or sources (`automation_workflows.enabled`, `job_sources.enabled`).
  - Adjust supported non-secret workflow configuration.
- **Guardrails:** Confirmation dialogs required for destructive or externally visible actions; explicit indication when a control is unsupported by the underlying provider (never simulate success); every control writes an `audit_logs` record; zero tokens exposed to the browser.

### 3.5 Job Management (`/admin/jobs`)
- Search & filter by status, source, district, expiration, Instagram publication status, and reported flag.
- Inspect job detail, original source attribution, validation history, AI confidence indicator (advisory), and duplicate match info.
- Actions: Edit incorrect details, approve quarantined jobs, reject invalid jobs, unpublish, mark expired, regenerate content, resolve user reports. Routine jobs flow automatically; manual action is for exceptions only.

### 3.6 Data Source Management (`/admin/sources`)
- Displays registered sources, URL, type, access method, `permission_status`, geographic coverage, last success/failure, discovered count, health state, and error history.
- Actions: Enable/disable, update non-secret config, manual trigger (only for `approved` sources; never bypass auth/robots/terms).

### 3.7 Content Studio (`/admin/content`)
- Preview generated `1080×1350` 4:5 JPEG single posters and carousels (≤10 slides), caption preview, associated jobs, template version, render validation result (overflow/size/format), dimensions, file size, scheduled slot, and publication history.
- Actions: Regenerate poster, regenerate caption, edit caption, exclude unsuitable job from batch, cancel pending content.
- **Autonomy Rule:** Manual review is **optional** during normal autonomous operation; only validation failures block publication.

### 3.8 Publishing Management (`/admin/publishing`)
- Publishing calendar, queue, and history for the two daily Asia/Jakarta slots (`07:00` and `17:00` WIB, treated as targets accounting for GitHub Actions cron jitter).
- Displays scheduled posts, associated jobs, poster/caption preview, status, actual publish time, Instagram `provider_media_id`, `permalink`, errors, and retry history.
- **9 Publication States:** `draft`, `ready`, `scheduled`, `publishing`, `published`, `failed`, `cancelled`, `skipped`, `reconcile_required`.
- Automatically skips when 0 eligible new jobs exist; prevents duplicate posts via DB idempotency and reconciliation.

### 3.9 Analytics (`/admin/analytics`) — Lightweight / Non-Blocking
- Instagram metrics (where supported by official API): published posts, reach, views, engagement, top posts.
- Website metrics: listing views, detail views, external apply clicks, Instagram referral traffic.
- Operational metrics: jobs discovered/day, approval rate, workflow success rate, avg duration, source contribution, publishing consistency, cost/published job.
- Clearly labels unavailable metrics, API limitations, and estimated figures. Must not block MVP launch.

### 3.10 Resource Usage (`/admin/usage`)
- Tracks GitHub Actions minutes & artifact storage, Supabase DB size / Storage / bandwidth, Gemini API requests & tokens, Vercel usage, Instagram API quota, and estimated monthly cost.
- Displays progress indicators, configurable warning thresholds (70% / 90% / 100%), remaining estimated quota, usage history, cost warnings, and optional auto-pause of non-essential discovery.
- **Transparency Rule:** Clearly distinguishes **provider-reported** usage from **locally calculated estimates**; never presents estimates as authoritative billing.

### 3.11 Execution Logs (`/admin/logs`) & Notifications (`/admin/notifications`)
- Structured logs filterable by workflow, `runId`, date, and severity (`info`, `warn`, `error`, `critical`), with configurable retention (default 30 days) to stay within Supabase Free 500 MB.
- Telegram notification history & settings for critical failures, Instagram publish failures, repeated source failures, expired/invalid credentials, quota warnings, and anomalies (avoid noisy routine success alerts).

### 3.12 Settings (`/admin/settings`)
- Centralized non-secret configuration: publishing schedule, discovery frequency, enabled workflows, validation rules, templates, notification preferences, resource limits, integration health status (connected/expired/unconfigured — **never raw credentials**), and global pause/resume.

---

## 4. Component Inventory & UI Direction
- **Primary Library:** `@openai/apps-sdk-ui@0.2.2` + Tailwind CSS v4 (verified in `P00-07`). No Shadcn UI as primary.
- **Reused Official Components:** `Alert`, `AppsSDKUIProvider`, `Avatar`, `Badge`, `Button`, `Checkbox`, `CodeBlock`, `DatePicker`, `DateRangePicker`, `EmptyMessage`, `Icon`, `Image`, `Indicator`, `Input`, `Menu`, `Popover`, `RadioGroup`, `SegmentedControl`, `Select`, `ShimmerText`, `Switch`, `TagInput`, `TextLink`, `Textarea`, `Tooltip`.
- **Custom Domain Wrappers (built on library tokens):** `DashboardShell`, `SidebarNav`, `MetricRow`, `WorkflowStatusBadge`, `ExecutionTimeline`, `ConfirmDialog` (library omits `Modal`), `DataTable` (library omits `Table`), `StatusBanner` (library omits `Toast`), `PosterPreview`, `UsageMeter`.
- **Visual Direction:** Minimal, functional, desktop-first with responsive support, neutral surfaces, light & dark mode, WCAG 2.2 AA contrast, semantic status colors only; no decorative gradients or generic AI dashboard bloat.

### Required UI States (All 11 Mandatory on Every Operational Screen)
1. Initial loading (meaningful skeleton / `ShimmerText`)
2. Background refreshing (non-blocking indicator)
3. Empty state (`EmptyMessage`)
4. Running state (indeterminate or measured step progress)
5. Completed state
6. Error state (actionable retry + sanitized error)
7. Partial failure (`partially_completed`)
8. Stale data (`unknown_stale` warning banner)
9. Disabled state (paused workflow / unsupported control)
10. Unauthorized access (401/403 redirect/block)
11. Confirmation dialogs (for destructive/external actions)

---

## 5. Authentication, Authorization & Security
- Supabase Auth session validated **server-side** on all `/admin/*` layouts/pages and `/api/v1/admin/*` endpoints.
- Explicit check against `public.admin_users` (`active = true`); authenticated non-admin users are denied (`403`).
- All internal tables protected by RLS; zero public access; zero service keys or third-party tokens exposed to client bundles.

---

## 6. Acceptance Criteria (MVP vs Post-MVP)
- **MVP Required (Phases 02–08):** Auth/RBAC gate, Overview with live DB metrics, Automation Monitoring with all 11 states + stale detection, Execution Detail timeline without fake percentages, safe server-side controls (trigger/retry/cancel/pause/resume) with audit logs, Job & Source management, Content Studio JPEG preview & regeneration, Publishing queue/calendar/reconciliation, structured Logs, Telegram Notifications, Resource Usage with provider-vs-estimate labels, Settings without raw secrets.
- **Post-MVP (Deferred):** Advanced Instagram audience cohorts, custom BI/chart builders, multi-tenant employer dashboards, billing/payment consoles.
