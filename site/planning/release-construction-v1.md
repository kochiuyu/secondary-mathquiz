# Optional construction author draft — v0.16.0

Prepared 29 November 2026 (Hong Kong), after PR #3 merged the surd route.

## Learner changes

RI09 and RI-L5 implement the final planned Unit 4 slice: from AB = 1, construct 1/2, sqrt(2) and 1+sqrt(2) using an unmarked straightedge and compass. The bilingual lesson supplies midpoint and perpendicular recaps, unit-leg and Pythagoras justification, compass transfer, rational/irrational comparisons and limits of physical drawings. All work is optional and manually reviewed. The current source brief and retained JS-4-4 classification are unchanged; JS-20-5 is not represented as teaching all these recap skills.

The site now has 65 curriculum families and 32 bilingual lessons. Unit 4 has nine families and five lessons as author drafts. Six development fixtures remain separate; all 237 official-objective coverage records remain planned.

## Evidence and saved work

Lesson actions create one investigation. The response stores a short text summary and written method; drawings must be retained separately. Any nonempty response is recorded as manual, never correct/incorrect. Automatic-score denominators exclude the activity. Editing either summary or method invalidates self-review. A constant conceptual exposure key prevents a new seed from relabelling the same investigation as fresh.

The starter diagram contains only the unit segment. Worked illustrations are disclosed separately, and matching printable student/key pages retain the same specification fingerprint. Student sheets have a drawing area; all key marks require manual review. Actual drawing coordinates or measured decimals never determine correctness.

Existing contracts, generator versions, backups, historical snapshots and paper schema 1 remain supported. Generic practice, generic papers, topic defaults and foundation/surd actions exclude RI09 unless it is explicitly selected through the optional route/builder.

## Verification

- All 121 Node tests and both bundle syntax checks pass locally. The tests independently check the perpendicular unit-leg model, wholly manual scoring, draft/review invalidation, exposure, backups, papers, module/portable/QA parity and application event wiring. See construction-tests.txt.
- The runner defines 45 workflows. A43–A45 cover bilingual optional lessons/mobile figures, manual drafts/reload/backups/review, worksheet identity/drawing space/manual key and default exclusion.
- Four generated bilingual student/key documents contain four HTML pages in samples/construction/; browser layout is separate from generation.
- All 45 current-source headless browser workflows and all four worksheet HTML pages pass in [CI run 46274987137](https://github.com/kochiuyu/secondary-mathquiz/actions/runs/46274987137). Raw reports: browser-construction-run.json and construction-print-layout.json; summary/provenance: construction-checks.json and construction-ci-provenance.json. Both reports match application SHA-256 `f076c7680db88d50260d1e679dddcf09468f20c75cf7d9d0a9ad93eece5e4fb8` and the generated worksheet fingerprints. The preview test waits for the asynchronous student/key render before inspecting it. Historical reports retain their original source identity.

Actual PDF/physical printing, native keyboard/zoom, spoken output and independent mathematics/Traditional Chinese/classroom review remain pending. No automated check certifies a learner’s physical construction.
