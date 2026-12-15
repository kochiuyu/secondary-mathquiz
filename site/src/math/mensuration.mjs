import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';

const msRows=[
 ['Triangular prism','三角柱'],['Cylinder','圓柱'],['Project the apex','頂點的投影'],['Cone','圓錐'],['Solid ball','實心球'],
 ['Prism net','角柱展開圖'],['Two circular ends','兩個圓形底面'],['Four triangular faces','四個三角形側面'],['Unroll the sector','展開扇形'],['Sphere surface','球面'],
 ['Scale an area','面積比例'],['Recover a length','求對應長度'],['Remove a cone','切去圓錐'],['Count both ends','計入兩個底面'],
 ['Paint a model','模型上色'],['Fill a vessel','注滿容器'],
 ['Fold a tray','摺紙盤'],['Check a proposed cut','檢查剪法'],['Compare cuts','比較剪法'],['Refine a search','縮小搜尋範圍']
];
export const mensurationFamilies=msRows.map(([en,zh],i)=>({
 id:'MS'+String(i+1).padStart(2,'0'),topic:'js-18',objective:'JS-18-'+(i<5?1:i<10?2:i<14?3:i<16?4:5),
 contract:i>=18?'manual':'number',title:dataText(en,zh),classification:i>=16?'enrichment':'foundation',state:'implemented-author-draft',version:1
}));
export function msVolume(x){return Math.round(x*(21-2*x)*(29.7-2*x)*1000000)/1000000;}
function msProblem(kind,pick){
 const t=dataText,a=pick([1,2,3,4,5,6,7,8,9,10,11,12]),r=3*a,h=4*a,l=5*a,b=6*a,k=pick([2,3,4]),x=pick([1,2,3,4,5,6,7,8,9,10]);
 const model={kind,a},area='cm²',vol='cm³';
 function ask(en,zh,formula,value,unit,he,hz,pi=false){
  const u=(pi?'π ':'')+unit;
  return {model,answer:String(value),answerUnit:t(u,u),
   prompt:t(en+(pi?' Give only the coefficient of π.':''),zh+(pi?' 只填 π 的係數。':'')),
   hint:t(he,hz),solution:t(he+' '+formula+' = '+value+u,hz+' '+formula+' = '+value+u),
   reasonRubric:t('Identify the relevant dimensions and justify the calculation with units.','指出所需尺寸，說明算式的理由並寫出單位。')};
 }
 const prism=t(`A right prism has a right triangle with legs ${r} and ${h} cm as its base. Its length is ${b} cm.`,`直立三角柱的底面為直角三角形，直角邊長 ${r} 和 ${h} cm，柱長 ${b} cm。`);
 const cyl=t(`A closed right cylinder has radius ${r} cm and height ${h} cm.`,`密封直立圓柱的半徑為 ${r} cm，高為 ${h} cm。`);
 const cone=t(`A right cone has radius ${r} cm, height ${h} cm and slant height ${l} cm.`,`直立圓錐的半徑為 ${r} cm，高為 ${h} cm，斜高為 ${l} cm。`);
 const pyramid=t(`A right square pyramid has base side ${b} cm. The apex projects to the base centre, ${h} cm below it. Face slant height is ${l} cm.`,`直立正四角錐的底邊長 ${b} cm。頂點在底面的投影是正下方 ${h} cm 的底面中心。側面斜高為 ${l} cm。`);
 const ball=t(`A sphere has diameter ${b} cm.`,`球形的直徑為 ${b} cm。`);
 const solid=[prism,cyl,pyramid,cone,ball][(kind-1)%5];
 const measure=(...args)=>ask(solid.en+(kind<=5?' Find its volume.':' Find its total surface area.'),solid.zh+(kind<=5?'求體積。':'求總表面面積。'),...args);
 const cut=t(`A right cone of radius ${b} cm, height ${2*h} cm and slant height ${2*l} cm is cut parallel to its base halfway up. Remove the top cone.`,`直立圓錐的半徑為 ${b} cm，高為 ${2*h} cm，斜高為 ${2*l} cm。在高度的一半處平行於底面切開，移去上方的小圓錐。`);
 switch(kind){
 case 1:return measure(`${r} × ${h} ÷ 2 × ${b}`,r*h*b/2,vol,'Multiply the triangular area by the length.','三角形面積乘柱長。');
 case 2:return measure(`π × ${r}² × ${h}`,r*r*h,vol,'Stack circular layers.','把圓形薄片疊起來。',true);
 case 3:return measure(`${b}² × ${h} ÷ 3`,b*b*h/3,vol,'Use the perpendicular height and one third of the matching prism volume.','用垂直高度，取同底等高角柱體積的三分之一。');
 case 4:return measure(`π × ${r}² × ${h} ÷ 3`,r*r*h/3,vol,'Use one third of the cylinder volume with the same base and height.','取同底等高圓柱體積的三分之一。',true);
 case 5:return measure(`4π × ${r}³ ÷ 3`,4*r**3/3,vol,'Halve the diameter before cubing.','先把直徑除以二，才取三次方。',true);
 case 6:return measure(`2 × ${r*h/2} + (${r} + ${h} + ${l}) × ${b}`,r*h+(r+h+l)*b,area,`The hypotenuse is √(${r}² + ${h}²) = ${l} cm. Add two triangles and three rectangles.`,`斜邊長 √(${r}² + ${h}²) = ${l} cm。加上兩個三角形及三個長方形的面積。`);
 case 7:return measure(`2π × ${r} × (${r} + ${h})`,2*r*(r+h),area,'Add two discs and the unrolled rectangle.','加上兩個圓和展開後的長方形面積。',true);
 case 8:return measure(`${b}² + 4 × ${b} × ${l} ÷ 2`,b*b+2*b*l,area,'Use the face slant height for each triangle and include the square.','用斜高求每個三角形面積，再加上正方形面積。');
 case 9:return measure(`π × ${r} × (${r} + ${l})`,r*(r+l),area,'Add the base to the sector of radius equal to the slant height.','扇形半徑是斜高，另加底面面積。',true);
 case 10:return measure(`4π × ${r}²`,4*r*r,area,'The sphere has the area of four great discs.','球面面積等於四個大圓的面積。',true);
 case 11:model.k=k;return ask(`Two similar models have height ratio 1 to ${k}. The smaller has surface area ${10*a} cm². Find the larger surface area.`,`兩個相似模型的高度比為 1 比 ${k}。小模型表面面積為 ${10*a} cm²，求大模型表面面積。`,`${10*a} × ${k}²`,10*a*k*k,area,'Scale both directions on each face.','每個面的兩個方向均按比例放大。');
 case 12:model.k=k;return ask(`Similar solids have volume ratio 1 to ${k**3}. The taller is ${a*k} cm high. Find the shorter height.`,`兩相似立體的體積比為 1 比 ${k**3}。較高的高 ${a*k} cm，求較矮的高度。`,`${a*k} ÷ ∛${k**3}`,a,'cm','Take a cube root to recover the length factor.','取立方根求長度放大倍數。');
 case 13:return ask(cut.en+' Find the frustum volume.',cut.zh+'求平截頭體的體積。',`π × ${b}² × ${2*h} ÷ 3 × 7/8`,7*r*r*h/3,vol,'The removed cone has half the height and radius, so it takes one eighth of the volume.','小圓錐的高度和半徑均減半，佔原體積的八分之一。',true);
 case 14:return ask(cut.en+' Find the total area of the remaining solid.',cut.zh+'求餘下立體的總表面面積。',`π × (${b} × ${2*l} × 3/4 + ${b}² + ${r}²)`,3*r*l+b*b+r*r,area,'Keep three quarters of the curved area. Add the base and the new disc of half the radius.','保留四分之三曲面面積，另加原底面及半徑減半的新圓面。',true);
 case 15:return ask(cyl.en+` A hemisphere of the same radius covers the top. Find the exterior area including the bottom.`,cyl.zh+'頂面接上同半徑的半球，求包括底面的外露面積。',`π × (2 × ${r} × ${h} + 3 × ${r}²)`,2*r*h+3*r*r,area,'Count the cylinder wall, the curved half-sphere and one base. The join is hidden.','計圓柱側面、半球曲面和一個底面。接合面不外露。',true);
 case 16:return ask(`A tank has a hemispherical bottom and a cylindrical body, both of inner radius ${r} cm. Capacity is ${r*r*(h+2*a)}π cm³. Find the height of just the cylinder.`,`水箱由半球底部及圓柱形箱身組成，內半徑均為 ${r} cm。容量為 ${r*r*(h+2*a)}π cm³。只求圓柱部分的高。`,`(${r*r*(h+2*a)}π − ${2*r**3/3}π) ÷ (${r*r}π)`,h,'cm','Subtract 2πr³/3 for the hemisphere and divide by the base area.','減去半球體積 2πr³/3，再除以底面面積。');
 }
 const sheet=t('Cut equal squares of side x cm from all four corners of a 29.7 cm by 21 cm A4 sheet and fold an open box. Ignore thickness. ','在 29.7 cm × 21 cm 的 A4 紙四角各剪去邊長 x cm 的正方形，摺成無蓋紙盒。忽略厚度。');
 delete model.a;model.x=x;
 if(kind===17)return ask(sheet.en+`Find capacity for x = ${x}.`,sheet.zh+`若 x = ${x}，求容量。`,`${x} × ${21-2*x} × ${(29.7-2*x).toFixed(1)}`,msVolume(x),vol,'Each base dimension loses two strips.','底面的長和闊各減去兩條紙條的寬度。');
 if(kind===18)return ask(sheet.en+`The shorter base edge is ${21-2*x} cm. Find x and explain why it is feasible.`,sheet.zh+`底面短邊長 ${21-2*x} cm。求 x 並解釋為何可行。`,`(21 − ${21-2*x}) ÷ 2`,x,'cm','Both folds reduce the width. Check 0 < x < 10.5 for a positive height and base.','兩邊摺起都會減少闊度。須有 0 < x < 10.5，高和底邊才為正。');
 const fine=kind===20,start=fine?pick([3.7,3.8,3.9,4,4.1]):pick([1,2,3,4]),cuts=Array.from({length:5},(_,i)=>+(start+i*(fine?.1:1)).toFixed(1));
 delete model.x;model.cuts=cuts;
 const table=cuts.map(c=>c+' → '+msVolume(c)).join(', '),best=cuts.reduce((p,c)=>msVolume(c)>msVolume(p)?c:p);
 return {model,prompt:t(sheet.en+`Test x = ${cuts.join(', ')}. Tabulate capacities, recommend a cut and explain how to improve the search.`,sheet.zh+`試 x = ${cuts.join('、')}。列表比較容量，建議剪法並說明如何改進搜尋。`),
 hint:t('Use x(21 − 2x)(29.7 − 2x). Check both sides of the best result.','用 x(21 − 2x)(29.7 − 2x)。檢查最佳值的兩側。'),
 solution:t(`x → cm³. ${table}. Choose ${best} cm among these trials. Try smaller steps on both sides. The table alone cannot prove a global maximum.`,`x → cm³。${table}。在這些試值中選 ${best} cm。在兩旁用較小間距再試。單靠此表不能證明這是所有剪法的最大值。`),
 reasonRubric:t('One mark each for a valid model, a correct comparison and a qualified conclusion with a next test.','模型合理、比較正確、結論指明範圍並建議下一步，各一分。')};
}
export function generateMensuration(id,seed,version=1){
 const i=mensurationFamilies.findIndex(f=>f.id===id),f=mensurationFamilies[i];
 if(!f||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Mensuration question version unavailable.');
 const rand=seededRandom(id+':'+seed),q=msProblem(i+1,v=>v[Math.floor(rand()*v.length)]);
 const contract={type:f.contract};
 if(f.contract!=='manual')contract.answer=q.answer;
 if(f.contract==='number')contract.form='number-literal';
 return {id,seed,version,objective:f.objective,classification:f.classification,resourceState:'author-draft',contract,
  manualReason:true,marks:f.contract==='manual'?3:2,lines:5,math:'',diagram:{type:'mensuration-figure'},exposureKey:id+':'+JSON.stringify(q.model),...q};
}
export function mensurationFeedback(q,input){
 if(q.diagram?.type!=='mensuration-figure')return null;
 if([3,4].includes(q.model.kind)&&Number(input)===3*Number(q.answer))return dataText('Compare a pointed solid with its matching prism or cylinder.','比較錐體與同底等高的柱體。');
 return q.hint;
}
