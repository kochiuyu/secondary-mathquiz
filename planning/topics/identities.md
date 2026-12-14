# S2 Unit 12 · Identities 恆等式

This local review draft covers the three Foundation objectives in the [suggested S2 route](../../site/curriculum/routes.json). Begin with multiplication from Unit 11. The curriculum register retains its original planning status.

## Starter 起步活動

Mei claims (x + 3)² = x² + 9 is an identity. Ask pupils to test zero, then predict the next row before changing the value. L denotes the left side and R the right.

小美認為 (x + 3)² = x² + 9 是恆等式。先請學生驗證零，再預測下一行的結果，然後改變數值。L 代表左方，R 代表右方。

| x | L | R |
| --- | --- | --- |
| 0 | 9 | 9 |
| 1 | 16 | 10 |
| −1 | 4 | 10 |

A match at zero establishes one solution. A single mismatch disproves an identity. Expanding the left side gives x² + 6x + 9. The proposed equality requires 6x = 0. Ask pupils to repair the right side and justify the new identity for every real x by multiplying the brackets.

代入零只證明零是一個解。一個反例足以否定恆等式。左方展開得 x² + 6x + 9，所以原等式要求 6x = 0。請學生修正右方，再用括號相乘證明新恆等式對所有實數 x 成立。

## Lesson sequence 教學次序

| Skill | Practice | Evidence to collect |
| --- | --- | --- |
| JS-12-1 · IT-L1 | IT01–04 | A counterexample, a proof for arbitrary x and matching coefficients. 反例、對任意 x 成立的證明及比較係數的步驟。 |
| JS-12-2 · IT-L2 | IT05–08 | Two cross products and the domain of a reciprocal. 兩個交叉乘積及含倒數的式子中變數的限制。 |
| JS-12-3 · IT-L3 | IT09–12 | Identify the two squares, check the middle term and expand to verify. 找出兩個平方、核對中間項及展開驗算。 |

In the product grids ask pupils to cover the highlighted cells. Which signs will cancel? When will the two products be equal? In the coefficient tables, the columns x and 1 hold the coefficient of x and the constant term. The letters A and B represent fixed numbers.

遮蓋乘法表中着色的兩格。甚麼情況下兩項會抵消？何時兩個積相等？係數表的 x 和 1 兩欄分別列出 x 的係數及常數項。A 和 B 代表固定的數。

## Marking 評閱

Print on A4. Each edition carries 30 marks. No calculator is needed. Use exact answers. Equivalent proofs and alternative factor orders are acceptable. The quiz checks only the final responses to 1, 3, 5–7 and 12. Review all other responses and all reasoning manually.

用 A4 紙列印，每份 30 分。毋須計算機，答案須準確。接受其他正確證法及因式次序。程式只核對第 1、3、5 至 7 及 12 題的最終答案。其餘作答及所有理由均由教師評閱。

| Questions | One mark for each criterion | 每個要點一分 |
| --- | --- | --- |
| 1, 3, 5–7, 12 | Correct final answer and valid supporting work | 正確答案、合理步驟或反例 |
| 2 | Distribution, collection and conclusion for every x | 分配律、合併同類項、對任意 x 成立的結論 |
| 4 | Correct A, constant comparison and correct B | A 的值、比較常數項、B 的值 |
| 8 | Outer squares, signed middle term and x ≠ 0 | 首末兩項平方、帶符號的中間項、x ≠ 0 |
| 9–11 | Identify the squares, correct product and verification by expansion | 指出平方項、正確的積、展開驗算 |

## Exit question 離堂題

For which constants k is 16x² + kx + 9 the square of a linear polynomial? The cross products give k = 24 or −24. Check both (4x + 3)² and (4x − 3)².

當常數 k 取甚麼值時，16x² + kx + 9 是一次多項式的平方？由交叉乘積得 k = 24 或 −24。分別展開 (4x + 3)² 和 (4x − 3)² 驗算。

## References and checks

EDB junior secondary curriculum (2017), Unit 12, English PDF page 19 and Chinese PDF pages 16–17. Explanatory Notes (2020), printed page 29. Expansion includes a reciprocal. Factorisation is confined to polynomials. Cube identities are outside this unit.

From site run `node --test tests/identities.test.mjs` and `node tools/proof-identities.mjs <output-directory>` with the print browser configured in `MATHQUIZ_CHROME`. Workflow A100 tests the English and Traditional Chinese paths at phone width. Independent review, physical printing and classroom trials remain pending.
