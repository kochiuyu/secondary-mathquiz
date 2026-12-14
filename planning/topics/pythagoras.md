# S2 Unit 25 · Pythagoras’ theorem 畢氏定理

In the offline quiz choose **Lessons → S2 → Pythagoras’ theorem**, or search for **25** or **畢氏定理**. Each lesson links to a skill, practice, an independent check and a worksheet. The topic page keeps optional triples separate from the first three lessons.

| Objective | Route | Tasks |
| --- | --- | --- |
| JS-25-1 | Foundation | Identify the hypotenuse of a turned triangle, compare areas of the three squares and prove the theorem by rearrangement. |
| JS-25-2 | Foundation | Compare exact squared lengths, identify the angle opposite the longest side and explain why a rounded match can mislead. |
| JS-25-3 | Foundation | Compare routes across a playground, find a display height, work through two triangles in a roof and test a garden corner. |
| JS-25-4 | Optional enrichment | Scale a triple, generate a triple from two integers and investigate triples with consecutive larger sides. |

## Teaching notes

- In the proof, ask pupils to explain why each corner of the central gap is a right angle. Its four equal sides alone would only establish a rhombus. Changing a leg helps pupils see what stays the same. The area argument proves the general result.
- Compare triangles with sides 6, 8, 9 and 6, 8, 10. Ask which side faces the possible right angle. A known right angle allows the theorem to be used. Exact equality of the squared lengths allows the converse to be used. A proof of the converse is outside this lesson.
- For the model roof, let pupils cover one triangle at a time. They can carry the shared height squared directly into the second calculation.
- The quiz checks choices and numerical answers. A teacher reviews written justifications, the whole area proof and the open investigation. The keys include marking guidance. No answers or completed right-angle marks for the converse questions appear on the pupil sheets.

[Education Bureau explanatory notes, Unit 25, pp. 60–61](https://www.edb.gov.hk/attachment/en/curriculum-development/kla/ma/curr/EN_KS3_e.pdf#page=65) · [教育局課程闡釋，第 25 單元，第 50 至 51 頁](https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/ma/curr/EN_KS3_tc.pdf#page=54)

## Reproduce the worksheets

From `site`, set `MATHQUIZ_CHROME` to the print browser, put Poppler on the path and run `node tools/proof-pythagoras.mjs <output-directory>`. Each of the `foundation` and `enrichment` folders receives an English and a Traditional Chinese pupil sheet and worked key. The nine Foundation questions carry 21 marks and the three optional questions carry 7. Both editions use the same numbers and six lines of working space per question.

The [suggested S2 route](../../site/curriculum/routes.json) next returns to **Unit 30, Measures of central tendency 集中趨勢的度量**. The [S2 Unit 30 lessons](grouped.md) cover JS-30-3 for grouped data and JS-30-6 and JS-30-7 for weighted mean. The S1 lessons cover a different subset.
