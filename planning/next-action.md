# Handoff - exact inequality core implemented

The Unit 14 plan is on main at 353fc384b3e9c0489523a7387fd067f944cbf46c, following the merged optional-construction PR #4. Read topics/inequalities.md and its source-check record for the bilingual source boundary. All four Unit 14 objectives remain Foundation; compound and/or inequalities stay outside this junior slice.

Step 1 is implemented as a standalone module: site/src/math/inequalities.mjs. It parses bounded affine comparisons using exact rationals, canonicalises real half-lines, checks direction/strictness/boundary and distinguishes equivalent values from the requested solved form. Zero net coefficients produce internal all/empty outcomes without division; the version-1 learner contract supports proper rays only. See site/planning/inequality-core-v1.md for schema and API details.

All 135 Node tests (121 existing plus 14 new), both existing bundle syntax checks and the new module syntax check pass. Independent tests cover 2,400 rational cross-product cases and 1,200 constructed transformations, plus near misses, resource limits, Unicode and malformed/future contracts. CI run 46281123063 passed, including 45 browser workflows and four existing worksheet HTML pages for the unchanged application. See site/planning/inequality-core-checks.json and inequality-core-ci-provenance.json. Module SHA-256: 1becac338f69b53ea807b1180e78a599a5f4d4ed4d6bcbe852d1042c1de29ed7. No new module browser/UI integration is claimed.

The current application is unchanged: v0.16.0, 65 curriculum families, 32 bilingual lessons, six separate development fixtures and all 237 coverage states planned. Application SHA-256 remains f076c7680db88d50260d1e679dddcf09468f20c75cf7d9d0a9ad93eece5e4fb8. The new module is deliberately absent from the registry, shared-marker dispatch and application/portable/QA bundles. Preserve historical construction/surd/foundation reports.

Next concrete step: implement the proposed site-authored readiness correction across objectives.json, prerequisites.json and the generated catalogue, preserving official wording, classifications, S3 proposal and coverage states. Then author LI01-LI04 and LI-L1/LI-L2 with exact-number membership, stable phrase/graph choices, operation-sign conditions, accessible equal-scale number lines and separate manual reasons. Their closed choices can use existing contracts; free drawings remain manually reviewed. Keep reading/exposure, assisted work and fresh checks distinct.

Before LI05/LI06, connect the versioned inequality contract through shared marking, bilingual entry/feedback, solved-form validation, answer drafts, sessions/backups, papers, rendering and default/portable/QA builds with parity tests. Do not infer that importing the standalone module updates those paths. Its pure marker cannot itself save drafts or invalidate a session review.

Continue with LI07/LI08 and LI-L4 for contextual modelling and feasible integer counts after the relevant integration. Real-ray equality is not integer-domain equality; contextual count extremes need exact floor/ceiling and adjacent-count checks. See the brief's implementation sequence and exit evidence.

Independent mathematics/Traditional Chinese/classroom review, native keyboard/zoom, spoken output and actual PDF/physical printing remain separate pending work. A correct relation does not verify a written explanation.
