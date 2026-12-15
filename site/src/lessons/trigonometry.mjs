import {dataText} from '../math/organisation.mjs';
import {generateTrigonometry,trigonometryFamilies} from '../math/trigonometry.mjs';

const tgText=dataText;
export const trigonometryTitles={foundation:tgText('Acute angles and exact ratios','銳角與三角比真確值'),applications:tgText('Plane figures and bearings','平面圖形與方位')};
export const trigonometryLessons=[
 [
 ['Which side is opposite?','哪一條是對邊？'],
 ['Choose a reference angle and compare similar triangles.','選定參考角，比較相似三角形。'],
 ['Stand at A, then move to B. Which side keeps its name?','先站在 A，再移到 B。哪一條邊的名稱不變？'],
 ['The hypotenuse always faces the right angle. The other two sides exchange roles.','斜邊總在直角的對面。兩條直角邊的角色互換。'],
 ['We use acute angles only, 0° < A < 90°. With C the right angle, AB is the hypotenuse. From A, BC is opposite and AC is adjacent.','只考慮銳角，即 0° < A < 90°。若 C 是直角，AB 是斜邊。從 A 看，BC 是對邊，AC 是鄰邊。'],
 ['sin A = BC/AB, cos A = AC/AB and tan A = BC/AC. Label the sides before choosing a ratio.','sin A = BC/AB，cos A = AC/AB，tan A = BC/AC。先標出各邊，再選三角比。'],
 ['Any two right triangles with the same acute angle are similar by AA. Scaling all sides by k cancels k in each quotient, so the ratios depend only on the angle.','有一個相等銳角的兩個直角三角形由等角性質可知相似。各邊同乘 k，每個比的分子分母都可約去 k，所以三角比只取決於角度。']
 ],
 [
 ['What changes as the angle grows?','角度增大時有甚麼改變？'],
 ['Connect ranges, identities and complementary angles.','連繫取值範圍、恆等式及餘角。'],
 ['Can tan A exceed 1? Can sin A exceed 1?','tan A 可以大於 1 嗎？sin A 呢？'],
 ['An opposite leg may exceed the adjacent leg, but it is always shorter than the hypotenuse.','對邊可比鄰邊長，但必比斜邊短。'],
 ['Keep the hypotenuse fixed and increase A. The opposite leg grows while the adjacent leg shrinks. Sine and tangent rise, cosine falls. For acute A, 0 < sin A < 1, 0 < cos A < 1 and tan A > 0 with no upper bound.','固定斜邊長，增大 A。對邊變長，鄰邊變短。正弦和正切增加，餘弦減少。對銳角 A，0 < sin A < 1，0 < cos A < 1，tan A > 0 且無上限。'],
 ['Cancel AB in (BC/AB) ÷ (AC/AB) to get sin A / cos A = tan A. Divide BC² + AC² = AB² by AB² to get sin² A + cos² A = 1. Here sin² A means (sin A)².','把 (BC/AB) ÷ (AC/AB) 中的 AB 約去，得 sin A / cos A = tan A。把 BC² + AC² = AB² 兩邊除以 AB²，得 sin² A + cos² A = 1。sin² A 表示 (sin A)²。'],
 ['B = 90° − A. Swapping the legs gives sin B = cos A, cos B = sin A and tan B = 1/tan A.','B = 90° − A。兩直角邊的角色互換，故 sin B = cos A，cos B = sin A，tan B = 1/tan A。']
 ],
 [
 ['Build the special angles','構作特殊角'],
 ['Derive exact ratios with a square and an equilateral triangle.','用正方形和等邊三角形推導三角比的真確值。'],
 ['Why do sine and cosine agree at 45°?','為何 45° 的正弦和餘弦相等？'],
 ['A diagonal halves a square. The two legs in each right triangle have the same length.','對角線平分正方形。所得的直角三角形兩條直角邊等長。'],
 ['A unit square has diagonal √(1² + 1²) = √2. At 45°, sin = cos = 1/√2 = √2/2 and tan = 1.','邊長為 1 的正方形對角線長 √(1² + 1²) = √2。當角為 45°，正弦和餘弦均為 1/√2 = √2/2，正切為 1。'],
 ['Bisect an equilateral triangle of side 2 with an altitude. Its height is √(2² − 1²) = √3. Opposite 30° is the short leg, so sin 30° = 1/2, cos 30° = √3/2 and tan 30° = √3/3.','用高線平分邊長 2 的等邊三角形，高為 √(2² − 1²) = √3。30° 的對邊是短邊，故 sin 30° = 1/2，cos 30° = √3/2，tan 30° = √3/3。'],
 ['Look from the 60° corner. Now sin 60° = √3/2, cos 60° = 1/2 and tan 60° = √3. Keep the radicals for exact results.','改從 60° 的頂點觀察。sin 60° = √3/2，cos 60° = 1/2，tan 60° = √3。保留根式以表示真確值。']
 ],
 [
 ['Find a hidden right triangle','找出隱藏的直角三角形'],
 ['Add a diagonal or an altitude and use degree mode.','加畫對角線或高線，使用度數模式。'],
 ['Does every altitude bisect the base?','每條高線都平分底邊嗎？'],
 ['Only use equal halves when you can justify them, for example by symmetry in an isosceles triangle.','必須有理由才可平分，例如利用等腰三角形的對稱性。'],
 ['A diagonal divides a rectangle into right triangles. If the diagonal is 10 cm at 30° to the base, height = 10 sin 30° = 5 cm.','對角線把長方形分成直角三角形。若對角線長 10 cm，與底邊成 30°，高 = 10 sin 30° = 5 cm。'],
 ['For a right trapezium drop a perpendicular to the longer base. Subtract the parallel lengths to get the horizontal leg, then use tangent for the height. Multiply by the mean of the parallel lengths for area.','從直角梯形的短底端點向長底作垂線。兩底之差等於水平直角邊長。用正切求高，再乘兩底的平均長度求面積。'],
 ['For a rise of 3 over a run of 4, tan θ = 3/4. In DEG mode use inverse tangent, θ = tan⁻¹(3/4) ≈ 36.9°. This finds the angle. The reciprocal 4/3 is a different number.','升幅為 3，水平距離為 4，則 tan θ = 3/4。選 DEG 模式，用反正切得 θ = tan⁻¹(3/4) ≈ 36.9°。這是角度，與倒數 4/3 不同。']
 ],
 [
 ['From a hill to a bearing','從山坡到方位'],
 ['Read gradients, lines of sight and compass directions.','理解斜率、視線和羅盤方位。'],
 ['A hiker looks down at a boat. Where should the angle of depression start?','遠足者低頭望船，俯角應從哪裏開始量度？'],
 ['Start from the horizontal at eye level. A vertical reference gives its complement.','從眼睛高度的水平線量起。若由鉛直線量起，得到的是餘角。'],
 ['For an uphill line, positive gradient = rise / horizontal run = tan θ. The inclination θ is measured from the horizontal. The length of the slope is the hypotenuse.','上斜直線的正斜率 = 升幅 / 水平距離 = tan θ。傾角 θ 從水平線量起。斜坡長是斜邊長。'],
 ['The upper and lower horizontals are parallel. The angle of depression equals the angle of elevation by alternate angles. Add eye height when the required height starts at ground level.','上下兩條水平線平行。由內錯角相等，俯角等於仰角。若由地面起計總高度，記得加上眼高。'],
 ['Measure clockwise from north with three digits. N10°E is 010°, S30°E is 150°, S30°W is 210° and N30°W is 330°. In the north-east quadrant the eastward distance is opposite the bearing angle.','由北順時針量度，用三位數表示。N10°E 即 010°，S30°E 即 150°，S30°W 即 210°，N30°W 即 330°。在東北方向，向東的距離是方位角的對邊長。']
 ]
].map(([title,intro,think,reveal,...steps],i)=>{
 const group=trigonometryFamilies.filter(f=>f.objective==='JS-27-'+(i+1));
 return {id:'TG-L'+(i+1),classification:'foundation',families:group.map(f=>f.id),
 title:tgText(...title),intro:tgText(...intro),think:tgText(...think),reveal:tgText(...reveal),steps:steps.map(s=>tgText(...s))};
});
export const trigonometryExamples=lesson=>lesson.families.map(id=>generateTrigonometry(id,'lesson-'+id));
export const recordedTrigonometryExamples=studied=>trigonometryLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(trigonometryExamples);
