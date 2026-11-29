# Exact-surd author-draft candidate — v0.15.0

Prepared 29 November 2026 (Hong Kong), following the merged foundation release.

## Learner changes

Four new families (RI05–RI08) and two English/Traditional Chinese lessons (RI-L3/RI-L4) cover simplification with rational radicands/coefficients, collection of like surds, unlike sums, cancellation, products and division/rationalisation with a nonzero single-term denominator. The existing Unit 4 source brief supplies the curriculum boundary. Binomial denominators, conjugate methods, fractional indices and nested roots are outside this slice.

The additional route is marked non-foundation and remains outside foundation and generic defaults. The site now has 64 curriculum families and 31 bilingual lessons; six development fixtures stay separate. All 237 objective coverage states remain planned.

## Exact work and compatibility

The existing bounded quadratic-surd module is connected through a shared opt-in marker, answer entry, safe native MathML preview, caret-aware root button, sessions/backups, papers and portable/QA builds. The new version-1 contract stores canonical terms as exact rational coefficients indexed by squarefree radicands. Equality uses those coefficients. Structural form checking distinguishes an equivalent value from a simplest-form answer. Unsupported expressions retain the learner draft without becoming an attempt. Explanations remain manually reviewed; edits invalidate previous self-review.

Existing number/expression/set/choice/manual contracts, generator versions, historical currency snapshots, paper schema 1 and saved sessions remain supported. Generated model/contract changes are rejected on import rather than silently recomputed. No application migration rewrites learner work.

## Verification

- All 115 Node tests pass, including an independent integer/fraction oracle for 1,600 generated surd models and module/portable/QA marker parity.
- Both bundle syntax checks pass. `site/planning/surds-tests.txt` retains the test output.
- The browser runner defines 42 actual workflows, checked against their declared IDs at build time. New A40–A42 cover bilingual lessons/mobile reflow; exact marking/form feedback/root insertion/preview/drafts/reload/backups/manual review; and paper identities/default-route separation.
- Four generated student/key booklets contain 16 HTML pages, with English/Traditional Chinese specifications and fingerprints in `samples/surds/`.
- All 42 current-source headless browser workflows and all 16 booklet HTML pages passed in [CI run 46271480712](https://github.com/kochiuyu/secondary-mathquiz/actions/runs/46271480712). The reports are `browser-surds-run.json` and `surds-print-layout.json`, with `surds-checks.json` and `surds-ci-provenance.json` recording the source and run identity. Both reports match application SHA-256 `fe4c03632eb1ac321a5492ecb064b170b49b33b9a9783395a1dfa22f2c62b086` and the generated booklet fingerprints. Historical foundation reports remain unchanged. The local Chrome launch produced no evidence; the recorded execution uses CI Chrome/ChromeDriver with the real compositor clock.

Actual PDF/physical printing, native keyboard/zoom, spoken output and independent mathematics/Traditional Chinese/classroom review remain pending. HTML geometry does not substitute for those observations.
