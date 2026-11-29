# Secondary MathQuiz

English/Traditional Chinese mathematics lessons, practice and printable worksheets for Hong Kong secondary schools.

- [Live site](https://kochiuyu.github.io/secondary-mathquiz/)
- [Development instructions](site/README.md)
- [Optional construction release and verification limits](site/planning/release-construction-v1.md)
- [Unit 4 plan](planning/topics/rational.md)
- [Next topic: linear inequalities plan](planning/topics/inequalities.md)
- [Next actions](planning/next-action.md)

The v0.16.0 candidate contains 65 curriculum families and 32 bilingual author-draft lessons across nine topics. Unit 4 now implements all nine planned families and five lessons: four foundation families, four additional non-foundation surd families and one optional, wholly manual construction investigation. Six development fixtures remain separate; all 237 mapped objective records remain planned.

RI09 starts from a unit segment and uses an unmarked straightedge and compass to construct 1/2, sqrt(2) and 1+sqrt(2). The lesson supplies midpoint/perpendicular recaps, exact-length justification, worked illustrations and a student worksheet/review key. Online text drafts are saved; drawings must be retained separately. The optional activity stays unchecked in generic builders and outside automatic-score denominators.

All 121 Node tests, both bundle syntax checks, all 45 current-source headless browser workflows and all four bilingual worksheet HTML pages pass. Raw reports and CI provenance are saved in site/planning/. Historical surd/foundation reports retain their source identity. See the release record for links and limits.

Learner records stay in the browser; export a backup before moving devices. Historical contracts and snapshots remain supported. Correct values do not verify written reasoning, and recording/self-reviewing a construction does not verify the drawing. Actual PDF/physical printing, native keyboard/zoom, spoken output and independent mathematics/Traditional Chinese/classroom review remain pending.

The source-checked Unit 14 implementation brief now reserves eight inequality families and four bilingual lessons. A bounded standalone exact relation/boundary module is implemented; learner integration and content authoring follow the staged brief. The plan is separate from the current 65-family/32-lesson application; no new inequality tasks are available yet.


The bounded [exact inequality core](site/planning/inequality-core-v1.md) is implemented as a standalone foundation, with exact boundary/direction/inclusion comparison and a separate solved-form policy. All 135 Node tests pass in CI, along with the unchanged application's 45 browser workflows and four worksheet HTML pages; see the linked core verification record. It is not yet connected to learner questions or the current application bundles; the family/lesson totals remain 65/32.
