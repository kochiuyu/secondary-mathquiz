# Secondary MathQuiz · S1 Angles and parallel lines review v0.38.0

165 curriculum question families, 76 bilingual author-draft lessons and 18 topics. Unit 19 has three lessons and nine question types. Pupils derive angle rules, construct a parallel through a bend, and classify a triangle by its interior angles. Each lesson and the full topic have English and Traditional Chinese worksheets and worked keys. [Unit 19 review](../planning/topics/angles.md).

Run `node tools/serve.mjs` here and open http://127.0.0.1:5175/secondary-mathquiz/#angles. The portable HTML also opens directly.

Development commands:

    node tools/build.mjs
    node --check tests/bundle-syntax.mjs
    node --check tests/acceptance-syntax.mjs
    node --test tests/*.test.mjs
    node tools/proof-angles.mjs <output-directory>
    node tools/proof-equations.mjs <output-directory>
    node tools/proof-expressions.mjs <output-directory>
    node tools/proof-ratios.mjs <output-directory>
    node tools/proof-percentages.mjs <output-directory>
    node tools/make-inequality-context-samples.mjs
    node tools/run-headless-qa.mjs --inequality-contexts
    node tools/run-headless-qa.mjs --print --inequality-contexts

CI supplies Chrome/ChromeDriver and Chinese fonts. Configure MATHQUIZ_CHROME and MATHQUIZ_CHROMEDRIVER for local checks. Existing --inequality-solving, --inequality-concepts, --construction, --surds and foundation flags keep their separate report identities. Rebuild default/portable/QA copies together after source edits.

The earlier inequality checkpoint passed 154 Node tests, both bundle syntax checks, 52 browser workflows and 32 bilingual context worksheet HTML pages in CI. Six new tests independently check contextual models, exact count limits, model choices, final counts, exposure, drafts/review invalidation, backups/papers and bundle parity. See planning/release-inequality-contexts-v1.md and its raw reports/provenance.

LI07 uses direct model-selection choices; LI08 uses the existing exact number-literal answer contract. A nonnegative whole count is not a real half-line. Written modelling/neighbor checks require manual review. Historical family versions, snapshots, backup schema 1 and paper schema 1 remain supported. All official classifications, source wording, prerequisites and coverage states are unchanged.

The Unit 19 worksheet proof prints the current geometry sample in both languages and checks the A4 pages, headings and worked solutions. Physical printing, native keyboard/zoom, spoken output and independent content/classroom review remain pending.

Foundation Unit 10 now includes [scientific notation and scale](planning/release-scientific-notation-v1.md): exact ordinary/scientific conversions, same-unit comparisons, retained language-independent drafts and form-aware feedback. The [binary and denary lesson](planning/release-binary-v1.md) is a separate Non-foundation route. [Hexadecimal](planning/release-hexadecimal-v1.md) is available as separate optional Enrichment. Neither is part of default Foundation practice.
