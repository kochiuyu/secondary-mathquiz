import {dataText} from '../math/organisation.mjs';
import {simultaneousFamilies,generateSimultaneous} from '../math/simultaneous.mjs';

export const simultaneousTitles={foundation:dataText("Linear equations in two unknowns","二元一次方程")};
const seLessons=[
 {
  title:dataText("Which points belong to a line?","哪些點在直線上？"),
  intro:dataText("Connect a solution (x, y) with a point on the graph.","把解 (x, y) 與圖像上的點聯繫起來。"),
  think:dataText("If x + y = 3, must x be 1 and y be 2?","若 x + y = 3，是否必定有 x = 1 和 y = 2？"),
  reveal:dataText("(1, 2) works, but (0, 3) and (−1, 4) work too. (1, 3) gives 4, so it lies off the line.","(1, 2) 符合，(0, 3) 和 (−1, 4) 也符合。(1, 3) 的坐標和是 4，故不在直線上。"),
  steps:[
   dataText("Write ax + by = c with fixed numbers a, b, c. At least one of a and b must be non-zero. Neither xy = 3 nor x² + y = 3 is linear.","一般式為 ax + by = c，其中 a、b、c 是常數，a 和 b 不可同時為零。xy = 3 和 x² + y = 3 都不是一次方程。"),
   dataText("For x + y = 3, choose any real x and take y = 3 − x. There are infinitely many pairs. All the solutions form a straight line. Every point on it satisfies the equation and every point off it fails the test.","對 x + y = 3，任取實數 x，便有 y = 3 − x，故有無限多組解。所有解組成一直線。線上的每一點都滿足方程，線外的點都不滿足。"),
   dataText("Use equal steps on each axis. Plot two points, draw the line through them and check a third. Fixing x gives a vertical line. Fixing y gives a horizontal line.","每條坐標軸的刻度要均勻。標出兩點，過兩點畫直線，再以第三點驗算。固定 x 得鉛垂線，固定 y 得水平線。")
  ]
 },
 {
  title:dataText("Find the common point","找出公共點"),
  intro:dataText("Solve a pair of equations graphically and judge the precision of the reading.","用圖解法解聯立方程並判斷讀數的準確程度。"),
  think:dataText("Does (1, 3) solve both x + y = 4 and y = x?","(1, 3) 是否同時滿足 x + y = 4 和 y = x？"),
  reveal:dataText("It fits the first line only. The two lines meet at (2, 2).","它只在第一條直線上。兩直線相交於 (2, 2)。"),
  steps:[
   dataText("On the same axes join (0, 4) to (4, 0), then (0, 0) to (3, 3). Extend both lines. Read x first, then y.","在同一坐標平面上，連接 (0, 4) 和 (4, 0)，再連接 (0, 0) 和 (3, 3)。延長兩線，先讀 x，再讀 y。"),
   dataText("Substitute the crossing into both equations. Here 2 + 2 = 4 and 2 = 2. Both checks pass.","把交點坐標代入兩式。2 + 2 = 4 且 2 = 2，兩式都成立。"),
   dataText("If y = 2x and x + y = 4, the crossing looks close to (1.3, 2.7). Yet 2 × 1.3 ≠ 2.7. Enlarging a graph helps estimation. Algebra gives the exact pair (4/3, 8/3).","若 y = 2x 且 x + y = 4，交點約為 (1.3, 2.7)，但 2 × 1.3 ≠ 2.7。放大圖像有助估讀。用代數可得準確解 (4/3, 8/3)。")
  ]
 },
 {
  title:dataText("Substitute or eliminate?","代入還是消元？"),
  intro:dataText("Choose an algebraic method and interpret what remains.","選擇代數方法，理解消元後的結果。"),
  think:dataText("If both unknowns disappear, does that mean x = y = 0?","若兩個未知數都消去，是否表示 x = y = 0？"),
  reveal:dataText("No. Compare the constants. A contradiction rules out every pair. A repeated equation leaves infinitely many solutions.","不是。比較常數。矛盾表示沒有解，重複的方程則有無限多個解。"),
  steps:[
   dataText("Substitution works well when one unknown is isolated. For y = x + 1 and 2x + y = 7, write 2x + (x + 1) = 7. Then 3x = 6, x = 2 and y = 3. Check both equations.","若一個未知數已獨立在一邊，可用代入法。由 y = x + 1 及 2x + y = 7，得 2x + (x + 1) = 7。故 3x = 6，x = 2，y = 3。代回兩式驗算。"),
   dataText("For x + y = 5 and 3x + 2y = 12, double every term of the first equation to get 2x + 2y = 10. Subtract this from the second to get x = 2. Now y = 3. Check 2 + 3 = 5 and 6 + 6 = 12.","對 x + y = 5 和 3x + 2y = 12，把第一式每項乘 2 得 2x + 2y = 10。第二式減去此式得 x = 2，故 y = 3。驗算 2 + 3 = 5，6 + 6 = 12。"),
   dataText("Keep x + y = 5. With 2x + 2y = 11, elimination gives 0 = 1, so there are no solutions. With 2x + 2y = 10 we get 0 = 0. Both equations say the same thing, so there are infinitely many solutions.","保留 x + y = 5。若第二式為 2x + 2y = 11，消元得 0 = 1，故沒有解。若第二式為 2x + 2y = 10，消元得 0 = 0，兩式等價，故有無限多個解。")
  ]
 },
 {
  title:dataText("Turn two facts into equations","把兩項資料寫成方程"),
  intro:dataText("Define the unknowns and keep each equation in consistent units.","定義未知數，每條方程兩邊的單位須一致。"),
  think:dataText("A pen costs $2 more than a pencil. Which price should you subtract?","原子筆比鉛筆貴 2 元。應減去哪一個單價？"),
  reveal:dataText("Let x and y be the prices in dollars of a pen and a pencil respectively. The pen costs more, so x − y = 2.","設原子筆和鉛筆的單價分別為 x 元和 y 元。原子筆較貴，故 x − y = 2。"),
  steps:[
   dataText("Two pens and three pencils cost $19. The pens cost 2x dollars and the pencils cost 3y dollars. Thus 2x + 3y = 19.","兩枝原子筆和三枝鉛筆共 19 元。原子筆共 2x 元，鉛筆共 3y 元，故 2x + 3y = 19。"),
   dataText("Read the equations back. The 2 in 2x counts pens. The 2 in the price difference means two dollars.","把方程讀出來。2x 中的 2 表示兩枝筆，差額中的 2 表示兩元。"),
   dataText("Keep the definitions fixed across both equations. If only the model is requested, stop once both facts are represented.","兩式中的未知數須有相同意思。若題目只要求建立方程，列出兩式便可。")
  ]
 },
 {
  title:dataText("Does the answer fit the story?","答案符合情境嗎？"),
  intro:dataText("Solve, name the quantities and check whether the result is possible.","求解，說明各數值的意思，檢查答案是否合理。"),
  think:dataText("Can 5 tickets costing $8 or $5 each have a total price of $32?","每張票售 8 元或 5 元。5 張票的總額可以是 32 元嗎？"),
  reveal:dataText("Five cheaper tickets cost $25. Each upgrade adds $3. The extra $7 cannot be made from whole upgrades.","5 張較便宜的票共 25 元。每換一張較貴的票便多付 3 元，不能剛好多付 7 元。"),
  steps:[
   dataText("Let x count adult tickets at $8 and y count child tickets at $5. For a total of $31, write x + y = 5 and 8x + 5y = 31.","設單價 8 元的成人票有 x 張，單價 5 元的兒童票有 y 張。若共 31 元，則 x + y = 5，8x + 5y = 31。"),
   dataText("Subtract five times the count equation from the cost equation. Then 3x = 6. We sold 2 adult tickets and 3 child tickets. Check 2 + 3 = 5 and $16 + $15 = $31.","從總額方程減去票數方程的五倍，得 3x = 6。即售出成人票 2 張及兒童票 3 張。驗算 2 + 3 = 5，16 + 15 = 31 元。"),
   dataText("For $32 the same steps give x = 7/3. Rounding changes the total. A fractional length can make sense, but a ticket count must be a non-negative integer.","若共 32 元，同樣步驟得 x = 7/3。捨入會改變總額。長度可以是分數，但票數必須是非負整數。")
  ]
 },
];
export const simultaneousLessons=seLessons.map((lesson,i)=>({
 ...lesson,id:'SE-L'+(i+1),classification:'foundation',
 families:simultaneousFamilies.filter(f=>f.objective==='JS-9-'+(i+1)).map(f=>f.id)
}));
export const simultaneousExamples=lesson=>lesson.families.map(id=>generateSimultaneous(id,'lesson-'+id));
export const recordedSimultaneousExamples=studied=>simultaneousLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(simultaneousExamples);
