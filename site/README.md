# Secondary MathQuiz — exact-surd candidate v0.15.0

64 curriculum families and 31 bilingual author-draft lessons across nine topics. RI01–RI04 remain the foundation route. RI05–RI08 and RI-L3/RI-L4 form an additional non-foundation route. Six development fixtures remain separate; all 237 curriculum records remain planned. RI09 optional construction is not yet implemented.

Run `node tools/serve.mjs` here and open http://127.0.0.1:5175/secondary-mathquiz/#rational. The portable HTML also opens directly.

Development commands:

    node tools/build.mjs
    node --check tests/bundle-syntax.mjs
    node --check tests/acceptance-syntax.mjs
    node --test tests/*.test.mjs
    node tools/make-surd-samples.mjs
    node tools/run-headless-qa.mjs --surds
    node tools/run-headless-qa.mjs --print --surds

The browser commands need an installed Chrome/ChromeDriver pair (`MATHQUIZ_CHROME`, `MATHQUIZ_CHROMEDRIVER`). CI supplies both and Chinese fonts. `--surds` writes new evidence names so historical foundation reports are preserved. Rebuild default/portable/QA copies together after source edits. All 115 Node tests, both syntax checks, all 42 current-source browser workflows and all 16 booklet HTML pages pass. See planning/release-surds-v1.md, planning/surds-checks.json and the linked raw reports/CI provenance.

The opt-in `quadratic-surd` contract has version 1 and a canonical coefficient map. `src/math/marking.mjs` dispatches new contracts to the bounded surd marker; legacy exact parsers remain unchanged. Simplest-form checking is structural. Decimal approximations do not equal irrational answers. Answers can include unlike-term sums, rational results and cancellation to zero. Unsupported input is retained for editing and is excluded from attempts. The root button inserts `sqrt()` at the caret; previews show the entered expression without simplifying it.

Generic practice/paper defaults and the foundation actions exclude RI05–RI08. Additional route and lesson actions opt in explicitly. Reading or reusing conceptual models records exposure; changing numbers does not make a fresh check. Edited answers/reasons invalidate self-review. Automatic final-answer scores do not certify written reasoning.

Actual PDFs/physical printing, native keyboard/zoom, spoken output and independent mathematics/Traditional Chinese/classroom review remain pending. Learner work stays in the browser; export backups before moving devices.
