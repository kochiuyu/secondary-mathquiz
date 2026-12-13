# S2 Unit 23 · Quadrilaterals 四邊形

This teaching draft follows the [suggested S2 route](../../site/curriculum/routes.json). See the source register for the EDB Junior Secondary Mathematics Curriculum (2017), objectives 23.1–23.6, and the explanatory notes, printed pages 55–57. The notes allow 13 periods. The six lessons can span more than one period each.

| Lesson | Focus | Practice | Objective |
| --- | --- | --- | --- |
| 1 | Derive properties from parallel sides 從平行線推論性質 | QD01–03 | JS-23-1 |
| 2 | Compare the diagonals of special parallelograms 比較特殊平行四邊形的對角線 | QD04–06 | JS-23-2 |
| 3 | Prove four sufficient conditions 證明四個充分條件 | QD07–10 | JS-23-3 |
| 4 | Identify a rectangle, rhombus or square by proof 證明長方形、菱形或正方形 | QD11–13 | JS-23-4 |
| 5 | Prove and apply the mid-point and intercept theorems 證明及運用中點定理和截線定理 | QD14–16 | JS-23-5 |
| 6 | Investigate congruence using a hinged frame 以鉸接框架探究全等 | QD17–20 | JS-23-6 |

## Teaching notes 教學建議

**Foundation · Lessons 1–2**

Draw AC before BD. Ask which angles are equal because of the parallel sides. Keep AO = OC and BO = OD on separate lines. To test the claim that AO = BO, first draw an oblique parallelogram and then a rectangle.

**基礎 · 第 1 至 2 課**

先畫 AC，再畫 BD。問哪些角因對邊平行而相等。分行寫出 AO = OC 及 BO = OD。先畫斜的平行四邊形，再畫長方形，檢驗 AO = BO 是否必然成立。

**Non-foundation · Lessons 3–5**

Ask pupils to write down what they know before naming the shape. A property may be used in reverse only when its converse has been proved. In QD10 the same pair of opposite sides must be equal and parallel. For QD13 first establish the parallelogram, then apply the results of QD11 and QD12.

**非基礎 · 第 3 至 5 課**

請學生先寫出已知條件，再判別圖形。須先證明逆命題才可反過來使用性質。第 10 題須是同一組對邊相等且平行。第 13 題先證明是平行四邊形，再運用第 11 及 12 題的結果。

For the mid-point theorem, extend DE to F with EF = DE. Use congruence and parallelogram DBCF. For equal intercepts, draw GH through E parallel to AC. Two parallelograms transfer equal lengths to GH. Congruent triangles then give DE = EF. This avoids relying on similarity to prove results that can themselves underpin the similarity tests.

證明中點定理時，延長 DE 至 F，使 EF = DE，再運用全等及平行四邊形 DBCF。證明截線定理時，過 E 作 GH 平行於 AC，以兩個平行四邊形把等長關係轉移到 GH，再由全等得 DE = EF。這樣可避免用相似三角形作循環論證。

**Enrichment · Lesson 6**

Trace a square and a slanted rhombus with the same side length. Measure a diagonal of each. Which measurement changes as the frame moves? Add a diagonal to a convex frame. Ask pupils to label the two pairs of matching triangles and explain the role of convexity.

**增潤 · 第 6 課**

描出邊長相同的正方形和斜菱形。各量度一條對角線。框架變形時哪個量度值改變？在凸框架加上一條對角線，請學生標示兩組對應三角形並解釋凸性的作用。

## Marking and print 評閱和列印

| A4 set | Questions | Marks | Pages per copy |
| --- | ---: | ---: | ---: |
| Foundation 基礎 | 6 | 12 | 3 |
| Non-foundation 非基礎 | 10 | 27 | 5 |
| Enrichment 增潤 | 4 | 10 | 2 |

Allow calculators. Use exact answers and units where applicable. Give one mark for each numerical answer or selection and one for its written justification. Review all three marks for each proof or open investigation manually. Award one each for relevant facts or a labelled construction, a valid chain of reasoning, and the requested conclusion. Accept alternative correct arguments. Keep sketches on paper.

可用計算機。寫出準確答案及適用的單位。數值題和選擇題的答案及書面理由各佔一分。證明題及開放探究題全題由教師評閱，已知條件或標示清楚的圖形、正確推理及所求結論各佔一分。接受其他正確證法。請另存紙本草圖。

From `site` run `node tools/proof-quad.mjs <output-directory>` to regenerate the 12 PDFs. Independent subject and language review, physical printing and classroom trials are pending.
