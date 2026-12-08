# Design System & UI Specification (Revised v0.3 — Public Directory + Mandatory Internal Dashboard)

**Project:** Kebumen Career  
**Version:** 0.3 · Revised for Single Next.js App (Public + Full Internal Dashboard)  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md)  
**Dashboard spec:** [INTERNAL_DASHBOARD_SPEC.md](INTERNAL_DASHBOARD_SPEC.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final.

## 1. Foundation (`@openai/apps-sdk-ui@0.2.2` — Build-Verified in `P00-07`)
- **Primary UI Library:** Official `@openai/apps-sdk-ui@0.2.2` (MIT) + Tailwind CSS v4 (`4.3.5`) + React 19 (`19.3.1`) + Next.js 16 (`16.5.1`). Do not use Shadcn UI as primary.
- **Verified Official Components (`dist/es/components`):** `Alert`, `AppsSDKUIProvider`, `Avatar`, `Badge`, `Button`, `Checkbox`, `CodeBlock`, `DatePicker`, `DateRangePicker`, `EmptyMessage`, `Icon`, `Image`, `Indicator`, `Input`, `Markdown`, `Menu`, `Popover`, `RadioGroup`, `SegmentedControl`, `Select`, `SelectControl`, `ShimmerText`, `Slider`, `Switch`, `TagInput`, `TextLink`, `Textarea`, `Tooltip`, `Transition`.
- **Custom Thin Wrappers (using library Tailwind v4 tokens only):** `DashboardShell`, `SidebarNav`, `DataTable`, `ConfirmDialog`, `StatusBanner`, `ExecutionTimeline`, `JobCard`, `JobFacts`, `JobFilters`, `PosterPreview`, `UsageMeter` (since `0.2.2` omits `Modal`, `Tabs`, `Table`, `Toast`).
- **Next.js App Router Boundary:** Interactive `@openai/apps-sdk-ui` components reside in `"use client"` modules; Server Components handle auth checks, DB queries, and SEO metadata.

## 2. Visual Direction
- **Public Directory:** Mobile-first (`360–767` / `768–1023` / `≥1024`), clean, content-focused, light & dark mode, WCAG 2.2 AA contrast.
- **Internal Dashboard (`/admin/*`):** Desktop-first with responsive support, minimal and functional, neutral surfaces, clear typography hierarchy, efficient information density, restrained color (status colors reserved strictly for operational states). Avoid decorative gradients, excessive cards, oversized typography, decorative charts, or generic AI dashboard aesthetics.

## 3. Information Architecture (Single Next.js App)
- **Public Website:** `/`, `/jobs`, `/jobs/[slug]`, `/submit-job`, `/about`, `/contact`, `/privacy`, `/terms`, `/disclaimer`.
- **Internal Dashboard (Authenticated Admin Only):**
  - **Workspace Sidebar:** `/admin` (Overview), `/admin/automation` (Automation), `/admin/automation/[runId]` (Execution Detail), `/admin/jobs` (Job Listings), `/admin/sources` (Data Sources), `/admin/content` (Content Studio), `/admin/publishing` (Publishing), `/admin/analytics` (Analytics).
  - **System Sidebar:** `/admin/logs` (Execution Logs), `/admin/notifications` (Notifications), `/admin/usage` (Resource Usage), `/admin/settings` (Settings).

## 4. Mandatory UI States (All 11 on Every Operational Screen)
Initial loading (`ShimmerText`/skeleton), background refreshing, empty (`EmptyMessage`), running (measured counts or indeterminate — **never fake percentages**), completed, error (with safe retry), partial failure, stale data (`unknown_stale`), disabled/paused, unauthorized (401/403), and confirmation dialogs (for destructive/external actions).
