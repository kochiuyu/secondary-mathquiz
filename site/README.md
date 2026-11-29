# Secondary MathQuiz — optional construction candidate v0.16.0

65 curriculum families and 32 bilingual author-draft lessons across nine topics. Unit 4 has four foundation families, four additional non-foundation surd families and the optional manual RI09 investigation, with five bilingual lessons. Six development fixtures remain separate; all 237 curriculum records remain planned.

Run `node tools/serve.mjs` here and open http://127.0.0.1:5175/secondary-mathquiz/#rational. The portable HTML also opens directly.

Development commands:

    node tools/build.mjs
    node --check tests/bundle-syntax.mjs
    node --check tests/acceptance-syntax.mjs
    node --test tests/*.test.mjs
    node tools/make-construction-samples.mjs
    node tools/run-headless-qa.mjs --construction
    node tools/run-headless-qa.mjs --print --construction

Browser commands require Chrome/ChromeDriver (`MATHQUIZ_CHROME`, `MATHQUIZ_CHROMEDRIVER`); CI supplies both and Chinese fonts. `--construction` writes new report names and checks the four bilingual student/key worksheet pages. Older `--surds` and default foundation sample checks remain available. Rebuild default/portable/QA copies together after source edits. All 121 Node tests, both syntax checks, all 45 current-source browser workflows and all four worksheet HTML pages pass. See planning/release-construction-v1.md, planning/construction-checks.json and the linked raw reports/CI provenance.

RI09 uses the existing manual contract: even a decimal-only submission stays manual and never becomes automatically correct. The lesson gives the unit/tool assumptions and actual midpoint/perpendicular construction recaps before Pythagoras and compass transfer. A starter figure does not reveal the completed construction. Worked diagrams appear in the lesson disclosure, revealed session solution and paper key. Student worksheets include drawing space. Online sessions save text summaries and steps; drawings are retained separately.

Foundation, generic practice/paper and generic topic defaults exclude the optional activity. Lesson actions create one manual investigation. Number/seed changes do not create fresh conceptual evidence. Editing the summary or method invalidates self-review. Existing generator versions, exact-surd contracts, backups and paper schema 1 remain supported. No coverage state or official classification changes.

Actual PDFs/physical printing, native keyboard/zoom, spoken output and independent mathematics/Traditional Chinese/classroom review remain pending. Geometry checks cannot certify a learner construction. Export browser-local learner work before moving devices.
