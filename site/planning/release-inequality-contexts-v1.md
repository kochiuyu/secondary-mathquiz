# Contextual inequalities — v0.19.0 release

Implements step 4 of the [Unit 14 plan](../../planning/topics/inequalities.md), 1 December 2026 (Hong Kong). All eight planned families and four bilingual lessons are implemented as author drafts. All 237 coverage records remain planned.

| Family | Objective | Bounded response |
| --- | --- | --- |
| LI07 | JS-14-4 | Select the direct translation of a stated quantity, unit and strict/inclusive limit before solving or exploiting the whole-number restriction. Stable choice IDs; model explanation manual. |
| LI08 | JS-14-4 | Find a maximum feasible/minimum sufficient nonnegative whole count. Existing exact final-number contract; original-model and adjacent-count justification manual. |

## Models and exact count decisions

Three fictional models use base + rate × n for budgets/added packs, and base − rate × n for remaining stock. Initial budget rates are 1–8 divided by 1 or 2; stock/card rates are positive even integers 2–8 so all stated card quantities stay integral. Positive initial stocks/fees are 1–12; remaining-stock starts at 12 × rate + 8. Typical real count boundaries are 0–10 plus 0 or 1/2; some minimum-target models start above the target and have an exact negative boundary, giving zero new packs. Strict maximum models with an initially zero boundary use 1/2 instead to keep the first authored slice feasible.

Signed rational floor and ceiling use BigInt arithmetic, not truncation or nearest rounding. For n < r, the maximum is ceil(r)−1; for n ≤ r, floor(r); for n > r, the minimum is floor(r)+1; for n ≥ r, ceil(r). Apply the nonnegative domain: minima below zero become zero, while negative maxima yield an empty feasible domain. The generic helper detects empty maxima; generated learner questions deliberately have feasible answers.

Every generated model verifies its limiting count in the original constraint, then verifies the adjacent count fails that constraint or the stated domain. Independent tests separately enumerate counts in the original rational model; they do not call production extremum logic as their oracle. Monotonic fixed rates support the limiting decision after the model is justified. A real-ray answer and an integer-domain decision are distinct contracts.

For LI07, the prompt explicitly requests direct wording-to-model translation. In an integer domain, strict and inclusive forms can occasionally permit the same counts; this does not turn the task into a general equivalence-selection question. Numeric renaming does not create fresh conceptual evidence; the fourth lesson conservatively records general model/method exposure.

## Teaching and retained work

LI-L4 includes readiness, quantity/unit/domain definitions, direct model translation, signed integer-boundary decisions, already-satisfied targets, zero/empty distinctions, neighbor checks, an accessible comparison table and a four-lesson takeaway. Separate concept, solving and contextual practice/check/paper actions stay available, with an additional all-eight-family unit check. No score gate is added.

LI07 reuses the choice contract and LI08 the exact final-number contract. Draft selections/counts and written reasons persist in the existing response schema. Editing either clears self-review. Backups/papers validate deterministic family/version/seed snapshots. Automatic choice/count credit does not certify the manually reviewed model, units or justification. No continuous-ray drawing is silently used as a count answer.

## Verification

All 154 Node tests and both bundle syntax checks pass in CI. Six new integration tests check 2,000 independent original-model enumerations, 8,407 signed floor/ceiling pairs plus large-integer cases, strict integer limits, fractional/negative boundaries, valid zero and empty helper outcomes, choice identity, final counts, manual review invalidation, backups/papers, conservative exposure and module/default/portable/QA parity.

All 52 browser workflows, including A51/A52, and all 32 pages of four bilingual eight-page worksheet HTML documents pass in [CI run 46534347084](https://github.com/kochiuyu/secondary-mathquiz/actions/runs/46534347084). The sample paper covers all three model kinds, four solved relation signs, fractional boundaries, strict integer limits and a valid zero count. Earlier reports retain their historical source identities.

The application contains 73 curriculum families and 36 bilingual lessons across ten topics. Actual PDF/physical printing, native keyboard/zoom, spoken output and independent mathematics/Traditional Chinese/classroom review remain pending. HTML measurements do not certify a physical printout, and published author drafts do not certify curriculum coverage.


## Retained evidence

- [Browser workflows](browser-inequality-contexts-run.json): A01–A52 pass; A51 covers the bilingual 390px lesson/table, model/count drafts through language/reload, manual review invalidation, exposure and backups. A52 covers contextual paper snapshots, bilingual student/key identities and eight-family unit review.
- [Booklet measurements](inequality-contexts-print-layout.json): four eight-page context documents, 32 pages total; A4 bounds, footer clearance, numbering, six working lines, native notation and student/key separation pass.
- [Node TAP report](inequality-contexts-tests.txt), [check summary](inequality-contexts-checks.json) and [CI/source provenance](inequality-contexts-ci-provenance.json).

Tested source head: `8147fe79aa0bba8127c1b91be06a9e947635e4f6`; tested merge: `3a3fd88d1e2819cb32d2d24a67de96ee68d525dc`. Application SHA-256: `6b18b2ce68a3c9cb3db8eb841278f691813ff5cfb1f9a257a11bfbf38160520c`. The real-inequality core retains SHA-256 `1becac338f69b53ea807b1180e78a599a5f4d4ed4d6bcbe852d1042c1de29ed7`. The evidence-only follow-up changes documentation/reports and preserves the tested application.
