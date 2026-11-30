# Contextual inequalities — v0.19.0 candidate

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

All 154 Node tests and both bundle syntax checks pass locally. Six new integration tests check 2,000 independent original-model enumerations, 8,407 signed floor/ceiling pairs plus large-integer cases, strict integer limits, fractional/negative boundaries, valid zero and empty helper outcomes, choice identity, final counts, manual review invalidation, backups/papers, conservative exposure and module/default/portable/QA parity.

Fifty-two browser workflows, including new A51/A52, and four bilingual eight-page worksheet HTML documents (32 pages) await CI. The sample paper covers all three model kinds, four solved relation signs, fractional boundaries, strict integer limits and a valid zero count. Preserve raw reports and CI/source identity before release. Earlier reports retain their historical source identities.

The application candidate contains 73 curriculum families and 36 bilingual lessons across ten topics. Actual PDF/physical printing, native keyboard/zoom, spoken output and independent mathematics/Traditional Chinese/classroom review remain pending. HTML measurements do not certify a physical printout, and published author drafts do not certify curriculum coverage.
