# Linear inequalities in one unknown / 一元一次不等式

Status: steps 1 and 2 implemented as an author-draft candidate, 30 November 2026 (Hong Kong). LI01-LI04 and LI-L1/LI-L2 are available in v0.17.0 (69 curriculum families, 34 bilingual lessons, ten topics). LI05-LI08 and LI-L3/LI-L4 remain reserved. The standalone exact inequality contract is not yet connected to learner marking. All 237 objective records remain planned.

## Purpose and source boundary

Learner question: **Which values are allowed, and is the boundary included?**

學習問題：**哪些數值符合條件？臨界值本身是否包括在內？**

The official links below were reopened on 29 November. The relevant pages of the retained originals were also rendered and visually checked for symbols, underlining and exclusions. Retained-copy hashes and review details are in [the source record](../source-checks/inequalities-2026-11-29.json). Page locators below are one-based PDF pages, followed by printed pages.

| Original source | Unit 14 location | Review |
| --- | --- | --- |
| [2017 learning content, English](https://www.edb.gov.hk/attachment/en/curriculum-development/kla/ma/curr/jsmc2017_e.pdf) | PDF 20-21; printed 17-18 | Objective rows, four relations, number-line requirement and operation properties. |
| [2017 learning content, Traditional Chinese](https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/ma/curr/jsmc2017_tc.pdf) | PDF 17-19; printed 14-16 | Parallel rows, terminology, symbols and Foundation classification. |
| [2020 explanatory notes, English](https://www.edb.gov.hk/attachment/en/curriculum-development/kla/ma/curr/EN_KS3_e.pdf) | PDF 37-38; printed 32-33 | Meaning, elementary reasoning and exclusions. |
| [2020 explanatory notes, Traditional Chinese](https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/ma/curr/EN_KS3_tc.pdf) | PDF 30-31; printed 26-27 | Parallel treatment, contextual language and exclusions. |

The source scope is single inequalities in one unknown: interpreting relations, representing allowed values on a number line, using order properties, solving and applying them. Multiplying/dividing by a negative reverses direction. Compound inequalities joined by logical **and/or** belong to later senior study. Formal terminology for sets, transitivity and symmetry is not required here. The proposed examples, software limits and family split below are project choices.

| Retained objective | Classification | Planned evidence |
| --- | --- | --- |
| JS-14-1 | Foundation | Interpret phrases, endpoint inclusion, direction and candidate values. |
| JS-14-2 | Foundation | Judge an order inference or transformation and explain its conditions. |
| JS-14-3 | Foundation | Solve a single inequality and represent its allowed values. |
| JS-14-4 | Foundation | Define a quantity, model a constraint and interpret a feasible result. |

Exclude compound/chained answer forms, unions, two-unknown inequalities, quadratic/rational inequalities, unknown-sign variable divisors, absolute-value inequalities and formal interval notation in the first slice. These implementation boundaries do not imply that every mathematically valid expression outside them is false. Keep the source's order-property examples with two premises distinct from teaching a compound inequality as an answer.

## Readiness and route

The retained ledger proposes S3 and requires JS-8-1 plus JS-2-2 even for the introductory concept. These are site-authored choices. Understanding a comparison should not depend on already solving a general equation. Retain the S3 proposal; offer an earlier readiness path without a score lock.

During implementation, coordinate the following proposed readiness correction across objectives.json, prerequisites.json and the generated catalogue. Preserve official wording, classifications, route labels and all coverage states. This planning change does not edit those files.

| Objective | Proposed required preparation | Helpful / inline recap |
| --- | --- | --- |
| JS-14-1 | JS-2-1; JS-7-1 | Fractions/decimals and interpreting an unknown; equation comparison can help. |
| JS-14-2 | JS-2-1; JS-2-2; JS-14-1 | Compare order-preserving operations with familiar equality operations. |
| JS-14-3 | JS-8-1; JS-2-2; JS-14-1; JS-14-2 | Fraction arithmetic, distributivity and collecting linear terms; supply the needed recap. |
| JS-14-4 | JS-7-1; JS-8-2; JS-14-3 | Units, nonnegative counts and choosing a minimum/maximum feasible whole count. |

Explain that an inequality normally permits many values. Use examples between labelled integer ticks as well as large allowed values, so a finite screen window is not mistaken for the whole answer. Do not require learners to use the formal term “solution set”.

## Eight proposed question families

All eight are Foundation authoring proposals. Numeric changes do not create additional families. Initial rational coefficients should have numerator magnitude at most 12 and denominator at most 6; final boundaries should have numerator magnitude at most 60 and denominator at most 12. Reduce these bounds when notation becomes crowded. Bound intermediate arithmetic too.

| Family | Objective | Task and original bilingual example | Response / guard |
| --- | --- | --- | --- |
| LI01 | JS-14-1 | Translate a stated quantity and a phrase. **EN:** A real number x is at least -2. Which relation describes it? **中：** 實數 x 至少為 -2，應用哪個不等式表示？ | Stable relation choices. Correct model: x >= -2. Contrast strict/inclusive and reversed direction; define the quantity and domain first. |
| LI02 | JS-14-1 | Match a single relation to an equal-scale number line, or read a labelled line. **EN:** Which line represents x < 3/2? **中：** 哪條數線表示 x < 3/2？ | Stable graph choices with equivalent text: boundary, open/filled endpoint and ray direction. An unrevealed reference diagram must not identify the correct option. |
| LI03 | JS-14-1 | Decide whether a supplied exact value is allowed. **EN:** Does x = -3/2 satisfy x >= -3/2? **中：** x = -3/2 是否符合 x >= -3/2？ | Stable Yes/No choice; exact rational comparison. Include the boundary and close values on both sides, including non-integers. Checking one value is evidence for membership only. |
| LI04 | JS-14-2 | Judge an order inference or the effect of a specified operation. **EN:** Given a > b, does multiplying both sides by -3 give -3a > -3b? **中：** 已知 a > b，兩邊同乘 -3 後，是否有 -3a > -3b？ | Stable choices and a manual reason. Cover order chains, addition/subtraction, positive and negative multiplication/division, reversal of the two sides, and insufficient sign information. Reject division by zero. Multiplication by zero does not preserve an equivalent strict comparison. |
| LI05 | JS-14-3 | Solve an affine inequality with a nonzero coefficient. **EN:** Solve -2x+1 <= 7. **中：** 解 -2x+1 <= 7。 | New exact inequality contract; answer x >= -3, with a number-line representation/review. Include all four relations, positive/negative coefficients and rational boundaries. |
| LI06 | JS-14-3 | Solve a bracketed or both-sides inequality. **EN:** Solve 2(x-1) < x+3. **中：** 解 2(x-1) < x+3。 | Exact inequality contract; answer x < 5. At most one bracket level and three linear terms per side initially. Generate a nonzero net coefficient. Collecting terms, endpoint and sign errors need separate feedback. |
| LI07 | JS-14-4 | Select a model before calculating. **EN:** A fictional activity charges a fixed HK$12 and HK$8 per item. A budget is at most HK$60. Let n be the nonnegative whole number of items. Choose the model. **中：** 某虛構活動收固定費 HK$12，每件另收 HK$8。預算最多 HK$60。設 n 為購買件數，且 n 為非負整數，選出合適模型。 | Stable model choices, e.g. 12+8n <= 60. Review the unknown, unit, direction and inclusion separately; a selected formula does not certify the learner's reasoning. |
| LI08 | JS-14-4 | Solve a stated one-constraint context and interpret a limiting feasible count. **EN:** Under that model, what is the greatest affordable whole number of items? **中：** 按上述模型，最多可購買多少件？ | Existing exact final-number contract; answer 6. Independently check that 6 is feasible and 7 is not. Include minimum-sufficient and maximum-affordable forms, strict limits and exact-threshold cases. Define the count domain in the context rather than teaching compound logical notation. |

The first procedural generators deliberately avoid zero net coefficients and infeasible count contexts. This is an initial authoring bound, not an EDB exclusion. A future task about all/no allowed real values needs an explicit representation, lesson and contract extension; never divide by a zero net coefficient or silently label such a case as an ordinary half-line.

LI08 must use exact extremum logic. For an integer count n and rational r:

| Constraint | Limiting integer before applying the context's nonnegative domain |
| --- | --- |
| n >= r | minimum ceil(r) |
| n > r | minimum floor(r)+1 |
| n <= r | maximum floor(r) |
| n < r | maximum ceil(r)-1 |

Verify the result and its adjacent count in the original contextual constraint. Apply the stated nonnegative domain and check feasibility; do not use nearest rounding. Implement mathematical floor/ceiling for negative rationals rather than truncation towards zero. For a strict bound n < 6 the greatest allowed integer is 5; for n > 6 the least is 7. Build feasible first-slice models, including zero when it is valid. An empty feasible domain must not be turned into a negative ticket/item count.

## Four bilingual lessons

Each needs a short readiness repair, motivation, full explanation, visual/text model, comparisons, takeaway, and separate practice/check actions. Preserve the current browser-local work policy.

| Lesson | Families | Question and takeaway |
| --- | --- | --- |
| LI-L1: Which values are allowed? / 哪些數值符合條件？ | LI01-LI03 | How do “at least” and “more than” differ? Read the boundary and inclusion; an inequality describes every permitted value, not one root or only the visible ticks. |
| LI-L2: When must the sign reverse? / 何時須改變不等號方向？ | LI04 | Why is multiplication by a negative different from addition? Track the operation and its sign; explain the condition before applying a rule. |
| LI-L3: Solve and show the whole answer / 解不等式，表示所有符合條件的值 | LI05-LI06 | Is finding a boundary enough? State the correct direction and strictness, then draw/read the corresponding ray. Check the original condition without mistaking sampled values for a proof. |
| LI-L4: From a limit to a decision / 從限制條件作決定 | LI07-LI08 | Does the context permit fractions, zero or only whole counts? Define the quantity, model the constraint and verify the limiting feasible choice. |

Suggested bilingual comparisons:

- at least / not less than: 至少 / 不少於; at most / not more than: 至多 / 不多於.
- greater than / less than: 大於 / 小於; greater/less than or equal to: 大於或等於 / 小於或等於.
- boundary value: 臨界值; endpoint included/excluded: 包括／不包括端點; reverse the inequality sign: 改變不等號方向.
- open/filled endpoint marker: 空心／實心端點標記; ray direction: 射線方向.
- 3 > x and x < 3 have the same meaning. Swapping sides requires changing the displayed relation; x > 3 is different.

These are authoring choices to be reviewed in natural Traditional Chinese, not word-for-word translations of interface strings.

## Exact answer contract before LI05-LI06

The existing number contract checks one scalar, the expression contract checks polynomial equality, the set contract checks a finite list, and quadratic-surd checks exact constants. None represents a ray of allowed real values. Do not treat an endpoint alone, a finite list or decimal sampling as an inequality answer.

1. Add an opt-in `linear-inequality` contract with version 1, variable `x`, domain `real`, a relation from `<`, `<=`, `>`, `>=`, and an exact rational boundary. Store the boundary as a reduced signed numerator and positive denominator using Q-compatible bounds. Reject malformed/unknown versions explicitly. Keep all existing contracts and snapshots unchanged.
2. Canonicalise a supported affine comparison `ax+b OP cx+d` by exact rational arithmetic. For A = a-c != 0, compute r = (d-b)/A and reverse OP iff A < 0. Compare the exact reduced boundary, direction and strictness. Do not compare just selected candidate values.
3. Use a bounded affine parser or validated affine AST; permit rational literals, x, sums, brackets, multiplication by known constants and division by known nonzero constants. No variable products, variable denominators, powers, roots, function calls or code evaluation. An unknown-sign multiplier cannot be treated as known positive. Handle zero denominators before arithmetic.
4. Initially bound input to 160 characters, 80 tokens and nesting/sign depth 12, and retain Q's size guards for intermediate operations. Normalise harmless Unicode relation/minus symbols. Parse exactly one relation; reject chained/compound forms and unsupported syntax with bilingual feedback, retaining the draft.
5. Define requested form structurally. For a final-answer task, `x < 3`, `(x) < 3` and `3 > x` are valid solved forms. `2x < 6` has the same allowed values but needs the requested isolation, so return wrong-form. `x <= 3` is incorrect when the endpoint is excluded. The exact decimal 1.5 can equal 3/2; a finite approximation to 1/3 cannot equal 1/3.
6. Do not represent all-real/empty outcomes as half-lines. The internal solver must detect A = 0 without division. The first learner contract is limited to a single proper ray; if a learner supplies a meaningful but unsupported all/none description, report unsupported rather than inventing a boundary. Future all/none tasks require explicit versioned support before publication.
7. Prefer an operator selector plus exact boundary field, backed by a stable text draft, with a clear label that the answer includes all x satisfying that relation. If free-form input is offered, use the same safe parser and preview. A preview shows the interpreted entry, not the solved version of an unrevealed question.
8. Connect the contract to shared marking, form-specific bilingual feedback, answer entry, session/backup validation, paper import/export, renderers, and default/portable/QA builds together. A relational answer and its explanation have separate evidence. An edited relation, boundary or reason invalidates previous self-review.

The operator/boundary UI may be implemented as structured controls while retaining a canonical string in the current response schema. Document that mapping; do not silently change old backup formats or interpret old scalar answers as inequalities.

Keep domains explicit: n < 3 and n <= 2 describe the same allowed integers but different real rays. The proposed version-1 inequality contract compares real rays only. LI08 uses a contextual final-count contract; a future discrete-inequality answer needs its own declared semantics before marking.

## Number-line and paper representation

Use a true common scale, a labelled exact rational endpoint, a visibly open/filled marker and an arrow showing that the ray continues beyond the window. Supply equivalent text stating the boundary, inclusion and direction. Include negative and fractional endpoints, endpoints between ticks, and finite viewing windows that do not accidentally resemble bounded intervals.

Selection options can show candidate answer graphs; their stable IDs and text alternatives must preserve the same mathematics. A generic reference diagram for an unrevealed solve task must not draw the correct ray before reveal. Free hand-drawn rays remain manually reviewed unless a separate, explicit structured graph-response contract is implemented and tested; pixel distance is not mathematical correctness.

Student/key pairs must share one specification fingerprint, question numbering, parameters and marks. Show only problem givens on student sheets and the completed relation/ray plus manual review criteria in the key. Keep automatic relation/value credit separate from justification and a free sketch. Check all four relation signs and endpoint styles in both languages and on printed HTML, not just browser text.

## Implementation order and acceptance

| Step | Deliverable | Evidence needed |
| --- | --- | --- |
| 1 | Bounded exact affine inequality module, parser, canonical comparison and solved-form policy; no learner questions yet. | Independent exact-oracle checks of signs, fractions, boundaries, reversal, unsupported/zero cases and resource limits; legacy marker behavior unchanged. |
| 2 | Coordinated site-authored readiness update; LI01-LI04 and LI-L1/LI-L2. | Source/classification/coverage invariants; distinct choice meanings, both endpoint styles, all operation types and no score gate. |
| 3 | Shared answer entry/snapshot integration; LI05-LI06 and LI-L3. | Versioned relation drafts, exact equality/form feedback, edited-review invalidation, backups/papers and module/portable/QA parity. |
| 4 | LI07-LI08 and LI-L4; connected topic hub, practice/check and paper actions. | Stated quantity/unit/domain, strict/inclusive limits, exact extremum/neighbor checks and separate manual modelling evidence. |
| 5 | Integrated author-draft release. | Current-source Node/syntax and browser workflows; desktop/390px bilingual math, drafts/reload/backups, manual evidence, paper identity and every new booklet page's bounds. Record actual PDF/physical printing and independent review separately. |

Independent verification must not call the production solver as its own oracle. Use separately derived rational cross-products and generator-model reconstruction; verify coefficient signs and exact thresholds. Deliberately test a near miss sharing many decimal digits with the correct boundary, reversed-direction and endpoint-only errors, zero/negative boundaries, harmless reordered sides, malformed imports, unknown versions and oversized input. Check all prior generator versions and historical paper/session fixtures.

Conceptual exposure must distinguish direction, inclusion and operation sign/type without calling new coefficients or renamed contexts a new concept. Reused/exhausted models remain practice/prior exposure. A correct first relation does not certify a written argument; assisted work and manual self-review remain separate.

Release only the bounded implementation actually checked. The proposed complete topic would add eight families and four bilingual lessons, but the current application totals remain 65/32 until that implementation exists. Coverage records remain planned until the declared independent evidence is reviewed. Actual PDF/physical printing, native keyboard/zoom, spoken output and independent mathematics/Traditional Chinese/classroom review cannot be inferred from this source-checking plan.


## Step 1 implementation - exact core

The standalone version-1 core is implemented in site/src/math/inequalities.mjs. Its 14 focused tests independently check 2,400 comparisons and 1,200 equivalent transformations, exact direction/strictness/boundaries, zero outcomes, solved-form policy, Unicode, malformed contracts and resource limits. All 135 Node tests pass in CI. The existing application's 45 browser workflows and four worksheet HTML pages also pass with its application identity unchanged. See ../../site/planning/inequality-core-v1.md for API, limits and source/CI provenance.

The module is not connected to shared marking or learner tasks/bundles. The current application remains v0.16.0 with 65 families and 32 lessons; all 237 coverage records remain planned. The readiness correction remains proposed. Next: implement the coordinated readiness change and concept/number-line families LI01-LI04 with LI-L1/LI-L2. Full contract/session/paper/build integration precedes LI05/LI06.

## Step 2 implementation - concept questions and lessons

LI01-LI04 and LI-L1/LI-L2 now implement phrase translation, accessible number-line selection, exact candidate membership and order properties with stable choice contracts and separately reviewed reasons. The Unit 14 readiness correction is coordinated across the full ledger, prerequisite edges and generated catalogue. Official wording, Foundation classifications, suggested S3 route and planned coverage states are unchanged.

The application now has 69 curriculum families and 34 bilingual lessons across ten topics. The earlier step-1 section records its historical baseline; readiness is no longer merely proposed. See ../../site/planning/release-inequality-concepts-v1.md for current bounds, evidence and limitations. Next: integrate the versioned exact inequality contract through the learner workflow before adding LI05/LI06 and LI-L3.


## Step 2 verification — 30 November 2026

LI01–LI04, LI-L1/LI-L2 and the coordinated site readiness correction are implemented in v0.17.0. All 141 Node tests, both bundle syntax checks, all 48 headless browser workflows and all 24 bilingual worksheet HTML pages pass in CI run 46435489155. See [the release record](../../site/planning/release-inequality-concepts-v1.md) for raw evidence, the corrected test setup and source identity. Counts remain 69 curriculum families and 34 bilingual lessons; all 237 coverage records remain planned. Next is step 3: full versioned inequality-answer integration before LI05/LI06 and LI-L3.


## Step 3 candidate — 1 December 2026

LI05/LI06 and LI-L3 now connect the exact version-1 real-inequality contract through shared marking, bilingual free-form entry/feedback, original-entry preview, drafts, sessions/backups, paper snapshots, manual sketch/reference rendering and all bundles. The application candidate is v0.18.0 with 71 families and 35 bilingual lessons. All 148 Node tests and both syntax checks pass locally; 50 browser workflows and 32 bilingual worksheet HTML pages await CI. See [the solving release record](../../site/planning/release-inequality-solving-v1.md). Earlier standalone-core/concept sections are historical stage records. Next: contextual LI07/LI08 and LI-L4; all 237 coverage records remain planned.


## Step 3 verification — 1 December 2026

All 148 Node tests, both syntax checks, all 50 browser workflows and all 32 pages of the four bilingual worksheet HTML documents passed in CI run 46462701267. Application SHA-256: face20839a94a07236afa9f9c8b3b9589f46d578700a42beb86cd965db2dc46d. The preceding candidate paragraph records the pre-CI stage. See [the release record](../../site/planning/release-inequality-solving-v1.md) for raw results, source identity and limits. LI07/LI08 and LI-L4 remain the next implementation step; no coverage status changed.


## Step 4 candidate — 1 December 2026

LI07/LI08 and LI-L4 now add direct contextual models, exact limiting nonnegative integer counts, original/adjacent-count verification and an eight-family unit check. All eight planned families and four lessons are implemented as author drafts; totals are 73 curriculum families and 36 bilingual lessons. All 154 Node tests and both syntax checks pass locally; 52 browser workflows and 32 bilingual worksheet HTML pages await CI. See [the context release record](../../site/planning/release-inequality-contexts-v1.md). Earlier stage descriptions are historical; all 237 coverage states remain planned.


## Step 4 and integrated release verification — 1 December 2026

All 154 Node tests, both syntax checks, all 52 browser workflows and all 32 pages of the four bilingual context worksheet HTML documents passed in CI run 46534347084. Application SHA-256: 6b18b2ce68a3c9cb3db8eb841278f691813ff5cfb1f9a257a11bfbf38160520c. The eight-family/four-lesson Unit 14 plan is implemented as author drafts; totals are 73 curriculum families and 36 bilingual lessons, with all 237 coverage states still planned. See [the release record](../../site/planning/release-inequality-contexts-v1.md) for raw evidence and limits. Earlier candidate/standalone sections retain their historical stage descriptions.
