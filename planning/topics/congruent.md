# S2 Unit 21 · Congruent triangles 全等三角形

Open **Lessons → S2 → Congruent triangles** in the offline quiz. The seven lessons each link to their skill-map objective, practice, an independent check and a focused worksheet. The hub also makes whole-group worksheets and worked keys in English and Traditional Chinese.

| Objective | Group | Pupil work |
| --- | --- | --- |
| JS-21-1 | Foundation | Superpose a tracing, put corresponding vertices in order and transfer a side length or an angle. |
| JS-21-2 | Foundation | Use SSS, SAS, ASA, AAS and RHS to prove congruence. Test AAA by enlargement and SSA with two possible compass intersections. |
| JS-21-3 | Foundation | Prove the base-angle property using SAS in reversed vertex order. Find a missing angle using interior or exterior angles. |
| JS-21-4 | Foundation | Use the equal angles and their shared included side in an ASA proof of the converse. Find an equal side from the perimeter. |
| JS-21-5 | Non-foundation | Construct angle and perpendicular bisectors, perpendiculars through points on or off a line, a parallel, special angles and a square. Retain the compass arcs. |
| JS-21-6 | Non-foundation | Compare rigid copies of notched tiles, semicircular regions and equal-perimeter rectangles. |
| JS-21-7 | Enrichment | Investigate repeated halves of a full turn and of 120°. Construct a target angle in two ways and check each geometrically. |

The Foundation and Non-foundation papers each draw eight questions, and the enrichment paper draws two. The teacher checks proofs, constructions and written reasons. The online quiz checks numerical and choice answers and saves the pupil’s construction note. The pupil sheets provide starting figures large enough for compasses and an unmarked straightedge. The worked keys show construction arcs and marking guidance.

The Foundation proof of equal base angles compares the same triangle in two vertex orders by SAS. The converse uses ASA. Both follow the Education Bureau’s sequence without depending on a midpoint construction to establish the base-angle property. [English explanatory notes, Unit 21](https://www.edb.gov.hk/attachment/en/curriculum-development/kla/ma/curr/EN_KS3_e.pdf#page=55) · [繁體中文課程闡釋，第 21 單元](https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/ma/curr/EN_KS3_tc.pdf#page=46)

## Reproduce the worksheets

From `site`, run `node tools/proof-congruent.mjs <output-directory>` with `MATHQUIZ_CHROME` set to the print browser and Poppler on the path. The `foundation`, `non-foundation` and `enrichment` folders each receive an English and a Traditional Chinese pupil sheet and worked key. The proof checks physical A4 page dimensions, page numbering, question alignment, compass starters, key diagrams, answers and marking criteria.

The next unfinished S2 unit is **Unit 25, Pythagoras’ theorem 畢氏定理**, objectives JS-25-1 through JS-25-4. [Suggested teaching order](../../site/curriculum/routes.json)
