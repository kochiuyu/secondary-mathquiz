# Secondary MathQuiz · S2 inquiry and investigation v0.58.0

The app contains 341 curriculum question families, 130 bilingual author-draft lessons and 30 topic paths across 28 units. [S2 Unit 32](../planning/topics/investigations.md) adds three linked investigations to the shared statement. [S2 Unit 9](../planning/topics/simultaneous.md) connects graphs, simultaneous equations and modelling. [S2 Unit 12](../planning/topics/identities.md) covers proof, expansion and factorisation using identities. [S2 Unit 11](../planning/topics/polynomials.md) covers signed terms, operations and factorisation. [S2 Unit 31](../planning/topics/probability.md) covers events, relative frequency, tables and games. [S2 Unit 23](../planning/topics/quad.md) covers properties, proofs, midpoints, intercepts and congruence in six lessons. [S2 Unit 22](../planning/topics/similar.md) adds four Foundation lessons on similarity and an optional fractal investigation. S2 Unit 16 adds four Foundation lessons on arcs, area and composite figures. The optional fifth lesson explores Liu Hui’s polygon method and estimates of π. [Unit 16 teaching and worksheet guide](../planning/topics/sectors.md) S2 Unit 30 has four lessons on grouped data and weighted means. Its skill map, practice and worksheet choices are separate from the S1 lessons in the same unit. [Unit 30 teaching and worksheet guide](../planning/topics/grouped.md) S2 Unit 25 adds four lessons with a rearrangement proof, exact converse checks, practical problems and a separate enrichment investigation. [Unit 25 worksheets and curriculum guide](../planning/topics/pythagoras.md) S2 Unit 21 adds seven lessons with separate Foundation, Non-foundation and enrichment worksheets. [Unit 21 curriculum and worksheet guide](../planning/topics/congruent.md) S2 Unit 17 adds three Foundation lessons on solids, sections and sketches and two enrichment lessons on views and regular polyhedra. [Unit 17 worksheets and curriculum scope](../planning/topics/solids.md) Unit 15 has four lessons. Its eight Foundation question types cover rounded readings, errors and area limits. The two optional tasks use batch measurements. Each lesson has a worksheet in both languages. The `measurement-pdfs` artifact contains eight A4 PDFs, including the pupil papers and worked keys for both routes. [Unit 15 review](../planning/topics/measurement.md)

Open `Secondary_MathQuiz_Prototype.html` directly, or run `node tools/serve.mjs` here and open http://127.0.0.1:5175/secondary-mathquiz/#home. Search the lesson library in either language or choose a year. In Practice or Worksheets, select a unit or a year and the number of questions. Expand “Choose individual question types” to customise the selection. Open Skill map to see how the 102 objectives with authored questions connect. The map uses the catalogue’s suggested prerequisites and the active learner’s saved lesson and answer history.

Development commands:

    node tools/build.mjs
    node --check tests/bundle-syntax.mjs
    node --check tests/acceptance-syntax.mjs
    node --test tests/*.test.mjs
    node tools/proof-investigations.mjs <output-directory>
    node tools/proof-simultaneous.mjs <output-directory>
    node tools/proof-identities.mjs <output-directory>
    node tools/proof-polynomials.mjs <output-directory>
    node tools/proof-probability.mjs <output-directory>
    node tools/proof-quad.mjs <output-directory>
    node tools/proof-similar.mjs <output-directory>
    node tools/proof-sectors.mjs <output-directory>
    node tools/proof-grouped.mjs <output-directory>
    node tools/proof-pythagoras.mjs <output-directory>
    node tools/proof-congruent.mjs <output-directory>
    node tools/proof-solids.mjs <output-directory>
    node tools/proof-measurement.mjs <output-directory>
    node tools/proof-inquiry.mjs <output-directory>
    node tools/proof-organisation.mjs <output-directory>
    node tools/proof-coordinates.mjs <output-directory>
    node tools/proof-polygons.mjs <output-directory>
    node tools/proof-angles.mjs <output-directory>
    node tools/proof-equations.mjs <output-directory>
    node tools/proof-expressions.mjs <output-directory>
    node tools/proof-ratios.mjs <output-directory>
    node tools/proof-percentages.mjs <output-directory>
    node tools/make-inequality-context-samples.mjs
    node tools/run-headless-qa.mjs --inequality-contexts
    node tools/run-headless-qa.mjs --print --inequality-contexts

CI supplies Chrome/ChromeDriver and Chinese fonts. Configure MATHQUIZ_CHROME and MATHQUIZ_CHROMEDRIVER for local checks. Existing --inequality-solving, --inequality-concepts, --construction, --surds and foundation flags keep their separate report identities. Rebuild default/portable/QA copies together after source edits.

The earlier inequality checkpoint passed 154 Node tests, both bundle syntax checks, 52 browser workflows and 32 bilingual context worksheet HTML pages in CI. Six new tests independently check contextual models, exact count limits, model choices, final counts, exposure, drafts/review invalidation, backups/papers and bundle parity. See planning/release-inequality-contexts-v1.md and its raw reports/provenance.

LI07 uses direct model-selection choices; LI08 uses the existing exact number-literal answer contract. A nonnegative whole count is not a real half-line. Written modelling/neighbor checks require manual review. Historical family versions, snapshots, backup schema 1 and paper schema 1 remain supported. All official classifications, source wording, prerequisites and coverage states are unchanged.

The geometry and data worksheet checks print the Unit 19, Unit 20, Unit 26 and Unit 28 samples in both languages and check the A4 pages, headings and worked solutions. Physical printing, native keyboard/zoom, spoken output and independent content/classroom review remain pending.

Foundation Unit 10 now includes [scientific notation and scale](planning/release-scientific-notation-v1.md): exact ordinary/scientific conversions, same-unit comparisons, retained language-independent drafts and form-aware feedback. The [binary and denary lesson](planning/release-binary-v1.md) is a separate Non-foundation route. [Hexadecimal](planning/release-hexadecimal-v1.md) is available as separate optional Enrichment. Neither is part of default Foundation practice.
