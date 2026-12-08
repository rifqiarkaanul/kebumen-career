# Documentation Index

**Project:** Kebumen Career  
**Version:** 0.3 · Revised for 3-Pillar Direction, Mandatory Internal Dashboard & 9-Phase Roadmap  
**Date:** 9 December 2026  
**Canonical Product Reference:** [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final. Jika konflik dengan PRD, hentikan perubahan terkait dan catat keputusan yang dibutuhkan.

| File | Purpose | Read when |
|---|---|---|
| [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md) | Canonical product source of truth (v2.0) | Always |
| [INTERNAL_DASHBOARD_SPEC.md](INTERNAL_DASHBOARD_SPEC.md) | Mandatory Internal Dashboard IA, 12 screens, controls & UI states | Dashboard / Admin |
| [AUTOMATION_OBSERVABILITY.md](AUTOMATION_OBSERVABILITY.md) | Execution events, 11-state machine, heartbeats, stale reconciliation | Observability / Pipeline |
| [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md) | Revised 9-phase roadmap (`Phase 00` – `Phase 08`) & gates | Planning |
| [PHASE_00_VALIDATION.md](PHASE_00_VALIDATION.md) | Evidence-based feasibility & observability validation (`P00-01`–`P00-11`) | Phase 00 |
| [TECHNICAL_ARCHITECTURE.md](TECHNICAL_ARCHITECTURE.md) | Single Next.js app + Supabase Free + GitHub Actions topology | Architecture |
| [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) | Core + observability schema, RLS & retention policies | Database |
| [API_CONTRACTS.md](API_CONTRACTS.md) | Public, `/api/v1/admin/*`, GH Actions proxy & event contracts | Integration |
| [AUTOMATION_WORKFLOWS.md](AUTOMATION_WORKFLOWS.md) | GitHub Actions workflows, cron jitter, concurrency & recovery | Automation |
| [JOB_SOURCE_AND_VALIDATION.md](JOB_SOURCE_AND_VALIDATION.md) | Source policy, extraction, dedupe & risk gates | Discovery |
| [CONTENT_AND_PUBLISHING.md](CONTENT_AND_PUBLISHING.md) | Instagram 1080×1350 JPEG production, Content Studio & publishing | Publishing |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | `@openai/apps-sdk-ui@0.2.2`, public + desktop-first dashboard UI | Design / Frontend |
| [QA_AND_ACCEPTANCE.md](QA_AND_ACCEPTANCE.md) | Test matrix (`Q-01`–`Q-27`) & Phase 08 launch gate | Verification |
| [SECURITY_AND_PRIVACY.md](SECURITY_AND_PRIVACY.md) | Threats, admin RBAC, secret boundaries & PII redaction | All layers |
| [OPERATIONS_RUNBOOK.md](OPERATIONS_RUNBOOK.md) | Free-tier ops, stale run recovery, retention & `$0` guardrails | Operations |
| [DEVELOPMENT_WORKFLOW.md](DEVELOPMENT_WORKFLOW.md) | Repository and coding agent workflow | Every change |
| [T3_WORKFLOW.md](T3_WORKFLOW.md) | Gemini & ChatGPT/Codex session coordination and handoff | Every agent session |
| [DECISION_LOG.md](DECISION_LOG.md) | Confirmed, proposed, verified, pending, blocked & superseded decisions | Changes |
| [PROGRESS_TRACKER.md](PROGRESS_TRACKER.md) | Evidence-based 9-phase progress tracking | Every phase |

Root files: `AGENTS.md` and `GEMINI.md` guide agents in T3. Evidence lives under `docs/evidence/phase-00/`.
