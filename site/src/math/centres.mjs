import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';

const tcRows=[
 [1,'number','Measure to a side','求點到邊的距離'],
 [1,'number','Reverse the angle test','逆用角平分線性質'],
 [1,'number','Compare endpoint distances','比較到端點的距離'],
 [1,'choice','Locate an equidistant point','找出等距點的位置'],
 [2,'number','Fit a circular garden','設計圓形花圃'],
 [2,'number','Reach three villages','連接三條村落'],
 [2,'manual','Explain the third angle bisector','解釋第三條角平分線的位置'],
 [2,'manual','Explain the third perpendicular bisector','解釋第三條垂直平分線的位置'],
 [3,'choice','Locate the balance point','找出平衡點'],
 [3,'choice','Locate the orthocentre','找出垂心']
];
export const centresFamilies=tcRows.map(([n,contract,en,zh],i)=>({
 id:'TC'+String(i+1).padStart(2,'0'),topic:'js-24',objective:'JS-24-'+n,contract,title:dataText(en,zh),
 classification:n===1?'foundation':'non-foundation',state:'implemented-author-draft',version:1
}));

function tcProblem(kind,pick){
 const a=pick([3,4,5,6,7,8,9,10,11,12,13,14]),t=dataText;
 const num=(n,u='cm')=>({answer:String(n),answerUnit:t(u,u)});
 const choose=(...labels)=>({answer:'match',options:labels.map((label,i)=>({id:['match','alt','miss'][i],label}))});
 const make=(params,response,prompt,hint,solution,reasonRubric)=>({model:{kind,...params},...response,prompt,hint,solution,reasonRubric});
 const why=t('State the property and apply it to the labelled lengths or angles.','寫出所用性質，並應用於圖中的長度或角度。');
 const proof=t('Give two equalities, combine them and name the converse used.','寫出兩條等式，合併後指出所用的逆命題。');
 const angle=t('Measure along perpendiculars to the sides.','沿垂線量度到兩邊的距離。');
 const end=t('Which two endpoints are the same distance away?','與哪兩個端點的距離相等？');
 const r=2*a+12;
 switch(kind){
 case 1:return make({a},num(a),
  t(`AP bisects ∠BAC. PD ⟂ AB and PE ⟂ AC. If PD = ${a} cm, find PE.`,`AP 平分 ∠BAC，PD ⟂ AB，PE ⟂ AC。已知 PD = ${a} cm，求 PE。`),angle,
  t(`P lies on the angle bisector, so its perpendicular distances agree. PE = PD = ${a} cm.`,`P 在角平分線上，到兩邊的垂直距離相等，故 PE = PD = ${a} cm。`),why);
 case 2:return make({r},num(r,'°'),
  t(`P is inside ∠BAC. PD ⟂ AB, PE ⟂ AC and PD = PE. If ∠BAC = ${2*r}°, find ∠BAP.`,`P 在 ∠BAC 內，PD ⟂ AB，PE ⟂ AC，PD = PE。若 ∠BAC = ${2*r}°，求 ∠BAP。`),angle,
  t(`Equal perpendicular distances place P on the internal bisector. ∠BAP = ${2*r}° ÷ 2 = ${r}°.`,`由垂直距離相等得 P 在內角平分線上。∠BAP = ${2*r}° ÷ 2 = ${r}°。`),why);
 case 3:return make({a},num(a+5),
  t(`BM = MC = ${a} cm and PM ⟂ BC. PB = ${a+5} cm. Find PC.`,`BM = MC = ${a} cm，PM ⟂ BC，PB = ${a+5} cm。求 PC。`),end,
  t(`PM is the perpendicular bisector of BC. Thus PC = PB = ${a+5} cm.`,`PM 是 BC 的垂直平分線，故 PC = PB = ${a+5} cm。`),why);
 case 4:return make({a},choose(t('Perpendicular bisector of BC','BC 的垂直平分線'),t('Line BC','直線 BC'),t('Circle with diameter BC','以 BC 為直徑的圓')),
  t(`PB = PC = ${a+5} cm and BC = ${2*a} cm. Which locus must contain P?`,`PB = PC = ${a+5} cm，BC = ${2*a} cm。P 必在哪一個軌跡上？`),end,
  t('By the converse, equal distances to B and C place P on the perpendicular bisector of BC.','由逆命題，P 到 B、C 兩點等距，故在 BC 的垂直平分線上。'),why);
 case 5:return make({a},num(2*a,'m'),
  t(`The internal angle bisectors meet at I. The perpendicular distance from I to BC is ${a} m. Find the diameter of the circle touching all three sides inside the garden.`,`三條內角平分線交於 I。I 到 BC 的垂直距離為 ${a} m。求花圃內與三邊相切的圓的直徑。`),angle,
  t(`I is the incentre. All three distances are radii of ${a} m. The diameter is 2 × ${a} = ${2*a} m.`,`I 為內心，到三邊的距離均為半徑 ${a} m，直徑為 2 × ${a} = ${2*a} m。`),why);
 case 6:return make({a},num(a,'km'),
  t(`Villages A, B and C lie on a circle. The perpendicular bisectors of AB and BC meet at O. OA = ${a} km. Find OC.`,`A、B、C 三村在同一圓上。AB 和 BC 的垂直平分線交於 O。OA = ${a} km，求 OC。`),end,
  t(`OA = OB and OB = OC. O is the circumcentre and OC = ${a} km is a radius.`,`OA = OB，OB = OC，故 O 為外心，半徑 OC = ${a} km。`),why);
 case 7:return make({a},{},
  t(`The internal bisectors at A and B meet at I, ${a} cm from AB. Explain why CI bisects ∠ACB and state the inradius.`,`∠A 和 ∠B 的內角平分線交於 I，I 到 AB 的距離為 ${a} cm。解釋為何 CI 平分 ∠ACB，並寫出內切圓半徑。`),angle,
  t(`At A the distances to AC and AB agree. At B those to AB and BC agree. So I is ${a} cm from both AC and BC. By the converse CI bisects ∠ACB. The inradius is ${a} cm.`,`由 A 處的角平分線知 I 到 AC 和 AB 等距，由 B 處的角平分線知 I 到 AB 和 BC 等距。故 I 到 AC 和 BC 的距離均為 ${a} cm。由逆命題，CI 平分 ∠ACB。內切圓半徑為 ${a} cm。`),proof);
 case 8:return make({a},{},
  t(`The perpendicular bisectors of AB and AC meet at O. OA = ${a} cm. Explain why the third perpendicular bisector passes through O. How would you draw the circumcircle?`,`AB 和 AC 的垂直平分線交於 O。OA = ${a} cm。解釋第三條垂直平分線為何通過 O，並說明如何畫外接圓。`),end,
  t(`OB = OA and OC = OA, so OB = OC. By the converse O lies on the perpendicular bisector of BC. Draw a circle with centre O and radius ${a} cm through A, B and C.`,`OB = OA，OC = OA，故 OB = OC。由逆命題，O 在 BC 的垂直平分線上。以 O 為圓心、${a} cm 為半徑畫圓，圓通過 A、B、C。`),proof);
 case 9:return make({a},choose(t('Centroid','形心'),t('Incentre','內心'),t('Circumcentre','外心')),
  t(`A uniform triangular card has BM = MC = ${a} cm. AM meets the median from B at G. Which centre is G? Explain how to check with a third line.`,`均勻三角形紙板上 BM = MC = ${a} cm。AM 與從 B 引出的中線交於 G。G 是哪一個心？如何用第三條線核對？`),
  t('Trace a vertex to the midpoint opposite it.','由頂點連至對邊中點。'),
  t('AM is a median. The medians concur at the centroid G, the balance point. Join C to the midpoint of AB. This median also passes through G.','AM 是中線。三條中線共點於形心 G，即平衡點。連接 C 和 AB 的中點，這條中線也通過 G。'),
  t('Identify the midpoint, the line type and the third median.','指出中點、線的種類及第三條中線。'));
 case 10:return make({a},choose(t('Orthocentre','垂心'),t('Circumcentre','外心'),t('Centroid','形心')),
  t(`BC = ${2*a} cm. The perpendicular from A to BC meets the perpendicular from B to AC at H. Which centre is H? Describe the third line.`,`BC = ${2*a} cm。由 A 向 BC 及由 B 向 AC 所作的垂線交於 H。H 是哪一個心？描述第三條線。`),
  t('Do the lines start at vertices or at midpoints?','各線由頂點還是中點出發？'),
  t('Both lines are altitudes. They meet at the orthocentre H. The perpendicular from C to line AB also passes through H. The base length is unnecessary.','兩線均為高線，相交於垂心 H。由 C 向直線 AB 作的垂線也通過 H。毋須使用底長。'),
  t('Name the altitudes and the side perpendicular to CH.','指出高線及與 CH 垂直的邊。'));
 }
}
export function generateCentres(id,seed,version=1){
 const i=centresFamilies.findIndex(f=>f.id===id),f=centresFamilies[i];
 if(!f||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Triangle centre question version unavailable.');
 const rand=seededRandom(id+':'+seed),q=tcProblem(i+1,v=>v[Math.floor(rand()*v.length)]);
 if(q.options)for(let j=q.options.length-1;j>0;j--){
  const k=Math.floor(rand()*(j+1));
  [q.options[j],q.options[k]]=[q.options[k],q.options[j]];
 }
 const contract={type:f.contract};
 if(f.contract!=='manual')contract.answer=q.answer;
 if(f.contract==='number')contract.form='number-literal';
 return {id,seed,version,objective:f.objective,classification:f.classification,resourceState:'author-draft',contract,
  manualReason:true,marks:f.contract==='manual'?3:2,lines:5,math:'',diagram:{type:'centres-figure'},exposureKey:id+':'+JSON.stringify(q.model),...q};
}
export function centresFeedback(q,input){
 if(q.diagram?.type!=='centres-figure')return null;
 if(q.model.kind===5&&Number(input)===q.model.a)return dataText('That is one radius. How many radii span the diameter?','這是半徑。直徑等於多少個半徑？');
 return q.hint;
}
