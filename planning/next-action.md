# Handoff — Unit 4 foundation candidate verified

RI01–RI04 and RI-L1/RI-L2 are implemented in English and Traditional Chinese. The candidate contains 60 curriculum families and 29 bilingual author-draft lessons across nine topics. All 237 coverage records remain planned; six development fixtures remain separate. RI05–RI09 are not yet available.

Verified 2026-11-29 (Hong Kong): all 110 Node tests, 39 current-source headless browser workflows and 24 new booklet HTML pages pass. Both bundle syntax checks pass. See site/planning/rational-foundation-checks.json and the linked raw reports/provenance. Workflow definitions and runner steps are now checked together at build time. Browser timing uses the real compositor clock. Application SHA-256: 1735172367a8cf439789ff2f52674849d8aebbb37fa49cdc436af0275dc769fc.

The foundation candidate is ready for review before merging/publishing. Native keyboard/zoom, spoken output, actual PDF/physical printing and independent mathematics/Traditional Chinese/classroom review remain pending; do not replace those with automated geometry claims. Historical reports retain their source identity.

Then implement RI05–RI08 from planning/topics/rational.md: integrate the versioned exact-surd contract into shared marking, answer entry, sessions/backups, papers, rendering and portable/QA builds with parity tests. Keep the non-foundation route distinct from foundation defaults. Add RI09 later as optional and wholly manual. Preserve existing contracts and snapshots; never substitute a floating tolerance for irrational equality.
