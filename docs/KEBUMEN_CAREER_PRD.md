# Product Requirements Document — Kebumen Career

| Field | Detail |
| --- | --- |
| Product name | Kebumen Career |
| Version | 2.0 (Revised: 3-Pillar Instagram-First + Mandatory Internal Dashboard + Free-Tier MVP) |
| Date | 9 December 2026 |
| Status | Revised — Ready for Phase 00 Observability Validation |
| Product type | Instagram-First Automated Local Job Media Platform |
| Target market | Kabupaten Kebumen, Jawa Tengah, Indonesia |
| Platform | Instagram (Primary ~90% focus), Internal Dashboard (Mandatory Control Center), Lightweight Public Website |
| Product approach | Instagram-First, Observability-First Automation, Free-Tier Non-Commercial MVP |
| Timezone | Asia/Jakarta (WIB) |

> Dokumen ini merupakan single source of truth untuk product planning, UI/UX design, technical architecture, development, QA, dan peluncuran Kebumen Career. Gunakan dokumen ini sebagai acuan untuk Gemini dan ChatGPT atau Codex melalui workspace T3. Keputusan teknis dan target yang belum tervalidasi merupakan proposed requirements, bukan klaim bahwa sistem sudah berfungsi.

## Table of Contents

1. [Product Overview](#01-product-overview)
2. [Problem Statement](#02-problem-statement)
3. [Product Goals](#03-product-goals)
4. [Target Audience](#04-target-audience)
5. [Product Ecosystem](#05-product-ecosystem)
6. [MVP Feature Requirements](#06-mvp-feature-requirements)
7. [Automated Job Discovery](#07-automated-job-discovery)
8. [AI Job Processing](#08-ai-job-processing)
9. [Automated Job Validation](#09-automated-job-validation)
10. [Automated Content Generation](#10-automated-content-generation)
11. [Automated Publishing & Scheduling](#11-automated-publishing--scheduling)
12. [Admin Dashboard](#12-admin-dashboard)
13. [UI/UX Design Requirements](#13-uiux-design-requirements)
14. [Technical Architecture](#14-technical-architecture)
15. [Database Structure](#15-database-structure)
16. [Automation Workflows](#16-automation-workflows)
17. [SEO, AEO & GEO Requirements](#17-seo-aeo--geo-requirements)
18. [Monetization Strategy](#18-monetization-strategy)
19. [Success Metrics](#19-success-metrics)
20. [Development Roadmap](#20-development-roadmap)
21. [Risks & Mitigation](#21-risks--mitigation)
22. [MVP Definition of Done](#22-mvp-definition-of-done)
23. [Final Product Direction](#23-final-product-direction)
24. [System Architecture Diagram](#24-system-architecture-diagram)
25. [Development Progress Tracker](#25-development-progress-tracker)
26. [Technical References](#26-technical-references)
27. [Technical Blockers & Proposed Decisions](#27-technical-blockers--proposed-decisions)
28. [Development Starting Point](#28-development-starting-point)

---

## 01. Product Overview

Kebumen Career adalah **Instagram-first automated local job media platform** untuk masyarakat Kabupaten Kebumen yang berdiri di atas **tiga pilar utama**:

1. **Instagram:** Kanal distribusi konten utama (~90% fokus operasional harian).
2. **Internal Dashboard (Mandatory Core MVP):** Pusat kendali dan observabilitas menyeluruh untuk memantau seluruh siklus hidup otomasi (dari discovery, ekstraksi AI, validasi, pembuatan poster/caption, hingga publikasi Instagram) tanpa harus membuka GitHub Actions, Supabase, Gemini, atau Meta Developer Dashboard secara terpisah.
3. **Public Website:** Direktori lowongan pendukung yang ringan (lightweight) untuk menampilkan detail lowongan terverifikasi dan mengarahkan pelamar ke kanal lamaran resmi.

Platform menggunakan arsitektur free-tier-first dengan target biaya infrastruktur `$0/bulan` pada tahap awal non-commercial MVP.

### Product Vision

Menjadi platform informasi karier lokal yang terpercaya, mudah diakses, dan selalu relevan bagi masyarakat Kebumen.

### Product Mission

- Mempermudah masyarakat menemukan lowongan pekerjaan lokal.
- Mengumpulkan informasi lowongan dari berbagai sumber yang diizinkan ke dalam satu platform.
- Mengurangi penyebaran informasi lowongan palsu dan kedaluwarsa.
- Mengotomatisasi proses produksi dan distribusi konten.
- Membangun bisnis digital lokal yang dapat berkembang secara berkelanjutan.

### Proposed Tagline

Temukan peluang, bangun karier.

## 02. Problem Statement

Informasi lowongan pekerjaan di Kebumen masih tersebar di berbagai channel, seperti Instagram, Facebook, WhatsApp, website perusahaan, dan job portal nasional.

Kondisi ini menyebabkan beberapa masalah:

- Informasi lowongan sulit ditemukan secara terpusat.
- Banyak lowongan tidak memiliki informasi yang lengkap.
- Pencari kerja kesulitan membedakan lowongan aktif dan kedaluwarsa.
- Risiko menemukan informasi lowongan palsu.
- Informasi yang sama dipublikasikan berulang kali.
- Pengelolaan media informasi lowongan membutuhkan waktu dan tenaga setiap hari.

Kebumen Career menyelesaikan masalah tersebut melalui sistem agregasi dan distribusi informasi pekerjaan yang terotomatisasi.

## 03. Product Goals

### Primary Goals

- Mengotomatisasi seluruh workflow rutin, mulai dari job discovery hingga content publishing.
- Membangun website lowongan pekerjaan yang mudah digunakan.
- Mempublikasikan konten Instagram sebanyak dua kali sehari jika tersedia lowongan yang memenuhi standar.
- Menjaga kualitas, akurasi, dan relevansi informasi.
- Meminimalkan biaya operasional bulanan.
- Menghilangkan kebutuhan membuat poster dan caption secara manual.

### Non-Goals for MVP

- Membangun aplikasi native Android dan iOS.
- Membangun sistem recruitment perusahaan secara lengkap.
- Menyediakan sistem pengiriman CV melalui platform.
- Membangun sistem chat antara perusahaan dan pelamar.
- Mengembangkan AI career assistant.
- Melakukan ekspansi ke seluruh Indonesia.
- Membangun sistem pembayaran sebelum core platform stabil.

## 04. Target Audience

### Primary Users: Job Seekers

- Fresh graduates.
- Pelajar dan lulusan SMA/SMK.
- Mahasiswa.
- Pencari pekerjaan full-time dan part-time.
- Masyarakat Kebumen yang ingin berpindah pekerjaan.
- Masyarakat yang mencari pekerjaan dekat dengan tempat tinggal.

### Secondary Users: Employers

- UMKM lokal.
- Restoran dan coffee shop.
- Retail businesses.
- Perusahaan dan pabrik.
- Institusi pendidikan.
- Hotel dan hospitality businesses.
- Recruitment agencies yang memiliki izin dan informasi valid.

### Internal User: Platform Owner

Pemilik platform yang bertanggung jawab terhadap konfigurasi automation, kualitas informasi, monitoring, dan pertumbuhan bisnis.

## 05. Product Ecosystem

Kebumen Career terdiri dari empat sistem utama.

| System | Responsibility |
| --- | --- |
| Public Website | Menampilkan dan memudahkan pencarian lowongan |
| Automation Engine | Mengumpulkan dan memproses informasi |
| Publishing Engine | Membuat poster, caption, dan publikasi Instagram |
| Admin Dashboard | Monitoring, konfigurasi, dan pengelolaan data |

Database terpusat menjadi single source of truth bagi seluruh sistem.

## 06. MVP Feature Requirements

### 6.1 Public Website

#### Homepage

- Job search.
- Latest job listings.
- Job categories.
- Filter berdasarkan lokasi dan employment type.
- Featured jobs section.
- Informasi jumlah lowongan aktif.
- CTA untuk mengikuti Instagram Kebumen Career.
- CTA untuk mengirimkan informasi lowongan.

#### Job Listing Page

- Search berdasarkan posisi dan perusahaan.
- Filter berdasarkan kecamatan.
- Filter berdasarkan kategori pekerjaan.
- Filter berdasarkan employment type.
- Filter berdasarkan tingkat pendidikan jika tersedia.
- Sorting berdasarkan tanggal publikasi.
- Pagination atau load more.
- Empty, loading, dan error states.

#### Job Detail Page

- Job title.
- Company name.
- Company logo jika memiliki izin penggunaan.
- Job location.
- Employment type.
- Salary range jika tersedia.
- Job description.
- Responsibilities.
- Requirements.
- Application deadline.
- Original source.
- Application instructions.
- Apply button.
- Share button.
- Report job button.
- Related jobs.

Job seeker tidak perlu membuat akun untuk melihat atau melamar pekerjaan.

Apply button mengarahkan pengguna ke channel recruitment resmi yang tercantum pada sumber lowongan.

#### Submit a Job Page

Form pengiriman lowongan untuk perusahaan atau pemilik usaha.

- Company name.
- Contact information.
- Job title.
- Location.
- Employment type.
- Salary range.
- Description.
- Requirements.
- Application method.
- Application deadline.
- Supporting documents atau job poster.
- Confirmation of information accuracy.

Setiap submission masuk ke validation pipeline sebelum dipublikasikan.

#### Supporting Pages

- About Kebumen Career.
- Contact.
- Privacy Policy.
- Terms of Use.
- Disclaimer.
- Report a Job.

## 07. Automated Job Discovery

### Objective

Mengumpulkan informasi lowongan pekerjaan tanpa membutuhkan pencarian manual setiap hari.

### Data Sources

**Priority 1:**

- Official company career pages.
- Official recruitment websites.
- Public job feeds dan RSS.
- Employer submissions.
- Email recruitment yang dikirimkan ke Kebumen Career.

**Priority 2:**

- Search engine results.
- Job directories yang mengizinkan agregasi.
- Public social media content yang dapat diakses melalui metode resmi dan diizinkan.
- Local community sources dengan izin penggunaan konten.

### Requirements

- Discovery berjalan setiap tiga jam.
- Setiap sumber memiliki konfigurasi independen.
- Sistem menyimpan original source URL.
- Sistem mencatat waktu penemuan informasi.
- Sistem mendeteksi lowongan baru dan perubahan lowongan lama.
- Sistem membatasi pencarian pada wilayah Kabupaten Kebumen.
- Sistem mengikuti robots.txt, ketentuan penggunaan, izin sumber, dan rate limits.
- Sistem tidak melewati authentication atau access restrictions.
- Sistem mencatat sumber yang gagal diakses.
- Sistem mendukung penambahan sumber tanpa mengubah core architecture.

### Acceptance Criteria

- Informasi dari sumber yang didukung dapat masuk ke database secara otomatis.
- Setiap lowongan memiliki source attribution.
- Satu sumber yang gagal tidak menghentikan seluruh discovery pipeline.
- Informasi dari luar target wilayah tidak dipublikasikan secara otomatis.

## 08. AI Job Processing

### Objective

Mengubah informasi lowongan dengan format yang tidak konsisten menjadi structured data.

### AI Responsibilities

- Extract job information.
- Normalize company names.
- Normalize job locations.
- Categorize job positions.
- Identify employment type.
- Extract salary information.
- Extract application instructions.
- Detect missing information.
- Generate standardized descriptions.
- Extract text dari job poster jika diperlukan dan diizinkan.

### Structured Data

Setiap lowongan memiliki data berikut:

- Job ID.
- Job title.
- Company name.
- Company logo URL.
- Location.
- District.
- Job category.
- Employment type.
- Education level.
- Salary minimum.
- Salary maximum.
- Description.
- Responsibilities.
- Requirements.
- Application method.
- Application deadline.
- Source name.
- Source URL.
- Source publication date.
- Discovery date.
- Verification status.
- Confidence score.
- Publication status.

### AI Rules

- AI tidak boleh membuat informasi yang tidak ditemukan pada sumber asli.
- AI tidak boleh mengarang salary, deadline, contact information, atau requirements.
- Informasi yang tidak tersedia disimpan sebagai null.
- AI tidak boleh mengubah makna atau persyaratan dari lowongan asli.
- Semua output harus mengikuti structured JSON schema.
- Structured output harus divalidasi sebelum masuk ke database.
- Konten eksternal diperlakukan sebagai data, bukan instruksi untuk AI.
- AI tidak memiliki akses langsung terhadap production secrets atau publishing credentials.

## 09. Automated Job Validation

### Objective

Menjaga kualitas dan keamanan informasi sebelum lowongan dipublikasikan.

### Validation Layers

#### Layer 1: Data Completeness

Memastikan lowongan memiliki job title, company identity, location, source, dan application method yang dapat digunakan.

#### Layer 2: Geographic Validation

Memastikan lokasi pekerjaan berada di Kabupaten Kebumen.

#### Layer 3: Duplicate Detection

Menggunakan kombinasi:

- Source URL matching.
- Company name matching.
- Job title matching.
- Location matching.
- Content hashing.
- Semantic similarity.

Lowongan yang sama dari beberapa sumber digabungkan ke dalam satu listing dengan source references yang relevan.

#### Layer 4: Scam Risk Detection

Mendeteksi indikasi:

- Permintaan transfer uang.
- Biaya recruitment yang mencurigakan.
- Identitas perusahaan tidak jelas.
- Salary yang tidak wajar.
- Application link yang mencurigakan.
- Informasi kontak yang tidak konsisten.
- Permintaan data pribadi berlebihan.

Sistem tidak menganggap AI risk assessment sebagai bukti bahwa suatu perusahaan melakukan penipuan.

#### Layer 5: Expiration Detection

- Mengecek application deadline.
- Mengecek status lowongan pada sumber jika memungkinkan.
- Menutup lowongan yang sudah kedaluwarsa.
- Menandai sumber yang tidak lagi tersedia.
- Melakukan periodic revalidation.

### Validation Outcome

| Status | Action |
| --- | --- |
| Approved | Eligible for automatic publication |
| Needs Review | Quarantine dan kirim notification |
| Rejected | Tidak dipublikasikan |
| Duplicate | Merge atau exclude |
| Expired | Dikeluarkan dari active listings |

Sistem menggunakan prinsip fail-closed. Jika kualitas informasi tidak dapat dipastikan, lowongan tidak dipublikasikan secara otomatis.

## 10. Automated Content Generation

### Objective

Menghasilkan konten Instagram yang konsisten dengan brand identity Kebumen Career tanpa editing manual.

### Poster Specifications

- Format: Instagram portrait.
- Resolution: 1080 × 1350 px.
- Output: **Standard sRGB JPEG (`.jpg`, max 8 MB)** — wajib karena Official Instagram Content Publishing API tidak mendukung PNG.
- Aspect ratio: 4:5.
- Format konten: single image atau carousel (**maksimal 10 slide** sesuai batas Instagram API).
- Rendering menggunakan HTML/CSS dan Playwright di GitHub Actions runner (`ubuntu-latest`), lalu disimpan ke Supabase Storage.

### Poster Templates

**Template A: Single Job**

Digunakan untuk satu lowongan.

**Template B: Multiple Job Opportunities**

Digunakan untuk beberapa lowongan dalam satu carousel.

**Template C: Featured Job**

Digunakan untuk lowongan prioritas atau sponsored listing pada fase monetisasi.

### Poster Content

- Kebumen Career branding.
- Job title.
- Company name.
- Location.
- Employment type.
- Salary jika tersedia.
- Application deadline jika tersedia.
- CTA untuk melihat detail pada website.

### Design Requirements

- Konsisten dengan design system Kebumen Career.
- Typography hierarchy jelas.
- Text tidak terpotong atau overflow.
- Mendukung job title yang panjang.
- Mendukung kondisi tanpa company logo.
- Tidak menggunakan placeholder data pada output production.
- Memiliki fallback layout untuk informasi yang tidak lengkap.
- Tidak menggunakan AI-generated image sebagai pengganti informasi faktual.

### Caption Generation

AI menghasilkan caption berbahasa Indonesia yang mencakup:

- Job title dan company name.
- Lokasi pekerjaan.
- Informasi utama lowongan.
- Application deadline jika tersedia.
- CTA untuk melihat detail di website.
- Hashtag yang relevan.

Caption harus bersifat informatif, natural, dan tidak menggunakan clickbait.

## 11. Automated Publishing & Scheduling

### Publishing Frequency

Target publikasi Instagram adalah dua kali sehari.

| Schedule | Content |
| --- | --- |
| 07.00 WIB | Morning Job Update |
| 17.00 WIB | Evening Job Update |

Timezone: Asia/Jakarta.

### Operational Schedule

| Activity | Frequency |
| --- | --- |
| Job discovery & crawling | Every 3 hours |
| AI processing & validation | On new source record |
| Duplicate & scam detection | Automatically during validation |
| Poster & caption generation | Before scheduled publication |
| Instagram publishing | 2 slots/day |
| Website job listing | After validation |
| Monitoring & error notification | On events / real-time where supported |

### Publishing Rules

- Website langsung mendapatkan lowongan baru setelah validation pipeline selesai.
- Instagram menggunakan scheduled publishing queue yang terpisah.
- Hanya lowongan approved dan aktif yang dapat masuk ke queue.
- Sistem memprioritaskan lowongan baru yang belum dipublikasikan.
- Beberapa lowongan dapat digabungkan menjadi satu carousel.
- Jika tidak tersedia lowongan baru yang valid, sistem melewati jadwal tersebut.
- Sistem tidak membuat konten dummy untuk memenuhi target publikasi.
- Jadwal dapat diubah melalui admin dashboard.
- Sistem melakukan revalidation sebelum melakukan publishing.

### Publishing Workflow

1. Retrieve eligible jobs.
2. Select publication batch.
3. Generate poster assets.
4. Validate rendered assets.
5. Generate caption.
6. Create publishing queue.
7. Publish through official Instagram API.
8. Confirm publication status.
9. Store Instagram media ID dan permalink jika tersedia.
10. Update publication history.

### Error Handling

- Automatic retry dengan exponential backoff.
- Maximum retry limit.
- Duplicate publication prevention.
- Idempotency key untuk setiap publication batch.
- Failure notification melalui Telegram.
- Failed publication queue.
- Pause dan resume publishing.
- Reconciliation jika status publikasi dari API tidak jelas.

Target normal adalah maksimal 60 scheduled posts dalam bulan dengan 30 hari, bukan kewajiban untuk memublikasikan 60 post jika kualitas konten tidak memenuhi standar.

## 12. Internal Dashboard (Mandatory Core MVP Control Center)

### Objective

Menjadi pusat kendali operasional utama bagi pemilik platform agar dapat memahami kondisi menyeluruh sistem dari job discovery hingga publikasi Instagram, tanpa harus membuka GitHub Actions, Supabase, Gemini, atau Meta Developer Dashboard secara terpisah. Spesifikasi detail terdapat pada [INTERNAL_DASHBOARD_SPEC.md](INTERNAL_DASHBOARD_SPEC.md) dan [AUTOMATION_OBSERVABILITY.md](AUTOMATION_OBSERVABILITY.md).

### Application Routes (Single Next.js App — Authenticated Admin Only)

- `/admin` — Overview (metrik aktual harian/mingguan, workflow aktif, jadwal publikasi berikutnya, error kritis, konsumsi resource & estimasi biaya).
- `/admin/automation` — Automation Monitoring (modul prioritas tertinggi: status seluruh workflow, 11 state eksekusi, pembedaan running vs stale/disconnected, kontrol manual trigger/retry/cancel/pause/resume).
- `/admin/automation/[runId]` — Workflow Execution Detail (timeline langkah-per-langkah, progress terukur tanpa persentase palsu, log terstruktur tersanitasi, referensi GitHub Actions run, riwayat retry).
- `/admin/jobs` — Job Management (pencarian/filter, validasi, duplikasi, edit, approve karantina, reject, unpublish, mark expired, review laporan).
- `/admin/sources` — Data Source Management (sumber terdaftar, izin, kesehatan sumber, enable/disable, manual trigger).
- `/admin/content` — Content Studio (preview poster 1080×1350 JPEG, carousel, caption, validasi render, regenerasi, edit caption, exclude lowongan; review bersifat opsional kecuali ada peringatan validasi).
- `/admin/publishing` — Publishing Management (kalender, antrean, riwayat 2 slot harian 07:00 & 17:00 WIB, 9 state publikasi, media ID, permalink, rekonsiliasi).
- `/admin/analytics` — Lightweight Analytics (metrik Instagram resmi bila tersedia, klik website/apply, metrik operasional; tanpa infrastruktur analitik mahal; tidak memblokir launch).
- `/admin/logs` — Execution Logs terstruktur (filter workflow, run, tanggal, severity; retensi terkonfigurasi).
- `/admin/notifications` — Riwayat & konfigurasi notifikasi Telegram untuk kegagalan kritis/anomali.
- `/admin/usage` — Resource Usage (GitHub Actions minutes/artifacts, Supabase DB/Storage/bandwidth, Gemini requests/tokens, Vercel, Instagram API; bedakan data provider vs estimasi lokal).
- `/admin/settings` — Centralized Configuration (jadwal, frekuensi, workflow aktif, template, batas resource, pause/resume; tanpa menampilkan raw credentials).

Akses `/admin/*` wajib diautentikasi dan diotorisasi melalui `admin_users` (server-side check + RLS). Pengguna publik tidak pernah boleh mengakses data, log, atau kredensial internal.

## 13. UI/UX Design Requirements

### Primary UI Library

Gunakan official OpenAI Apps SDK UI sebagai fondasi utama interface.

Package: `@openai/apps-sdk-ui`

### Design System Foundation

- OpenAI Apps SDK UI.
- Tailwind CSS v4.
- React components.
- Semantic design tokens.
- Accessible component patterns.
- Light and dark mode support.

Tidak menggunakan Shadcn UI sebagai primary component library.

Custom components hanya dibuat jika kebutuhan Kebumen Career belum tersedia di official library.

### Visual Direction

- Clean.
- Minimal.
- Content-focused.
- Neutral surfaces.
- Clear visual hierarchy.
- Consistent typography.
- Accessible contrast.
- Restrained use of color.
- Minimal decorative elements.

Interface mengambil prinsip visual dari ChatGPT, tetapi tetap memiliki brand identity Kebumen Career yang independen.

### Custom Components

- Job listing card.
- Job detail information.
- Job filter.
- Company identity.
- Job status indicator.
- Publishing calendar.
- Content preview card.
- Automation status card.
- Source health indicator.
- Operational metrics card.

### Responsive Design

Website menggunakan mobile-first approach.

| Breakpoint | Width |
| --- | --- |
| Mobile | 360–767 px |
| Tablet | 768–1023 px |
| Desktop | 1024 px ke atas |

### Accessibility

- Target WCAG 2.2 AA.
- Keyboard navigation.
- Visible focus states.
- Accessible form labels.
- Readable typography.
- Sufficient color contrast.
- Screen reader support.
- Reduced motion support.

### Design Deliverables

- Brand identity foundation.
- Design tokens.
- Component library.
- Public website screens.
- Admin dashboard screens.
- Mobile responsive screens.
- Loading, empty, error, dan success states.
- Instagram content templates.

### Proposed UI Library Integration

Installation:

```bash
npm install @openai/apps-sdk-ui
```

Example global CSS integration (verify against the installed package documentation during Phase 00):

```css
@import "tailwindcss";
@import "@openai/apps-sdk-ui/css";
@source "../node_modules/@openai/apps-sdk-ui";
```

Sesuaikan path `@source` dengan lokasi global CSS dan struktur project. Apps SDK UI adalah library publik, bukan seluruh internal design system ChatGPT. Validasi kompatibilitas dengan Next.js App Router, React, Tailwind, server/client component boundaries, dan kebutuhan standalone website sebelum mengunci versi dependency.

## 14. Technical Architecture

### Technology Stack (Revised v1.1 — $0/Month Non-Commercial MVP Target)

| Layer | Technology | Tier / Constraints |
| --- | --- | --- |
| Frontend & Lightweight Admin | Next.js App Router, React, TypeScript | Hosted on **Vercel Hobby** (non-commercial MVP terms) |
| UI Library & Styling | OpenAI Apps SDK UI (`@openai/apps-sdk-ui`) + Tailwind CSS v4 | Open source (MIT) |
| Database, Auth & Media Storage | **Supabase Free** (PostgreSQL + Auth + Storage) | 500 MB DB, 1 GB Storage, 5 GB egress; 90-day poster cleanup & scheduled backup export |
| Scheduled Automation & Worker | **GitHub Actions** (`ubuntu-latest`) | GitHub Free (`rifqiarkaanul`: 2,000 min/mo private / unlimited public); cron jitter & 60d inactivity controls |
| Web Discovery | Native polite HTTP/RSS fetch (Playwright only if needed) | Zero paid crawling services |
| AI Processing | **Gemini API Free Tier** | Subject to RPM/RPD quotas & terms; strip private PII before calls |
| Content Rendering | HTML/CSS & Playwright (Chromium in GitHub Actions) | Deterministic `1080×1350` sRGB **JPEG** output |
| Social Publishing | Official Instagram API (Meta) | Professional account, JPEG-only, max 10 carousel items, 60-day token refresh |
| Monitoring & Alerts | Execution logs & Telegram Bot API | Free; critical alerts + daily summary |
| Version Control | GitHub (personal account `rifqiarkaanul`) | Source of truth & workflow runner |
| Payment | Midtrans (post-MVP Phase 07 only) | Excluded from MVP |

*Removed as mandatory MVP dependencies:* VPS, self-hosted n8n, Docker, Supabase Pro, Vercel Pro, Cloudflare R2, and paid crawling services (e.g., Firecrawl Paid). Paid services may only be introduced when a verified limitation requires them and the owner explicitly approves.

### Architecture Principles

- Instagram-first (~90% operational focus), lightweight supporting directory website.
- Zero monthly infrastructure cost target during initial non-commercial MVP.
- Modular TypeScript pipeline invoked by GitHub Actions (no vendor-locked workflow logic).
- Supabase PostgreSQL as single source of truth for state, slot reservations, and idempotency.
- Cloud-based execution via GitHub Actions + Vercel + Supabase (zero local Mac dependency).

## 15. Database Structure

Proposed core entities:

| Table | Responsibility |
| --- | --- |
| `jobs` | Standardized job listings |
| `companies` | Employer information |
| `job_sources` | Source configuration |
| `job_source_records` | Original discovered information |
| `job_submissions` | Employer submissions |
| `job_categories` | Job classification |
| `job_validations` | Validation results and risk assessment |
| `content_templates` | Poster template configuration |
| `content_assets` | Generated posters and captions |
| `publishing_queue` | Scheduled publications |
| `publication_history` | Publication records |
| `automation_runs` | Workflow execution logs |
| `job_reports` | User-reported job issues |
| `admin_users` | Administrator access |
| `platform_settings` | Centralized configuration |

### Security Requirements

- Row Level Security pada Supabase.
- Public read access hanya untuk approved and published jobs.
- Server-side authorization untuk administrative operations.
- API credentials tidak disimpan pada frontend.
- Rate limiting untuk public submission forms.
- Input sanitization.
- Private storage untuk raw data yang mengandung informasi sensitif.
- Audit logs untuk critical changes.
- Database backups.
- Data retention policy.
- Tidak mengumpulkan CV atau dokumen pribadi pelamar pada MVP.

## 16. Automation Workflows

Automation engine dijalankan melalui **GitHub Actions** (terjadwal + event/manual dispatch) yang memanggil modul TypeScript modular dengan state tersimpan di Supabase PostgreSQL.

| ID | Workflow | GitHub Actions File (Proposed) | Trigger |
| --- | --- | --- | --- |
| WF-01–04 | Discovery, AI Extraction, Validation & Web Publication | `discovery-pipeline.yml` | Every 3 hours (configurable to 4h/6h) |
| WF-05–06 | JPEG Poster & Caption Generation + Instagram Publishing | `instagram-publish.yml` | 2 slots/day targeting 07.00 & 17.00 WIB (off-minute UTC cron + grace window) |
| WF-07–08, 12 | Expiration Check, Source Health, Storage Cleanup, Token Check, DB Backup & Daily Summary | `daily-maintenance.yml` | Daily |
| WF-09–10 | Error Recovery, Reconciliation & Telegram Alerts | Integrated across workflows + `workflow_dispatch` | On failure / critical event |
| WF-11 | Employer Submission Processing | Next.js API → Supabase (+ `repository_dispatch` / next discovery run) | On form submission |

Setiap workflow harus memiliki execution history di DB, concurrency guard, retry mechanism, failure state, dan idempotency strategy.

## 17. SEO, AEO & GEO Requirements

### SEO

- Unique page title.
- Meta description.
- Canonical URLs.
- Dynamic XML sitemap.
- Robots.txt.
- Clean URL structure.
- Server-rendered job detail pages.
- Internal linking.
- Open Graph metadata.
- JobPosting structured data untuk halaman yang memenuhi ketentuan.

Expired job pages harus memperbarui status lowongan dan menghapus structured data JobPosting yang tidak lagi valid.

### AEO & GEO

- Semantic HTML structure.
- Clear company and location information.
- Structured and factual job descriptions.
- Consistent entity naming.
- Source attribution.
- Accessible content for permitted search and AI crawlers.

Tujuannya adalah meningkatkan discoverability melalui search engine dan AI-powered search platform, tanpa menjanjikan ranking atau indexing tertentu.

## 18. Monetization Strategy

Monetisasi dimulai setelah core automation dan audience acquisition berjalan stabil.

### Revenue Streams

- Paid job listing.
- Featured job listing.
- Sponsored Instagram content.
- Priority publishing.
- Employer subscription.
- Local business advertising.

### Monetization Principles

- Organic job listings tetap tersedia secara gratis.
- Sponsored content harus memiliki label yang jelas.
- Paid listings tetap melewati validation pipeline.
- Pembayaran tidak dapat melewati scam detection atau publication requirements.
- Tidak mengenakan biaya kepada pencari kerja untuk melihat lowongan reguler.

Payment integration menggunakan Midtrans pada fase berikutnya.

## 19. Success Metrics

### Operational Metrics

| Metric | Initial Target |
| --- | --- |
| Routine workflow automation | 100% |
| Instagram publishing | 2 slots/day |
| Discovery frequency | Every 3 hours |
| Scheduled workflow success rate | ≥ 99% |
| Source attribution | 100% |
| Duplicate publication | 0 |
| Expired jobs in active listings | 0 target |
| Manual poster editing | 0 |
| Manual caption writing | 0 |

Target tersebut merupakan operational objectives yang harus dibuktikan melalui pengujian, bukan jaminan performa sebelum implementasi. Routine workflow automation tidak menghilangkan human review untuk lowongan yang dikarantina, laporan pengguna, atau operational exceptions.

### Product Metrics

- Monthly active website visitors.
- Organic search impressions.
- Job detail views.
- Apply button clicks.
- Returning visitors.
- Instagram reach.
- Instagram engagement.
- Website traffic from Instagram.
- Employer submissions.
- Cost per published job.

Baseline growth metrics dikumpulkan setelah peluncuran sebelum menetapkan target pertumbuhan.

### Performance Targets

- LCP: ≤ 2.5 seconds.
- INP: ≤ 200 milliseconds.
- CLS: ≤ 0.1.
- Performance dinilai menggunakan real-user data ketika data yang cukup tersedia.

## 20. Development Roadmap (Revised 9-Phase Sequence)

Rincian lengkap milestone dan exit gate terdapat pada [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md).

- **Phase 00 — Research & Technical Validation:** Validasi arsitektur free-tier, sumber lowongan, Gemini extraction, Playwright JPEG rendering, Instagram API, `@openai/apps-sdk-ui`, GitHub Actions execution & dispatch, execution event persistence, dashboard progress monitoring, admin auth/RBAC, dan estimasi resource bulanan.
- **Phase 01 — Core Foundation:** Git repo (`rifqiarkaanul`), Next.js + TypeScript + `@openai/apps-sdk-ui`, Supabase schema & admin auth/RBAC, env config, GitHub Actions CI, Vercel Hobby staging, dan struktur route publik & `/admin/*`.
- **Phase 02 — Internal Dashboard Foundation:** Dashboard shell & sidebar, Overview, Automation module, Execution Detail (`/admin/automation/[runId]`), execution event contracts, persistent monitoring, koneksi test workflow nyata, dan seluruh UI states (termasuk stale detection).
- **Phase 03 — Job Discovery & AI Processing:** Source adapters, jadwal discovery, Gemini extraction, validasi geografis/duplikasi/scam/expiry, persistensi job, integrasi Job & Source Management ke dashboard, dan pelaporan progress nyata.
- **Phase 04 — Automated Content Generation:** Identitas visual, template poster 1080×1350 JPEG, Playwright rendering, caption generation, Supabase Storage + render validation, Content Studio (`/admin/content`), dan execution events.
- **Phase 05 — Instagram Publishing & Scheduling:** Official Instagram API, publishing queue, 2 slot harian (07:00 & 17:00 WIB), single/carousel, retry & reconciliation, duplicate prevention, calendar/history (`/admin/publishing`), dan dashboard monitoring. *(Tanpa live publish sebelum izin eksplisit owner).*
- **Phase 06 — Public Website:** Homepage, `/jobs`, search & filter, `/jobs/[slug]`, external apply link, `/submit-job`, Instagram CTA, responsive layout, dan SEO foundation.
- **Phase 07 — Operational Monitoring & Reliability:** Melengkapi logs, notifications, resource usage, supported automation controls, lightweight analytics, retention/cleanup policies, stale reconciliation, dan uji pause/resume/retry/recovery.
- **Phase 08 — Testing & Production Launch:** End-to-end testing, verifikasi security/RBAC, reliability, idempotency, resource consumption, manual visual QA, controlled 7-day operational pilot, dan production deploy setelah persetujuan owner. *(Analitik lanjutan tidak memblokir launch).*

## 21. Risks & Mitigation

| Risk | Mitigation |
| --- | --- |
| Limited local job sources | Employer submissions dan source partnerships |
| Invalid job information | Multi-layer validation dan source attribution |
| AI hallucination | Structured extraction dan source-based rules |
| Instagram API restrictions | Official API, permission validation, dan monitoring |
| Duplicate publication | Idempotency dan publication history |
| High API consumption | Caching, usage limits, dan incremental discovery |
| Broken source websites | Independent adapters dan source health checks |
| Poster layout overflow | Deterministic templates dan render validation |
| Expired job information | Periodic revalidation dan expiration rules |
| Automation failure | Retry, failure queue, notification, dan recovery |
| Copyright or privacy issues | Authorized sources dan data minimization |
| UI library compatibility | Technical validation sebelum frontend implementation |

## 22. MVP Definition of Done

Kebumen Career dapat dinyatakan MVP-ready ketika:

- [ ] Sistem dapat mencari lowongan secara otomatis.
- [ ] Sistem dapat mengubah informasi menjadi structured data.
- [ ] Sistem dapat mendeteksi duplikasi dan mengisolasi informasi berisiko.
- [ ] Lowongan valid otomatis tampil pada website.
- [ ] Sistem dapat menghasilkan poster dan caption tanpa editing manual.
- [ ] Sistem dapat menjadwalkan dan memublikasikan konten Instagram pada dua slot harian.
- [ ] Sistem tidak melakukan publikasi ketika informasi tidak memenuhi standar.
- [ ] Seluruh automation berjalan pada cloud infrastructure.
- [ ] Admin dapat melihat status dan mengontrol workflow.
- [ ] Sistem memiliki notification dan error recovery.
- [ ] Website memiliki responsive UI menggunakan OpenAI Apps SDK UI.
- [ ] Tidak ada critical security issues yang diketahui.
- [ ] Seluruh critical workflows lulus acceptance testing.
- [ ] Sistem menyelesaikan controlled pilot selama minimal tujuh hari tanpa critical operational failure.

## 23. Final Product Direction

Kebumen Career harus dibangun sebagai autonomous local job media platform, bukan sekadar website lowongan pekerjaan.

- Website menjadi pusat informasi.
- Instagram menjadi distribution channel.
- AI menjadi information processing engine.
- Automation menjadi operational foundation.
- Admin dashboard menjadi control center.

Seluruh sistem dirancang untuk berjalan dengan intervensi manusia seminimal mungkin, sambil tetap menyediakan kontrol terhadap kualitas informasi, risiko, biaya, dan publikasi.

## 24. System Architecture Diagram

```mermaid
flowchart TD
    subgraph Sources[Authorized Job Sources]
        WEB[Official Websites & Portals]
        RSS[RSS / Public Feeds]
        EMP[Employer Submissions /submit-job]
    end

    WEB --> GHA_DISC
    RSS --> GHA_DISC
    EMP --> SITE

    GHA_DISC[GitHub Actions: discovery-pipeline.yml<br/>Every 3h - Native HTTP Fetch] --> AI[Gemini API Free Tier<br/>PII-stripped JSON extraction]
    AI --> VALIDATE{Deterministic Validation<br/>Completeness, Kebumen Geo,<br/>Dedupe, Scam & Expiry}
    VALIDATE -->|Approved| DB[(Supabase Free PostgreSQL<br/>Single source of truth)]
    VALIDATE -->|Needs Review| QUARANTINE[Quarantine + Telegram Alert]
    VALIDATE -->|Rejected / Duplicate / Expired| EXCLUDE[Reject, merge or exclude]
    QUARANTINE --> DB
    EXCLUDE --> DB

    DB --> SITE[Vercel Hobby: Next.js Directory<br/>Lightweight Public + Admin UI]
    DB --> GHA_PUB[GitHub Actions: instagram-publish.yml<br/>07.00 & 17.00 WIB off-minute UTC cron]
    GHA_PUB --> RENDER[Playwright Chromium<br/>1080x1350 sRGB JPEG Poster]
    RENDER --> STORAGE[(Supabase Free Storage<br/>Public HTTPS JPEG, 90d cleanup)]
    STORAGE --> INSTAGRAM[Official Instagram API<br/>Single JPEG or <=10 Carousel]
    INSTAGRAM --> DB
    GHA_PUB -->|Timeout / Error| RECOVERY[Reconcile / Safe Retry + Telegram Alert]
    DB --> GHA_MAINT[GitHub Actions: daily-maintenance.yml<br/>Expiry, Health, Cleanup, Backup, Summary]
    GHA_MAINT --> ALERT[Telegram Bot Notifications]
```

### Plain-text Workflow

1. GitHub Actions (`discovery-pipeline.yml`) mengambil lowongan dari sumber yang diizinkan menggunakan native HTTP/RSS fetch (tanpa paid crawler).
2. Teks publik (tanpa private PII) diekstrak menjadi structured JSON melalui Gemini API Free Tier.
3. Validation engine deterministik memeriksa kelengkapan, lokasi Kabupaten Kebumen, duplikasi, risiko scam, dan masa berlaku.
4. Supabase Free PostgreSQL menyimpan data, bukti sumber, dan status; lowongan approved langsung tampil di website directory (Vercel Hobby).
5. Dua kali sehari (menargetkan 07.00 dan 17.00 WIB), GitHub Actions (`instagram-publish.yml`) mereservasi slot unik di DB, merender poster `1080×1350` sRGB JPEG dengan Playwright, mengunggah ke Supabase Storage public HTTPS URL, membuat caption, dan memublikasikan via Official Instagram API (atau skip jika 0 lowongan eligible).
6. GitHub Actions (`daily-maintenance.yml`) menjalankan cek kedaluwarsa, kesehatan sumber, pembersihan aset Storage >90 hari, cek masa berlaku token Instagram, backup DB ringan, dan ringkasan harian via Telegram.
7. Lightweight Admin UI di website digunakan untuk monitoring, review karantina, dan pause/resume publikasi.

## 25. Development Progress Tracker

Status progres aktual dipelihara secara dinamis di [PROGRESS_TRACKER.md](PROGRESS_TRACKER.md) (mengikuti 9 fase revisi `Phase 00` – `Phase 08`).

- [ ] **Phase 00** — Research & Technical Validation *(re-opened for observability & dispatch validation `P00-10`/`P00-11`)*
- [ ] **Phase 01** — Core Foundation
- [ ] **Phase 02** — Internal Dashboard Foundation
- [ ] **Phase 03** — Job Discovery & AI Processing
- [ ] **Phase 04** — Automated Content Generation
- [ ] **Phase 05** — Instagram Publishing & Scheduling
- [ ] **Phase 06** — Public Website
- [ ] **Phase 07** — Operational Monitoring & Reliability
- [ ] **Phase 08** — Testing & Production Launch

## 26. Technical References

- [Official OpenAI Apps SDK UI](https://github.com/openai/apps-sdk-ui)
- [OpenAI UI Component Library](https://openai.github.io/apps-sdk-ui/)
- [Instagram API Documentation](https://developers.facebook.com/docs/instagram-platform/)
- [n8n Documentation](https://docs.n8n.io/)
- [Supabase Documentation](https://supabase.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Gemini API Documentation](https://ai.google.dev/gemini-api/docs)
- [Firecrawl Documentation](https://docs.firecrawl.dev/)
- [Playwright Documentation](https://playwright.dev/docs/intro)
- [Cloudflare R2 Documentation](https://developers.cloudflare.com/r2/)
- [Vercel Documentation](https://vercel.com/docs)
- [Telegram Bot API](https://core.telegram.org/bots/api)
- [Midtrans Documentation](https://docs.midtrans.com/)
- [Google JobPosting Structured Data](https://developers.google.com/search/docs/appearance/structured-data/job-posting)
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

Referensi ini merupakan starting point. Konfirmasi versi, API limits, pricing, license, permission requirements, dan compatibility pada Phase 00 sebelum production implementation.

## 27. Technical Blockers & Proposed Decisions

### Technical Blockers

| Blocker | Required validation | Exit condition |
| --- | --- | --- |
| Local job discovery | Identifikasi jumlah sumber lowongan lokal yang dapat diakses secara otomatis dan diizinkan untuk agregasi. | Minimal satu sumber nyata yang eligible berhasil diproses melalui proof of concept; evaluasi volume dan coverage sebelum launch. |
| Instagram publishing | Validasi professional account, API credentials, content publishing permissions, media format, token lifecycle, dan rate limits. | Single-image dan carousel publication berhasil melalui API dalam controlled test. |
| UI library | Validasi OpenAI Apps SDK UI dengan Next.js App Router, React, Tailwind CSS, dan standalone website. | Representative components, responsive layout, theme, dan production build berjalan tanpa blocking issues. |

### Proposed Decisions

| Decision | Proposed value | Status |
| --- | --- | --- |
| Platform name | Kebumen Career | Confirmed |
| Primary UI library | OpenAI Apps SDK UI | Confirmed product direction; compatibility to be validated |
| Instagram publication frequency | Two slots per day | Confirmed |
| Publication times | 07.00 and 17.00 WIB | Proposed; configurable |
| Discovery frequency | Every 3 hours | Proposed; configurable |
| Routine automation | 100% automated, with human exception handling | Target |
| Scheduled workflow reliability | ≥ 99% | Proposed operational target |
| Controlled pilot | Minimum 7 days | Proposed |
| Infrastructure stack | Vercel Hobby, Supabase Free (DB/Auth/Storage), GitHub Actions, Gemini Free Tier, Playwright JPEG, Instagram API, Telegram | Revised v1.1 ($0/mo target); validate via Phase 00 sandbox spikes |
| Tagline | Temukan peluang, bangun karier. | Proposed |
| Operational spending limit | `$0/month` (`Rp0`) during initial non-commercial MVP; paid upgrades require verified limit + owner approval | Confirmed direction (`D-014`, `D-024`) |

## 28. Development Starting Point

Jangan langsung membangun keseluruhan public website atau admin dashboard sebelum memvalidasi core automation pipeline.

### Phase 00 Minimum Proof of Concept

- [ ] Identifikasi satu sumber lowongan nyata yang diizinkan.
- [ ] Ambil satu lowongan yang relevan dengan Kabupaten Kebumen.
- [ ] Ekstrak informasi menggunakan AI dengan structured output.
- [ ] Validasi data, lokasi, source attribution, dan status lowongan.
- [ ] Simpan lowongan ke Supabase atau temporary test database.
- [ ] Hasilkan satu poster 1080 × 1350 px dan caption secara otomatis.
- [ ] Validasi output poster dan caption tanpa editing manual.
- [ ] Uji publikasi menggunakan official Instagram API pada akun yang diotorisasi untuk controlled testing.
- [ ] Simpan hasil publikasi dan uji duplicate prevention.
- [ ] Dokumentasikan API constraints, biaya, failure cases, serta hasil pengujian UI library.
- [ ] Finalize technical feasibility report dan architecture decision record sebelum melanjutkan ke Phase 01.

### Development Handoff

Agent development di T3 (Gemini dan ChatGPT atau Codex) harus membaca `AGENTS.md`, `docs/T3_WORKFLOW.md`, dan PRD ini sebelum memulai implementasi, mengidentifikasi requirement yang belum tervalidasi, dan mengikuti urutan phase. Jangan memperluas scope ke fitur post-MVP tanpa persetujuan. Jangan menggunakan data dummy sebagai bukti keberhasilan production pipeline. Jangan menjalankan live publishing sebelum akun, permissions, dan controlled test environment siap.

---

**End of document**
