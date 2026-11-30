# Inequality concepts - v0.17.0 release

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

All 141 Node tests, both bundle syntax checks, all 48 headless browser workflows and all 24 pages of the four bilingual worksheet HTML documents pass in CI run [46435489155](https://github.com/kochiuyu/secondary-mathquiz/actions/runs/46435489155). Six new integration tests cover 1,600 independent exact membership/order cases, graph semantics/coordinates, exposure, drafts/reviews, backups/papers, readiness consistency and module/default/portable/QA parity.

Actual PDFs and physical printouts, native keyboard/zoom, spoken output and independent mathematics/Traditional Chinese/classroom review remain pending. HTML geometry is not a physical-print result. Correct choices do not certify explanations. Historical reports retain their own source identities.


## Retained verification

- [Browser report](browser-inequality-concepts-run.json): A01–A48 pass, including bilingual 390px graphs, choices/reasons saved through reload, edited-review invalidation, conservative exposure, backup validation and paper/key identities.
- [Booklet report](inequality-concepts-print-layout.json): four six-page English/Traditional Chinese student/key documents, 24 pages total; all checked A4 bounds, numbering, footer clearance, graphs, notation and student/key separation pass.
- [Check summary](inequality-concepts-checks.json) and [CI provenance](inequality-concepts-ci-provenance.json).
- [First browser run](browser-inequality-concepts-first-run.json): 47 passes and one A47 timeout. The test requested two questions from a select that offers 4, 6, 8 and 12. The correction uses four questions and retains the draft/reload/review/backup assertions. The application source did not change; the corrected full run passes. [First print report](inequality-concepts-first-print-layout.json) also passed all 24 pages.

Tested source head: `2b596ad27bf2caaf63a46697132d1787d7a6325f`; tested merge: `e4c1959c0892ef4c74faee48a97ffc3904f3d243`. Application SHA-256: `814b8b5568774a3a1a9aa665d91bd03e38c8a708a8017104843198a1b91fd684`. Exact standalone solver SHA-256 remains `1becac338f69b53ea807b1180e78a599a5f4d4ed4d6bcbe852d1042c1de29ed7`. The evidence-only follow-up changes documentation/reports and preserves this tested application identity.
