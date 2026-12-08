# Phase 00 — Authorized Local Job Source Inventory (`P00-02`)

**Project:** Kebumen Career  
**Date Verified:** 2026-12-09 (Asia/Jakarta)  
**Method:** Web research + polite read-only HTTP `GET` & `robots.txt` probes (`User-Agent: KebumenCareerBot-Phase00-Check/0.1`, no login bypass, no WAF circumvention)  
**Policy Reference:** [JOB_SOURCE_AND_VALIDATION.md](../../JOB_SOURCE_AND_VALIDATION.md)

---

## 1. Candidate Source Registry

| Source ID | Source Name & Owner | Base URL | Collection Method | Live Probe Result (2026-12-09) | `robots.txt` / Access Evidence | Permission Status | Kebumen Coverage & Volume Assessment |
|---|---|---|---|---|---|---|---|
| `SRC-001` | **Ayo Kerjo / E-Makaryo** (Disnakertrans Prov. Jawa Tengah) | `https://bursakerja.jatengprov.go.id/` | Polite HTTP GET + HTML parser (SSR) | `HTTP 200` on `/` (143 KB), `/depan/lowongan` (53 KB, 30 listings), `/depan/detail_loker/...` (25 KB). Filter `kota=3305` (Kab. Kebumen) returned **0 active listings** on probe date. | `robots.txt` `HTTP 200`: `User-agent: * Allow: /`, `Sitemap: .../sitemap.xml`. | `proposed` (verify Terms / attribution & outreach to Disnakertrans Jateng) | Official provincial portal covering Kab. Kebumen (BPS code `3305`). Clean SSR HTML (title, company, education, category, city, deadline, description). Low/variable Kebumen volume on any given day; strict geography filter required because provincial feed includes Semarang, etc. |
| `SRC-002` | **Karirhub / SIAPkerja** (Kementerian Ketenagakerjaan RI) | `https://karirhub.kemnaker.go.id/` | Polite HTTP / headless public page fetch (public routes only; never `/api/` or `/auth/`) | `robots.txt` `HTTP 200`; `/sitemap.xml` `HTTP 200`; `/lowongan-dalam-negeri` `HTTP 200` (177 KB). Search verified real Kebumen listings (e.g., Operator Produksi at PT Mitra Prasmitha Selaras Sempor Kebumen, Store Crew Kebumen, Universitas Muhammadiyah Gombong, Bank BUMN Kebumen). | `robots.txt` `HTTP 200`: Explicitly labeled `SEO & AI AGENT READINESS`, `User-agent: * Allow: /` (also explicitly allows Googlebot, GPTBot, etc.). **Disallows:** `/api/`, `/auth/`, `/login`, `/register`, `/admin/`, `/dashboard/`, `/private/`, `/internal/`. | `proposed` (must respect `Disallow: /api/` and verify ToS for link-out attribution) | National official Kemnaker portal with active Kebumen placements across manufacturing (Sempor), retail, finance, and higher education (Gombong). Applying directs seekers to official Karirhub URL. Strongest automated candidate for steady Kebumen volume. |
| `SRC-003` | **Bursa Kerja Kabupaten Kebumen** (Disnaker Kebumen) | `https://bursakerja.kebumenkab.go.id/v3/` | Polite HTTP GET (pending working listing URL) | `/` redirects to `/v3/` (`HTTP 200`, 71 KB, `<title>Bursa Kerja \| Kabupaten Kebumen</title>`). However, `/v3/index.php/LowonganController` returned **`HTTP 404`**. | `robots.txt` `HTTP 404` (no robots file). | `proposed` (broken listing route; requires manual URL verification + Disnaker Kebumen coordination) | Primary municipal portal, but listing route is currently broken (404) and template contains default demo HTML artifacts. Direct coordination with Disnaker Kebumen strongly recommended. |
| `SRC-004` | **Website Resmi Disnaker Kebumen** (DINNAKERKUMKMP Kebumen) | `https://disnaker.kebumenkab.go.id/` | **Blocked** (do not bypass) | `/` and `/robots.txt` both returned **`HTTP 403 Forbidden`** (nginx). | Access denied to automated bot user-agent. | `blocked` (never bypass 403/WAF; require formal partnership/feed) | Official local agency site. Must remain `blocked` for automated crawling unless explicit access/RSS/partnership is granted by Disnaker Kebumen. |
| `SRC-005` | **RS PKU Muhammadiyah Gombong** (Official Employer Career Page) | `https://rs.pkugombong.com/` | Polite HTTP GET on confirmed career page | `pkugombong.com` redirects to `rs.pkugombong.com`; `robots.txt` `HTTP 200` (`User-agent: * Disallow:`). Old path `/karir-rekrutmen/` returned **`HTTP 404`**. | `robots.txt` allows crawling; active career URL path needs confirmation. | `proposed` (locate current career URL + verify attribution permission) | Major local healthcare employer in Gombong, Kebumen. Low frequency (periodic recruitment waves), high trust. |
| `SRC-006` | **Universitas Putra Bangsa Kebumen** (Official Employer) | `https://universitasputrabangsa.ac.id/` | Sitemap/RSS + polite HTTP GET | `robots.txt` `HTTP 200` (`User-agent: * Disallow:`, Yoast `sitemap_index.xml`). | `robots.txt` allows crawling; WordPress/Yoast sitemap available. | `proposed` (verify career/pengumuman feed + attribution) | Local university in Kebumen. Periodic lecturer/staff openings; high trust, low frequency. |
| `SRC-007` | **Direct Employer Submissions** (`/submit-job` & official recruitment email) | Kebumen Career Website (`/submit-job`) | First-party form with explicit accuracy attestation & publication consent | N/A (to be built in Phase 02/04) | First-party explicit consent & attestation captured at submission time. | `approved` (by design once consent text is reviewed) | **Highest-value local channel for UMKM, cafes, retail, clinics, schools, and local BKK SMK in Kebumen** that do not maintain career websites. |
| `SRC-008` | **Gated Social Media (Instagram/Facebook/WhatsApp groups)** | Various | **PROHIBITED for scraping** | Not probed (policy-excluded). | Requires login or violates platform ToS. | `blocked` (never scrape; only onboard via official employer submission or written partner agreement) | High local volume in Kebumen, but cannot be scraped automatically. Convert local posters/admins into voluntary submission partners instead. |

---

## 2. Live Sample Record Observed (Non-Kebumen Control Sample)

To verify real HTML structure on `SRC-001` (`bursakerja.jatengprov.go.id`), one public detail page was inspected on `2026-12-09`:
- **URL:** `https://bursakerja.jatengprov.go.id/depan/detail_loker/M2I4MmI4ZmYwNDg0ZmY4OWYzNDUwZDVlN2E0NzkzMjEyZmVlNTNjYjgxMjcyZTI3MTg2MGZkYTdhYzQwOTE0ZA--`
- **Observed Fields:**
  - Title: `Admin Produksi`
  - Company: `PT. JOHNS GLOVE FACTORY`
  - Education: `SLTA / SMK / Sederajat`
  - Category: `ADMINISTRASI BISNIS`
  - Location: `KOTA SEMARANG` *(outside Kabupaten Kebumen → Layer 2 Geographic Validation MUST reject)*
  - Deadline: `16 Desember 2026`
  - Description: `Dibutuhkan Admin Produksi, berpengalaman sebagai admin lebih diutamakan`
  - JSON-LD `JobPosting`: Not present (`False`).
- **Implication:** Proves that `SRC-001` provides clean, parseable SSR HTML without needing Firecrawl, AND demonstrates why strict Kebumen geographic filtering (26 kecamatan + Kabupaten Kebumen verification) is essential.

---

## 3. Volume & Coverage Risk Assessment

1. **Automated-only volume risk is HIGH:** Kebumen is a regency-level market where many UMKM, cafes, clinics, and retail employers post jobs on Instagram/WhatsApp/BKK SMK rather than structured corporate ATS portals.
2. **Expected daily yield from automated web sources alone:** Likely **0–3 valid new Kebumen jobs/day** initially (heavily dependent on Karirhub Kemnaker + E-Makaryo + periodic local hospital/campus/BUMN openings).
3. **Alignment with PRD slot rule:** Because Kebumen Career's non-negotiable rule is **"skip slot if no eligible job; never fabricate filler content"**, low initial volume does not break the architecture, **provided** the owner accepts that some 07:00/17:00 slots will legitimately skip until employer submissions (`SRC-007`) and local partnerships (Disnaker Kebumen, BKK SMK, RSUD/PKU, local employers) ramp up.
4. **Action required to pass `P00-02` fully:**
   - Verify a live Kebumen-located job sample on `SRC-002` (Karirhub public listing page) or an approved local employer page.
   - Owner reviews & approves initial source allowlist (`SRC-001`, `SRC-002`, and outreach list for `SRC-003`–`SRC-007`).
