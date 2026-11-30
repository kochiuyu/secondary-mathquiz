# Secondary MathQuiz

English/Traditional Chinese mathematics lessons, practice and printable worksheets for Hong Kong secondary schools.

- [Live site](https://kochiuyu.github.io/secondary-mathquiz/)
- [Development instructions](site/README.md)
- [Contextual inequalities release candidate](site/planning/release-inequality-contexts-v1.md)
- [Unit 14 plan and source boundary](planning/topics/inequalities.md)
- [Next actions](planning/next-action.md)

The v0.19.0 candidate contains 73 curriculum families and 36 bilingual author-draft lessons across ten topics. Six development fixtures remain separate; all 237 curriculum coverage records remain planned.

Unit 14 now implements all eight planned inequality families and four lessons as author drafts: meaning and number lines, order properties, exact real-inequality solving, and contextual models/feasible integer counts. LI07 directly translates stated quantities and strict/inclusive limits. LI08 finds maximum-affordable or minimum-sufficient nonnegative whole counts and verifies the chosen count and its neighbor in the original constraint.

The new contexts cover fictional budgets, adding packs to existing stock and preserving remaining stock. Exact floor/ceiling logic handles fractional/negative boundaries, strict integer thresholds and valid zero decisions. The real-inequality contract remains for LI05/LI06; contextual count answers use the existing exact final-number contract. Automatic selection/count credit stays separate from manual modelling explanations.

All 154 Node tests and both bundle syntax checks pass locally. Six new integration tests independently enumerate 2,000 contextual models and check 8,407 signed rational floor/ceiling cases. The candidate adds two browser workflows (52 total) and four bilingual eight-page worksheet HTML documents; hosted verification is pending. Historical reports retain their source identities.

Learner work stays in the browser; export a backup before moving devices. Actual PDF/physical printing, native keyboard/zoom, spoken output and independent mathematics/Traditional Chinese/classroom review remain pending. A correct answer does not certify the model explanation or sketch.
