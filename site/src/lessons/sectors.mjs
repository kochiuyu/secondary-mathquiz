import {dataText} from '../math/organisation.mjs';
import {generateSector,sectorFamilies} from '../math/sectors.mjs';

const asText=dataText;
export const sectorTitles={
  foundation:asText('Arc lengths and areas of sectors','弧長和扇形面積'),
  enrichment:asText('Liu Hui and estimates of π','劉徽與圓周率的估計')
};
const asLessons=[
  {
    title:asText('How far along the rim?','沿圓周走多遠？'),
    intro:asText('Follow the tip of a clock hand. Use its turn to find an arc length, then reverse the calculation.','追蹤鐘針尖端的軌跡。由轉角求弧長，再由弧長反求轉角。'),
    think:asText('A minute hand moves from 12 to 4. What fraction of the rim does the tip trace? What if the hand were twice as long?','分針從 12 走到 4，尖端走過圓周的幾分之幾？若分針長度加倍，答案會怎樣？'),
    reveal:asText('It traces 4 of 12 equal arcs, or one third of the rim. A longer hand still turns through 120°. Doubling its length doubles the distance travelled.','尖端走過 12 等份中的 4 份，即圓周的三分之一。分針長度加倍後仍轉過 120°，走過的距離則加倍。'),
    steps:[
      asText('An arc is part of the circumference. The two radii to its ends mark a turn at the centre. Trace the chosen arc to decide whether the turn is less than, equal to or greater than 180°.','弧是圓周的一部分。連接圓心與弧的兩端，兩條半徑標示圓心角。沿指定的弧轉動，判斷角度小於、等於還是大於 180°。'),
      asText('Divide a full turn into n equal angles. The sectors fit exactly on top of each other by rotation, so their arcs have equal length. Taking m parts gives m/n of both the turn and the circumference.','把一周角分成 n 等份。各扇形旋轉後可完全重疊，所以各弧等長。取其中 m 份，便同時取了一周角的 m/n 和圓周的 m/n。'),
      asText('For a turn of θ degrees, arc length ℓ = (θ/360) × 2πr. In the same circle, doubling the angle doubles the arc length. For different circles check the radii too.','若圓心角為 θ 度，弧長 ℓ = (θ/360) × 2πr。在同一個圓內，圓心角加倍，弧長也加倍。若比較不同的圓，還要考慮半徑。'),
      asText('For radius 9 cm and arc length 6π cm, the turn is 6π/(18π) of a revolution, giving 120°. A chord is the straight segment between the endpoints. It is shorter than the arc.','若半徑為 9 cm，弧長為 6π cm，轉角佔一周角的 6π/(18π)，即 120°。連接兩端的直線段稱為弦，比弧短。')
    ]
  },
  {
    title:asText('From an arc to a sector','從弧到扇形'),
    intro:asText('Shade the region between two radii and an arc. Explore how its area changes when the radius grows.','把兩條半徑和弧圍成的區域塗上顏色。探究半徑增大時面積的變化。'),
    think:asText('A circular card has radius 6 cm. You remove a 90° sector. Is the remaining area 9π cm²?','圓形卡紙的半徑為 6 cm。剪去一個 90° 的扇形，餘下面積是 9π cm² 嗎？'),
    reveal:asText('9π cm² is the quarter you removed. The remaining 270° sector covers three quarters of 36π cm², giving 27π cm².','9π cm² 是剪去的四分之一圓的面積。餘下的 270° 扇形佔 36π cm² 的四分之三，即 27π cm²。'),
    steps:[
      asText('A sector is the region enclosed by two radii and their chosen arc. Equal turns about the same centre in one circle give sectors that match by rotation. Their areas are equal.','扇形由兩條半徑和指定的弧圍成。在同一圓內，圓心角相等的扇形經旋轉後可重疊，面積相等。'),
      asText('For θ degrees take θ/360 of the whole area. Sector area A = (θ/360) × πr². With a diameter d, use r = d/2 before squaring. Use cm² for area and cm for length.','圓心角為 θ 度，就取圓面積的 θ/360。扇形面積 A = (θ/360) × πr²。若已知直徑 d，先用 r = d/2，再平方。面積用 cm²，長度用 cm。'),
      asText('Check which region is shaded. For the larger sector, subtract the smaller angle from 360° or subtract the smaller area from the whole circle.','留意陰影的位置。要求較大扇形的面積，可用 360° 減去較小的角，或從圓面積減去較小扇形的面積。'),
      asText('Keep the turn fixed. Doubling the radius doubles the arc length and multiplies the area by four because (2r)² = 4r².','固定圓心角。半徑加倍，弧長也加倍。由於 (2r)² = 4r²，面積變為原來的四倍。')
    ]
  },
  {
    title:asText('Work backwards from an area','從面積反求長度'),
    intro:asText('Find the reach of a sprinkler or the width of a mirror from a known area.','由已知面積求灑水器的射程或圓鏡的寬度。'),
    think:asText('The area of a circular mat is 49π cm². Will a box 10 cm wide hold it flat?','圓形杯墊的面積是 49π cm²。一個闊 10 cm 的盒能平放這個杯墊嗎？'),
    reveal:asText('Its radius is √49 = 7 cm. The box needs at least 14 cm of width for the diameter.','杯墊的半徑是 √49 = 7 cm。盒的寬度最少要等於杯墊的直徑 14 cm。'),
    steps:[
      asText('If only a sector area is known, divide it by its fraction of a turn first. A 120° sector of area 12π m² belongs to a circle of area 36π m².','若只知道扇形面積，先除以圓心角佔一周角的比例。例如一個 120° 扇形的面積為 12π m²，則全圓面積為 36π m²。'),
      asText('Divide the full area by π to get r². In this example r² = 36, so r = 6 m. The negative root cannot represent a length.','全圓面積除以 π 得 r²。上例中 r² = 36，所以 r = 6 m。負平方根不能表示長度。'),
      asText('From the centre to the rim is one radius. Across the centre is a diameter of 2r. Check your choice by putting the radius back into the area formula.','圓心到圓周的距離是半徑。穿過圓心的弦是直徑，長度為 2r。把半徑代回面積公式驗算。')
    ]
  },
  {
    title:asText('Trace the boundary or cover the surface?','沿邊走還是鋪滿表面？'),
    intro:asText('Fence a curved flower bed, cut a corner off a sheet and follow a wiper blade.','為花圃圍邊、把薄板切去一角，再觀察雨刷掃過的範圍。'),
    think:asText('A rectangle and a semicircle meet along the full diameter. Does a fence around the outside follow the join?','長方形與半圓沿整條直徑相接。圍着外圍的欄杆會經過這條接縫嗎？'),
    reveal:asText('The join lies inside. Keep the other three straight edges and add the semicircular arc. To cover the surface, add the two areas.','接縫在內部。保留另外三條直邊，加上半圓弧長。若要求覆蓋的面積，則把兩個面積相加。'),
    steps:[
      asText('Trace the outside once. A separate sector has perimeter ℓ + 2r. When shapes join, cross out every shared inside edge before adding lengths.','沿外圍走一圈。單獨一個扇形的周界為 ℓ + 2r。圖形拼合後，先剔除內部的共用邊，再把各段長度相加。'),
      asText('For area, split the shape into pieces without overlap. Add the pieces kept, or start with the whole and subtract a missing piece. A right-angled corner spans a quarter turn.','求面積時，把圖形分成互不重疊的部分再相加，或從整體減去缺口。直角佔一周角的四分之一。'),
      asText('A wiper sweeping from radius r to radius R covers a large sector minus a small one. Use (θ/360) × π × (R² − r²). The blade length R − r alone cannot tell you how far it is from the pivot.','雨刷掃過的範圍由半徑 r 至半徑 R，面積是大扇形減去小扇形，即 (θ/360) × π × (R² − r²)。只知道雨刷長度 R − r，無法確定它與轉軸的距離。'),
      asText('Keep π in exact answers. For a stated approximation such as 3.14 or 22/7, use it throughout the calculation without extra rounding.','求準確值時保留 π。若題目指定用 3.14 或 22/7 等近似值，就按指示計算，毋須再捨入。')
    ]
  },
  {
    title:asText('Liu Hui and the gaps around a polygon','劉徽與多邊形外的空隙'),
    intro:asText('Double the sides of an inscribed polygon. See why its area helps estimate π and compare two historical estimates.','把圓內接正多邊形的邊數加倍。探究如何利用面積估計 π，再比較古代的近似值。'),
    think:asText('Mark the midpoint of every side of a regular hexagon. If you keep the old corners too, have you gained any area?','在正六邊形每條邊的中點加上記號，保留原有頂點。面積有增加嗎？'),
    reveal:asText('The straight edges still lie in the same places. Move each new point out to the midpoint of the corresponding arc. Six small triangles join the hexagon.','直邊的位置沒有改變。把每個新點向外移到相應弧的中點，六邊形外就多了六個小三角形。'),
    steps:[
      asText('Liu Hui’s Circle Dissection Algorithm starts with a regular hexagon inscribed in a circle. Add a vertex halfway along each short arc and join neighbouring vertices. The side counts go 6, 12, 24, 48, …','劉徽的割圓術從圓內接正六邊形開始。在相鄰頂點間的劣弧中點加上新頂點，順次連接各點。邊數依次為 6、12、24、48、⋯。'),
      asText('The old polygon fits inside the new one. The new one still leaves narrow gaps at the rim. Its area divided by r² approaches π from below. A drawing can hide the gaps even while they still exist.','舊多邊形在新多邊形內。新多邊形和圓周之間仍有空隙。多邊形面積除以 r²，所得的值由下方逐漸接近 π。圖上看不見空隙，不代表空隙已消失。'),
      asText('Liu Hui’s approximation 3.14, or 157/50, is called Huilu here. Zu Chongzhi gave 22/7 (yuelu) and 355/113 (milu, also called Tsulu). Each is an approximation.','這裏把劉徽所得的近似值 3.14（即 157/50）稱為徽率。祖沖之提出約率 22/7 和密率 355/113，密率又稱祖率。三者都是近似值。'),
      asText('Compare 3.14, 22/7 ≈ 3.142857 and 355/113 ≈ 3.141593 with π ≈ 3.14159265. Tsulu is closest. The last two estimates are slightly above π.','把 3.14、22/7 ≈ 3.142857 和 355/113 ≈ 3.141593 跟 π ≈ 3.14159265 比較。祖率最接近 π，約率和祖率都略大於 π。')
    ]
  }
];
export const sectorLessons=asLessons.map((l,i)=>({...l,id:'AS-L'+(i+1),classification:i===4?'enrichment':'foundation',
  families:sectorFamilies.slice(i*3,i===4?16:i*3+3).map(f=>f.id)}));
export const sectorExamples=lesson=>lesson.families.map(id=>generateSector(id,'lesson-'+id));
export const recordedSectorExamples=studied=>sectorLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(sectorExamples);
