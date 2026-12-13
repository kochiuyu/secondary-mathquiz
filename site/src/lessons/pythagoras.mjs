import {dataText} from '../math/organisation.mjs';
import {generatePythagoras,pythagorasFamilies} from '../math/pythagoras.mjs';

export const pythagorasPaperTitles={
  foundation:dataText('Pythagoras’ theorem and its converse','畢氏定理及其逆定理'),
  enrichment:dataText('Pythagorean triples (optional enrichment)','畢氏三元數（選修增潤）')
};
const pyLessonText=dataText;
const pyLessons=[
  {
    title:pyLessonText('Why the three squares fit together','三個正方形的面積關係'),
    intro:pyLessonText('Identify the hypotenuse, then prove Pythagoras’ theorem by comparing two arrangements of the same four triangles.','先找出斜邊，再用四個相同的三角形拼出兩個圖案，證明畢氏定理（勾股定理）。'),
    think:pyLessonText('A square has area 49 cm². How long is a side? If you turn a right-angled triangle upside down, does its hypotenuse change?','正方形的面積是 49 cm²，邊長是多少？把一個直角三角形倒轉，斜邊會改變嗎？'),
    reveal:pyLessonText('Its side is √49 = 7 cm because 7² = 49 and length is positive. Turning a triangle keeps the same side opposite the right angle. That side is the hypotenuse.','因為 7² = 49，且長度為正，所以邊長是 √49 = 7 cm。三角形轉動後，直角的對邊仍是同一條斜邊。'),
    steps:[
      pyLessonText('In a right-angled triangle call the perpendicular sides a and b and the hypotenuse c. This longest side lies opposite the right angle. The theorem says a² + b² = c². Why?','設直角三角形的兩條直角邊長為 a、b，斜邊長為 c。斜邊是直角的對邊，也是最長邊。畢氏定理指出 a² + b² = c²。為甚麼？'),
      pyLessonText('In each square below the side length is a + b. Place four identical copies of the triangle inside each one. The uncovered areas must be equal because we remove equal areas from equal squares.','下圖兩個大正方形的邊長均為 a + b，各放入四個全等的直角三角形。相同面積減去相同面積，餘下的面積必相等。'),
      pyLessonText('On the left, all four edges of the central gap have length c. At each corner, the two acute angles of a right-angled triangle together take up 90° of a straight angle. The remaining angle is 90°, so the gap is a square.','左圖中央空白部分的四邊長都是 c。在每個頂點，直角三角形的兩個銳角合共佔平角的 90°，餘下的內角為 90°。因此空白部分是正方形。'),
      pyLessonText('Its area is c². The two gaps on the right are squares of sides a and b. Comparing the uncovered areas proves a² + b² = c² for every right-angled triangle.','左圖空白面積為 c²。右圖的空白部分是邊長分別為 a 和 b 的兩個正方形。比較面積，證得任何直角三角形都有 a² + b² = c²。')
    ]
  },
  {
    title:pyLessonText('Can three sides prove a right angle?','三邊長能證明有直角嗎？'),
    intro:pyLessonText('Use the converse of Pythagoras’ theorem to decide whether a triangle has a right angle and locate it.','運用畢氏定理的逆定理，判斷三角形有沒有直角，並指出其位置。'),
    think:pyLessonText('Triangle ABC has sides AB = 10, BC = 6 and CA = 8. If it has a right angle, which vertex could it be at?','△ABC 的邊長為 AB = 10、BC = 6、CA = 8。若有直角，會在哪個頂點？'),
    reveal:pyLessonText('Only C is opposite the longest side AB. Since 6² + 8² = 100 = 10², the converse gives ∠C = 90°.','只有 C 在最長邊 AB 的對面。因 6² + 8² = 100 = 10²，由畢氏定理的逆定理可得 ∠C = 90°。'),
    steps:[
      pyLessonText('The theorem starts with a known right angle and gives an equation. The converse starts with the side-length equation and gives a right angle.','畢氏定理由已知的直角推得邊長關係。逆定理由已知的邊長關係推得直角。'),
      pyLessonText('Write all three lengths in one unit. Call the longest c. If a² + b² = c² exactly, the angle opposite c is 90° by the converse.','先統一長度單位，設最長邊長為 c。若 a² + b² 與 c² 完全相等，由逆定理可知 c 的對角為 90°。'),
      pyLessonText('If the two results differ, the triangle cannot be right-angled because it would have to satisfy the theorem. Keep exact values. A rounded match can hide a difference.','若兩者不相等，三角形不可能是直角三角形，因為直角三角形必符合畢氏定理。保留準確值，捨入可能掩蓋差異。')
    ]
  },
  {
    title:pyLessonText('Find a distance or test a corner','求距離或檢驗直角'),
    intro:pyLessonText('Choose between finding a diagonal, finding a shorter side and checking an angle. Then use two triangles in a model roof.','判斷何時求對角線、求直角邊或檢驗直角。再運用屋頂模型中的兩個三角形。'),
    think:pyLessonText('A rectangular sign is 5 cm high and its diagonal is 13 cm. Should you add or subtract the squares to find the width?','長方形標牌高 5 cm，對角線長 13 cm。求闊度時，應把兩個平方數相加還是相減？'),
    reveal:pyLessonText('The diagonal is the hypotenuse. Since width² + 5² = 13², width² = 169 − 25 = 144. The width is √144 = 12 cm.','對角線是斜邊。因為闊度的平方加上 5² 等於 13²，所以闊度的平方為 169 − 25 = 144，闊度為 √144 = 12 cm。'),
    steps:[
      pyLessonText('Mark the right angle and write all lengths in the same unit. If no right angle is given or can be deduced, check the three side lengths before assuming one.','先標出直角，統一長度單位。若未有已知或可推得的直角，先用三邊長檢驗。'),
      pyLessonText('To find a hypotenuse, add the squares of the legs. For a missing leg, subtract the known leg square from the hypotenuse square. Take the positive square root to get a length.','求斜邊長時，把兩條直角邊長的平方相加。求直角邊長時，用斜邊長的平方減去已知直角邊長的平方。最後取正平方根得出長度。'),
      pyLessonText('With two triangles, trace each one separately. Use their shared side to pass from one calculation to the next. Check that each hypotenuse is longer than either leg.','遇到兩個三角形，逐個描出來。利用公用邊把兩次計算連起來，再檢查各斜邊是否比兩條直角邊都長。'),
      pyLessonText('Read the question again. A shortcut problem might ask for the distance saved, so compare the two routes after finding the diagonal.','再讀題目。若要找走捷徑所節省的路程，求出對角線後還要比較兩條路線。')
    ]
  },
  {
    title:pyLessonText('Build and test Pythagorean triples','產生及驗證畢氏三元數'),
    intro:pyLessonText('Investigate whole-number sides. Try scaling a triple, generating a new one and finding a pattern in consecutive squares.','探究取正整數值的邊長。試把三元數按比例放大、產生新的三元數，並尋找相鄰平方數的規律。'),
    think:pyLessonText('Compare (3, 4, 5), (6, 8, 10) and (4, 5, 6). Which changes preserve the equality of squares?','比較 (3, 4, 5)、(6, 8, 10) 及 (4, 5, 6)。哪些改變能保持平方關係？'),
    reveal:pyLessonText('Doubling gives 36 + 64 = 100. Adding 1 gives 16 + 25 = 41, while 6² = 36. Multiplying all three lengths by the same positive integer always works.','各數乘 2 得 36 + 64 = 100。各數加 1 得 16 + 25 = 41，而 6² = 36。三個數同乘一個正整數，平方關係必定成立。'),
    steps:[
      pyLessonText('A Pythagorean triple consists of three positive integers a, b and c with a² + b² = c². Scaling by k multiplies each square by k².','畢氏三元數是滿足 a² + b² = c² 的三個正整數 a、b、c。各數同乘正整數 k，則各平方數同乘 k²。'),
      pyLessonText('Choose integers m > n > 0. Try m² − n², 2mn and m² + n². With m = 3 and n = 2 you get (5, 12, 13). Check 25 + 144 = 169.','選取整數 m > n > 0，試用 m² − n²、2mn 及 m² + n²。取 m = 3、n = 2，得 (5, 12, 13)。驗算得 25 + 144 = 169。'),
      pyLessonText('For a different pattern, let the larger two numbers be b and b + 1. The difference of their squares is the extra area when a square grows by one unit on each side. Can that area be an odd square?','再試另一個規律。若較大的兩個數是 b 和 b + 1，兩數的平方差就是正方形邊長增加一個單位後所多出的面積。這個面積可以是奇數的平方嗎？')
    ]
  }
];
export const pythagorasLessons=pyLessons.map((l,i)=>{
  const fs=pythagorasFamilies.filter(f=>f.objective==='JS-25-'+(i+1));
  return {...l,id:'PY-L'+(i+1),classification:fs[0].classification,families:fs.map(f=>f.id)};
});
export const pythagorasExamples=lesson=>lesson.families.map(id=>generatePythagoras(id,'lesson-'+id));
export const recordedPythagorasExamples=studied=>pythagorasLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(pythagorasExamples);
