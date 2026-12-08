# Phase 00 — Verification & Experiment Results (`P00-01` – `P00-09`, Revised `v0.3`)

**Project:** Kebumen Career  
**Date:** 2026-12-09 (Asia/Jakarta)  
**Repository:** `https://github.com/rifqiarkaanul/kebumen-career` (Public, personal account `rifqiarkaanul`)  
**Rule Compliance:** Zero paid resources created; zero live Instagram posts published; zero production deployments. Live credentialed spikes (`P00-03`, `P00-04`, `P00-06`) remain explicitly `BLOCKED` until sandbox keys / owner approvals are provided.

---

## Summary Table

| ID | Experiment | Status | Evidence Path / Run | Blocker / Next Action |
|---|---|---|---|---|
| `P00-01` | Inspect repository, runtimes & GitHub account | **`PASS`** | [COMPATIBILITY_MATRIX.md](COMPATIBILITY_MATRIX.md), commit `c88e3f7` | Public repo initialized under `rifqiarkaanul`. |
| `P00-02` | Build authorized local source inventory (no paid crawler) | **`PARTIAL`** | [SOURCE_INVENTORY.md](SOURCE_INVENTORY.md) | 6 portals probed; need 1 verified live Kebumen listing sample + owner allowlist sign-off. |
| `P00-03` | Extract real posting via Gemini Free Tier (with PII redaction) | **`PASS`** *(live verified)* | `spikes/phase-00/p00-03-04-gemini-supabase/test-gemini-extraction.mjs` | Live `gemini-3.5-flash-lite` Free Tier passed both structured Kebumen extraction (null salary/deadline, PII stripped) and adversarial prompt-injection immunity (`case1Pass: true`, `case2Pass: true`). Note: `gemini-2.5-flash-lite` returned 404 (retired for new users). |
| `P00-04` | Validate & persist in Supabase Free (DB + RLS + Storage JPEG URL) | **`PASS`** *(live verified)* | `spikes/phase-00/p00-03-04-gemini-supabase/test-supabase-storage-db.mjs` | Live Supabase Free dev project verified: `duplicateBlocked: true`, `rlsPass: true` (`anonVisibleCount: 1`, quarantined row hidden), `storagePass: true` (`HEAD 200 image/jpeg`, `132,667 B`). |
| `P00-05` | Playwright `1080×1350` JPEG poster & caption (local + GitHub Actions) | **`PASS`** *(pending owner visual QA)* | [sample-poster-synthetic.jpg](assets/sample-poster-synthetic.jpg), GH Actions run [`48130565006`](https://github.com/rifqiarkaanul/kebumen-career/actions/runs/48130565006) | Verified `1080×1350` baseline JFIF JPEG (`129.6 KB`, SHA-256 `b6e02ae6...`, zero overflow, 1s render on GH Actions `ubuntu-latest`). Owner visual QA requested. |
| `P00-06` | Official Instagram integration & controlled test | **`BLOCKED`** *(dry-run per owner)* | `spikes/phase-00/p00-06-instagram/test-instagram-publish.mjs` | Official specs verified (JPEG-only, ≤10 carousel, 60d token); dry-run harness built & pushed (`4f90db7`). Publisher remains in dry-run mode per owner direction (2026-12-09) until Professional Account & live test are authorized. |
| `P00-07` | OpenAI Apps SDK UI + Next.js production build spike | **`PASS`** *(build & types verified)* | `spikes/phase-00/p00-07-ui-nextjs/` | `next@16.5.1` + `react@19.3.1` + `tailwindcss@4.3.5` + `@openai/apps-sdk-ui@0.2.2`: `tsc --noEmit` & `next build` (Turbopack, `1499ms`) passed with 0 errors. |
| `P00-08` | Free-tier resource consumption & `$0` cost model | **`PASS`** *(empirically benchmarked)* | [COST_MODEL.md](COST_MODEL.md), GH Actions run [`48130565006`](https://github.com/rifqiarkaanul/kebumen-career/actions/runs/48130565006) | Cold-cache GH Actions Playwright + test run finished in **36s** (1 billed min); public repo gives unlimited Linux minutes (`$0/mo`). Owner approved `$0` Free Tier (`D-024`, `D-026`). |
| `P00-09` | Deterministic rules, PII redaction, cron-jitter & failure tests | **`PASS`** *(local & GH Actions)* | `spikes/phase-00/p00-09-rules/rules-engine.test.mjs` | **8/8 tests PASS** both locally (`44ms`) and on GitHub Actions `ubuntu-latest` (`<1s`). |
| `P00-10` | Observability event persistence & GH Actions dispatch | **`PASS`** *(live verified)* | `supabase/migrations/0002_observability_schema.sql`, GH Actions `48130565006` | Live Supabase Free verified: `automation_runs` → 3 `automation_run_steps` → `last_heartbeat_at` → `automation_events` → `completed` (`p00_10_observabilityWritePass: true`). |
| `P00-11` | Admin Auth & `admin_users` RBAC + RLS denial | **`PASS`** *(live verified)* | `supabase/migrations/0001+0002` | Live Supabase Free verified: `activeOwnerCount: 1`, `anonPublicCategoriesCount: 8`, `0` rows returned to `anon` across all 9 internal tables (`p00_11_rlsPass: true`). |

---

## Empirical Sandbox Spike Results (2026-12-09)

### `P00-07` — Next.js 16 + `@openai/apps-sdk-ui@0.2.2` Build Spike (`PASS`)
- **Location:** `spikes/phase-00/p00-07-ui-nextjs/`
- **Commands:** `pnpm install`, `pnpm typecheck` (`tsc --noEmit`), `pnpm build` (`next build`)
- **Result:** Exit `0`. Compiled cleanly with Turbopack in `1499ms`; static prerender `3/3` in `63ms`.
- **Actual Exported Component Directories Inspected (`node_modules/@openai/apps-sdk-ui/dist/es/components`):** `Alert`, `AppsSDKUIProvider`, `Avatar`, `Badge`, `Button`, `Checkbox`, `CodeBlock`, `DatePicker`, `DateRangePicker`, `EmptyMessage`, `Icon`, `Image`, `Indicator`, `Input`, `Markdown`, `Menu`, `Popover`, `RadioGroup`, `SegmentedControl`, `Select`, `SelectControl`, `ShimmerText`, `Slider`, `Switch`, `TagInput`, `TextLink`, `Textarea`, `Tooltip`, `Transition` (29 directories; notably **includes** `Input`, `Textarea`, `DatePicker`, `Alert`, `Menu`, `Switch`, `EmptyMessage`, `ShimmerText`, and **omits** `Modal`, `Tabs`, `Table`, `Toast`).

### `P00-05` — Playwright `1080×1350` sRGB JPEG Poster Spike (`PASS`)
- **Location:** `spikes/phase-00/p00-05-poster/render-poster.mjs`
- **Output Artifact:** `docs/evidence/phase-00/assets/sample-poster-synthetic.jpg` *(clearly labeled `SYNTHETIC P00-05`)*
- **Verified Metadata:** `JPEG image data, JFIF standard 1.01, baseline, precision 8, 1080x1350, components 3`, size `132,667 bytes` (`129.6 KB` vs 8 MB IG limit), SHA-256 `b6e02ae6429397d9a9ca7d6f6a1c2a3250b31d3c55db9b61f91dede386f7ab19`.
- **Layout Check:** Long 95-char Indonesian title wrapped cleanly (`titleOverflowY: false`), canvas `1080×1350` exact, zero invented salary/deadline, monogram fallback for missing logo.

### `P00-09` — Deterministic Validation, PII Redaction & Cron-Jitter Suite (`PASS`)
- **Location:** `spikes/phase-00/p00-09-rules/rules-engine.test.mjs`
- **Command:** `node --test spikes/phase-00/p00-09-rules/rules-engine.test.mjs`
- **Result:** **8/8 PASS** (`Q-01`, `Q-02`, `Q-05`, `Q-06`, `Q-07`, `Q-08`, `Q-09`, `D-025` PII redaction, `Q-12`, `Q-13`).

### GitHub Actions `ubuntu-latest` Dry-Run Benchmark (`PASS`)
- **Workflow:** `.github/workflows/p00-dry-run.yml` (`workflow_dispatch`, zero secrets)
- **Run:** [`48130565006`](https://github.com/rifqiarkaanul/kebumen-career/actions/runs/48130565006) (`conclusion: success`)
- **Empirical Timing (Cold Cache):** Total job duration **`36 seconds`** (`18:28:22Z` → `18:28:58Z`), including `P00-09` tests (`<1s`), Playwright Chromium download (`17s`), and `1080×1350` JPEG poster render (**`1s`**). Proves GitHub Actions `ubuntu-latest` executes Playwright JPEG rendering + tests reliably and fast at **$0/mo**.
