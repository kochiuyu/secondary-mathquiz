# Laws of integral indices / 整數指數律

Status: source-checked plan with the standalone exact power/monomial core implemented, 1 December 2026 (Hong Kong). See the [core checkpoint and API](../../site/planning/index-core-v1.md). IX01–IX10 and IX-L1–IX-L6 remain reserved; no new learner task or lesson is connected yet. The current application remains v0.19.0: 73 curriculum families, 36 bilingual lessons, ten topics and six separate development fixtures. All 237 coverage records remain planned.

## Purpose and source boundary

Learner question: **Which index law applies, and what does the notation mean?**

學生問題：**應用哪一條指數定律？這個記法表示甚麼？**

Integer indices build on numerical powers and algebraic expressions and prepare learners for polynomial operations. This is the site's next teaching sequence, not a prescribed EDB annual order. The retained S2 route is a site proposal.

The four official URLs were reopened on 1 December. Nine relevant pages of the retained originals were rendered and visually checked, including underlining, enrichment markers, fraction bars and superscripts. Local hashes match the retained manifest; current remote bytes were not downloaded/hash-compared. See the [source-check record](../source-checks/indices-2026-12-01.json). All page numbers below are one-based.

| Original source | Unit 10 location | Check |
| --- | --- | --- |
| [2017 learning content, English](https://www.edb.gov.hk/attachment/en/curriculum-development/kla/ma/curr/jsmc2017_e.pdf) | PDF 16–17; printed 13–14 | Five positive-index laws; objective classifications. |
| [2017 learning content, Traditional Chinese](https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/ma/curr/jsmc2017_tc.pdf) | PDF 14–15; printed 11–12 | Parallel notation, terminology and classifications. |
| [2020 explanatory notes, English](https://www.edb.gov.hk/attachment/en/curriculum-development/kla/ma/curr/EN_KS3_e.pdf) | PDF 28–30; printed 23–25 | Domains, misconceptions, scientific notation and numeral-system limits. |
| [2020 explanatory notes, Traditional Chinese](https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/ma/curr/EN_KS3_tc.pdf) | PDF 22–23; printed 18–19 | Parallel explanations and exclusions. |

| Retained objective | Official classification | Planned evidence, paraphrased |
| --- | --- | --- |
| JS-10-1 | Foundation | Choose and apply a positive-index law in numerical and algebraic cases. |
| JS-10-2 | Foundation | Explain the zero/negative exponent definitions and recognise invalid zero-base cases. |
| JS-10-3 | Foundation | Apply integral-index laws with stated nonzero bases. |
| JS-10-4 | Foundation | Interpret, convert and compare scientific notation. |
| JS-10-5 | Non-foundation | Convert nonnegative integers between binary and denary in both directions. |
| JS-10-6 | Enrichment | Investigate another base, initially hexadecimal, through place value. |

The binary objective is underlined in both source languages; the other-base objective carries the double-asterisk enrichment marker. These routes must remain visibly separate from Foundation defaults. The source notes put rational indices in senior study and do not require arithmetic in non-denary bases. Avoid unnecessarily complicated manipulation. Family counts, bounds, examples and response formats below are project choices, not additional official requirements.

Exclude rational/variable exponents, logarithms, exponential equations, negative or fractional binary representations and binary/hexadecimal arithmetic from this first junior slice. Use fictional stated measurements rather than asserting current scientific facts. Exact conversions do not silently introduce a rounding or significant-figures assessment.

## Readiness proposal

The existing ledger gives all six objectives numerical powers, directed arithmetic and algebra as preparation. That is unnecessarily broad for binary place value and misses the specific fractions/reciprocal preparation for negative exponents. Coordinate the following proposed correction across objectives.json, prerequisites.json and the generated catalogue during implementation. The v0.20.0 learner checkpoint applies these site-authored edits without changing official classifications, route labels or coverage states. Readiness advice never locks access by score.

| Objective | Proposed required preparation | Helpful / inline recap |
| --- | --- | --- |
| JS-10-1 | JS-1-2, JS-2-2, JS-7-1 | Repeated factors, brackets and signed bases. |
| JS-10-2 | JS-1-6, JS-10-1 | Reciprocals, nonzero division and directed arithmetic. |
| JS-10-3 | JS-10-1, JS-10-2 | Fraction arithmetic; simplify one step at a time. |
| JS-10-4 | JS-1-6, JS-10-2 | Decimal place value; JS-3-1 only when a task explicitly asks for rounding. |
| JS-10-5 | JS-1-2 | Primary positional notation; JS-1-5 for repeated division. Algebra and negative-number arithmetic are not required for this conversion slice. |
| JS-10-6 | JS-10-5 | Compare the same place-value principle in a different base. |

## Ten reserved families

Use small, exact, non-calculator cases first. Initially bound generated numerical bases to magnitude 1–6 and generated numerical/symbolic exponents to magnitude at most 6. Permit zero only in expressly defined domain questions. Learner-input exponent literals and intermediate/result exponent components have magnitude at most 24, so a collected result such as a^24 is enterable. This corrects the original plan's input limit of six; the core's exact-arithmetic guards still apply. Contract coefficient numerators/denominators have at most 12 magnitude digits, matching the entry bound. Scientific examples initially have positive values, at most four significant digits and exponent magnitude at most 9. Binary/hexadecimal conversion initially covers 0–255. These are adjustable software/teaching bounds.

| ID | Objective / route | Original bilingual example and response |
| --- | --- | --- |
| IX01 | JS-10-1 / Foundation | EN: Which expression equals a^2 × a^3? Explain which feature allows the law. 中：哪個式子等於 a^2 × a^3？說明為何可以應用這條定律。 Stable expression choice, a^5; manual reason. Cover same base, same index, powers of powers, products and quotients. |
| IX02 | JS-10-1 / Foundation | EN: Evaluate (-2)^4 and -2^4. 中：求 (-2)^4 和 -2^4 的值。 Two exact numerical responses, 16 and -16, with bracket explanation. Include repeated-factor representations and positive-index applications; quotient examples keep a positive resulting exponent until IX03. |
| IX03 | JS-10-2 / Foundation | EN: Evaluate 5^0 and 2^-3. Is 0^0 defined here? 中：求 5^0 和 2^-3 的值。在這裏，0^0 有定義嗎？ Closed definition/domain decisions and bounded exact numerical entries, 1 and 1/8. Contrast negative exponent with a negative value; undefined is a stable choice, never a numeric sentinel. |
| IX04 | JS-10-3 / Foundation | EN: For a ≠ 0 and b ≠ 0, simplify a^-2 × b^3 / b, using positive indices. 中：已知 a ≠ 0、b ≠ 0，以正整數指數化簡 a^-2 × b^3 / b。 New form-aware monomial contract, b^2/a^2; manual law explanation. Include zero exponents, negative exponents and small rational coefficients. |
| IX05 | JS-10-4 / Foundation | EN: Write 0.0042 in scientific notation. 中：以科學記數法表示 0.0042。 Structured coefficient/exponent answer, 4.2 × 10^-3. Exact value and normalised form both matter. |
| IX06 | JS-10-4 / Foundation | EN: Write 3.6 × 10^4 as an ordinary decimal number. 中：把 3.6 × 10^4 寫成普通十進數。 Exact decimal-form entry, 36000. Include negative/zero exponents and internal/trailing zeros; the lesson must define the requested form. |
| IX07 | JS-10-4 / Foundation | EN: Fictional sensors record lengths 4.8 × 10^-3 m and 6.2 × 10^-4 m. Which is longer, and why? 中：兩個虛構感應器錄得長度 4.8 × 10^-3 米和 6.2 × 10^-4 米。哪個較長？為甚麼？ Stable comparison choice, exact comparison and a manual scale explanation. Keep units consistent. |
| IX08 | JS-10-5 / Non-foundation | EN: Convert 10110 (base 2) to denary. 中：把二進數 10110 轉為十進數。 Exact integer answer, 22; place-value working. Include zero and internal zeros. |
| IX09 | JS-10-5 / Non-foundation | EN: Convert denary 19 to binary. 中：把十進數 19 轉為二進數。 New radix-aware literal answer, 10011; division/remainder or place-value working. Include zero and boundary transitions. |
| IX10 | JS-10-6 / optional Enrichment | EN: In hexadecimal, A represents ten. What denary value does 2A represent? 中：在十六進制中，A 表示十。十六進數 2A 表示哪個十進數？ Answer 42 with place-value explanation. Also investigate denary-to-hexadecimal conversion; automatic conversion credit remains separate from manual explanation. |

Select distinct distractors after exact canonicalisation. Exposure keys include law, sign/bracket pattern, domain issue, conversion direction and place-value structure; merely renaming a number or variable is not fresh conceptual evidence. Report finite-pool exhaustion honestly. Questions, worked answers and student/key worksheets must share the same stored model and fingerprint.

## Six bilingual lessons and representations

| Lesson | Sequence and evidence |
| --- | --- |
| IX-L1: Positive-index laws / 正整數指數定律 | IX01–IX02. Start with repeated factors, then five law cards. Separate same-base reasoning from same-index reasoning; contrast a power of a power with a product of powers. Use positive p, q; require a ≠ 0 for a^p/a^q and b ≠ 0 for a^p/b^p. Keep p > q before zero/negative indices are introduced. |
| IX-L2: Zero and negative indices / 零指數與負整數指數 | IX03. A descending power table explains division by the nonzero base. State a^0 = 1 and a^-n = 1/a^n for a ≠ 0 and positive integer n. Treat 0^0 and zero to a negative exponent as undefined. |
| IX-L3: Applying integral-index laws / 應用整數指數定律 | IX04. Identify the law, combine exponents, then write the requested form. Show nonzero-domain assumptions before cancellation. A correct final expression does not certify each explanation. |
| IX-L4: Scientific notation and scale / 科學記數法與大小 | IX05–IX07. Pair a decimal place-value table with multiplication by powers of ten. Explain normalisation and compare values in the same unit. Distinguish exact conversion from rounded measurement. |
| IX-L5: Binary and denary / 二進制與十進制 | IX08–IX09. Separate Non-foundation route. Use explicitly ordered column weights 2^k, zero placeholders and both conversion methods. Label the base beside every numeral. |
| IX-L6: Another numeral system / 探索其他進制 | IX10. Optional Enrichment route after place value; extend to base 16 with the A–F legend. Conversion and investigation only, without teaching arithmetic in base 16. |

Use true superscripts, unambiguous minus signs, explicit brackets and clearly labelled base subscripts, with equivalent plain text for accessibility. Static/paper representations must carry the same information. Unrevealed question diagrams must not expose the correct option. Each lesson ends with a short transfer question and takeaway connecting notation, value and valid law conditions.

Terminology for author review: base / 底數; index or exponent / 指數; reciprocal / 倒數; scientific notation / 科學記數法; place value / 位值; binary / 二進制; denary / 十進制; hexadecimal / 十六進制. The paired examples are author drafts pending independent Traditional Chinese review.

## Answer contracts and integration gates

The existing polynomial parser accepts powers only up to 2 and has deliberate variable-denominator restrictions. Preserve its historical answer contracts and snapshots. Do not widen it silently or use numerical sampling as proof of symbolic equivalence. New contracts must declare a version and reject malformed/future versions explicitly.

| Contract | Required behaviour before learner use |
| --- | --- |
| Bounded integer-power helper | Exact rational arithmetic; clear unary-minus/bracket precedence; reject 0^0, zero negative powers and division by zero before simplification. Test limits before expanding large powers. IX03 numerical entries require the matching bounded syntax adapter; closed choices may ship first. |
| index-monomial v1 | Exact rational coefficient plus integer exponent vector over declared variables. First free-entry slice assumes every declared variable nonzero, stated in the question. Grammar permits products, quotients, parentheses and literal integer powers; no sums, functions, variable/rational exponents or executable input. Retain original domain exclusions after cancellation. Require collected positive-index form when requested: a^-2 is equivalent but wrong-form for 1/a^2; a*a^2 is not yet collected. Accept harmless factor ordering, parentheses and unary plus. |
| scientific-notation v1 | Store exact decimal mantissa and integer exponent. For the positive nonzero first slice, require 1 ≤ mantissa < 10; 42 × 10^-4 has the same value as 4.2 × 10^-3 but is not normalised. Distinguish syntax error, incorrect value and correct-value/wrong-form feedback. Structured coefficient/exponent controls need a stable serialised draft form and text fallback. Do not silently accept e-notation without declaring it. |
| decimal-form v1 | Require a finite ordinary decimal/integer literal when that form is requested. Compare exact values without floating tolerance. An equivalent fraction or power expression can receive form feedback rather than full completion credit. Preserve typed trailing zeros in the draft; do not infer significant-figure claims. |
| radix-integer v1 | Record input/output base explicitly; parse the complete literal with exact positional arithmetic. Binary permits only 0/1; hexadecimal permits 0–9/A–F with declared case policy. Reject invalid suffixes/digits instead of prefix-parsing. No signs, fractions or 0b/0x prefixes in the first slice. Accept leading zeros unless fixed width is explicitly asked. Retain the learner's original string. Never send a binary answer such as 101 to a decimal-number checker. |

Retain input limits of 160 characters, 80 tokens and depth 12, plus explicit literal/exponent/rational magnitude guards. Check restrictions before cancellation or exponentiation. A bounded unsupported expression is not a mathematically false expression; feedback must say what syntax the task supports. Undefined results are not finite numbers and receive their own closed response where relevant.

Before exposing a new free-entry family, connect its contract to marking, original-entry preview, bilingual feedback, saved drafts, practice/check sessions, backup import/export, paper/key rendering, the default bundle and the portable bundle. Exercise reload and export/import for every new response form. Stored older attempts must retain their original contracts, seeds, choices, feedback and fingerprints.

The current topic-start handling has a Unit 4-specific non-foundation filter. Generalise the default route exclusion before adding Unit 10: unchecked non-foundation/enrichment options must exclude IX08–IX10 from defaults, topic starts, checks and papers. Explicit opt-in should include the requested route, with its classification visible. Test all entry points, not only the setup checkboxes.

## Execution and acceptance

1. **Completed here:** source check, objective/classification map, readiness proposal and reserved family/lesson brief. No application release or objective coverage change.
2. **Core implemented:** separate integer-power and index-monomial modules pass independent exact-oracle, domain/form and input-limit tests. They are not yet routed or bundled for learner use. See the core checkpoint for API, bounds and evidence.
3. **Next:** author IX01–IX04 and IX-L1–IX-L3; apply and validate the coordinated readiness changes. Cover all five laws, bracket/sign cases, zero/negative indices, all domain errors, equivalent form and wrong requested form. Positive-law/domain closed choices may precede free-entry delivery; free-entry must satisfy the full integration gate.
4. Implement scientific/decimal contracts, IX05–IX07 and IX-L4. Test normalisation boundaries, exponent zero/negative, leading/internal zeros, exact tiny values and near misses; compare independent integer-scaled values.
5. Add the explicit Non-foundation binary route and optional Enrichment hexadecimal route, IX08–IX10 and IX-L5–IX-L6. Exhaustively round-trip 0–255 with an independent place-value oracle and test every invalid digit, leading-zero policy, both directions and default exclusion.
6. Publish a bounded author-draft release only after current-source Node/bundle checks, hosted browser workflows and bilingual mobile/paper inspection. Capture current hashes and raw reports. Independently inspect every student/key page for exponent clipping, minus signs, base labels, working space and bounds. Record actual PDF/physical printing, native keyboard/zoom, spoken output and independent mathematics/Chinese/classroom review separately.

Author tests do not complete independent review or turn the 237 planned coverage records into certified coverage. Keep automatic answer credit separate from manual law explanations, place-value working and transfer reasoning.

## Scientific notation learner checkpoint

IX05–IX07 and IX-L4 are implemented as Foundation author drafts. Dual-field and declared single-line input share the same bounded exact version-1 contract; equal values in a different form receive separate feedback. The lesson compares fictional lengths in one unit and does not infer significant figures. Binary and hexadecimal remain forthcoming, separate routes. [Release record](../../site/planning/release-scientific-notation-v1.md).
