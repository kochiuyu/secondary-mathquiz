# Inequality solving — v0.18.0 release

Implements step 3 of the [Unit 14 plan](../../planning/topics/inequalities.md), 1 December 2026 (Hong Kong). The preceding concept release is retained separately.

| Family | Objective | Scope |
| --- | --- | --- |
| LI05 | JS-14-3 | Solve ax+b OP d for all real x, with nonzero rational a, strict/inclusive signs and negative/zero/fractional boundaries. |
| LI06 | JS-14-3 | Expand one bracket or collect terms from both sides, then solve with a nonzero net coefficient. |

Generated boundary numerators are -9 to 9 with denominators 1 to 3. Initial nonzero coefficients use magnitude 1 to 4 with denominators 1 to 2; shifts use -4 to 4 with denominators 1 to 2. In both-sides models c=a+k for nonzero k, ensuring a-c is nonzero; the second constant is constructed exactly from the chosen boundary. Model reconstruction checks original rational arithmetic independently of the parser. All/no-value outcomes and compound inequalities remain outside these learner tasks.

LI-L3 includes readiness repair, a motivated negative-divisor example, exact fractions, bracket expansion, terms on both sides, equivalent-versus-solved form, endpoint inclusion and equal-scale unbounded rays. Reading the general method records conservative semantic exposure; changing numeric parameters does not create fresh conceptual evidence. Practice and separate checks remain distinct.

## Connected answer paths

The unchanged standalone core is now imported into shared marking. The version-1 contract declares real domain, x, relation, reduced rational boundary and solved form. Supported answers include x >= -3/2 and -3/2 <= x. Values, direction, strictness and requested form are checked exactly. Malformed/future contracts are unsupported; imported snapshots must reproduce the declared generator version.

The free-form answer field stores its complete relation in the existing response string. No backup or paper schema change is needed. Invalid/unsupported input remains a draft without a submitted attempt. Answer/reason edits clear manual self-review. Bilingual feedback is recomputed in the active language. The preview validates bounded syntax but displays the original entry, never a solved answer or an unrevealed reference ray.

Student papers give number-line drawing space and six working lines. Reference rays appear only in worked lesson disclosures, revealed solutions, completed-session review and answer keys. Typed real-inequality credit is separate from manually reviewed steps/sketches. Online drawings are kept on paper and retained separately. Keys identify the exact endpoint, open/filled style and unbounded direction using an equal scale and equivalent accessible text.

## Verification

All 148 Node tests and both bundle syntax checks pass in CI. Seven new integration tests cover 1,200 independently reconstructed generator models, exact neighboring values, negative coefficient reversal, four relations and boundary kinds, solved form, bilingual diagnostics, hostile/unsupported input, draft persistence, review invalidation, backups/papers and module/default/portable/QA parity. The unchanged core retains its prior independent 2,400-comparison and 1,200-transformation tests.

All 50 hosted browser workflows, including A49/A50, and all 32 pages of four bilingual eight-page booklet HTML documents pass in [CI run 46462701267](https://github.com/kochiuyu/secondary-mathquiz/actions/runs/46462701267). The balanced sample paper contains two of each solved relation and all three procedural shapes. Earlier concept/construction/surd reports retain their own source identities.

Application totals are 71 curriculum families and 35 bilingual lessons. All 237 coverage records remain planned. Actual PDF/physical printing, native keyboard/zoom, spoken output and independent mathematics/Traditional Chinese/classroom review remain pending. HTML geometry does not certify a physical printout; a correct relation does not verify a written argument or sketch.


## Retained evidence

- [Browser workflows](browser-inequality-solving-run.json): A01–A50 pass; A49 checks bilingual mobile teaching, original-entry preview, exact/form diagnostics, invalid draft reload, manual review invalidation, exposure and backup validation. A50 checks retained paper snapshots and bilingual student/key reveal separation.
- [Booklet measurements](inequality-solving-print-layout.json): four eight-page documents, 32 pages total. A4 bounds, footer clearance, numbering, working lines, native notation, drawing-space separation and accessible exact reference rays pass.
- [Node TAP report](inequality-solving-tests.txt), [check summary](inequality-solving-checks.json) and [CI/source provenance](inequality-solving-ci-provenance.json).

Tested source head: `cfc28f5cda7f19a4aef40f89a0909a3617bf60b3`; tested merge: `66b7d7f43d7c9cc2e3b9eca72801cc43126b614f`. Application SHA-256: `face20839a94a07236afa9f9c8b3b9589f46d578700a42beb86cd965db2dc46d`. The exact core retains SHA-256 `1becac338f69b53ea807b1180e78a599a5f4d4ed4d6bcbe852d1042c1de29ed7`. The evidence-only follow-up changes documentation/reports and preserves the tested application.
