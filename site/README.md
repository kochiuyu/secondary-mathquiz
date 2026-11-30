# Secondary MathQuiz — contextual inequalities release v0.19.0

73 curriculum families, 36 bilingual author-draft lessons, ten topics and six separate development fixtures. All 237 mapped objectives remain planned. LI07/LI08 and LI-L4 complete implementation of the eight-family/four-lesson Unit 14 plan as author drafts.

Run `node tools/serve.mjs` here and open http://127.0.0.1:5175/secondary-mathquiz/#inequalities. The portable HTML also opens directly.

Development commands:

    node tools/build.mjs
    node --check tests/bundle-syntax.mjs
    node --check tests/acceptance-syntax.mjs
    node --test tests/*.test.mjs
    node tools/make-inequality-context-samples.mjs
    node tools/run-headless-qa.mjs --inequality-contexts
    node tools/run-headless-qa.mjs --print --inequality-contexts

CI supplies Chrome/ChromeDriver and Chinese fonts. Configure MATHQUIZ_CHROME and MATHQUIZ_CHROMEDRIVER for local checks. Existing --inequality-solving, --inequality-concepts, --construction, --surds and foundation flags keep their separate report identities. Rebuild default/portable/QA copies together after source edits.

All 154 Node tests, both bundle syntax checks, all 52 browser workflows and all 32 bilingual context worksheet HTML pages pass in CI. Six new tests independently check contextual models, exact count limits, model choices, final counts, exposure, drafts/review invalidation, backups/papers and bundle parity. See planning/release-inequality-contexts-v1.md and its raw reports/provenance.

LI07 uses direct model-selection choices; LI08 uses the existing exact number-literal answer contract. A nonnegative whole count is not a real half-line. Written modelling/neighbor checks require manual review. Historical family versions, snapshots, backup schema 1 and paper schema 1 remain supported. All official classifications, source wording, prerequisites and coverage states are unchanged.

Actual PDF/physical printing, native keyboard/zoom, spoken output and independent content/classroom review remain pending.

Next development checkpoint: [standalone integer-index core](planning/index-core-v1.md). Exact power evaluation and versioned monomial/domain/form checks pass 20 new tests; all 174 Node tests pass locally. The new modules are deliberately not connected to the shared marker, lessons or bundles yet. Published application version/counts and all historical contracts remain unchanged. Follow the Unit 10 plan's integration gate before exposing free-entry tasks.
