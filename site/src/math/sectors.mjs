import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';

const arcText=dataText;
const arcRows=[
  [1,'number','Count equal arcs','數出等長的弧'],
  [1,'number','Recover the angle at the centre','由弧長求圓心角'],
  [1,'choice','Compare arcs on two circles','比較兩個圓上的弧長'],
  [2,'choice','Choose a sector area calculation','選出計算扇形面積的算式'],
  [2,'number','Find the area outside a small sector','求餘下大扇形的面積'],
  [2,'choice','Compare sectors when the radius doubles','比較半徑倍增前後的扇形面積'],
  [3,'number','Find a radius from the area of a circle','由圓面積求半徑'],
  [3,'number','Find a diameter from the area of a circle','由圓面積求直徑'],
  [3,'number','Recover the reach of a sprinkler','由灑水面積求射程'],
  [3,'number','Edge a bed with a semicircular end','為一端呈半圓形的花圃圍邊'],
  [3,'number','Remove a quarter circle from a sheet','從薄板切去四分之一圓'],
  [3,'number','Find the area swept by a wiper blade','求雨刷掃過的面積'],
  [4,'choice','Double the sides of an inscribed polygon','把圓內接正多邊形的邊數加倍'],
  [4,'number','Estimate π using a polygon area','以多邊形面積估計圓周率'],
  [4,'choice','Identify the historical ratio','辨認古代的圓周率近似值'],
  [4,'number','Compare two estimates of a circumference','比較兩個圓周估計值']
];
export const sectorFamilies=arcRows.map(([n,contract,en,zh],i)=>({
  id:'AS'+String(i+1).padStart(2,'0'),topic:'js-16',objective:'JS-16-'+n,contract,title:arcText(en,zh),
  classification:n===4?'enrichment':'foundation',state:'implemented-author-draft',version:1
}));
const arcOption=(id,en,zh=en)=>({id,label:arcText(en,zh)});
const arcUnit=u=>arcText(u,u);
const arcAnswer=(value,unit)=>({answer:String(value),answerUnit:arcUnit(unit)});
const arcAngles=[60,90,120,150,180,210,240,270,300];
const arcPi=k=>k===1?'π':k+'π';

function arcParts(pick){
  const n=pick([6,8,10,12]),m=pick(Array.from({length:n-1},(_,i)=>i+1)),r=n*pick([1,2,3])/2;
  const a=m*360/n,k=2*r*m/n;
  return {model:{kind:'parts',r,n,m,a},...arcAnswer(k,'π cm'),
    prompt:arcText(`A wheel of radius ${r} cm has ${n} equal divisions. The bold arc covers ${m} of them. Its length is kπ cm. Find k and explain your fraction.`,
      `車輪的半徑是 ${r} cm，圓周分成 ${n} 等份。粗弧佔其中 ${m} 份，弧長為 kπ cm。求 k 並解釋所用的分數。`),
    hint:arcText('Compare the selected turn with a full turn. Which part of the circumference is that?','把選取的圓心角與一周角比較。相應的弧佔圓周的幾分之幾？'),
    solution:arcText(`Equal turns cut off equal arcs. The angle is ${m}/${n} × 360° = ${a}°. The same share of the circumference gives (${m}/${n}) × ${2*r}π = ${arcPi(k)} cm, so k = ${k}.`,
      `相等的圓心角所對的弧等長。圓心角為 ${m}/${n} × 360° = ${a}°。取圓周的相同比例，弧長為 (${m}/${n}) × ${2*r}π = ${arcPi(k)} cm，故 k = ${k}。`),
    reasonRubric:arcText('Connect equal turns to equal arcs and use the full circumference.','指出等分圓心角會等分圓周，並用全圓的周長列式。')};
}
function arcAngle(pick){
  const r=pick([6,12,18,24,30]),a=pick(arcAngles),k=2*r*a/360;
  return {model:{kind:'angle',r,a,k},...arcAnswer(a,'°'),
    prompt:arcText(`A circular rail of radius ${r} m has a painted arc ${arcPi(k)} m long. Find the angle in degrees swept out at the centre along the painted arc. Show the ratio.`,
      `圓形欄杆的半徑是 ${r} m，塗上顏色的弧長 ${arcPi(k)} m。沿這段弧在圓心轉過多少度？列出所用的比。`),
    hint:arcText('Divide the painted length by the full circumference. Could the angle exceed 180°?','用塗色部分的長度除以圓周。圓心角有可能大於 180° 嗎？'),
    solution:arcText(`The full circumference is 2π × ${r} = ${2*r}π m. The turn is ${arcPi(k)}/(${2*r}π) of a revolution. The angle is (${k}/${2*r}) × 360° = ${a}°.`,
      `圓周為 2π × ${r} = ${2*r}π m。轉過的角佔一周角的 ${arcPi(k)}/(${2*r}π)，故圓心角為 (${k}/${2*r}) × 360° = ${a}°。`),
    reasonRubric:arcText('Use the fraction of the circumference to find the fraction of 360°.','利用弧長佔圓周的比例求一周角的相應部分。')};
}
function arcCompare(pick,area){
  const r=pick([6,12,18,24]),a=pick([120,180,240,300]);
  const b=area?pick([a/4,a/2,a/6]):pick([a/2,a/3,a*3/4]);
  const r2=2*r,x=(area?r*r:2*r)*a/360,y=(area?r2*r2:2*r2)*b/360;
  const answer=x===y?'same':x>y?'A':'B';
  const expr=(d,s,k)=>`(${d}/360) × ${area?s+'²π':2*s+'π'} = ${arcPi(k)}`;
  const calc=`A = ${expr(a,r,x)}, B = ${expr(b,r2,y)}`;
  const noun=area?arcText('shaded area','陰影面積'):arcText('bold arc length','粗弧的長度');
  return {model:{kind:area?'compareArea':'compareArc',r,a,r2,b},answer,
    options:[arcOption('A','A is greater','A 較大'),arcOption('B','B is greater','B 較大'),arcOption('same','They are equal','兩者相等')],
    prompt:arcText(`Compare the ${noun.en} in A (${r} cm, ${a}°) and B (${r2} cm, ${b}°). The lengths given are radii. Show both calculations.`,
      `A 的半徑為 ${r} cm，圓心角為 ${a}°。B 的半徑為 ${r2} cm，圓心角為 ${b}°。比較兩者的${noun.zh}，列出兩個算式。`),
    hint:area?arcText('Compare the whole circle areas before taking the two shares.','先比較兩圓的面積，再分別取相應的部分。'):arcText('Does a smaller angle always give a shorter arc on a larger circle?','在一個較大的圓上，較小的圓心角所對的弧一定較短嗎？'),
    solution:arcText(`In ${area?'cm²':'cm'}, ${calc}. Doubling the radius multiplies the ${area?'whole area by four':'circumference by two'}. ${answer==='same'?'The two results are equal.':answer+' is greater.'}`,
      `以 ${area?'cm²':'cm'} 為單位，${calc}。半徑加倍，${area?'圓面積變為原來的四倍':'圓周也加倍'}。${answer==='same'?'兩者相等。':answer+' 較大。'}`),
    reasonRubric:arcText('Account for both radii and both fractions of a turn.','同時考慮兩個半徑和兩個圓心角所佔的比例。')};
}
function arcAreaChoice(pick){
  const r=pick([6,12,18,24,30]),a=pick(arcAngles),d=2*r,k=r*r*a/360;
  const f=`(${a}/360) × `;
  return {model:{kind:'formula',r,a},answer:'radius',
    options:[arcOption('radius',f+`π × ${r}²`),arcOption('diameter',f+`π × ${d}²`),
      arcOption('length',f+`π × ${d}`),arcOption('double',`(${a}/180) × π × ${r}²`)],
    prompt:arcText(`A circle has diameter ${d} cm. Which calculation gives the area in cm² of its ${a}° sector? Explain the two factors.`,
      `圓的直徑為 ${d} cm。哪個算式可求出圓心角為 ${a}° 的扇形面積（cm²）？解釋兩個因式的意思。`),
    hint:arcText('Which length is squared in the area of the whole circle?','計算全圓面積時，哪個長度要平方？'),
    solution:arcText(`The radius is ${d} ÷ 2 = ${r} cm. Equal angles cut out equal areas in this circle, so take ${a}/360 of π × ${r}². The result is ${k}π cm².`,
      `半徑為 ${d} ÷ 2 = ${r} cm。同一個圓內，相等的圓心角所對的扇形面積相等，所以取 π × ${r}² 的 ${a}/360，得 ${k}π cm²。`),
    reasonRubric:arcText('Use the radius and justify the fraction of the whole area.','使用半徑，並解釋所取的面積比例。')};
}
function arcRemainder(pick){
  const r=pick([6,12,18,24,30]),gap=pick([30,60,90,120,150]),a=360-gap,k=r*r*a/360;
  return {model:{kind:'remainder',r,a,gap},...arcAnswer(k,'π cm²'),
    prompt:arcText(`A ${gap}° sector is cut from a disc of radius ${r} cm. The remaining area is kπ cm². Find k and show which angle you used.`,
      `從半徑為 ${r} cm 的圓片切去圓心角為 ${gap}° 的扇形。餘下面積為 kπ cm²。求 k，並寫出所用的圓心角。`),
    hint:arcText('The labelled angle belongs to the gap. How much of a full turn remains?','標示的角屬於缺口。一周角還餘下多少度？'),
    solution:arcText(`The remaining angle is 360° − ${gap}° = ${a}°. The area is (${a}/360) × π × ${r}² = ${k}π cm². Thus k = ${k}.`,
      `餘下的圓心角為 360° − ${gap}° = ${a}°。面積為 (${a}/360) × π × ${r}² = ${k}π cm²，故 k = ${k}。`),
    reasonRubric:arcText('Subtract the angle or subtract the removed area from the whole disc.','求餘下的角度，或從圓面積減去切去部分的面積。')};
}
function arcReverse(pick,mode){
  const sector=mode==='reach',diameter=mode==='diameter';
  const r=sector?pick([6,12,18,24,30]):pick([3,4,5,6,7,8,9,11,12,13,14,15,16,18,20,25]);
  const a=sector?pick([30,60,90,120,150,180,210,240,270]):360,k=r*r*a/360,unit=sector?'m':'cm';
  const prompt=sector?
    arcText(`A sprinkler wets a ${a}° sector of area ${k}π m². Find its reach in metres. Show how you recover the full circle area.`,
      `灑水器灑濕一個圓心角為 ${a}°、面積為 ${k}π m² 的扇形。求射程（m），並列出還原全圓面積的步驟。`):
    diameter?arcText(`A circular mirror has area ${k}π cm². A strip runs from edge to edge through the centre. How long is it in cm? Show both steps.`,
      `圓鏡的面積為 ${k}π cm²。一條飾帶從鏡邊穿過圓心直達另一邊。飾帶長多少 cm？列出兩個步驟。`):
    arcText(`A circular badge has area ${k}π cm². Find the distance in cm from its centre to its rim. Explain which square root you take.`,
      `圓形襟章的面積為 ${k}π cm²。求圓心至邊緣的距離（cm），並解釋應取哪個平方根。`);
  const whole=`${k}π × (360/${a}) = ${r*r}π m²`;
  return {model:{kind:mode,a,k},...arcAnswer(diameter?2*r:r,unit),prompt,
    hint:sector?arcText('Scale up to 360° first. What does dividing this whole area by π give?','先按比例求出 360° 所對的面積。把這個面積除以 π 會得到甚麼？'):
      arcText('Divide the area by π. Is that the required distance or the square of a length?','把面積除以 π。所得的是所求距離，還是某長度的平方？'),
    solution:arcText((sector?`The whole area is ${whole}. `:'')+`Since πr² = ${r*r}π, r² = ${r*r}. A length is positive, so r = √${r*r} = ${r} ${unit}.`+(diameter?` The diameter is 2 × ${r} = ${2*r} cm.`:''),
      (sector?`全圓面積為 ${whole}。`:'')+`由 πr² = ${r*r}π，得 r² = ${r*r}。長度為正數，故 r = √${r*r} = ${r} ${unit}。`+(diameter?`直徑為 2 × ${r} = ${2*r} cm。`:'')),
    reasonRubric:sector?arcText('Recover the whole area and take the positive root of r².','還原圓面積並取 r² 的正平方根。'):
      diameter?arcText('Recover the radius and double it for the strip.','先求半徑，再把半徑加倍。'):arcText('Isolate r² and justify the positive root.','求出 r² 並解釋為何取正平方根。')};
}
function arcBed(pick){
  const r=pick([3.5,7,10.5,14,17.5]),d=2*r,w=d+pick([2,4,5,6,8,10,12]),curve=d*11/7,straight=2*w+d;
  return {model:{kind:'bed',r,w},...arcAnswer(straight+curve,'m'),
    prompt:arcText(`A ${w} m by ${d} m rectangular flower bed has a semicircle added along one ${d} m side. Find the outside perimeter in metres. Use 22/7 for π. Explain which edges you count.`,
      `一個 ${w} m × ${d} m 的長方形花圃沿一條長 ${d} m 的邊向外加建一個半圓。取 π 為 22/7，求外圍的周界（m）。說明計算了哪些邊。`),
    hint:arcText('Trace the outside once. Which diameter is now inside the bed?','沿外圍走一圈。哪條直徑位於花圃內部？'),
    solution:arcText(`The shared diameter is inside. Three straight edges total 2 × ${w} + ${d} = ${straight} m. The semicircular arc is π × ${d} ÷ 2 ≈ ${curve} m. The perimeter is about ${straight} + ${curve} = ${straight+curve} m.`,
      `共用的直徑在內部。三條直邊合長 2 × ${w} + ${d} = ${straight} m。半圓弧長為 π × ${d} ÷ 2 ≈ ${curve} m，故周界約為 ${straight} + ${curve} = ${straight+curve} m。`),
    reasonRubric:arcText('Include one curved edge and only the three outside straight edges.','計入一段弧和三條外圍直邊。')};
}
function arcCut(pick){
  const r=pick([2,3,4,5,6,7,8,9,10]),h=r+pick([2,3,4,6]),w=h+pick([2,4,6,8]);
  // Work in 1/400 m² so the stated substitution has no floating-point residue.
  const removed=314*r*r,area=400*h*w-removed;
  return {model:{kind:'cut',r,w,h},...arcAnswer(area/400,'m²'),
    prompt:arcText(`A ${w} m by ${h} m sheet loses a quarter circle of radius ${r} m at one corner. Find the area left in m². Use 3.14 for π without further rounding. Show the subtraction.`,
      `從一塊 ${w} m × ${h} m 的薄板的一角切去半徑為 ${r} m 的四分之一圓。取 π 為 3.14，求餘下面積（m²）。列出減法算式，毋須再捨入。`),
    hint:arcText('What area did the sheet have before the cut? What fraction of a disc is missing?','切割前薄板的面積是多少？缺口佔圓面積的幾分之幾？'),
    solution:arcText(`The sheet started with ${w} × ${h} = ${w*h} m². The missing quarter has area π × ${r}² ÷ 4 ≈ ${removed/400} m². About ${w*h} − ${removed/400} = ${area/400} m² remains.`,
      `原來面積為 ${w} × ${h} = ${w*h} m²。缺口面積為 π × ${r}² ÷ 4 ≈ ${removed/400} m²。餘下面積約為 ${w*h} − ${removed/400} = ${area/400} m²。`),
    reasonRubric:arcText('Subtract one quarter of the disc area from the rectangle.','從長方形面積減去四分之一圓的面積。')};
}
function arcSweep(pick){
  const a=pick([60,90,120,150,180]),inner=pick([6,12,18,24]),r=inner+pick([18,24,30,36,42]);
  const k=(r*r-inner*inner)*a/360;
  return {model:{kind:'sweep',a,inner,r},...arcAnswer(k,'π cm²'),
    prompt:arcText(`The ends of a straight wiper blade are ${inner} cm and ${r} cm from its pivot on the same ray. It turns through ${a}° once and wipes kπ cm². Find k. Show both sectors.`,
      `直雨刷的兩端在以轉軸為起點的同一條射線上，距轉軸分別為 ${inner} cm 和 ${r} cm。雨刷轉過 ${a}° 一次，掃過 kπ cm²。求 k，列式表示兩個扇形。`),
    hint:arcText('The blade never reaches the centre. Subtract the untouched sector.','雨刷觸不到圓心。減去沒有掃過的內扇形。'),
    solution:arcText(`Both sectors turn through ${a}°. Subtract their areas to get (${a}/360) × π × (${r}² − ${inner}²) = ${k}π cm². Hence k = ${k}. Squaring the blade length would put its inner end at the pivot.`,
      `兩個扇形的圓心角均為 ${a}°。兩者面積之差為 (${a}/360) × π × (${r}² − ${inner}²) = ${k}π cm²，故 k = ${k}。若把雨刷長度平方，就等於把內端放在轉軸上。`),
    reasonRubric:arcText('Keep the common angle and subtract the two squared radii.','保留相同的角度比例，並計算兩個半徑的平方差。')};
}
function arcDissect(pick){
  const n=pick([6,12,24]),steps=pick([1,2,3,4]),next=n*2**steps;
  return {model:{kind:'dissect',n,steps},answer:'arc',
    options:[arcOption('arc',`Arc midpoints, ${next} sides`,`各弧的中點，${next} 條邊`),
      arcOption('line',`Side midpoints, ${next} sides`,`各邊的中點，${next} 條邊`),
      arcOption('half',`Arc midpoints, ${next/2} sides`,`各弧的中點，${next/2} 條邊`),
      arcOption('more',`Arc midpoints, ${2*next} sides`,`各弧的中點，${2*next} 條邊`)],
    prompt:arcText(`Start with an inscribed regular polygon of ${n} sides. In Liu Hui’s method, where do you add the new vertices at each step? Give the final side count after ${steps} doubling${steps===1?'':'s'}. Explain why the area increases.`,
      `從圓內接正 ${n} 邊形開始。按劉徽的割圓術，每次在哪裏加上新頂點？把邊數加倍 ${steps} 次後有多少條邊？解釋面積為何增加。`),
    hint:arcText('A new vertex must still lie on the circle. Can a point halfway along a straight side do that?','新頂點必須在圓周上。一條直邊的中點能符合這個條件嗎？'),
    solution:arcText(`Insert the midpoint of each short arc between neighbours. The counts are ${Array.from({length:steps+1},(_,i)=>n*2**i).join(' → ')}. Each old side gains a triangle outside it, still inside the circle. A midpoint on the straight side would add no area.`,
      `在每對相鄰頂點之間的劣弧中點加上新頂點，邊數為 ${Array.from({length:steps+1},(_,i)=>n*2**i).join(' → ')}。每條舊邊外側增加一個仍在圓內的三角形。若取直邊中點，面積便不會增加。`),
    reasonRubric:arcText('Distinguish arc and side midpoints and describe the added triangles.','分辨弧和直邊的中點，說明新增的三角形。')};
}
// Polygon areas rounded to 0.01 cm² for a circle of radius 10 cm, then scaled as data.
// The comparison with the circle below concerns the actual, unrounded polygons.
export const sectorPolygonData=[[6,25981],[12,30000],[24,31058],[48,31326],[96,31394],[192,31410]];
function arcEstimate(pick){
  const [n,cents]=pick(sectorPolygonData),scale=pick([1,2,3,4,5]),r=scale*10,area=cents*scale*scale/100;
  return {model:{kind:'estimate',r,n,area},answer:String(cents/10000),
    prompt:arcText(`Inside a circle of radius ${r} cm, an inscribed regular ${n}-gon has area about ${area} cm². Use this value to estimate π. Do not round again. Why is the actual polygon area smaller than the disc area?`,
      `在半徑 ${r} cm 的圓內，內接正 ${n} 邊形的面積約為 ${area} cm²。用此數值估計 π，毋須再捨入。為甚麼多邊形的實際面積小於圓面積？`),
    hint:arcText('In the formula A = πr², isolate π before substituting the polygon area.','在 A = πr² 中，先以 A 和 r 表示 π，再代入多邊形面積。'),
    solution:arcText(`Use the polygon area for the disc area in π = A/r². This gives ${area} ÷ ${r}² = ${cents/10000} as an estimate. Each side is a chord and leaves a gap up to the corresponding arc.`,
      `在 π = A/r² 中，以多邊形面積近似圓面積，得估計值 ${area} ÷ ${r}² = ${cents/10000}。每條邊都是弦，弦與相應的弧之間仍有空隙。`),
    reasonRubric:arcText('Divide by the squared radius and identify the missing regions.','除以半徑的平方，並指出未覆蓋的部分。')};
}
function arcHistory(pick){
  const d=pick([7,10,14,21,28,35,42,56,70,113]),which=pick(['hui','zu','rough']);
  const names={hui:arcText('Liu Hui’s Huilu','劉徽的徽率'),zu:arcText('Zu Chongzhi’s Tsulu (milu)','祖沖之的祖率（密率）'),rough:arcText('Zu Chongzhi’s yuelu','祖沖之的約率')};
  const name=names[which],ratios={hui:'3.14',zu:'(355/113)',rough:'(22/7)'};
  return {model:{kind:'history',d,which},answer:which,
    options:Object.entries(ratios).map(([id,v])=>arcOption(id,`${v} × ${d}`)),
    prompt:arcText(`Which calculation estimates the circumference in cm of a disc of diameter ${d} cm using ${name.en}? State the ratio you chose and explain how the diameter is used.`,
      `圓片的直徑為 ${d} cm。哪個算式以${name.zh}來估計圓周（cm）？寫出所選的近似值，並解釋怎樣使用直徑。`),
    hint:arcText('Which approximation belongs to the named mathematician? Recall the ratio of circumference to diameter.','哪個近似值與題目所指的數學家相符？想想圓周與直徑的比。'),
    solution:arcText(`Huilu is 3.14. Zu Chongzhi’s yuelu is 22/7 and his closer ratio, Tsulu, is 355/113. Since C/d = π, use ${ratios[which]} × ${d} cm. These ratios approximate π.`,
      `徽率為 3.14。祖沖之的約率為 22/7，較精確的祖率（密率）為 355/113。因為 C/d = π，所以用 ${ratios[which]} × ${d} cm。這些數值都是 π 的近似值。`),
    reasonRubric:arcText('Match the historical name and multiply the ratio by the diameter.','配對名稱和近似值，並以近似值乘直徑。')};
}
function arcDifference(pick){
  const times=pick([1,2,3,4,5,6,7,8,9,10,11,12]),d=113*times,x=35482*times/100,y=355*times,result=18*times/100;
  return {model:{kind:'difference',d},...arcAnswer(result,'mm'),
    prompt:arcText(`Two pupils estimate a hoop’s circumference using 3.14 and 355/113 for π. The diameter is ${d} mm. How many mm apart are the estimates? Show both and say which is closer to the true length. Use π ≈ 3.14159265 to compare.`,
      `兩位同學分別用 3.14 和 355/113 估計一個直徑為 ${d} mm 的圓環的周長。兩個估計值相差多少 mm？列出兩個估計值，並以 π ≈ 3.14159265 比較哪一個較接近實際周長。`),
    hint:arcText('Keep the fraction intact when multiplying by the diameter. Compare each multiplier with π.','乘以直徑時先保留分數。比較兩個乘數各自與 π 的距離。'),
    solution:arcText(`Huilu gives 3.14 × ${d} = ${x} mm. Tsulu gives (355/113) × ${d} = ${y} mm. The gap is ${y} − ${x} = ${result} mm. Since 355/113 ≈ 3.14159292 is closer to π, multiplying both by the same positive diameter keeps it closer.`,
      `徽率給出 3.14 × ${d} = ${x} mm，祖率給出 (355/113) × ${d} = ${y} mm。相差 ${y} − ${x} = ${result} mm。因 355/113 ≈ 3.14159292 較接近 π，兩者同乘一個正直徑後，祖率的結果仍較接近實際周長。`),
    reasonRubric:arcText('Compare both products and justify the closer estimate.','比較兩個乘積，並解釋哪個估計值較準確。')};
}
const arcTasks=[arcParts,arcAngle,p=>arcCompare(p,false),arcAreaChoice,arcRemainder,p=>arcCompare(p,true),
  p=>arcReverse(p,'radius'),p=>arcReverse(p,'diameter'),p=>arcReverse(p,'reach'),arcBed,arcCut,arcSweep,
  arcDissect,arcEstimate,arcHistory,arcDifference];
export function generateSector(id,seed,version=1){
  const i=sectorFamilies.findIndex(f=>f.id===id),f=sectorFamilies[i];
  if(!f||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Sector question version unavailable.');
  const rand=seededRandom(id+':'+seed),q=arcTasks[i](values=>values[Math.floor(rand()*values.length)]);
  const contract={type:f.contract,answer:q.answer};
  if(q.options)for(let j=q.options.length-1;j>0;j--){
    const index=Math.floor(rand()*(j+1));
    [q.options[j],q.options[index]]=[q.options[index],q.options[j]];
  }
  if(f.contract==='number')contract.form='number-literal';
  return {id,seed,version,objective:f.objective,classification:f.classification,resourceState:'author-draft',contract,
    manualReason:true,marks:2,lines:5,math:'',diagram:{type:'circle-sector'},exposureKey:id+':'+JSON.stringify(q.model),...q};
}
export function sectorFeedback(q,input){
  if(q.diagram?.type!=='circle-sector')return null;
  const m=q.model,v=Number(input),answer=Number(q.answer);
  if(m.kind==='angle'&&v===360-answer)return arcText('You measured the other arc. Follow the bold part of the rim.','你求出的是另一段弧所對的角。請沿粗弧轉動。');
  if(m.kind==='formula'&&input==='diameter')return arcText('The given length crosses the whole disc. Halve it before squaring.','已知長度橫跨整個圓，先把它減半再平方。');
  if(m.kind==='formula'&&input==='length')return arcText('That uses the circumference. An area needs square units.','你用了圓周。面積要用平方單位。');
  if(m.kind==='remainder'&&v===m.r*m.r-answer)return arcText('That is the part cut out. Which part is left?','那是切去的部分。餘下的是哪一部分？');
  if(m.kind==='radius'&&v===m.k)return arcText('That gives r². Which positive length squares to it?','這是 r²。哪一個正數的平方等於它？');
  if(m.kind==='diameter'&&v===answer/2)return arcText('That reaches the centre. The strip crosses the whole mirror.','這個長度只到達圓心，飾帶橫跨整塊鏡。');
  if(m.kind==='bed'&&v===answer+2*m.r)return arcText('Check whether the shared diameter touches the outside.','檢查共用的直徑是否位於外圍。');
  if(m.kind==='sweep'&&v===(m.r-m.inner)**2*m.a/360)return arcText('The inner end moves too. Compare the areas swept by the two radii.','內端也會移動。比較兩條半徑各自掃過的面積。');
  if(m.kind==='dissect'&&input==='line')return arcText('A midpoint on a straight side stays inside the circle. Where must the new point lie?','直邊的中點在圓內。新頂點應落在哪裏？');
  return q.hint;
}
