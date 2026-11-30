# Secondary MathQuiz

English/Traditional Chinese mathematics lessons, practice and printable worksheets for Hong Kong secondary schools.

- [Live site](https://kochiuyu.github.io/secondary-mathquiz/)
- [Development instructions](site/README.md)
- [Inequality solving release candidate](site/planning/release-inequality-solving-v1.md)
- [Unit 14 plan and source boundary](planning/topics/inequalities.md)
- [Next actions](planning/next-action.md)

The v0.18.0 candidate contains 71 curriculum families and 35 bilingual author-draft lessons across ten topics. Six development fixtures remain separate; all 237 curriculum coverage records remain planned.

LI01–LI04 introduce comparison phrases, number-line rays, exact membership and order properties. LI05–LI06 and LI-L3 add exact linear inequality solving, brackets and terms on both sides. The version-1 real-inequality contract is connected to shared marking, bilingual entry/feedback, saved drafts, backups, paper snapshots and all application bundles. Equivalent but unsolved input gets form feedback; rounded boundaries, wrong direction and endpoint inclusion are checked separately.

Free-form entries such as x >= -3/2 are retained as canonical draft text in the existing response schema. The preview displays the entered relation without solving it. Typed inequalities are checked automatically; written methods and paper sketches require manual review. Student sheets supply drawing space and hide the reference ray; the answer key reveals it.

All 148 Node tests and both bundle syntax checks pass locally. Seven new integration tests include 1,200 independently reconstructed solving models. The candidate adds two browser workflows (50 total) and four bilingual eight-page worksheet HTML documents; hosted verification is pending. Historical reports retain their source identities.

Learner work stays in the browser; export a backup before moving devices. Actual PDF/physical printing, native keyboard/zoom, spoken output and independent mathematics/Traditional Chinese/classroom review remain pending. A correct relation does not certify the explanation or drawing.
