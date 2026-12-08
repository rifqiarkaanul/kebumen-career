# Design system and UI specification

**Project:** Kebumen Career  
**Version:** 0.2 · Revised for Lightweight Directory & Minimal Admin MVP  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD_T3.md](KEBUMEN_CAREER_PRD_T3.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final. Jika konflik dengan PRD, hentikan perubahan terkait dan catat keputusan yang dibutuhkan.

## Foundation
Primary component library: official `@openai/apps-sdk-ui`. Use actual documented exports and CSS after Phase 00 compatibility spike. Tailwind v4 and semantic tokens; don't replace with Shadcn as primary. Use an independent Kebumen Career identity, not ChatGPT marks or an implication of affiliation. UI library is not the entire internal ChatGPT design system.

## Token direction (proposed)
| Token group | Semantic roles |
|---|---|
| Color | surface, surface-raised, text-primary, text-secondary, border, accent, success, warning, danger, focus |
| Typography | display, page-title, section-title, body, small, caption; select licensed typeface, test Indonesian text |
| Spacing | 4px base; 4/8/12/16/20/24/32/40/48/64 (proposal) |
| Radius | small/control/card/pill; align with UI library before finalizing |
| Motion | subtle functional transitions; honor reduced motion |

Theme via library-compatible semantic roles; do not hard-code a parallel palette. Light and dark modes, contrast WCAG 2.2 AA target. Brand color/logo/type remain open; no fake final design tokens.

## Information architecture (Simplified MVP Scope)
| Surface | Routes (proposed) | Key content |
|---|---|---|
| Public Directory | `/`, `/jobs`, `/jobs/[slug]` | Lightweight search, filters, job cards, detail, external apply link, Instagram CTA |
| Public Forms | `/submit-job`, report action in detail | Employer job submission with accuracy attestation; user report |
| Essential Support | `/about`, `/contact`, `/privacy`, `/terms`, `/disclaimer` | Transparent source attribution and platform role |
| Lightweight Admin | `/admin`, `/admin/jobs`, `/admin/publishing`, `/admin/sources` | Compact monitoring, quarantined job review, poster/queue preview & pause control, source toggles (no complex analytics/recruiter dashboards in MVP) |

## Key flows and behavior
- Job seeker: homepage → search/filter → listing → detail → official apply destination; no sign-in. Preserve filters in URL and back navigation. Expired job detail shows closed state, no apply CTA. Related jobs are eligible only.
- Employer: submit → validation → receipt; never imply immediate approval. Accessible inline errors and retry without duplicate submission.
- Admin: authenticated dashboard → flagged job → evidence → explicit reason → state change and audit. Confirm withdrawal, pause or risky actions. Distinguish planned, ready, published, failed, skipped and unknown outcomes.

## Component inventory
| Reuse library if available | Custom domain component |
|---|---|
| Button, input, select, checkbox, dialog, tabs, badge, toast, tooltip | JobCard, JobDetailHeader, JobFacts, JobFilters, SourceAttribution, ApplyCTA |
| Menu, table primitives, form controls, skeleton | JobReviewPanel, SourceHealth, QueueTimeline, PosterPreview, WorkflowRun, CostSummary |

Use wrappers only for project variants; verify exact package names in spike. JobCard: role as primary text, company, location, optional type/salary, posting freshness; entire card link with keyboard focus and no nested conflicting actions. Don't show empty optional labels. Filter mobile sheet and desktop inline/sidebar; labels visible, clear filters, results count. Admin status labels pair text with color/icon.

## Responsive and states
Mobile 360–767; tablet 768–1023; desktop ≥1024 (PRD). Test at 360/390/768/1024/1440 and zoom 200%. Avoid horizontal overflow; long titles wrap; touch targets and focus accessible. Public pages: loading skeleton, empty no matches with reset, error retry, expired/withdrawn, missing optional fields. Admin: loading, no data, permission denied, partial provider outage, unknown publish state, validation conflict, success and destructive confirmation. Poster preview uses aspect ratio and zoom without changing source output.

## Handoff gates
Design Figma or equivalent: tokens, component variants, responsive screens, states and poster templates. Confirm library compatibility, visual QA with owner, keyboard navigation, screen-reader labels, contrast, reduced motion. No fabricated employer names/positions in production; design sample data marked synthetic.
