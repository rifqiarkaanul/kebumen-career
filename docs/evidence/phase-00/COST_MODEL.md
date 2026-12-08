# Phase 00 — Monthly Resource Consumption & $0 Free-Tier Cost Model (`P00-08`)

**Project:** Kebumen Career  
**Revision:** `v0.2` (2026-12-09, Asia/Jakarta) — Revised for **$0/month Non-Commercial MVP Target**  
**Exchange Rate Reference:** `1 USD ≈ Rp18,400 IDR` (December 2026 market range Rp18,350–Rp18,450).

---

## 1. Monthly Free-Tier Resource Consumption Estimates (30-Day Month)

### 1.1 GitHub Actions Usage (Personal Account `rifqiarkaanul`)
> Note: GitHub Actions bills each Linux (`ubuntu-latest`) job rounded **up to the nearest whole minute** (1× multiplier). Private repos get **2,000 free min/month**; public repos get **unlimited** standard Linux minutes.

| Workflow | Trigger Cadence | Runs / Month | Est. Duration (Billed Min/Run) | Low (min/mo) | Base (min/mo) | High (min/mo) |
|---|---|---|---|---|---|---|
| `discovery-pipeline.yml` (Discovery + Gemini + Validation + Web Publish) | Every 3h (`8/day`) | `240` | `1–3 min` (avg `2 min`) | `240` *(4h/6d opt)* | `480` | `720` |
| `instagram-publish.yml` (Slot reserve + Playwright JPEG + IG API) | 2×/day (`07:00` & `17:00` WIB) | `60` | `1 min` skip / `2–3 min` publish | `90` | `150` | `240` |
| `daily-maintenance.yml` (Expiry + Health + Cleanup + Backup + Summary) | 1×/day | `30` | `1–2 min` | `30` | `45` | `60` |
| Event-driven / Manual / Retry / CI Runs (`workflow_dispatch`, PR/push CI) | On demand | `30–60` | `2 min` | `60` | `75` | `120` |
| **Total GitHub Actions Minutes** | — | **`360–390`** | — | **`420 min`** | **`750 min`** | **`1,140 min`** |
| **% of Private Free Quota (`2,000 min/mo`)** | — | — | — | **`21.0%`** | **`37.5%`** | **`57.0%`** |

- **Artifact/Cache Storage:** Keep Playwright browser cache via `actions/cache` (separate 10 GB cache limit, auto-evicted) and avoid retaining large workflow artifacts (<100 MB vs 500 MB free limit).
- **Contingency if private minutes approach 80% (1,600 min):** Reduce discovery cadence from every 3h (`240 runs`) to every 4h (`180 runs`) or 6h (`120 runs`) — saves `120–240 min/month` immediately.

### 1.2 Supabase Free Tier Usage (DB + Auth + Storage)
| Resource | Free Quota | Low Estimate | Base Estimate | High Estimate | Safety Margin & Control |
|---|---|---|---|---|---|
| **PostgreSQL Database** | `500 MB` | `~5 MB` | `~15 MB` | `~40 MB` | `<8%` of quota; purge raw source payloads >30d. |
| **Storage (JPEG Posters)** | `1 GB` (`50 MB`/file) | `~30 MB` | `~120 MB` | `~250 MB` | 60 posts/mo × 4 slides × ~250 KB = `~60 MB/mo`. **90-day retention cleanup** caps steady state `<200 MB` (`<20%`). |
| **Bandwidth / Egress** | `5 GB` std + `5 GB` cached | `~0.3 GB` | `~1.0 GB` | `~2.5 GB` | Meta IG fetch ≈ `60 MB/mo`; rest is directory/admin reads (`<50%`). |
| **Auth MAU** | `50,000 MAU` | `<5` (admin only) | `<5` (admin only) | `<10` | `<0.1%` (no seeker/employer accounts in MVP). |
| **Inactivity Pause** | Pauses after 7d idle | Active every 3h | Active every 3h | Active every 3h | 3h discovery prevents idle pause; monitor via daily Telegram summary. |

### 1.3 Gemini API Free Tier Usage
| Metric | Free Quota (Flash-Lite / Flash) | Low Estimate | Base Estimate | High Estimate | Safety Margin & Control |
|---|---|---|---|---|---|
| **Requests / Day (RPD)** | Up to `~500 RPD` (Flash-Lite); `~20–250` (Flash) — *verify in AI Studio* | `~5–10 RPD` | `~15–40 RPD` | `~60–100 RPD` | `<20%` of Flash-Lite RPD. Only call Gemini on **new/changed** source fingerprints (skip unchanged pages). |
| **Requests / Min (RPM)** | `~5–15 RPM` | `1–2 RPM` | `2–4 RPM` | `4–5 RPM` | Add deterministic pacing (`sleep 4–6s` between extraction calls in workflow). |
| **Tokens / Min (TPM)** | `~250,000 TPM` | `~10k TPM` | `~25k TPM` | `~50k TPM` | Strip HTML boilerplate/scripts before sending to Gemini. |

### 1.4 Vercel Hobby Usage
| Metric | Free Quota | Base Estimate | Notes |
|---|---|---|---|
| **Fast Data Transfer** | `100 GB / mo` | `<5 GB / mo` | Lightweight directory + ISR/caching. |
| **Function Invocations** | `1,000,000 / mo` | `<50,000 / mo` | Public directory + `/submit-job` + lightweight admin. |
| **Terms Compliance** | **Non-commercial only** | Compliant during non-commercial MVP | Must upgrade to Vercel Pro ($20/mo) before monetization/commercialization. |

---

## 2. Monthly Financial Cost Summary (Revised Target vs Upgrade Triggers)

| Component | Target Non-Commercial MVP (`$0` Tier) | Optional Domain Only | Future Paid Upgrade Trigger (Requires Owner Approval) |
|---|---|---|---|
| **Website Hosting** | `$0.00` (Vercel Hobby) | `$0.00` | `$20/mo` (Vercel Pro) when entering commercial/monetization phase (Phase 07) or exceeding Hobby cap. |
| **Database, Auth & Storage** | `$0.00` (Supabase Free) | `$0.00` | `$25/mo` (Supabase Pro) if DB >400 MB, Storage >800 MB, Egress >4 GB, or managed daily backups required. |
| **Automation & Rendering** | `$0.00` (GitHub Actions Free) | `$0.00` | `$0` if repo is public, or `~$0.008/min` overage / `$6.60/mo` VPS only if private quota >2,000 min/mo or cron jitter is unacceptable. |
| **AI Processing** | `$0.00` (Gemini API Free Tier) | `$0.00` | `~$1–$3/mo` (Gemini Paid Tier) if RPD limits hit or private employer data requires non-training privacy terms. |
| **Instagram API & Telegram** | `$0.00` | `$0.00` | `$0.00` |
| **Custom Domain (Optional)** | `$0.00` (`*.vercel.app` during MVP) | `~$1.50/mo` (`~Rp28k/mo` amortized) | Optional `.com` / `.id` domain when owner approves branding (`D-013`). |
| **Total Monthly Cost** | **`$0.00 / mo` (`Rp0`)** | **`~$1.50 / mo` (`~Rp28,000`)** | Paid services strictly `OFF` unless owner explicitly approves (`D-014`). |

---

## 3. Budget & Quota Guardrails (`D-014`)
- **Hard Spend Cap for Initial MVP:** **`$0 / month` (`Rp0`)** for cloud/API infrastructure (no credit card / no paid plans enabled without explicit owner approval).
- **Quota Warning Thresholds (Telegram Alerts via `daily-maintenance.yml`):**
  - **70% of any free quota** (e.g., `1,400` GH Actions min, `700 MB` Supabase Storage, `3.5 GB` egress, `70%` Gemini RPD) → Telegram warning.
  - **90% of any free quota** → Telegram urgent alert + automatically throttle discovery cadence (`3h → 6h`).
  - **100% / Quota Exhausted** → Pause non-essential discovery; preserve expiration checks, website readability, and incident alerts.

---

## 4. Historical Appendix — Superseded `v0.1` Paid Stack Estimate (Preserved for Reference)
*Recorded 2026-12-09 prior to owner's $0 free-tier pivot (superseded by `D-024`):*
- **v0.1 Base Self-Hosted Web (Hetzner SG `CX23` VPS + Supabase Pro + R2 Free + Gemini Paid):** `~$34.60/mo` (`~Rp713,000/mo` incl. 12% tax/FX buffer).
- **v0.1 Base Managed Web (Vercel Pro + Supabase Pro + Hetzner SG VPS + R2 Free + Gemini Paid):** `~$54.60/mo` (`~Rp1,125,000/mo` incl. 12% buffer).
- **v0.1 High Growth (Vercel Pro + Supabase Pro + DigitalOcean 4GB + Firecrawl Hobby + Gemini + Search):** `~$107.50/mo` (`~Rp2,215,000/mo` incl. 12% buffer).
