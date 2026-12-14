# S2 Unit 11 · Polynomials 多項式

All three objectives are Foundation in the [suggested S2 route](../../site/curriculum/routes.json). The two languages use the same expressions and marks. The catalogue retains the original planning record.

## Lesson sequence 教學次序

| Skill | Practice | What to collect |
| --- | --- | --- |
| JS-11-1 · PL-L1 | PL01–04 | A signed coefficient, total degree, a like term and a reordered polynomial. 係數連同符號、總次數、同類項及重新排列的多項式。 |
| JS-11-2 · PL-L2 | PL05–08 | A row of signed terms after removing brackets and four partial products before collecting. 去括號後各項的符號，以及合併前的四個積。 |
| JS-11-3 · PL-L3 | PL09–12 | A shared monomial, a repeated bracket and a cross sum. 公因式、相同的括號及交叉乘積之和。 |

Start with signed term cards. Ask pupils to rearrange −2x, +4 and +x³ twice. Let a partner check that every sign travelled with its term. Then compare x²y with xy². Their degrees agree but their variable parts differ.

用三張卡分別寫上 −2x、+4 和 +x³。請學生分別按升冪和降冪排列，由同學核對每項的符號。再比較 x²y 和 xy²，兩項次數相同，變數部分卻不同。

## Product table 乘法表

For x positive, draw a rectangle with side lengths x + 2 and x + 3. Cover the two off-diagonal cells and ask which terms have disappeared. Uncover the cells and collect 3x + 2x. Try x − 3 as the second factor, using a signed multiplication table.

設 x 為正數，畫出邊長為 x + 2 及 x + 3 的長方形。蓋着右上和左下兩格，問學生少了哪些項。揭開後合併 3x + 2x。把第二個因式改成 x − 3，用帶符號的乘法表再試。

| × | x | 3 |
| --- | --- | --- |
| x | x² | 3x |
| 2 | 2x | 6 |

Read the table backwards. Can pupils recover the factors from x² + 5x + 6? For an independent exit question use 2x² − 5x − 3. The factors (2x + 1)(x − 3) give cross products −6x and x. A matching constant alone does not settle the question.

逆向讀表，請學生由 x² + 5x + 6 找出因式。離堂題可用 2x² − 5x − 3。因式分解得 (2x + 1)(x − 3)，交叉乘積為 −6x 和 x。只核對常數項並不足夠。

## Marking the paired sheets 評分指引

Print on A4. No calculator is needed. Use exact coefficients. Accept equivalent factor order and valid alternative grouping. The two printed editions each carry 31 marks.

用 A4 紙列印，毋須計算機。使用準確係數。接受交換因式次序及其他正確併項方法。中英兩版各佔 31 分。

| Questions | One mark per criterion | 每個要點一分 |
| --- | --- | --- |
| 1–3, 7, 12 | Correct value, choice or expansion and a valid reason or complete working | 正確數值、選項或展開式，另加正確理由或完整步驟 |
| 4 | Correct order, all terms, correct signs | 次序正確、沒有遺漏、符號正確 |
| 5–6 | Correct signs after removing brackets, like terms grouped, correct sum | 去括號後符號正確、合併同類項、結果正確 |
| 8 | Both products, correct subtraction, collected result | 兩個積、正確相減、化簡結果 |
| 9 | Greatest common monomial, remaining terms, verified product | 最高公因式、餘項、驗算所得的積 |
| 10 | Two valid groups, shared bracket, final product | 正確併項、共同括號、最後的積 |
| 11 | Signed factor pair, cross sum, final product | 連符號的因數配對、交叉乘積之和、最後的積 |

The quiz checks final responses for 1–3, 7 and 12. It accepts an equivalent expanded form for 7, so check the four partial products manually. All other responses and all written reasons require a teacher. The automatic score is separate from the 31-mark paper.

程式核對第 1 至 3、7 及 12 題的最終答案。第 7 題接受等值展開式，四個積要由教師核對。其餘題目及所有書面理由均須由教師評閱。自動評分與練習紙的 31 分分開計算。

## Sources and checks

EDB 2017 junior secondary curriculum, Unit 11, English PDF pages 18–19 and corresponding Chinese objectives. Explanatory Notes (2020), printed pages 26–28. Identity-based factorisation follows in Unit 12. Polynomial division and the factor theorem fall outside this unit.

From site run `node --test tests/polynomials.test.mjs` and `node tools/proof-polynomials.mjs <output-directory>` with the print browser configured in `MATHQUIZ_CHROME`. Workflow A99 checks the bilingual lessons and papers at phone width. Independent language review, physical printing and classroom trials are pending.
