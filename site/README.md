# Secondary MathQuiz · S1 Rates, ratios and proportions review v0.35.0

156 curriculum question families, 76 bilingual author-draft lessons and 18 topics. Unit 6 has four lessons and eleven question sets. Pupils enter a simplest three-term ratio, solve a one-unknown proportion, and use a reference length to work out a map scale. Each lesson and the full topic have English and Traditional Chinese worksheets and worked keys. [Unit 6 review](../planning/topics/ratios.md).

Run `node tools/serve.mjs` here and open http://127.0.0.1:5175/secondary-mathquiz/#ratios. The portable HTML also opens directly.

Development commands:

    node tools/build.mjs
    node --check tests/bundle-syntax.mjs
    node --check tests/acceptance-syntax.mjs
    node --test tests/*.test.mjs
    node tools/proof-ratios.mjs <output-directory>
    node tools/proof-percentages.mjs <output-directory>
    node tools/make-inequality-context-samples.mjs
    node tools/run-headless-qa.mjs --inequality-contexts
    node tools/run-headless-qa.mjs --print --inequality-contexts

CI supplies Chrome/ChromeDriver and Chinese fonts. Configure MATHQUIZ_CHROME and MATHQUIZ_CHROMEDRIVER for local checks. Existing --inequality-solving, --inequality-concepts, --construction, --surds and foundation flags keep their separate report identities. Rebuild default/portable/QA copies together after source edits.

All 154 Node tests, both bundle syntax checks, all 52 browser workflows and all 32 bilingual context worksheet HTML pages pass in CI. Six new tests independently check contextual models, exact count limits, model choices, final counts, exposure, drafts/review invalidation, backups/papers and bundle parity. See planning/release-inequality-contexts-v1.md and its raw reports/provenance.

LI07 uses direct model-selection choices; LI08 uses the existing exact number-literal answer contract. A nonnegative whole count is not a real half-line. Written modelling/neighbor checks require manual review. Historical family versions, snapshots, backup schema 1 and paper schema 1 remain supported. All official classifications, source wording, prerequisites and coverage states are unchanged.

Actual PDF/physical printing, native keyboard/zoom, spoken output and independent content/classroom review remain pending.

Foundation Unit 10 now includes [scientific notation and scale](planning/release-scientific-notation-v1.md): exact ordinary/scientific conversions, same-unit comparisons, retained language-independent drafts and form-aware feedback. The [binary and denary lesson](planning/release-binary-v1.md) is a separate Non-foundation route. [Hexadecimal](planning/release-hexadecimal-v1.md) is available as separate optional Enrichment. Neither is part of default Foundation practice.
