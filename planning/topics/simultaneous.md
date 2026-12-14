# S2 Unit 9 · Linear equations in two unknowns / 二元一次方程

Foundation author draft on the [suggested S2 route](../../site/curriculum/routes.json).
Use after one-variable equations and rectangular coordinates. Check that pupils read x before y. In the portable quiz choose S2, then Unit 9. The skill map links to five lessons. Each lesson has its own practice and paper.

## Teaching sequence / 教學次序

1. **JS-9-1 · SE01–03**. Give each pair of pupils a different x for x + y = 3. Collect their points on the same axes. Try a point off the line. Compare x = 2 with y = 2. Ask why xy = 3 is different.
   每組選不同的 x，求出 y 並在同一坐標平面上標點。再選一個線外的點驗算。比較固定橫坐標和固定縱坐標的直線。
2. **JS-9-2 · SE04–05**. Use a ruler and plot two points per line. In the supplied grid each square is one unit. Read the crossing, then substitute in both equations. Contrast a grid point with a crossing between grid lines. Estimate each coordinate separately to the nearest integer only when requested.
   每條直線取兩點，用直尺連線。每格一單位。讀出交點並代回兩式。比較格點及格線之間的交點，分辨近似值和準確值。
3. **JS-9-3 · SE06–08**. Compare substitution with elimination. Ask which terms change when an equation is doubled. Use algebra to distinguish one solution, no solutions and infinitely many solutions. A true equality after elimination leaves the original condition in force.
   比較代入法和消元法。倍乘時右方也要乘。消元得 0 = 0 時，仍須滿足原式，並非所有數對都符合。
4. **JS-9-4 · SE09–10**. Read each equation back as a sentence. Check that the sign of the difference agrees with the larger amount. Accept equivalent equations and different variable names if defined consistently.
   讀出每式的意思，核對差的方向。只要定義一致，接受不同的未知數名稱及等價方程。
5. **JS-9-5 · SE11–12**. Use counters as tickets. Start with every ticket at $5 and replace one at a time with an $8 ticket. Why does the total increase by $3? A fractional ticket count invalidates a record even if the algebra is correct.
   用籌碼代表票。先全用 5 元票，每次換一張 8 元票。為甚麼每次多付 3 元？票數必須是非負整數，不可把分數答案捨入。

## Review and marking / 評閱

The sample paper uses seed `s2-9-foundation-19`. Twelve tasks, 31 marks, six A4 pages per edition. Print pupil pages separately. No calculator needed. Use exact answers except for the stated estimate. The quiz checks choices and exact ordered pairs, including equivalent fractions. Review every reason and method by hand. For SE03 award one mark each for two correct points as a pair, the extended straight line and an independent check. For SE09–10 give a mark for definitions and one per correct equation. On SE04 inspect the actual pencil graph before accepting the method mark.

樣本共 12 題，滿分 31 分，每份六頁。毋須計算機。除指定估讀外，須交準確答案。程式只核對選項及序偶。教師評閱所有理由和步驟。第 3 題兩點均正確、畫出延長的直線、另取一點驗算各佔一分。第 9、10 題定義及兩式各佔一分。第 4 題須檢查手繪圖像才給方法分。

## Scope and verification

See the [source register](../planning/source-register.md). EDB JS 2017, English PDF pp. 14–16, Chinese pp. 13–14, and English explanatory notes printed pp. 20–22. Graphical solving here concerns unique crossings only. No general parameterisation is required. The next integrated inquiry statement also appears in S1. Review the S2 extension separately.

From `site` run `node --test tests/simultaneous.test.mjs` and `node tools/proof-simultaneous.mjs <output-directory>`. Browser check A101 covers both languages. Independent mathematics and language review, classroom use and physical print checks remain open.
