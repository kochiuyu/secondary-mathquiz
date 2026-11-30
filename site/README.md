# Secondary MathQuiz - inequality concepts candidate v0.17.0

69 curriculum families and 34 bilingual author-draft lessons across ten topics. Six development fixtures remain separate; all 237 mapped objectives remain planned. LI01-LI04 and LI-L1/LI-L2 introduce meaning, real-number rays, exact membership and order properties.

Run `node tools/serve.mjs` here and open http://127.0.0.1:5175/secondary-mathquiz/#inequalities. The portable HTML also opens directly.

Development commands:

    node tools/build.mjs
    node --check tests/bundle-syntax.mjs
    node --check tests/acceptance-syntax.mjs
    node --test tests/*.test.mjs
    node tools/make-inequality-concept-samples.mjs
    node tools/run-headless-qa.mjs --inequality-concepts
    node tools/run-headless-qa.mjs --print --inequality-concepts

Chrome/ChromeDriver and Chinese fonts are supplied in CI; local executables may be configured with MATHQUIZ_CHROME and MATHQUIZ_CHROMEDRIVER. The new sample flag writes separate evidence names. Construction, surd and default foundation samples remain available with their earlier flags. Rebuild default/portable/QA copies together after source edits.

All 141 Node tests and both syntax checks pass locally. Browser workflows A01-A48 and 24 bilingual booklet HTML page measurements are pending in CI. See planning/release-inequality-concepts-v1.md for actual candidate evidence. Local Chrome could not launch in this managed environment, so no local browser pass is claimed.

Selections use the existing choice contract. Explanations remain manual, and editing an answer or reason invalidates self-review. Numeric renaming does not create fresh conceptual evidence. Exact rational data determines membership and graph endpoints; pixels do not mark answers. Number-line alternatives include the boundary, direction and inclusion in text.

The standalone exact inequality contract remains outside shared marking and bundles until LI05/LI06 integration. Historical generator versions, backups, papers and optional/non-foundation defaults remain supported. Actual PDF/physical printing, native keyboard/zoom, spoken output and independent content/classroom review remain pending.
