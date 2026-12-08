# Content production and Instagram publishing

**Project:** Kebumen Career  
**Version:** 0.3 · Revised for Content Studio, JPEG-Only & Supabase Storage  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md)  
**Dashboard reference:** [INTERNAL_DASHBOARD_SPEC.md](INTERNAL_DASHBOARD_SPEC.md) (§3.7–3.8)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final. Jika konflik dengan PRD, hentikan perubahan terkait dan catat keputusan yang dibutuhkan.

## Output and editorial principles
Two slots per day, not two guaranteed posts. Website receives approved jobs independently. Indonesian editorial voice: factual, concise, no clickbait, no unverified salary or contact details. Drive readers to the website for full details. Label paid posts in post-MVP. Keep one durable mapping of job/version → asset → queue → provider publication.

| Template | Content | Fallback |
|---|---|---|
| Single job | Brand, role, company, location, type, salary/deadline if known, CTA | No logo: text brand/company; missing optional fields omitted |
| Multi-job carousel | Intro (optional), one or more job slides, CTA; consistent slide order | Single eligible job uses single template |
| Featured (post-MVP) | Sponsored label and approved content | No special bypass of validation |

## Render contract
- **1080 × 1350 px, 4:5, standard sRGB JPEG (`.jpg`, max 8 MB) ONLY** — verified in Phase 00 (`P00-05`/`P00-06`): Official Meta Instagram Content Publishing API rejects PNG. Carousels capped at **2–10 items**.
- Rendered deterministically via Playwright Chromium on GitHub Actions (`ubuntu-latest`, Node 22) and uploaded to **Supabase Free Storage** public HTTPS bucket (`90-day` retention cleanup). Manual design review in Content Studio (`/admin/content`) is optional unless automated render validation flags an issue.
- Supports 9 publication states (`draft`, `ready`, `scheduled`, `publishing`, `published`, `failed`, `cancelled`, `skipped`, `reconcile_required`). Schedule targets 07:00 & 17:00 WIB accounting for GitHub Actions cron jitter.
- HTML/CSS template uses local/pinned licensed fonts and trusted assets; Playwright screenshot only after fonts and images are ready. Escape all text; no third-party script, arbitrary remote URL, raw employer HTML or model-generated markup.
- Proposed safe padding 72 px, max title 3–4 lines; verify with design templates. No arbitrary font shrink to fit. Use alternative layout/slide or review when text fails.
- Check dimensions, byte size, text overflow, font fallback, missing images, contrast, and template/version. Automated checks plus targeted visual QA for template changes; do not require manual editing per post.
- Store asset content hash, template version, renderer version, normalized input snapshot and job versions. Private drafts remain private; temporary media URLs exposed only as needed by provider.

## Caption contract
Generate from validated fields only. Example synthetic structure:
```
Lowongan kerja di Kebumen

[Posisi] · [Nama perusahaan]
Lokasi: [lokasi terverifikasi]
[Detail yang tersedia]

Lihat informasi dan cara melamar melalui Kebumen Career.
#KebumenCareer #LokerKebumen
```
No bracket placeholders in production. Do not promise clickable links in captions; configure profile link and website CTA based on actual Instagram behavior. Do not include unnecessary personal phone numbers or reuse logos/posters without permission.

## Publication lifecycle
Select approved active unpublished jobs → reserve unique slot → generate versioned assets/caption → run QA → revalidate at slot → create provider media/container as required → persist provider refs → publish → confirm actual media ID → history + permalink if available. For carousel, verify all children ready and ordered before parent publication. Store intermediate refs before calling the next step. Read current Meta documentation for actual request shape, eligibility, permissions, token lifecycle, status checks and limits; no guessed scopes or API version.

## Failure handling
Global publishing pause defaults on in new environments. In staging, dry-run generates payload and poster with no network publish. Controlled real test requires owner-approved account and content. Do not retry ambiguous publish result; inspect provider status first. Do not generate a filler post. If job becomes invalid, rebuild from remaining valid reserved jobs or skip; if an old live post becomes inaccurate, record and correct via supported provider actions/manual review. Limit batch size by template quality and confirmed provider limits.
