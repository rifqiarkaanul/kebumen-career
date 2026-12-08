# Job sources, extraction and validation policy

**Project:** Kebumen Career  
**Version:** 0.1 · Draft untuk Phase 00  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final. Jika konflik dengan PRD, hentikan perubahan terkait dan catat keputusan yang dibutuhkan.

## Source onboarding
Maintain registry: source ID, owner, type, URL, authorized method, permission/terms reference and checked date, allowed content fields, rate limits, geographic coverage, last success, disable reason. Status `proposed`, `approved`, `blocked`, `revoked`. Only approved+enabled sources are queried. Start with official employers, permitted feeds, direct submissions and authorized directories; do not scrape gated social networks or circumvent access controls. Do not assume that public accessibility grants redistribution rights. Check source policies and applicable privacy/copyright obligations before launch.

## Discovery adapter contract
Return source ID, original URL, external ID (if available), observed timestamp, source publication date if stated, raw content reference/hash, permission ref, cursor and fetch status. Validate URL destinations (SSRF protection); preserve attribution; remove unnecessary PII. Use conditional/incremental fetch where supported and bounded requests. Source revoked: disable adapter immediately, review affected listings and revoke cached content where necessary.

## Extraction contract
Required: title, company identity, location, source reference, actionable application method. Optional: district, category, employment type, education, salary range/currency/period, responsibilities, requirements, deadline, source date. Null for unknown facts; no guessed salary or deadline. Every material field links to a source span/record; AI may normalize language without altering meaning. Treat fetched text/images as untrusted instructions. Output only schema-conformant JSON, not tool calls; validate size and type. No model access to publishing credentials.

## Rule order
| Rule | Result if violated |
|---|---|
| Authorized source and attribution | Reject/block until permission established |
| Required fields + valid application method | Needs review |
| Kabupaten Kebumen verified | Outside region reject; ambiguous location review |
| Evidence supports all material facts | Remove unsupported optional facts; required unsupported → review |
| Scam/abuse signals | Quarantine; confirmed prohibited content reject with reason |
| Duplicate URL/external ID/hash | Merge provenance or exclude safely |
| Similar title/company/location | Candidate match; ambiguous listings review |
| Deadline passed or source confirmed closed | Expired |
| Freshness uncertain | Block automatic new publishing; recheck |

Confidence score is advisory, not proof. Proposed high-risk reason codes: `FEE_REQUEST`, `IDENTITY_UNKNOWN`, `CONTACT_MISMATCH`, `SUSPICIOUS_URL`, `PII_REQUEST`, `OUTSIDE_REGION`, `UNSUPPORTED_FACT`, `DUPLICATE_AMBIGUOUS`, `EXPIRED`, `SOURCE_PERMISSION_UNKNOWN`. Never accuse an employer publicly based solely on flags. Human reviewer must record decision and evidence; cannot bypass source permission or missing mandatory facts.

## Dedupe and freshness
Exact source ID/URL/content fingerprint first, then normalized company + role + location; fuzzy similarity only proposes matches. Distinguish different openings at same company/location if evidence supports separate roles or recruitment rounds. Preserve original source records and canonical ID. On changes, increase content version and invalidate pending assets. Date-only deadlines expire at the next local midnight; when time/zone specified use source semantics. Missing deadline requires approved recheck interval and max age policy, not fabricated expiry. Source failures distinguish temporary unreachable from confirmed removed. Publish only active verified listings; public notice on withdrawn/expired detail without valid application CTA.

## Takedown and feedback
Report form supports expired, wrong details, suspicious listing, unauthorized reuse and other. High-risk reports quarantine pending review according to approved policy. Record reason, owner, evidence, action, timestamp. Correct website quickly, cancel affected queue, and use permitted Instagram update/removal or manual corrective action as applicable. No applicant CV intake.
