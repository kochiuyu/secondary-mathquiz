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
- Current-source CI browser and booklet measurements are pending at candidate creation. The local Chrome process failed to launch because its crash service could not start; this produced no browser acceptance claim. Historical foundation reports remain unchanged. New reports use `browser-surds-run.json` and `surds-print-layout.json`.

Actual PDF/physical printing, native keyboard/zoom, spoken output and independent mathematics/Traditional Chinese/classroom review remain pending. HTML geometry does not substitute for those observations.
