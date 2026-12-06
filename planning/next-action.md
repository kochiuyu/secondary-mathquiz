# S1 topic sequence

## S1 classroom trials

All 15 S1 units have a classroom-trial pack in English and Traditional Chinese. Each pupil copy has two single-sided pages. Collect the first before giving out the second. The teacher copy contains worked examples, a suggested 15-minute schedule and a blank observation record. Record actual times, unaided work, responses after a prompt and any wording to revisit.

For the full set, download `s1-complete-classroom-trials` from the [browser and booklet checks](https://github.com/kochiuyu/secondary-mathquiz/actions/workflows/browser-qa.yml). Extract the ZIP and open `index.html`. Choose a unit, language and pupil or teacher copy. The index and all 60 PDFs work offline.

| Unit | Topic | What the second pupil page asks |
| --- | --- | --- |
| 1 | [Basic computation](topics/basic.md#classroom-trial-a) | Find an LCM and explain how the final short-division row contributes. |
| 2 | [Directed numbers](topics/signed.md#classroom-trial-a) | Distinguish a lift's starting floor, signed change and total travel. |
| 3 | [Approximate values and numerical estimation](topics/estimation.md) | Use lower and upper estimates to judge whether three purchases fit a budget. |
| 5 | [Using percentages](topics/percentages.md) | Find the increase needed to restore a discounted price. |
| 6 | [Rates, ratios and proportions](topics/ratios.md) | Match the common ingredient in two ratios and mix a 700 mL drink. |
| 7 | [Algebraic expressions](topics/expressions.md) | Count shared sticks in a row of squares and justify an expression for any row. |
| 8 | [Linear equations in one unknown](topics/equations.md) | Reverse a book transfer and model the resulting two-to-one relationship. |
| 15 | [Errors in measurement](topics/measurement.md) | Use two rounded lengths to find the limits of a card's area. |
| 19 | [Angles and parallel lines](topics/angles.md) | Recover a triangle angle and decide which deduction needs parallel lines. |
| 20 | [Polygons](topics/polygons.md) | Test whether equal turns close each proposed regular boundary in one circuit. |
| 26 | [Rectangular coordinates](topics/coordinates.md) | Reverse a translation and plot both endpoints on a two-unit grid. |
| 28 | [Organisation of data](topics/organisation.md) | Assign boundary values and correct one record in a grouped frequency table. |
| 29 | [Presentation of data](topics/presentation.md) | Draw respondent percentages for a two-choice survey and explain their sum. |
| 30 | [Measures of central tendency](topics/central-tendency.md) | Build a group with a given mean and a different median. |
| 32 | [Inquiry and investigation](topics/inquiry.md) | Test a seating claim using two six-table layouts and explain a change of layout. |

The [trial sources](../site/samples/s1-trials) identify the fixed worksheet question and worked follow-up for Units 3–32 on the S1 route. To reproduce the full set, run the four commands below from `site` with `MATHQUIZ_CHROME` set to the print browser and Poppler available. The index checks that all 60 PDFs are present. To distribute the pack, include `index.html` and the four PDFs in each numbered folder.

```sh
node tools/proof-basic-trial.mjs trial-pack/01-basic
node tools/proof-directed-trial.mjs trial-pack/02-signed
node tools/proof-s1-trials.mjs trial-pack
node tools/index-s1-trials.mjs trial-pack
```

The next step is classroom use. Record first attempts and prompts on the teacher sheet, then use the evidence to choose revisions. Independent mathematics and Traditional Chinese review and physical A4 printing are still pending.

## Unit 2 classroom trial

The [Directed numbers classroom trial](topics/signed.md#classroom-trial-a) is prepared in English and Traditional Chinese. Pupils place a negative fraction, find a temperature change and reason backwards through a lift journey. A second journey gives distinct values for the starting floor, the signed change and the total number of floors travelled.

Try the two pupil pages in sequence and use the teacher record for actual responses, independent review and physical print findings. Both the Unit 1 and Unit 2 trials await observations.

## Unit 1 classroom trial

The first [Basic computation classroom trial](topics/basic.md#classroom-trial-a) is prepared in English and Traditional Chinese. Its two pupil pages and teacher record address prime factorisation and the difference between the GCD and LCM stopping rules. The final example checks whether a pupil includes non-unit entries from the last row in the LCM.

The next classroom step is to try these pages with a group, record first attempts and any prompted responses, then use the actual findings to decide what to revise or retest. Independent mathematics review, Traditional Chinese review and a physical A4 print can be recorded separately on the same form. All observations are pending.

## Unit 15 worksheet review

[Errors in measurement](topics/measurement.md) now has eight checked PDFs, covering Foundation and optional enrichment in English and Traditional Chinese. The pupil sheets show the units, and the keys give the calculation, reasoning and marking guidance. The optional trial asks pupils to compare a batch estimate with an independent reference range and explain how they would repeat the measurement.

All 15 units on the suggested S1 route now have bilingual pupil and teacher PDF checks. The next review step is to try the materials with teachers and pupils, starting with [Unit 1, Basic computation](topics/basic.md). Independent maths and Traditional Chinese review, classroom use and physical prints still require review by people.

## Unit 32 review

The three S1 investigations now include adding one table where several sides touch, designing a three-sided fence beside a wall, and comparing arrival periods before recommending a queue. Each lesson offers three reports. English and Traditional Chinese pupil sheets and keys cover all nine. [Inquiry and investigation](topics/inquiry.md)

Unit 32 is the final unit in the suggested S1 sequence. All 54 numbered objectives and the shared investigation statement have draft tasks. Independent content and language review, classroom trials and physical print checks remain open.

## Unit 30 review

Pupils now read means from ungrouped displays, find every possible missing wait for a reported median and submit their own counterexamples to a claim about averages. Four bilingual lessons and the full eleven-question unit offer printable pupil sheets and worked keys. [Measures of central tendency](topics/central-tendency.md)

Unit 30 is followed by Unit 32, Inquiry and investigation. Its three S1 investigations share the integrated junior-secondary unit. [Inquiry and investigation](topics/inquiry.md)

## Unit 29 review

[Presentation of data](topics/presentation.md) now includes a histogram constructed from individual records, a dual-axis reading halfway between ticks, and a survey poster whose denominator pupils must check. The five lessons and the full thirteen-question unit have bilingual pupil worksheets and worked keys. [Unit 30, Measures of central tendency](topics/central-tendency.md), follows on the S1 route.

## Unit 28 review

[Organisation of data](topics/organisation.md) connects the way a quantity is recorded to its data type, asks pupils to repair a frequency table after correcting an observation, and lets them design equal-width classes and tally the records. Each of the four bilingual lessons and the full eleven-question unit have a worksheet and worked key. [Unit 29, Presentation of data](topics/presentation.md), follows in the S1 route.

## Unit 26 review

[Rectangular coordinates](topics/coordinates.md) now includes plotting a missing endpoint on a scaled grid, enclosing a triangle with three sloping sides, and inferring a translation from two corresponding points. The six bilingual lessons each have a pupil worksheet and worked key. The full worksheet covers eleven question types. [Unit 28, Organisation of data](topics/organisation.md), follows in the S1 route.

## Unit 20 review

[Polygons](topics/polygons.md) adds counterexamples to regularity claims, the reflex interior angle of a notched garden and a test for whether a regular boundary can close in one circuit. The six lessons, Foundation worksheet and mixed worksheet have English and Traditional Chinese pupil and teacher versions. Unit 26 followed this review.

## Unit 19 review

[Angles and parallel lines](topics/angles.md) adds proof of local angle facts, a bend between parallel lines and triangle classification from an exterior angle. The full topic and each of the three lessons have bilingual pupil sheets and worked keys. [Unit 15, Errors in measurement](topics/measurement.md) already has its ten question types and optional investigation in the S1 review series.

## Units 7 and 8

[Algebraic expressions](topics/expressions.md) and [Linear equations in one unknown](topics/equations.md) each have nine question types and three bilingual lesson worksheets. Unit 19 follows the link from equations to geometric reasoning.

## Unit 6 review

[Rates, ratios and proportions](topics/ratios.md) now asks pupils to combine two pairwise ratios, recover a quantity from a known difference at a constant rate, and derive a park plan’s scale before calculating a path length. Each of the four lessons has a bilingual worksheet and worked key, as does the full eleven-question topic. Unit 7 followed this review. [Year route](../site/curriculum/routes.json)

## Unit 5 review

[Using percentages](topics/percentages.md) now asks pupils to find the change needed to return to the starting value, interpret Hong Kong sale signs, and work forwards or backwards through repeated growth or depreciation. Each of the four lessons and the full topic offers an English or Traditional Chinese worksheet and a worked key. Unit 6 followed this review. [Year route](../site/curriculum/routes.json)

## Unit 3 review

[Approximate values and numerical estimation](topics/estimation.md) now asks pupils to compare the precision of two reported path lengths and to decide when estimated shopping totals settle a budget. The nine core question sets and the optional investigation have separate worksheets. Unit 5 followed this review. The project assigns Unit 4 to S3. [Year route](../site/curriculum/routes.json).

## Unit 2 review

[Directed numbers](topics/signed.md) now gives pupils a number line on which to mark a point, two levels of signed arithmetic, and lift journeys that can be traced forwards or backwards. Each lesson and the full topic have a worksheet and worked key in both languages. Unit 3 followed this review.

## Unit 1 review

[Basic computation](topics/basic.md) now includes pupil-written prime factorisations and both short-division methods. The worked example compares two valid first divisors for the LCM of 12, 18 and 20. Each of the four bilingual lessons has a printable worksheet. Unit 2 followed this review. Independent teacher and language review, pupil trials and physical print checks remain open.

## First S1 authoring pass

[Inquiry and investigation](topics/inquiry.md) follows [Presentation of data](topics/presentation.md). The three S1 investigations reuse algebra, geometry and data from earlier lessons. All six reports are assessed by human review.

Every item in the suggested S1 route now has an author draft: 54 numbered objectives and one unnumbered integrated statement shared across S1–S3. The S1 drafts are now under review one topic at a time. Check the mathematics and Traditional Chinese instructions independently, try the investigations with pupils, and test physical copies of the pupil sheets and worked keys. The S2 and S3 investigations remain future authoring work. [Year route](../site/curriculum/routes.json).

## Previous handoff — Unit 10 hexadecimal enrichment

v0.23.0 adds IX10/IX-L6 as optional hexadecimal enrichment, separate from Foundation and binary practice. See the [release record](../site/planning/release-hexadecimal-v1.md). All planned Unit 10 families and lessons now have author drafts, not certified curriculum coverage.

## Prior checkpoint: binary and denary

v0.22.0 adds IX08–IX09 and IX-L5 as a separate Non-foundation route. The seven Foundation question families and four Foundation lessons are unchanged; site-wide there are 82 curriculum families and 41 bilingual lessons. [Binary release record](../site/planning/release-binary-v1.md).

## Prior checkpoint: scientific notation

v0.21.0 adds IX05–IX07 and IX-L4: positive-number scientific notation, exact ordinary-decimal conversion and same-unit scale comparisons. Foundation Unit 10 now has seven question families and four bilingual lessons. Site-wide there are 80 curriculum families, 40 bilingual author-draft lessons, eleven topics and six development fixtures; all 237 coverage statuses and official EDB wording/classification remain unchanged. See the [release record](../site/planning/release-scientific-notation-v1.md).

The [Unit 10 brief](topics/indices.md) keeps binary and hexadecimal outside Foundation and limits both to nonnegative integers, without arithmetic in other bases.

## Prior checkpoint: exact integer-index core

Fresh hosted CI [run 46540430720](https://github.com/kochiuyu/secondary-mathquiz/actions/runs/46540430720) passed 174 Node tests, 52 existing-app browser workflows and 32 bilingual worksheet HTML pages on source head 2b1256d3ff56a06c42a8ea3cb225f499d3ea4a0f (PR merge c4ddba5c51ed2be61eeeeac42ae7e7df50c580d1). The [retained fresh reports/provenance](evidence/index-core-ci-46540430720.json) identify source hashes and scope. This is regression evidence for the unchanged app, not new index-entry integration evidence. Subsequent checkpoint edits only add this evidence/handoff documentation.

Step 2 of the [Unit 10 brief](topics/indices.md) now has standalone exact power/monomial modules. See the [API and core checkpoint](../site/planning/index-core-v1.md), [local check record](../site/planning/index-core-checks.json) and raw Node report. All 174 Node tests pass locally, including 20 new tests with independent rational/vector oracles, domain/form checks and all 2,401 permitted exponent-pair answers. The normal build, both bundle syntax checks and both new module syntax checks pass.

The checker retains declared nonzero-real domains after cancellation, rejects undefined zero operations before simplification, distinguishes incorrect value from equivalent unfinished form, and provides English/Traditional Chinese feedback. Input/result indices allow magnitude 24, correcting the original six-versus-24 mismatch; generated examples still use small indices. Contract coefficient components have at most 12 digits so final answers are enterable.

Next concrete step: author IX01–IX04 and IX-L1–IX-L3, coordinate readiness changes and explicitly integrate new contracts with original-entry previews, shared marking, bilingual feedback, retained drafts, sessions, backups, student/key papers and both bundles before exposing free-entry tasks. The standalone core is not routed or bundled yet. Preserve legacy parser/contract behaviour and historical snapshots. No IX family or lesson has been added to the application yet.

The brief then stages exact scientific/decimal-form contracts with IX05–IX07/IX-L4, followed by explicit Non-foundation binary conversion and optional Enrichment hexadecimal with IX08–IX10/IX-L5–IX-L6. Generalise topic-start/default filtering so those two routes cannot enter Foundation defaults. Apply the coordinated site-authored readiness proposal during implementation; no ledger/prerequisite/catalogue edits have yet been made.

Current application remains v0.19.0: 73 curriculum families, 36 bilingual lessons, ten topics and six separate development fixtures. All 237 objective coverage records remain planned. Application SHA-256: 6b18b2ce68a3c9cb3db8eb841278f691813ff5cfb1f9a257a11bfbf38160520c. Inequality core SHA-256: 1becac338f69b53ea807b1180e78a599a5f4d4ed4d6bcbe852d1042c1de29ed7. The generated application and legacy contracts are unchanged. This is a standalone core checkpoint, not a new application release. Existing browser reports remain historical; any current PR regression run must be identified separately and does not constitute new learner-entry integration evidence.

Previous release: all eight Unit 14 families and four lessons are author drafts. PR #8 merged contexts at 2a8ae85e904b1db3ba2aa472ba95eca9c4214f8d. The evidence-only repeat browser run 46534810842 failed before application workflows at ChromeDriver session creation; its logged retained report was not fresh evidence. PR #9 merged the 60-second session-start timeout and disposable-CI report cleanup at d480a63df670d187ffe337eb6c25b11b663d2fa6. Fresh CI run 46535606548 passed 154 Node tests, 52 browser workflows and 32 bilingual worksheet HTML pages. Pages deployment 46535852124 succeeded. Preserve both successful and failed run identities.

Keep manual reasoning separate from automatic answer credit. Actual PDF/physical printing, native keyboard/zoom, spoken output and independent mathematics/Traditional Chinese/classroom review remain pending. Author tests do not complete those reviews or certify curriculum coverage.
