# Secondary MathQuiz — inequality solving candidate v0.18.0

71 curriculum families, 35 bilingual author-draft lessons, ten topics and six separate development fixtures. All 237 mapped objectives remain planned. LI05–LI06 and LI-L3 extend the existing inequality concepts with exact solving and manually reviewed number-line sketches.

Run `node tools/serve.mjs` here and open http://127.0.0.1:5175/secondary-mathquiz/#inequalities. The portable HTML also opens directly.

Development commands:

    node tools/build.mjs
    node --check tests/bundle-syntax.mjs
    node --check tests/acceptance-syntax.mjs
    node --test tests/*.test.mjs
    node tools/make-inequality-solving-samples.mjs
    node tools/run-headless-qa.mjs --inequality-solving
    node tools/run-headless-qa.mjs --print --inequality-solving

Chrome/ChromeDriver and Chinese fonts are supplied in CI. Configure MATHQUIZ_CHROME and MATHQUIZ_CHROMEDRIVER for local checks. Older --inequality-concepts, --construction, --surds and foundation flags remain available and write their separate historical reports. Rebuild default/portable/QA copies together after source edits.

All 148 Node tests and both bundle syntax checks pass locally. Seven new tests cover 1,200 independent rational reconstructions, neighboring values, exact/form feedback, bilingual entry previews, saved relation/reason drafts, review invalidation, malformed snapshots, backups/papers and bundle parity. Hosted browser and booklet verification is pending; see planning/release-inequality-solving-v1.md.

Inequality answers use the existing response string: a complete relation such as x >= -3/2, not a scalar endpoint. Invalid/unsupported drafts remain saved but do not create a submitted attempt. Unknown/future contracts are rejected. A preview shows the supported original entry and does not canonicalise it to a solved answer. Automatic relation credit is separate from method and drawing review.

All prior generator versions, sessions/backups and paper schema 1 stay supported. LI07/LI08 contextual families remain reserved. Actual PDF/physical printing and independent content/classroom review remain pending.
