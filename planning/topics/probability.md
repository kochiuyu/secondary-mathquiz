# S2 Unit 31 · Probability 概率

This local review draft follows the [suggested S2 route](../../site/curriculum/routes.json). The four S2 objectives are Foundation. JS-31-5 and JS-31-6 on expectation belong to the proposed S3 route. The curriculum register retains its original planning status.

## Teaching sequence 教學次序

| Goal | Lesson and practice | Evidence to collect |
| --- | --- | --- |
| JS-31-1 | PB-L1 · PB01–03 | Classify a draw. For a random event give one match and one miss. 判斷事件的類別。對隨機事件，各舉一個符合及不符合條件的例子。 |
| JS-31-2 | PB-L2 · PB04–06 | Compare favourable tickets with all tickets. Distinguish a recorded relative frequency from a model probability. 比較有利結果數目和總數，分清相對次數和模型的概率。 |
| JS-31-3 | PB-L3 · PB07–09 | Collect the full table. Check order and replacement before counting. 收集完整表格，核對次序及是否放回，再數算。 |
| JS-31-4 | PB-L4 · PB10–12 | Compare winning proportions, change a total and count winning pairs. 比較得獎比例，更新總數，數出得獎數對。 |

## A short experiment 簡短試驗

1. Ask pairs to predict the number of heads in 10 tosses. Run the simulation or use a real coin. Keep a tally of heads and tails.
2. Extend the same record to 20, 50 and 100 tosses. Report the cumulative fraction each time. Switching languages keeps the record. Reloading starts a new simulation.
3. Ask whether another set of trials must give the same fraction. Compare two records. Even a fair model permits different frequencies. A run of tails does not make heads due.

兩人一組，先預測擲十次硬幣會出現多少次正面，再用模擬器或硬幣試驗，記錄正反面次數。把同一組紀錄延長至 20、50、100 次，每次報告累積的相對次數。切換語言會保留紀錄，重新載入則重新模擬。比較兩組紀錄。即使硬幣公平，相對次數也可以不同。連續出現反面並不表示下次較易出現正面。

## Exit question 離堂題

Draw two cards from 1, 2, 3. How does replacing the first card affect the chance of a sum of 4? Ask pupils to show both tables before comparing.

從 1、2、3 號卡中抽兩次。首次抽後放回，對和為 4 的概率有何影響？先列出兩個表，再比較。

| First / 第一次 | Second 1 | Second 2 | Second 3 |
| --- | --- | --- | --- |
| 1 | 11 | 12 | **13** |
| 2 | 21 | **22** | 23 |
| 3 | **31** | 32 | 33 |

With replacement, 13, 22 and 31 give 3/9. Without replacement, cross out 11, 22 and 33. The two remaining matches give 2/6. Both simplify to 1/3. Ask why a smaller numerator alone cannot settle the comparison.

放回時，13、22 和 31 符合條件，概率為 3/9。不放回時，刪去 11、22 和 33，概率為 2/6。兩者均為 1/3。請學生解釋為何只看分子不足以判斷概率大小。

## Marking 評閱

Print the pupil copy on A4. Both languages use the same data. Calculators are allowed. Accept exact equivalent fractions or exact decimals. The total is 24 marks. Award one mark for each choice or value and one for valid reasoning, including the complete table where required. In the quiz, use paper for the table and type counts or sequences in the reason field. Review these by hand. The automatic score covers the final response only.

學生版用 A4 紙列印。中英文版數據相同。可用計算機，接受等值分數或準確小數。全卷 24 分，每題選項或數值佔一分，正確理由佔一分，按題意須列完整表格。使用程式時可在紙上列表，在理由欄輸入數目或排列，由教師評閱。自動評分只核對最終答案。

## Sources and checks

EDB Mathematics Education Key Learning Area Curriculum Supplement (2017), junior secondary Unit 31, English PDF pp. 45–46 and Chinese PDF pp. 37–38. Explanatory Notes (2020), printed pp. 75–77. Use finite equally likely outcomes and counting. Geometric probability, formal probability laws and expectation are outside these four lessons.

From site, run `node --test tests/probability.test.mjs`. With the print browser configured in `MATHQUIZ_CHROME`, run `node tools/proof-probability.mjs <output-directory>`. Browser workflow A98 checks both languages at phone width. Independent language, teaching and physical print review are pending.
