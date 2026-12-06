import {dataText} from '../math/organisation.mjs';
import {generateCongruent} from '../math/congruent.mjs';

export const congruentPaperTitles={
  foundation:dataText('Congruent triangles (Foundation)','全等三角形（基礎）'),
  'non-foundation':dataText('Constructions and congruent figures (Non-foundation)','尺規作圖及全等圖形（非基礎）'),
  enrichment:dataText('Constructible angles (optional enrichment)','可作的角（選修增潤）')
};
const cgLessonText=dataText;
const cgLessonData=[
  {
    title:cgLessonText('Match the vertices before measuring','先配對頂點，再求量值'),
    intro:cgLessonText('Turn a triangle tracing and slide it onto its partner. Keep track of the corners that meet.','把三角形描圖旋轉和平移至另一個三角形上，留意哪些頂點重合。'),
    think:cgLessonText('If two triangles point in different directions, what could you do with tracing paper to compare them?','兩個三角形的方向不同，可以怎樣用描圖紙比較？'),
    reveal:cgLessonText('Trace one boundary. Slide, turn or flip the tracing. Coincidence along the complete boundary means the triangles are congruent.','沿一個三角形的邊界描圖，再把描圖平移、旋轉或翻轉。整個邊界完全重疊，表示兩個三角形全等。'),
    steps:[
      cgLessonText('In △ABC ≅ △PQR, the order gives A ↔ P, B ↔ Q and C ↔ R. The endpoints determine each corresponding side.','在 △ABC ≅ △PQR 中，次序表示 A ↔ P、B ↔ Q、C ↔ R。配對兩端即可辨認對應邊。'),
      cgLessonText('All three pairs of corresponding sides and all three pairs of corresponding angles are equal. A rigid motion also preserves them when a tracing is turned over.','三組對應邊和三組對應角均分別相等。把描圖翻轉時，剛性移動仍會保留各邊長和角度。'),
      cgLessonText('If BC = 8 cm and ∠C = 42°, then QR = 8 cm and ∠R = 42°. If QR instead measures 9 cm, this proposed correspondence fails.','若 BC = 8 cm、∠C = 42°，便有 QR = 8 cm、∠R = 42°。若 QR 實長 9 cm，這個配對次序便不成立。')
    ]
  },{
    title:cgLessonText('Choose and justify a congruence test','選擇並解釋全等判別法'),
    intro:cgLessonText('Decide whether the information fixes a triangle, then write a short proof in matching vertex order.','先判斷資料是否足以確定三角形，再按對應頂點的次序寫簡短證明。'),
    think:cgLessonText('Two triangles both have angles 50°, 60° and 70°. Must their shortest sides match?','兩個三角形的內角都是 50°、60° 和 70°。它們的最短邊必定相等嗎？'),
    reveal:cgLessonText('A tracing enlarged by a factor of two keeps these angles and doubles every length. AAA permits different sizes.','把描圖放大至原來的兩倍，各角不變，各邊長卻增至兩倍。AAA 容許大小不同。'),
    steps:[
      cgLessonText('SSS uses three side pairs. SAS uses two side pairs and the angle between them. With ASA, the known side joins the two known angles. With AAS, the known side lies elsewhere.','SSS（邊邊邊）用三組邊。SAS（邊角邊）用兩組邊及其夾角。ASA（角邊角）的已知邊是夾邊，AAS（角角邊）的已知邊是非夾邊。'),
      cgLessonText('RHS applies to two right-angled triangles with equal hypotenuses and one pair of equal corresponding legs. Identify the side opposite the right angle first.','RHS（直角、斜邊、邊）適用於斜邊相等且一組對應直角邊相等的兩個直角三角形。先找直角的對邊。'),
      cgLessonText('In a proof, give three justified comparisons. List the vertices in matching order and name the test. Only then use equality of the remaining corresponding parts.','證明時列出三組有理由的對應條件，依次寫全等式及判別法，然後才應用其餘對應邊角相等。'),
      cgLessonText('A circle around the end of one side can cut a given ray twice. These two intersections explain why SSA alone can fit two different triangles.','以其中一條邊的端點為圓心畫圓，可能與已知射線相交於兩點。因此只有 SSA 時，可能有兩個不同的三角形。')
    ]
  },{
    title:cgLessonText('Prove and use the equal base angles','證明並運用底角相等'),
    intro:cgLessonText('Start with two equal sides. Reverse the vertex order to prove which two angles must be equal.','從兩邊相等出發，反過來配對頂點，證明哪兩個角必定相等。'),
    think:cgLessonText('AB = AC in △ABC. Which angle is opposite AB, and which one is opposite AC?','在 △ABC 中，AB = AC。AB、AC 各自的對角是哪一個？'),
    reveal:cgLessonText('AB is opposite ∠C and AC is opposite ∠B. These are the base angles.','AB 的對角是 ∠C，AC 的對角是 ∠B，兩者都是底角。'),
    steps:[
      cgLessonText('Compare △ABC and △ACB. AB = AC is given. The angle at A is the same in both orders, and AC = AB. By SAS the two ordered triangles are congruent.','比較 △ABC 和 △ACB。已知 AB = AC，兩個次序的 A 角是同一角，且 AC = AB。由 SAS 得兩者全等。'),
      cgLessonText('In this pairing B corresponds to C. Corresponding angles give ∠B = ∠C. The proof uses the two equal sides and their included angle.','這個配對把 B 配給 C。由對應角相等得 ∠B = ∠C。證明只需運用兩條等邊及其夾角。'),
      cgLessonText('An apex angle of 44° leaves 136° for the base angles, or 68° each. An adjacent exterior angle at the base is then 112°.','若頂角為 44°，兩底角共 136°，各為 68°。與底角相鄰的外角便是 112°。')
    ]
  },{
    title:cgLessonText('Use equal angles to find equal sides','由等角推得等邊'),
    intro:cgLessonText('Reverse the starting point. Begin with equal angles and justify the equality of their opposite sides.','反過來從兩角相等出發，證明兩角的對邊相等。'),
    think:cgLessonText('Suppose ∠B = ∠C. In △ABC and △ACB, which side lies between the two known angles?','若 ∠B = ∠C，在 △ABC 和 △ACB 中，兩個已知角的夾邊是哪一條？'),
    reveal:cgLessonText('The segment BC is read in opposite directions. Its length is the same in both triangles.','同一線段 BC 在兩個次序中方向相反，但長度相同。'),
    steps:[
      cgLessonText('The angles at B and C match in reverse order. BC = CB is their included side. By ASA, △ABC ≅ △ACB, so AB = AC.','B、C 兩角以相反次序配對，夾邊 BC = CB。由 ASA 得 △ABC ≅ △ACB，故 AB = AC。'),
      cgLessonText('For a perimeter of 26 cm and base BC of 8 cm, the two equal sides share 18 cm and are each 9 cm. Always match each angle to the side across from it.','若周界為 26 cm，底邊 BC 為 8 cm，則兩條等邊共 18 cm，各為 9 cm。從角找對邊時，要看不接觸該頂點的邊。'),
      cgLessonText('Applying the base-angle property to all three equal sides gives three 60° angles. Conversely, three equal angles give three equal sides. An equilateral triangle is a special isosceles triangle.','把等邊對等角應用在三條等邊上，便得三個 60° 角。反過來，三角相等可推出三邊相等，所以等邊三角形是特殊的等腰三角形。')
    ]
  },{
    title:cgLessonText('Construct with compasses and straightedge','用圓規和無刻度直尺作圖'),
    intro:cgLessonText('Use equal compass openings and intersecting arcs to place a point exactly. Draw each construction yourself.','利用相同的圓規張幅及圓弧的交點準確定位，親手完成各項作圖。'),
    think:cgLessonText('Why does a point where two equal-radius arcs meet lie on the perpendicular bisector of their centres?','兩道半徑相等的圓弧相交時，為甚麼交點會在連心線段的垂直平分線上？'),
    reveal:cgLessonText('Each centre is one radius from the intersection. Points equidistant from two distinct centres lie on their perpendicular bisector.','交點到兩個圓心的距離均等於該半徑。到兩個相異圓心等距的點，位於連心線段的垂直平分線上。'),
    steps:[
      cgLessonText('Use an unmarked straightedge to join known points and compasses to preserve a distance. Keep the arcs that locate each new point.','用無刻度直尺連結已知點，用圓規保留一個距離，並保留確定每個新點的弧線。'),
      cgLessonText('Practise an angle bisector and a perpendicular bisector. Next construct perpendiculars through points on and off a line. A second perpendicular through the required point produces a parallel.','先練習角平分線及垂直平分線，再練習過直線上、直線外的點作垂線。過指定點再作一次垂線，便得到平行線。'),
      cgLessonText('An equilateral triangle supplies 60° and a perpendicular supplies 90°. Bisecting gives 30° and 45°. A right angle together with equal transferred side lengths starts a square.','等邊三角形提供 60°，垂線提供 90°。平分它們可得 30°、45°。由一個直角和相等的邊長可開始作正方形。')
    ]
  },{
    title:cgLessonText('Compare complete plane figures','比較整個平面圖形'),
    intro:cgLessonText('Trace a notched tile or a curved badge. Test whether every point of its boundary can coincide with another.','描出有凹位的地磚或帶曲邊的襟章，測試整個邊界能否與另一圖形重合。'),
    think:cgLessonText('A 2 by 5 rectangle and a 3 by 4 rectangle both have perimeter 14. Could a tracing of one cover the other?','一個 2 × 5 長方形和一個 3 × 4 長方形的周界均為 14。一個的描圖能否完全蓋在另一個上？'),
    reveal:cgLessonText('Their longest sides are 5 and 4. No rigid move changes that length, so the two rectangles cannot coincide.','它們的最長邊分別為 5 和 4。任何剛性移動均保留長度，因此兩個長方形不能完全重疊。'),
    steps:[
      cgLessonText('Slides, turns and flips preserve the whole shape and its size. Follow matching corners in order, allowing the order to reverse after a flip.','平移、旋轉和翻轉保留整個圖形的形狀及大小。順着邊界配對頂點，翻轉後次序可以相反。'),
      cgLessonText('For congruent figures, corresponding sides, diagonals, radii and angles match, as do their perimeters. One inconsistent corresponding measurement rules out that pairing.','全等圖形的對應邊、對角線、半徑和角均相等，周界也相等。只要一項對應量值不相等，該配對便不成立。'),
      cgLessonText('The same tracing test works for curves. Two semicircular regions of radius 3 cm can coincide after their diameters and curved halves are aligned.','描圖法也適用於曲邊圖形。兩個半徑為 3 cm 的半圓形區域，對齊直徑及弧形部分後可以完全重疊。')
    ]
  },{
    title:cgLessonText('Investigate angles you can construct','探究可以作出的角'),
    intro:cgLessonText('Start with one constructible angle. Predict what repeated halving, adding or subtracting can produce.','從一個可作的角開始，預測反覆平分、相加或相減可得到哪些角。'),
    think:cgLessonText('After a 120° angle is halved three times, what angle do you expect? How could you obtain 15° another way?','把 120° 連續平分三次會得到幾度？還可以怎樣作出 15°？'),
    reveal:cgLessonText('The sequence is 120°, 60°, 30°, 15°. The angle between a 60° ray and a 45° ray from the same baseline is also 15°.','依次得到 120°、60°、30°、15°。由同一基線作 60° 和 45° 射線，兩射線的夾角也是 15°。'),
    steps:[
      cgLessonText('Opposite rays realise half a full turn. From 360°, k successive halvings give 360° ÷ 2^k. From 120°, they give 120° ÷ 2^k. Construct 120° as the supplement of 60°.','相反射線形成半周角。從 360° 平分 k 次得 360° ÷ 2^k；由 120° 平分 k 次則得 120° ÷ 2^k。作 60° 的補角即可得 120°。'),
      cgLessonText('To copy an angle, draw equal-radius arcs from the two vertices. Transfer the chord between the original intersections onto the new arc from the starting ray. Join the new point to the vertex.','複製角時，以兩個頂點為圓心畫相同半徑的弧。把原角兩交點間的弦長，從新弧與始邊的交點起截取，再把新交點連至頂點。'),
      cgLessonText('Place a copied angle beside a known angle to add, or inside a larger angle to subtract. Compare two exact methods by checking their angle sums and their compass arcs.','把複製的角放在已知角旁可相加，放在較大的角內可相減。比較兩種準確作法時，檢查角度計算與作圖弧線。')
    ]
  }
];
const cgLessonGroups=[['CG01','CG02'],['CG03','CG04'],['CG05','CG06'],['CG07','CG08'],['CG09','CG10','CG11','CG12','CG13','CG14'],['CG15','CG16'],['CG17','CG18']];
export const congruentLessons=cgLessonData.map((l,i)=>({...l,id:'CG-L'+(i+1),classification:i<4?'foundation':i<6?'non-foundation':'enrichment',families:cgLessonGroups[i]}));
export const congruentExamples=lesson=>lesson.families.map(id=>generateCongruent(id,'lesson-'+id));
export const recordedCongruentExamples=studied=>congruentLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(congruentExamples);
