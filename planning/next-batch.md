# Next curriculum batch: strengthen the number route

This is an implementation proposal based on the retained objective ledger in `site/curriculum/objectives.json`. It does not change any coverage status or add an official curriculum requirement. Detailed source boundaries and classifications must be checked against each retained record and explanatory-note reference before authoring a family. Independent review and current PDF/physical-print acceptance remain separate work.

The earlier four-topic pilot already connects directed numbers, expressions, equations and geometric reasoning. The next batch should supply the arithmetic preparation used by those topics, then develop percentage and proportional reasoning and estimation. Complete and publish one topic slice at a time.

| Order | Topic | Retained objectives | Reason for this order |
| --- | --- | --- | --- |
| 1 | Basic computation | JS-1-1 to JS-1-6 | Provides fraction/decimal arithmetic and powers used by the current pilot and by all three topics below. |
| 2 | Using percentages | JS-5-1, JS-5-2 | Builds on JS-1-6 and makes the original reference quantity explicit in percentage change. |
| 3 | Rates, ratios and proportions | JS-6-1, JS-6-2 | Builds on JS-1-6; distinguishes same-unit comparisons from rates with units. |
| 4 | Approximate values and numerical estimation | JS-3-1 to JS-3-4 | Builds on JS-1-6; numerical answers and explanations of strategy need different evidence. |

## First slice: basic computation

BC01–BC08 are now implemented as author drafts in v0.10.0; see `topics/basic.md` and `site/planning/release-basic-v1.md` for actual bounds and evidence. The table below retains the original proposal. Preserve the six existing development fixtures as development assets. The eight-family design below follows the six retained objective records rather than forcing every topic into the pilot's six-family size.

| Family | Objective | Proposed task and evidence | Required guard |
| --- | --- | --- | --- |
| BC01 | JS-1-1 | Divisibility by 4, 6, 8 or 9; stable selection and a separately reviewed explanation. | A test for 6 requires both 2 and 3; keep a digit-pattern test distinct from merely computing a quotient. |
| BC02 | JS-1-2 | Interpret repeated multiplication as a positive-integer power and calculate a final value. | Distinguish base and exponent. Specify the domain; no zero/negative-exponent scope is implied. Render exponents beyond a square explicitly. |
| BC03 | JS-1-3 | Recognise a prime factorisation from distinct product choices, with reasoning. | Use integers at least 2; every factor is prime and the product equals the original integer. Treat 1 separately if introduced, and never list 1 as a prime factor. Do not grade free factor strings with the one-variable expression checker. |
| BC04 | JS-1-4 | Find a greatest common divisor from a factor model. | Derive it independently by Euclid's algorithm; distinguish a common divisor from the greatest one. |
| BC05 | JS-1-4 | Find a least common multiple from multiples or a prime-factor model. | Check divisibility by each original number and minimality; include coprime and one-divides-the-other cases. |
| BC06 | JS-1-5 | Evaluate positive-integer mixed operations with nested brackets. | Generate a valid expression tree and derive its exact answer; exclude zero divisors and ambiguous order notation. |
| BC07 | JS-1-6 | Evaluate mixed fraction operations. | Use exact rational arithmetic, equivalent final fractions and meaningful near misses. |
| BC08 | JS-1-6 | Evaluate mixed terminating-decimal operations. | Generate exact rational models and render intentional decimal notation; avoid floating-point comparison. |

Three bilingual lessons should connect (1) divisibility and powers, (2) prime factors, GCD and LCM, and (3) bracketed fraction/decimal calculations. Each needs a short prerequisite recap, a motivating question, an explanation, model comparisons, a takeaway and separate practice/check actions. Do not make access depend on a previous score.

Required new work is an explicit power renderer, factor/multiple visual models with equivalent text, bounded nested-expression generation and topic-specific feedback. Final-number and stable-choice contracts can reuse the existing engine. Written methods remain manually reviewed. A question's diagram must not disclose a requested answer before reveal.

## Subsequent topic designs

These are candidate question forms, not claims that every subtype is required by the official objective. Confirm scope in the retained explanatory notes before implementation.

| Topic | Candidate forms | Automatic versus manual boundary |
| --- | --- | --- |
| Percentages | Calculate an explicitly based percentage change; find a new value; recover an original value; explain why two changes use different bases in a stated context. | Check exact final values or stable model choices. Review choice of base, model and contextual interpretation separately. |
| Rates, ratios and proportions | Compare quantities in common units; share a total in a stated ratio; calculate a unit rate; solve an explicitly proportional situation; explain whether the given model supports proportional reasoning. | Preserve units and the stated proportional premise. Do not silently add inverse-proportion scope or infer proportionality from a short table alone. |
| Approximation and estimation | Distinguish exact/approximate values; use a stated precision; estimate using a stated strategy; propose and justify a context-appropriate estimation strategy. | Never present an arbitrary tolerance as a unique correct estimate. Open strategy/reasonableness responses remain manually reviewed. Keep JS-3-4's retained classification visible. |

## Exit evidence for each slice

1. Confirm objective IDs, classifications, prerequisites, source limits and bilingual terminology from the retained ledger/source references; write a topic brief.
2. Store deterministic semantic models with family/version/seed. Keep old snapshots valid. Numeric renaming and layout changes are not fresh evidence.
3. Check arithmetic independently, including boundary cases, invalid domains, distinct choices, near misses and all manual-review states.
4. Implement bilingual lessons, diagrams, retained drafts, practice/check separation and printable student/key pairs. Keep interpretation and proof claims out of automatic final-answer scores.
5. Run current-source Node and hosted browser workflows, then inspect bilingual diagrams, mobile layouts and printable page bounds. Record actual PDF/physical-print, native keyboard/zoom and spoken output separately.
6. Publish the bounded author draft and update handoff/release evidence. Leave coverage planned until the declared evidence is reviewed; independent/classroom review cannot be replaced by author tests.

Do not expand into simultaneous equations, general surds or integral-index rules as a side effect of this batch. They have separate prerequisites and renderer/checker needs in the retained ledger and should receive their own briefs.

Before implementing percentage recovery, require a nonzero change multiplier when a unique original value is requested. State the denominator/base and rounding convention explicitly. For rates and ratios, declare units and positive/nonzero domains. For estimation, choose a rounding/tie policy before sampling boundary cases; a proposed contextual strategy may have several valid answers.

## Percentages implementation

PC01–PC08 and four bilingual lessons are implemented as author drafts in v0.11.0. See topics/percentages.md and ../site/planning/release-percentages-v1.md for actual scope and evidence. Rates, ratios and proportions are next after percentage acceptance. Recheck the original Unit 6 notes, including inverse proportion, before fixing that slice’s scope.

## Rates, ratios and proportions implementation

RP01–RP08 and four bilingual lessons are implemented as author drafts in v0.12.0. The fresh Unit 6 source check confirmed inverse proportion and scale plans, and assigned formal variation/proportion graphs to later study. See topics/ratios.md and ../site/planning/release-ratios-v1.md. Approximation/estimation is next after this slice’s browser acceptance.

## Approximation and estimation implementation

AP01–AP08 and four bilingual lessons (three core plus one optional enrichment) are implemented as author drafts in v0.13.0. This completes implementation of the four-topic number-route batch, subject to recorded acceptance/review limits. See topics/estimation.md and ../site/planning/release-estimation-v1.md. Next proposed scope: a fresh Unit 4 rational/irrational-numbers brief, with exact root representation and separate optional enrichment.

## Next topic: rational and irrational numbers — plan completed

A fresh bilingual Unit 4 source/prerequisite brief is now in [topics/rational.md](topics/rational.md), checked 22 November 2026 (Hong Kong). It proposes RI01–RI09 and five lessons: foundation roots/classification/number-line work, a separate non-foundation surd route, and optional manual constructibility. The four Unit 4 records' blanket JS-10-3 prerequisite needs a site-authored readiness correction during implementation; construction also needs its actual geometry preparation. All classifications and coverage states remain unchanged.

Implement the bounded exact quadratic-surd representation/checker before exposing nonrational automatic answers. Then complete foundation and non-foundation lessons, optional activity, snapshot/paper integration, current-source tests and browser evidence. This is a plan, not a new application release; v0.13.0 remains current.


## Unit 4 complete as author drafts; next Unit 14 plan ready

PR #4 merged the optional construction investigation on 29 November 2026. The current v0.16.0 application has 65 curriculum families and 32 bilingual lessons across nine topics, with all 237 coverage records still planned.

A fresh [linear-inequality brief](topics/inequalities.md) checks both original learning-content documents and explanatory notes. It reserves LI01-LI08 and four bilingual lessons; it specifies exact boundary/direction/inclusion marking, number-line representations, manual reasoning and contextual count domains. Compound and/or inequalities remain outside this junior slice. The readiness correction is proposed, not applied.

Next execution step: implement and independently verify the bounded versioned inequality module before exposing learner tasks, then integrate concept/number-line families and lessons. Preserve all historical contracts and snapshots. No application version, family total or coverage state changes for this planning checkpoint.

## Unit 14 author drafts complete; Unit 10 source plan ready

The current v0.19.0 application has 73 curriculum families and 36 bilingual lessons across ten topics, including LI01–LI08 and four Unit 14 lessons. All 237 coverage records remain planned. Fresh PR #9 CI run 46535606548 passed 154 Node tests, 52 browser workflows and 32 bilingual worksheet HTML pages after correcting browser-session startup timing and stale-report handling.

The [Unit 10 brief](topics/indices.md), checked 1 December 2026 (Hong Kong), reserves IX01–IX10 and six bilingual lessons. Foundation index laws and scientific notation, Non-foundation binary/denary conversion, and optional Enrichment hexadecimal have separate routes. The source notes exclude any need for arithmetic in non-denary bases and locate rational indices in senior study. Examples and software bounds are site-authored.

Next: implement bounded exact power/monomial helpers with explicit domain/form contracts, then IX01–IX04 and IX-L1–IX-L3. Scientific/decimal representation and radix-aware input follow in separate slices. Apply coordinated readiness corrections and generalise route exclusion during implementation. This documentation checkpoint changes no application version, generated content, objective/prerequisite data or coverage state.

## Unit 10 standalone power/monomial core implemented

Exact integer-power and versioned index-monomial helpers are implemented without connecting learner tasks or changing the generated v0.19.0 application. All 174 Node tests pass locally, including 20 new tests. Independent checks cover 845 rational powers (with undefined zero cases), 2,000 monomials, 343 powers of products/quotients and all 2,401 permitted exponent pairs. Input indices now allow magnitude 24 so collected results are enterable; generated examples remain small. See the [core checkpoint](../site/planning/index-core-v1.md).

Next: IX01–IX04 and IX-L1–IX-L3, coordinated readiness edits and the full contract/draft/session/backup/paper/default+portable integration gate. No new family, lesson, application version or coverage status is claimed by this core checkpoint. Scientific notation and explicit numeral-system routes follow separately.

## Unit 10 integral indices learner checkpoint

The v0.20.0 draft adds IX01–IX04, IX-L1–IX-L3 and coordinated readiness changes. See the [local checkpoint](../site/planning/release-indices-v1.md). Next up: scientific notation (IX05–IX07), then separately gated binary and optional hexadecimal routes. This does not alter official mappings or mark any planned objective as covered.
