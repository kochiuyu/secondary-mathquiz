# Inequality concepts - v0.17.0 candidate

Implements step 2 of the [Unit 14 plan](../../planning/topics/inequalities.md), 30 November 2026 (Hong Kong). PR #5 is merged; its exact inequality checker remains standalone.

| Family | Objective | Bounded task and automatic/manual split |
| --- | --- | --- |
| LI01 | JS-14-1 | Real-number phrases for <, ≤, >, ≥; stable choice and manually reviewed boundary explanation. |
| LI02 | JS-14-1 | Four rays at a reduced rational boundary; open/filled endpoint, left/right direction, unbounded arrow and equivalent text. Choice checked; explanation manual. |
| LI03 | JS-14-1 | Endpoint/inside/outside candidate at an exact rational distance; exact cross-product comparison and yes/no choice. One candidate is not an equivalence proof. |
| LI04 | JS-14-2 | Common addition/subtraction 1-6, multiplication/division by nonzero integers −4 to 4, swapped sides, same-direction chains, unknown signs, zero products and undefined division by zero. Choice checked; justification manual. |

Boundaries are reduced n/d with n generated from −12 to 12 and d from 1 to 4; candidate offsets use 1/d for d from 1 to 4. Coordinates are bounded floating-point illustrations of exact rational models; answer checks never use pixels. Unknown-sign operations do not assume a positive factor. Zero multiplication loses information and division by zero is undefined. Chain choices request the strongest guaranteed comparison, avoiding an equivalence claim for the premises.

Two full English/Traditional Chinese lessons include readiness, explanations, comparisons, generated models, takeaways and separate practice/check actions. Reading records exposure, not mastery. Semantic keys prevent numeric renaming from creating independent evidence. Lesson explanations include conservative exposure for general rules. Draft choices/reasons, edited-review invalidation, backups and deterministic paper snapshots use existing contracts.

Application totals: 69 curriculum families, 34 bilingual lessons, ten topics and six separate development fixtures. The coordinated prerequisite proposal changes only site readiness; all official wording/classifications, the S3 proposal and 237 planned coverage states remain intact. Existing optional/non-foundation defaults and historical generators stay supported. LI05-LI08 are not exposed.

All 141 Node tests and both bundle syntax checks pass locally. Six new integration tests cover 1,600 independent exact membership/order cases, graph semantics/coordinates, exposure, drafts/reviews, backups/papers, readiness consistency and module/default/portable/QA parity. Local Chrome failed to launch in the managed environment. A46-A48 add bilingual mobile graph, draft/exposure and paper/key workflows; hosted A01-A48 and four six-page bilingual booklet HTML documents (24 pages total) are pending in CI.

Actual PDFs and physical printouts, native keyboard/zoom, spoken output and independent mathematics/Traditional Chinese/classroom review remain pending. HTML geometry is not a physical-print result. Correct choices do not certify explanations. Historical reports retain their own source identities.
