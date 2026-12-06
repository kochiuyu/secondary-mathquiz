# S2 Unit 17 · 3-D figures 立體圖形

Open **Lessons → S2 → 3-D figures** in the portable quiz. Each skill on the S2 map opens its matching lesson and focused practice. Each lesson also makes a two-question worksheet and worked key. The topic hub offers a six-question Foundation paper and a separate four-question enrichment paper, both in English and Traditional Chinese.

| Objective | Lesson | Pupil work |
| --- | --- | --- |
| JS-17-1 · Foundation | Right, regular and oblique solids | Classify prisms and pyramids using the base and its alignment. Identify curved solids and explain why the regular tetrahedron is a polyhedron. |
| JS-17-2 · Foundation | Plane sections | Compare parallel cuts in upright and leaning models. Trace axial cuts, a cube-corner cut and central or displaced cuts through a solid sphere. |
| JS-17-3 · Foundation | Sketching solids | Draw right prisms, pyramids, circular cylinders and cones on paper. Indicate depth, perpendicularity and hidden parts. The online quiz saves a short note for review alongside the actual sketch. |
| JS-17-4 · Enrichment | Three orthographic views | Project cube stacks onto front, right and top views. Use the footprint and both height profiles to identify one possible plan. |
| JS-17-5 · Enrichment | Euler’s formula and regular polyhedra | Recover a missing count on a convex polyhedron. Test face-angle sums, find the five vertex arrangements and link them to the five Platonic solids. |

The pupil sheets leave drawing space and the keys show an example sketch with marking guidance. Other consistent viewpoints are valid. The quiz checks answer choices and numerical counts. A teacher reviews the drawings and reasons. Classroom trials, independent content review and a physical print are separate review steps.

## Curriculum sources

The English and Traditional Chinese explanatory notes use the centroid of the base to describe a right pyramid. Parallel-to-base sections of a prism or circular cylinder remain uniform when the solid leans. Orthographic views, Euler’s formula and the five convex regular polyhedra are enrichment. [English notes, Unit 17](https://www.edb.gov.hk/attachment/en/curriculum-development/kla/ma/curr/EN_KS3_e.pdf#page=43) · [繁體中文課程闡釋，第 17 單元](https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/ma/curr/EN_KS3_tc.pdf#page=36)

## Reproduce the worksheets

From `site`, run `node tools/proof-solids.mjs <output-directory>` with `MATHQUIZ_CHROME` pointing to the print browser and Poppler on the path. The two output folders, `foundation` and `enrichment`, each contain English and Traditional Chinese pupil PDFs and keys. The proof checks question and answer alignment, drawing space, diagram captions, page numbering and A4 size.

The next unfinished S2 unit in the suggested first-teaching order is **Unit 21, Congruent triangles 全等三角形**, objectives JS-21-1 through JS-21-7. [Suggested route](../../site/curriculum/routes.json)
