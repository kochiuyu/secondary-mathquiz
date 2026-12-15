import {dataText} from '../math/organisation.mjs';
import {generateCentres,centresFamilies} from '../math/centres.mjs';

const tcText=dataText;
export const centresTitles={
 foundation:tcText('Centres of triangles','三角形的心'),
 'non-foundation':tcText('Four centres of a triangle','三角形的四個心')
};
export const centresLessons=[
 {
  title:tcText('Equal distances from what?','與甚麼等距？'),
  intro:tcText('Choose a bisector by checking what you measure to.','先看量度的對象，再選擇平分線。'),
  think:tcText('A fountain must be equally far from two straight paths meeting at A. Would you measure to the ends of the paths?','兩條直路交於 A。噴泉與兩條路須等距。應量度到路的端點嗎？'),
  reveal:tcText('Drop perpendiculars to the paths. Equal distances to two fixed gates would be a different problem.','向兩條路作垂線。若要求到兩個固定閘口等距，便是另一個問題。'),
  steps:[
   tcText('For P inside ∠BAC draw PD and PE perpendicular to AB and AC. If AP bisects the angle, the right triangles ADP and AEP have equal angles at A and common hypotenuse AP. By AAS, PD = PE.','從角內的 P 分別向 AB 和 AC 作垂線 PD 和 PE。若 AP 平分 ∠BAC，直角三角形 ADP 和 AEP 在 A 處的角相等，斜邊 AP 共用。由角角邊全等得 PD = PE。'),
   tcText('Reverse it. If PD = PE, the same right triangles are congruent by RHS, so ∠BAP = ∠PAC. Check for right angles before using this test.','反過來，若 PD = PE，由斜邊直角邊全等得 ∠BAP = ∠PAC。先核對直角，才可使用此判別法。'),
   tcText('For two gates B and C mark their midpoint M. If PM ⟂ BC, triangles PMB and PMC match by SAS, so PB = PC. Conversely, if PB = PC and P is off BC, SSS gives equal adjacent angles at M. They sum to 180°, so both are right angles. M itself also qualifies.','若閘口為 B 和 C，取 BC 的中點 M。若 PM ⟂ BC，由邊角邊得 △PMB ≅ △PMC，故 PB = PC。反之，若 PB = PC 且 P 不在直線 BC 上，由邊邊邊得 M 處兩鄰角相等。兩角之和為 180°，故均為直角。中點 M 本身也符合等距條件。')
  ]
 },
 {
  title:tcText('Why does the third line pass through?','為何第三條線也通過交點？'),
  intro:tcText('Construct the incircle and circumcircle and justify concurrence.','作內切圓及外接圓，解釋三線為何共點。'),
  think:tcText('After drawing two internal angle bisectors, can you predict the third before drawing it?','畫了兩條內角平分線後，能預測第三條會經過哪一點嗎？'),
  reveal:tcText('The two equal-distance statements share a side. Link them to place the intersection on the third bisector.','兩個等距關係有一條共同的邊。連起兩個關係，便知交點在第三條角平分線上。'),
  steps:[
   tcText('Bisect A and B to obtain I. Its distances to AC and AB agree, as do those to AB and BC. The converse at C places I on the third bisector. The three lines are concurrent, meaning they pass through one point.','平分 ∠A 和 ∠B 得交點 I。I 到 AC 和 AB 等距，到 AB 和 BC 也等距。由逆命題得 I 在 ∠C 的平分線上。三線通過同一點，稱為共點。'),
   tcText('Drop a perpendicular from the incentre I to BC. Use its length as the compass opening. The circle centred at I touches all three sides. A sloping distance to a vertex would be too long.','由內心 I 向 BC 作垂線。以垂直距離為半徑、I 為圓心畫圓，圓與三邊相切。若用到頂點的斜距，半徑便太長。'),
   tcText('Now bisect AB and AC perpendicularly. At their intersection O, OB = OA = OC. By the converse O lies on the perpendicular bisector of BC. With centre O and radius OA draw the circumcircle through all three vertices. O can lie outside.','再作 AB 和 AC 的垂直平分線，交於 O。因 OB = OA = OC，由逆命題得 O 在 BC 的垂直平分線上。以外心 O 為圓心、OA 為半徑畫外接圓，圓通過三頂點。外心可以在三角形外。')
  ]
 },
 {
  title:tcText('Balance points and heights','平衡點與高線'),
  intro:tcText('Distinguish the centroid from the orthocentre in three triangle shapes.','在三種三角形中分辨形心與垂心。'),
  think:tcText('Does a line from a vertex to the opposite midpoint always meet the side at 90°?','頂點與對邊中點的連線必定垂直於對邊嗎？'),
  reveal:tcText('Try a scalene triangle. A median needs a midpoint. An altitude needs a right angle.','試用不等邊三角形。中線須經過中點，高線須垂直於對邊所在的直線。'),
  steps:[
   tcText('Cut a triangle from uniform card. Join each vertex to the opposite midpoint. The three medians meet at the centroid G. Try balancing the card there.','用均勻紙板剪出三角形。連接各頂點和對邊中點，三條中線交於形心 G。試在這一點支撐紙板使它平衡。'),
   tcText('Draw a perpendicular from each vertex to the line containing the opposite side. These three altitudes meet at the orthocentre H. Extend the sides when needed.','由各頂點向對邊所在的直線作垂線。三條高線交於垂心 H。必要時延長各邊。'),
   tcText('Switch from acute to right to obtuse. H moves from inside to the right-angle vertex to outside. Two legs are already altitudes in a right triangle. These examples illustrate concurrence. Checking drawings alone cannot prove it for every triangle.','依次選銳角、直角及鈍角三角形。H 由內部移到直角頂點，再移到外部。直角三角形的兩條直角邊已是高線。這些圖例有助觀察共點現象，單靠核對圖形不能證明所有三角形都如此。')
  ]
 }
].map((l,i)=>{
 const group=centresFamilies.filter(f=>f.objective==='JS-24-'+(i+1));
 return {...l,id:'TC-L'+(i+1),classification:group[0].classification,families:group.map(f=>f.id)};
});
export const centresExamples=lesson=>lesson.families.map(id=>generateCentres(id,'lesson-'+id));
export const recordedCentresExamples=studied=>centresLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(centresExamples);
