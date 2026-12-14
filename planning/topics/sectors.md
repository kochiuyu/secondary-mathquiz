# S2 Unit 16 · Arc lengths and areas of sectors 弧長和扇形面積

Choose **Lessons → S2** and search for **16**, **arc lengths** or **弧長**. The first four lessons form the Foundation route. Each lesson offers a changing diagram, worked examples, fresh practice, an independent check and a worksheet. The skill map links both application lessons to JS-16-3.

| Lesson | Skill and questions | Classroom prompt |
| --- | --- | --- |
| How far along the rim? | JS-16-1 · AS01–03 | On a clock of radius 6 cm, compare 4 and 8 divisions. Why do the lengths go from 4π to 8π cm? What must stay fixed? |
| From an arc to a sector | JS-16-2 · AS04–06 | Keep 120° and change the radius from 6 cm to 12 cm. The arc doubles from 4π to 8π cm. The area changes from 12π to 48π cm². Explain the different factors. |
| Work backwards from an area | JS-16-3 · AS07–09 | Test the circular mats in a 10 cm square box. The 25π cm² mat just fits. Ask pupils to check by putting the radius back into the formula. |
| Trace the boundary or cover the surface? | JS-16-3 · AS10–12 | Trace the flower bed with a finger. Explain why the shared diameter disappears from the fence calculation. Mark the two radii of a moving wiper before subtracting the sector areas. |
| Liu Hui and the gaps around a polygon | JS-16-4 · AS13–16 · Optional enrichment | Mark the midpoints of the arcs between adjacent vertices. Look for the added triangles. Explain why the new polygon still leaves gaps, even when they are too small to see. |

## Notes for teaching and marking

- A full turn splits into equal angles. Rotation matches the corresponding arcs and sectors. The same fraction applies to both circumference and area. In a comparison across circles check the two radii as well as the angles. A reflex angle follows the longer arc.
- Keep π unless the question supplies a substitution. Where the answer is kπ, write the number k in the space before π and give the full quantity with units in the working. The quiz accepts exact numerical equivalents. Use the full value obtained with any given substitution. Calculators are allowed.
- For the optional exploration, the displayed regular polygon areas come from splitting a polygon into triangles with a common vertex at the centre. For a radius of 10 cm, the areas are rounded to the nearest 0.01 cm². The questions scale these estimates by the square of the radius factor. Use the displayed data for the numerical answer. Statements about gaps refer to actual polygons. The pupils do not need trigonometry or a proof by limits.
- The naming follows the Education Bureau’s [Liu Hui course](https://www.edb.gov.hk/en/curriculum-development/kla/ma/res/js/huilu.html) and [中文課程介紹](https://www.edb.gov.hk/tc/curriculum-development/kla/ma/res/js/Huilu.html). Use 3.14 for Huilu (徽率). Zu Chongzhi’s yuelu (約率) is 22/7 and milu (密率), also called Tsulu (祖率), is 355/113. See the [Unit 16 notes on the historical ratios](https://www.edb.gov.hk/attachment/en/curriculum-development/kla/ma/curr/EN_KS3_e.pdf#page=42).
- Each question carries one mark for a number or choice and one for working or reasoning. The quiz checks only the closed response. Use the worked key to review the explanation, allowing other valid methods.

[2017 objectives, PDF pp. 22–23](https://www.edb.gov.hk/attachment/en/curriculum-development/kla/ma/curr/jsmc2017_e.pdf#page=22) · [學習重點，PDF 第 19 至 20 頁](https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/ma/curr/jsmc2017_tc.pdf#page=19) · [Explanatory notes, pp. 36–37](https://www.edb.gov.hk/attachment/en/curriculum-development/kla/ma/curr/EN_KS3_e.pdf#page=41) · [課程闡釋，第 30 至 31 頁](https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/ma/curr/EN_KS3_tc.pdf#page=34)

## Reproduce the review sheets

From `site`, set `MATHQUIZ_CHROME` to the print browser with Poppler on the path. Run `node tools/proof-sectors.mjs <output-directory>`. Each language uses the same questions and numbers. The Foundation paper has 12 questions worth 24 marks on six pages. Optional enrichment has four questions worth eight marks on two pages. Pupil pages have six working lines per question. Worked keys keep the same question order and page breaks.

The [suggested S2 route](../../site/curriculum/routes.json) continues with **Unit 22, Similar triangles 相似三角形**, JS-22-1 to JS-22-4.
