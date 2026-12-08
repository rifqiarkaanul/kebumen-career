# Documentation index

**Project:** Kebumen Career  
**Version:** 0.1 · Draft untuk Phase 00  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final. Jika konflik dengan PRD, hentikan perubahan terkait dan catat keputusan yang dibutuhkan.

## How to use
Place the contents of this package in the existing `kebumen-career/` project. Keep the PRD already in `docs/`; this package deliberately does not replace it. If its filename differs, adjust the Markdown links. Merge any existing root `AGENTS.md` or `GEMINI.md` instead of overwriting them blindly. Remove the obsolete root Claude-specific instruction file from the previous package if you installed it and have not added unrelated content to it.

| File | Purpose | Read when |
|---|---|---|
| [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md) | Product source of truth (existing) | Always |
| [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md) | Milestones, dependencies, gates | Planning |
| [PHASE_00_VALIDATION.md](PHASE_00_VALIDATION.md) | Evidence-based feasibility plan | First task |
| [TECHNICAL_ARCHITECTURE.md](TECHNICAL_ARCHITECTURE.md) | System boundaries and deployment | Architecture |
| [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) | Logical schema, access model, invariants | Database |
| [API_CONTRACTS.md](API_CONTRACTS.md) | API and event contracts | Integration |
| [AUTOMATION_WORKFLOWS.md](AUTOMATION_WORKFLOWS.md) | WF-01–12 and recovery semantics | n8n |
| [JOB_SOURCE_AND_VALIDATION.md](JOB_SOURCE_AND_VALIDATION.md) | Source policy, extraction, risk gates | Discovery |
| [CONTENT_AND_PUBLISHING.md](CONTENT_AND_PUBLISHING.md) | Instagram production and rendering | Publishing |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | UI library, tokens, components and flows | Design/frontend |
| [QA_AND_ACCEPTANCE.md](QA_AND_ACCEPTANCE.md) | Test cases and launch gates | Verification |
| [SECURITY_AND_PRIVACY.md](SECURITY_AND_PRIVACY.md) | Threats, data boundaries and controls | All layers |
| [OPERATIONS_RUNBOOK.md](OPERATIONS_RUNBOOK.md) | Deploy, monitor, recover and control costs | Operations |
| [DEVELOPMENT_WORKFLOW.md](DEVELOPMENT_WORKFLOW.md) | Repository and coding agent workflow | Every change |
| [T3_WORKFLOW.md](T3_WORKFLOW.md) | Gemini, ChatGPT/Codex session coordination and handoff | Every agent session |
| [DECISION_LOG.md](DECISION_LOG.md) | Confirmed vs proposed decisions | Changes |
| [PROGRESS_TRACKER.md](PROGRESS_TRACKER.md) | Evidence-based progress tracking | Every phase |

Root files: `AGENTS.md` and `GEMINI.md` guide agents in T3. ChatGPT/Codex should read `AGENTS.md` directly. PRD → approved decision log → phase-specific implementation notes. If sources conflict, request a product decision rather than silently overriding the PRD.

## Start here
Phase 00: prove one authorized real job can be extracted, validated, persisted, rendered and (only with permission) published on a controlled Instagram account; separately verify UI library compatibility and costs. Do not proceed to full implementation until the gate is accepted.
