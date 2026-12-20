## S1?S6 public review edition

[Home](https://kochiuyu.github.io/secondary-mathquiz/) ? [Printable papers](https://kochiuyu.github.io/secondary-mathquiz/site/Library.html) ? [Revision](https://kochiuyu.github.io/secondary-mathquiz/site/Quiz.html#s6-revision)

The static release lives in site/ with index.html as the homepage and Quiz.html as the bilingual learning app. Legacy lesson fragments pass through to Quiz.html. Keep the relative paths and filename case when deploying. Pupil progress stays in browser storage. Teacher summaries require manual transfer. Worked solutions are public.

The source, build instructions and test evidence below describe the earlier junior edition. Running that build over this release will replace the homepage. Use a separate working copy for the junior build. Independent academic review and classroom trials remain pending.

---

# Secondary MathQuiz

English/Traditional Chinese mathematics lessons, practice and printable worksheets for Hong Kong secondary schools.

Open the [offline quiz](site/Secondary_MathQuiz_Prototype.html) in a browser. In Lessons, search by unit number or a lesson title in either language. In Practice or Worksheets, choose a unit or a whole year and the number of questions. In Skill map, choose an S1, S2 or S3 skill to see its suggested prerequisites, follow-on skills, lessons and focused practice.

The [S3 review guide](planning/s3-review.md) links all 11 units in English and Traditional Chinese. The 36 S3 entries include optional enrichment and six investigations for teacher review.

The complete S1 classroom-trial download covers all 15 units. Extract it and open `index.html`, choose the worksheet language, then search by unit number or topic. Each unit has a pupil worksheet and a teacher guide with worked answers and an observation sheet. [Download instructions and unit guide](planning/next-action.md#s1-classroom-trials)

- [S2 Unit 32, Inquiry and investigation](planning/topics/investigations.md)
- [S2 Unit 9, Linear equations in two unknowns](planning/topics/simultaneous.md)
- [S2 Unit 12, Identities](planning/topics/identities.md)
- [S2 Unit 11, Polynomials](planning/topics/polynomials.md)
- [S2 Unit 31, Probability](planning/topics/probability.md)
- [S2 Unit 23, Quadrilaterals](planning/topics/quad.md)
- [S2 Unit 22, Similar triangles](planning/topics/similar.md)
- [S2 Unit 16, Arc lengths and areas of sectors](planning/topics/sectors.md)
- [S2 Unit 30, Grouped data, cumulative frequency polygons and weighted means](planning/topics/grouped.md)
- [S2 Unit 25, Pythagoras’ theorem, its converse, applications and optional Pythagorean triples](planning/topics/pythagoras.md)
- [S2 Unit 21, Congruent triangles, compass constructions and constructible angles](planning/topics/congruent.md)
- [S2 Unit 17, 3-D figures, plane sections, sketches and optional three-view and regular-polyhedron worksheets](planning/topics/solids.md)
- [S1 Errors in measurement, Foundation and optional investigation worksheets](planning/topics/measurement.md)
- [S1 Inquiry and investigation, shared edges, limited fencing and fair queue comparisons](planning/topics/inquiry.md)
- [S1 Measures of central tendency, missing waits and counterexamples](planning/topics/central-tendency.md)
- [S1 Presentation of data, raw histograms, dual-axis readings and survey percentages](planning/topics/presentation.md)
- [S1 Organisation of data, corrections to frequency tables and class widths](planning/topics/organisation.md)
- [S1 Rectangular coordinates, missing endpoints, triangle areas and translations](planning/topics/coordinates.md)
- [S1 Polygons, reflex angles, counterexamples and compass constructions](planning/topics/polygons.md)
- [S1 Angles and parallel lines, angle deductions and triangle classification](planning/topics/angles.md)
- [S1 Linear equations in one unknown, book transfers and perimeter problems](planning/topics/equations.md)
- [S1 Algebraic expressions, growing designs and square-number inputs](planning/topics/expressions.md)
- [S1 Rates, ratios and proportions, linked ratios and scale plans](planning/topics/ratios.md)
- [S1 Using percentages lessons, Hong Kong shop signs and repeated changes](planning/topics/percentages.md)
- [S1 Directed Numbers lessons, number-line placement and lift problems](planning/topics/signed.md)
- [S1 Unit 2 classroom trial, number-line positions, temperature changes and lift journeys](planning/topics/signed.md#classroom-trial-a)
- [S1 Basic computation lessons, prime factorisation and short-division practice](planning/topics/basic.md)
- [S1 Unit 1 classroom trial, printable pupil sheets, worked keys and observation records](planning/topics/basic.md#classroom-trial-a)
- [Live site](https://kochiuyu.github.io/secondary-mathquiz/)
- [Development instructions](site/README.md)
- [Integral indices author-draft checkpoint](site/planning/release-indices-v1.md)
- [Contextual inequalities release](site/planning/release-inequality-contexts-v1.md)
- [Unit 14 plan and source boundary](planning/topics/inequalities.md)
- [Unit 10 plan: integral indices and separate numeral-system routes](planning/topics/indices.md)
- [Integer-index core: exact powers and form-aware checking](site/planning/index-core-v1.md)
- [Fresh index-core CI regression evidence](planning/evidence/index-core-ci-46540430720.json)
- [Scientific notation Foundation checkpoint](site/planning/release-scientific-notation-v1.md)
- [Binary and denary Non-foundation checkpoint](site/planning/release-binary-v1.md)
- [Optional hexadecimal enrichment](site/planning/release-hexadecimal-v1.md)
- [Next actions](planning/next-action.md)

The v0.58.0 draft contains 341 curriculum question families, 130 bilingual lessons and 30 topic paths across 28 units, plus six development fixtures. The Unit 15 print pack covers all ten measurement question types, with separate Foundation and optional investigation papers. All 15 units on the suggested S1 route have printable pupil sheets and worked keys checked in English and Traditional Chinese. All 54 numbered S1 objectives and the shared investigation statement have draft tasks. The 237 curriculum records retain their planned review status.

Unit 14 now implements all eight planned inequality families and four lessons as author drafts: meaning and number lines, order properties, exact real-inequality solving, and contextual models/feasible integer counts. LI07 directly translates stated quantities and strict/inclusive limits. LI08 finds maximum-affordable or minimum-sufficient nonnegative whole counts and verifies the chosen count and its neighbor in the original constraint.

The new contexts cover fictional budgets, adding packs to existing stock and preserving remaining stock. Exact floor/ceiling logic handles fractional/negative boundaries, strict integer thresholds and valid zero decisions. The real-inequality contract remains for LI05/LI06; contextual count answers use the existing exact final-number contract. Automatic selection/count credit stays separate from manual modelling explanations.

All 154 Node tests, both bundle syntax checks, all 52 browser workflows and all 32 pages of the four bilingual context worksheet HTML documents pass in CI. Six new integration tests independently enumerate 2,000 contextual models and check 8,407 signed rational floor/ceiling pairs. Raw reports and CI/source provenance are linked in the release record. Historical reports retain their source identities.

Learner work stays in the browser; export a backup before moving devices. The pull-request checks render English and Traditional Chinese A4 pupil sheets and keys for S1 Units 1, 2, 3, 5, 6, 7, 8, 19 and 20. Physical printing, native keyboard/zoom, spoken output and independent mathematics, Traditional Chinese and classroom review remain pending. A correct answer does not certify the model explanation or sketch.

Unit 10 now connects the exact power/monomial core to four families and three English/Traditional Chinese lessons. The added route covers positive index laws, grouped and ungrouped negative signs, zero and negative indices, and collected forms using positive indices. The scientific notation, binary and optional hexadecimal routes remain planned.
