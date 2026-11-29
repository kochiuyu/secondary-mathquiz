# Rational and irrational numbers — foundation candidate v0.14.0

Verified 2026-11-29 (Hong Kong). This candidate adds RI01–RI04 and RI-L1/RI-L2 in English and Traditional Chinese: 60 curriculum families and 29 bilingual author-draft lessons across nine topics. It has not yet been deployed. All 237 curriculum records remain planned.

Foundation work covers exact integer nth roots, root signs, rational/irrational classification and strict integer bounds for positive/negative nonsquare roots. Native MathML renders roots and recurring decimals. Explanations and sketches need manual review. Existing number/choice contracts and historical snapshots remain supported. Non-foundation RI05–RI08 and optional RI09 are not exposed.

All 110 Node tests and both bundle syntax checks pass. All 39 current-source browser workflows pass in isolated headless Chrome, including 390px lesson reflow, bilingual drafts/reload, separate manual reasons, paper snapshots and native math geometry. A build guard now checks that declared workflow IDs and actual runner steps agree; this caught the three foundation rows missing from the original definitions. The headless harness uses the real compositor clock for animation-frame-dependent checks.

All four new bilingual student/key documents pass HTML geometry checks: 24 A4 pages, correct numbering, working lines, footer clearance, student/key separation, rendered math and specification fingerprints. Raw reports: browser-rational-foundation-run.json and rational-print-layout.json. Aggregate: rational-foundation-checks.json. Application SHA-256: 1735172367a8cf439789ff2f52674849d8aebbb37fa49cdc436af0275dc769fc. CI evidence: https://github.com/kochiuyu/secondary-mathquiz/actions/runs/46267354708.

These are automated browser measurements, not a completed manual acceptance record. Native keyboard/zoom, spoken assistive output, actual PDFs/physical printing and independent mathematics/Traditional Chinese/classroom review remain pending. Earlier release evidence retains its original source identity. This is the foundation slice, not complete Unit 4 coverage.
