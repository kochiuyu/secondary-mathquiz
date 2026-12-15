import {dataText} from '../math/organisation.mjs';
import {generateSection,sectionFamilies} from '../math/section.mjs';
const sdText=dataText;
export const sectionTitles={
 foundation:sdText('Coordinate geometry','坐標幾何'),
 'non-foundation':sdText('Internal division','內分點'),
 enrichment:sdText('External division','外分點')
};
export const sectionLessons=[
 {title:sdText('A shortcut across the grid','坐標平面上的捷徑'),
 intro:sdText('Turn two signed changes into one distance.','由兩個帶符號的變化量求直線距離。'),
 think:sdText('Walk 3 units west and 4 north. How far are you from the start?','向西走 3 個單位，再向北走 4 個單位。你與起點相距多遠？'),
 reveal:sdText('You walked 7 units. The direct route is only 5.','你走了 7 個單位，直線距離只有 5 個單位。'),
 steps:[
 sdText('For A(x₁, y₁) and B(x₂, y₂), mark C(x₂, y₁). AC is horizontal and CB vertical. Their lengths are |x₂ − x₁| and |y₂ − y₁|.','設 A(x₁, y₁)、B(x₂, y₂)，標出 C(x₂, y₁)。AC 水平，CB 鉛垂，長度分別為 |x₂ − x₁| 和 |y₂ − y₁|。'),
 sdText('By Pythagoras, AB = √[(x₂ − x₁)² + (y₂ − y₁)²]. Here √[(−3)² + 4²] = 5. Reverse the journey. The signs change but the squares do not.','由畢氏定理，AB = √[(x₂ − x₁)² + (y₂ − y₁)²]。本例為 √[(−3)² + 4²] = 5。反向走時，正負號改變，平方值不變。'),
 sdText('A change of 1 across and 2 up gives AB² = 5, so the exact length is √5. On a horizontal line the vertical change is zero.','向右 1、向上 2，得 AB² = 5，準確長度為 √5。水平線上縱坐標的變化量是零。')]},
 {title:sdText('Halfway on both axes','兩軸各走一半'),
 intro:sdText('Find a midpoint or work back to a missing endpoint.','求中點或反求未知端點。'),
 think:sdText('Is the midpoint of A(−5, 2) and B(3, 8) on the y-axis?','A(−5, 2) 和 B(3, 8) 的中點在 y 軸上嗎？'),
 reveal:sdText('Half of the 8-unit horizontal change is 4. Starting at −5 gives −1.','水平變化量 8 的一半為 4。從 −5 起走到 −1。'),
 steps:[
 sdText('Take half of each change. x₁ + (x₂ − x₁)/2 = (x₁ + x₂)/2. Similarly M = ((x₁ + x₂)/2, (y₁ + y₂)/2).','每個方向走一半。x₁ + (x₂ − x₁)/2 = (x₁ + x₂)/2。同理得 M = ((x₁ + x₂)/2, (y₁ + y₂)/2)。'),
 sdText('Here M = (−1, 5). Repeat the move from A to M to reach B. Thus x₂ = 2xᴍ − x₁ and y₂ = 2yᴍ − y₁. Check 2 × (−1) − (−5) = 3.','本例 M = (−1, 5)。由 M 重複從 A 到 M 的移動便到 B。因此 x₂ = 2xᴍ − x₁，y₂ = 2yᴍ − y₁。核對 2 × (−1) − (−5) = 3。')]},
 {title:sdText('Divide a segment in a ratio','按比例內分線段'),
 intro:sdText('Use equal steps to locate an internal point.','用等份找出內分點。'),
 think:sdText('If AP : PB = 1 : 3, is P nearer A or B?','若 AP : PB = 1 : 3，P 較接近 A 還是 B？'),
 reveal:sdText('P is one quarter of the journey from A, so it is nearer A.','由 A 走全程的四分之一便到 P，所以 P 較接近 A。'),
 steps:[
 sdText('For AP : PB = m : n with positive m and n, walk m of m + n equal steps from A. For either coordinate, call the endpoint values a and b.','設 AP : PB = m : n，m、n 為正數。把全程分成 m + n 等份，由 A 走 m 份。對任一坐標，設兩端的值為 a 和 b。'),
 sdText('The coordinate of P is a + m(b − a)/(m + n) = (na + mb)/(m + n). Apply it separately to x and y. The larger weight goes to the nearer endpoint.','P 的該坐標為 a + m(b − a)/(m + n) = (na + mb)/(m + n)。分別代入橫、縱坐標。較近端點的權數較大。'),
 sdText('From A(−2, 1) to B(6, 5) at 1 : 3, one step is (2, 1). P = (0, 2). Check that the remaining change is (6, 3).','從 A(−2, 1) 到 B(6, 5)，按 1 : 3 內分，每份為 (2, 1)，故 P = (0, 2)。餘下的變化量是 (6, 3)。')]},
 {title:sdText('Beyond the endpoints','越過端點'),
 intro:sdText('Explore what changes when P lies outside AB.','探究 P 在 AB 延長線上時公式的變化。'),
 think:sdText('Can AP : PB = 2 : 1 describe two different points on line AB?','在直線 AB 上，AP : PB = 2 : 1 能否對應兩個不同的點？'),
 reveal:sdText('One lies inside AB. The other lies beyond B, one more AB away.','一點在 AB 內，另一點越過 B，與 B 相距一個 AB 的長度。'),
 steps:[
 sdText('For external division with AP : PB = m : n, the lengths overlap. If m > n, AB spans m − n steps. If m < n, P lies beyond A and the step from A towards P reverses direction.','按 AP : PB = m : n 外分時，兩段互相重疊。若 m > n，AB 佔 m − n 份。若 m < n，P 在 A 外側，從 A 到 P 的方向與從 A 到 B 相反。'),
 sdText('For each coordinate a at A and b at B, use a + m(b − a)/(m − n) = (mb − na)/(m − n). Keep the sign. From A(1, 2) to B(4, 4), ratio 2 : 1 gives (7, 6), while 1 : 2 gives (−2, 0).','對 A、B 的每對坐標 a、b，計算 a + m(b − a)/(m − n) = (mb − na)/(m − n)，保留正負號。設 A(1, 2)、B(4, 4)，按 2 : 1 外分得 (7, 6)，按 1 : 2 外分得 (−2, 0)。'),
 sdText('Try 1 : 1 for distinct A and B. The denominator vanishes. The only point on the line equally far from both is the midpoint, so no external point exists.','若 A、B 不重合，試代入 1 : 1。分母為零。直線上與兩端等距的點只有中點，因此沒有外分點。')]},
 {title:sdText('Rise and run','斜率與坐標變化'),
 intro:sdText('Read steepness and direction from two points.','從兩點判斷直線的斜度和方向。'),
 think:sdText('A ramp rises 2 m over 8 m horizontally. Is its slope 4?','斜道水平伸延 8 米，上升 2 米。斜率是 4 嗎？'),
 reveal:sdText('The rise per horizontal metre is 2/8 = 1/4.','每水平前進 1 米上升 2/8 = 1/4 米。'),
 steps:[
 sdText('For a nonvertical line, slope m = (y₂ − y₁)/(x₂ − x₁). From (−2, 3) to (1, −3), m = −6/3 = −2. A negative slope falls from left to right.','非鉛垂直線的斜率 m = (y₂ − y₁)/(x₂ − x₁)。從 (−2, 3) 到 (1, −3)，m = −6/3 = −2。斜率為負時，直線從左至右下降。'),
 sdText('Reverse both differences and the quotient is unchanged. A horizontal line has slope 0. A vertical line has zero run, so its slope is undefined.','同時反轉兩個差的次序，商不變。水平線的斜率為 0。鉛垂線的水平變化量為零，故斜率沒有定義。')]},
 {title:sdText('Parallel and perpendicular lines','平行線與垂直線'),
 intro:sdText('Use a slope to set the direction of a second path.','用斜率決定另一條路的方向。'),
 think:sdText('A path has slope 2. Does slope −2 make a right turn?','一條路的斜率為 2。斜率為 −2 的路與它垂直嗎？'),
 reveal:sdText('A quarter-turn takes a step (1, 2) to (−2, 1). The new slope is −1/2.','把 (1, 2) 逆時針旋轉 90° 得 (−2, 1)，新斜率是 −1/2。'),
 steps:[
 sdText('Distinct nonvertical lines are parallel exactly when their slopes agree. For a parallel through (2, 3) with slope 2, move right 3 and up 6 to (5, 9).','兩條相異的非鉛垂直線平行的充要條件是斜率相等。過 (2, 3) 作斜率為 2 的平行線，向右 3、向上 6 到 (5, 9)。'),
 sdText('Two lines with defined slopes are perpendicular exactly when m₁m₂ = −1. Handle vertical lines separately. They are parallel to other vertical lines and perpendicular to horizontal lines.','兩直線的斜率均有定義時，兩線垂直的充要條件是 m₁m₂ = −1。鉛垂線須另行處理，兩相異鉛垂線互相平行，鉛垂線與水平線垂直。')]},
 {title:sdText('Prove it with coordinates','用坐標證明'),
 intro:sdText('Choose a calculation that establishes the claim.','選擇能證明命題的算式。'),
 think:sdText('If two diagonals have equal lengths, must the shape be a parallelogram?','兩條對角線等長，四邊形必定是平行四邊形嗎？'),
 reveal:sdText('An isosceles trapezium can also have equal diagonals. Compare the midpoints instead.','等腰梯形的對角線也等長。可改為比較中點。'),
 steps:[
 sdText('To prove a right angle, name the two lines meeting at its vertex. Compute both slopes and show their product is −1, or establish a horizontal and vertical pair.','證明直角時，先指出交於該頂點的兩直線。計算斜率並證明其積為 −1，或證明一線水平、另一線鉛垂。'),
 sdText('For A(0, 0), B(2, 2), C(6, 3), D(4, 1), both AC and BD have midpoint (3, 1.5). The diagonals bisect each other, so ABCD is a parallelogram. State this reason to finish the proof.','設 A(0, 0)、B(2, 2)、C(6, 3)、D(4, 1)，AC 和 BD 的中點同為 (3, 1.5)。對角線互相平分，故 ABCD 是平行四邊形。證明最後須寫出這項理由。')]}
].map((l,i)=>{
 const group=sectionFamilies.slice([0,2,4,8,12,14,16][i],[2,4,8,12,14,16,18][i]);
 return {...l,id:'SD-L'+(i+1),classification:group[0].classification,families:group.map(f=>f.id)};
});
sectionLessons.splice(2,0,...sectionLessons.splice(4,3));
export const sectionExamples=lesson=>lesson.families.map(id=>generateSection(id,'lesson-'+id));
export const recordedSectionExamples=studied=>sectionLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(sectionExamples);
