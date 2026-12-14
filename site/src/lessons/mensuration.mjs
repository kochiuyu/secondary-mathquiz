import {dataText} from '../math/organisation.mjs';
import {generateMensuration,mensurationFamilies} from '../math/mensuration.mjs';

const msText=dataText;
export const mensurationTitles={foundation:msText('Volume and surface area','體積與表面面積'),applications:msText('Similarity and applications','相似與應用'),enrichment:msText('The A4 box investigation','A4 紙盒探究')};
export const mensurationLessons=[
 [
 ['Which height fills the solid?','求體積用哪一個高？'],
 ['Connect a point to its projection and choose a volume formula.','連接一點及其投影，選出合適的體積公式。'],
 ['A cone and cylinder have the same base and height. How many full cones fill the cylinder?','圓錐和圓柱同底等高。要倒入多少個圓錐的水才可注滿圓柱？'],
 ['Three. Tilt the cone while keeping the perpendicular height and base fixed. Its volume stays the same.','三個。保持底面及垂直高度不變，即使圓錐傾斜，體積也不變。'],
 ['A line perpendicular to a plane meets every line in the plane through its foot at 90°. Checking two distinct such lines suffices. The foot is the projection of the point above it. The perpendicular distance gives its height above the plane.','直線垂直於平面時，與平面內通過垂足的每條直線都成直角。核對其中兩條不同直線便足夠。垂足是上方該點在平面上的投影。垂直距離就是該點離平面的高度。'],
 ['With base area B and perpendicular height h, a prism or cylinder holds Bh. A pyramid or cone holds Bh/3. For a circular base B = πr². A sloping edge can be longer than h.','設底面面積為 B，垂直高度為 h。角柱或圓柱的體積為 Bh，角錐或圓錐則為 Bh/3。圓形底面的 B = πr²。斜稜可比 h 長。'],
 ['For a ball use 4πr³/3. A diameter of 6 cm gives r = 3 cm and V = 36π cm³. In a box marked π cm³ enter 36.','球形體積為 4πr³/3。若直徑為 6 cm，則 r = 3 cm，V = 36π cm³。在標示 π cm³ 的方格填 36。']
 ],
 [
 ['Unwrap the faces','展開各面'],
 ['Count the surfaces needed to wrap a solid.','找出包裹立體所需的各個面。'],
 ['A cone unfolds into a disc and a sector. Is the sector radius the vertical height?','圓錐展開成一個圓和一個扇形。扇形的半徑是垂直高度嗎？'],
 ['It runs along the cone from apex to rim. This is the slant height s.','它沿圓錐表面從頂點伸延至底圓周，是斜高 s。'],
 ['A closed right prism has two bases and a strip of rectangles. Total area is 2B + Ph where P is the base perimeter. For a right cylinder the strip measures 2πr by h.','密封直立角柱有兩個底面及一排長方形。總面積是 2B + Ph，P 是底周界。直立圓柱展開後的長方形長 2πr、闊 h。'],
 ['For a right pyramid add each triangular face using its own slant height. For a right cone the sector arc is 2πr, so its fraction of a full disc is r/s. Its area is (r/s)πs² = πrs. Add πr² for the base.','直立角錐各三角形側面須用各自的斜高求面積。直立圓錐展開後的扇形弧長為 2πr，佔全圓的 r/s，故面積為 (r/s)πs² = πrs。另加底面 πr²。'],
 ['A sphere has area 4πr². If its area is 100π cm² then r² = 25 and the radius is 5 cm.','球面面積是 4πr²。若面積是 100π cm²，則 r² = 25，半徑是 5 cm。']
 ],
 [
 ['Scale a solid, then slice it','放大立體再平截'],
 ['Use similarity to measure a frustum.','運用相似性求平截頭體的體積和表面面積。'],
 ['A box doubles in height but keeps its base. Is it a similar copy?','盒子的高度加倍，底面不變。新舊盒子相似嗎？'],
 ['No. Corresponding angles must agree and all corresponding lengths must share a common factor.','不相似。對應角須相等，所有對應長度須按同一比例改變。'],
 ['Multiply every length by k. Perimeters and diagonals scale by k, areas by k² and volumes by k³. Reverse with square or cube roots.','每個長度乘 k，周界和對角線長也乘 k，面積乘 k²，體積乘 k³。反過來可開平方或開立方。'],
 ['Slice a cone or pyramid parallel to the base. The piece at the apex is similar to the whole. Remove it to leave a frustum. A top piece with one third the height takes 1/27 of the volume.','平行於底面切開圓錐或角錐，頂部的小錐體與原錐體相似。移走它便剩下平截頭體。若小錐體的高是原來的三分之一，體積便是原來的 1/27。'],
 ['Subtract the smaller lateral area from the original lateral area. Add the two end faces separately. Subtracting total areas would remove the new face instead of adding it.','原側面面積減去小錐體側面面積，再加上兩端的面積。若直接把總面積相減，會錯誤地減去新截面。']
 ],
 [
 ['What stays exposed?','哪些面外露？'],
 ['Separate capacity from the area to paint.','分辨容量與塗漆面積。'],
 ['A dome sits on a cylinder. Does the circle where they meet need paint?','半球形圓頂接在圓柱上。交界的圓面要塗漆嗎？'],
 ['The joined faces are inside. Trace only the outside boundary.','接合面藏在內部。沿外邊界找出要塗漆的面。'],
 ['Split the solid into non-overlapping parts. For a hemisphere and cylinder, V = 2πr³/3 + πr²h. Use inner dimensions for capacity. Each cm³ holds 1 mL.','把立體分成互不重疊的部分。半球與圓柱的總體積 V = 2πr³/3 + πr²h。求容量用內部尺寸。每 cm³ 可容納 1 mL。'],
 ['For an unknown cylinder height subtract the dome volume, then divide by πr². Substitute back to check.','求圓柱的高時，先減去半球體積，再除以 πr²。代回驗算。'],
 ['A hemisphere exposes 2πr² of curved area. Include a flat disc only if it is exposed. Distinguish square and cubic units.','半球曲面面積為 2πr²。平坦圓面只在外露時計入。留意平方和立方單位。']
 ],
 [
 ['How much can one sheet hold?','一張紙最多可盛多少？'],
 ['Cut, fold and compare open boxes using an A4 sheet.','用 A4 紙剪摺無蓋紙盒，並比較容量。'],
 ['Does a taller box always hold more?','紙盒越高，容量一定越大嗎？'],
 ['Larger corner cuts raise the sides but shrink the base. Test both effects together.','剪去較大的正方形會增加高度，但也會縮小底面。須同時考慮兩者。'],
 ['On a 29.7 cm by 21 cm sheet mark four corner squares of side x. Remove them and fold along the dashed lines. Ignore thickness. You need 0 < x < 10.5 cm.','在 29.7 cm × 21 cm 的紙張四角畫邊長 x 的正方形。剪去四角，沿虛線摺起。忽略厚度，須有 0 < x < 10.5 cm。'],
 ['Record x, both base lengths and V = x(29.7 − 2x)(21 − 2x). Plot x horizontally and V vertically. Compare whole centimetres first.','記下 x、兩條底邊長和 V = x(29.7 − 2x)(21 − 2x)。以 x 為橫軸，V 為縱軸作圖。先比較整數厘米。'],
 ['Try tenths near the peak, then hundredths. State the best cut tested and the precision. A finite table alone cannot rule out a better cut between entries.','在高峰附近先以 0.1 cm，再以 0.01 cm 為間距試算。說明試過的最佳剪法和精細程度。有限的數表不能排除兩值之間有更佳剪法。']
 ]
].map(([title,intro,think,reveal,...steps],i)=>{
 const group=mensurationFamilies.filter(f=>f.objective==='JS-18-'+(i+1));
 return {id:'MS-L'+(i+1),classification:group[0].classification,families:group.map(f=>f.id),
 title:msText(...title),intro:msText(...intro),think:msText(...think),reveal:msText(...reveal),steps:steps.map(s=>msText(...s))};
});
export const mensurationExamples=lesson=>lesson.families.map(id=>generateMensuration(id,'lesson-'+id));
export const recordedMensurationExamples=studied=>mensurationLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(mensurationExamples);
