import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';
const simText=dataText;

const simRows=[
 [1,'Enlarge a pennant','放大三角旗'],
 [1,'Recover the original side','反求原來的邊長'],
 [1,'Match reflected angles','配對反射後的角'],
 [2,'Complete an AA proof','以兩角相等證明相似'],
 [2,'Check all three ratios','檢查三組邊長的比'],
 [2,'Use the included angle','利用夾角'],
 [2,'Spot a missing condition','找出欠缺的條件'],
 [2,'Measure with shadows','利用影長量度高度'],
 [2,'Separate a part from the whole','分辨部分與全長'],
 [3,'Scale a diagonal','按比例改變對角線的長度'],
 [3,'Compare a square and a rhombus','比較正方形和菱形'],
 [3,'Check a stretched image','檢查拉闊的圖像'],
 [4,'Choose a repeating rule','選擇重複規則'],
 [4,'Count the smallest triangles','數出最小的三角形'],
 [4,'Track a shrinking side','追蹤逐步縮短的邊'],
 [4,'Transfer the rule to a carpet','把規則應用於地氈圖案']
];
export const similarFamilies=simRows.map(([n,en,zh],i)=>({
 id:'ST'+String(i+1).padStart(2,'0'),topic:'js-22',objective:'JS-22-'+n,
 contract:[4,5,6,7,11,12,13].includes(i+1)?'choice':'number',title:simText(en,zh),
 classification:n===4?'enrichment':'foundation',state:'implemented-author-draft',version:1
}));
function simProblem(kind,pick){
 const a=pick([2,3,4,5,6,7,8,9]),b=a+pick([1,2,3,4]),x=pick([40,45,50,55]),y=pick([60,65,70]);
 const t=simText, model={kind};
 const number=(v,u)=>({answer:String(v),...(u?{answerUnit:t(u,u)}:{})});
 const choice=(...labels)=>({answer:'valid',options:labels.map((label,i)=>({id:['valid','partial','other'][i],label}))});
 const task=(data,response,prompt,hint,solution,reasonRubric)=>({model:{...model,...data},...response,prompt,hint,solution,reasonRubric});
 const match=t('Read vertices in order. Pair AB with PQ and BC with QR.','按頂點次序配對，AB 對應 PQ，BC 對應 QR。');
 const scale=t('Write a ratio in one direction and use it on the matching length.','按同一方向寫出比，並用於對應長度。');
 const tests=[t('AA','兩角相等'),t('Three proportional sides','三組對應邊成比例'),t('Two proportional sides and equal included angles','兩邊成比例且夾角相等')];
 const justify=t('State the matching data and explain why the test applies.','寫出對應的已知條件，解釋為何符合判別條件。');
 if(kind===1||kind===2){
  const forward=kind===1;
  return task({a,b},number(3*(forward?b:a),'cm'),
   t(`Two pennants satisfy △ABC ∼ △PQR. AB = ${4*a} cm, PQ = ${4*b} cm and ${forward?'BC = '+3*a:'QR = '+3*b} cm. Find ${forward?'QR':'BC'} and show the scale factor.`,
   `兩面三角旗滿足 △ABC ∼ △PQR。AB = ${4*a} cm，PQ = ${4*b} cm，${forward?'BC = '+3*a:'QR = '+3*b} cm。求 ${forward?'QR':'BC'} 並寫出比例因子。`),
   match,t(forward?`From ABC to PQR the factor is PQ/AB = ${b}/${a}. QR = ${3*a} × ${b}/${a} = ${3*b} cm.`:`From PQR to ABC the factor is AB/PQ = ${a}/${b}. BC = ${3*b} × ${a}/${b} = ${3*a} cm.`,
   forward?`由 ABC 至 PQR，比例因子為 PQ/AB = ${b}/${a}。QR = ${3*a} × ${b}/${a} = ${3*b} cm。`:`由 PQR 至 ABC，比例因子為 AB/PQ = ${a}/${b}。BC = ${3*b} × ${a}/${b} = ${3*a} cm。`),scale);
 }
 if(kind===3)return task({x,y},number(180-x-y,'°'),
  t(`△ABC ∼ △PQR. ∠A = ${x}° and ∠Q = ${y}°. Find ∠R. Explain the match.`,`△ABC ∼ △PQR。∠A = ${x}°，∠Q = ${y}°。求 ∠R 並解釋角的對應關係。`),
  match,t(`∠P = ∠A = ${x}°. Hence ∠R = 180° − ${x}° − ${y}° = ${180-x-y}°.`,`∠P = ∠A = ${x}°，故 ∠R = 180° − ${x}° − ${y}° = ${180-x-y}°。`),
  t('Match equal angles and use the triangle angle sum.','配對相等的角並運用三角形內角和。'));
 if(kind===4)return task({x,y},choice(...tests),
  t(`∠A = ∠P = ${x}°, ∠B = ${y}°, ∠R = ${180-x-y}°. Which test proves △ABC ∼ △PQR? Find ∠Q to justify it.`,`∠A = ∠P = ${x}°，∠B = ${y}°，∠R = ${180-x-y}°。哪項條件可證明 △ABC ∼ △PQR？求 ∠Q 並說明理由。`),
  t('What do the three angles of PQR add up to?','PQR 的三個內角之和是多少？'),
  t(`∠Q = 180° − ${x}° − ${180-x-y}° = ${y}° = ∠B. Also ∠A = ∠P, so △ABC ∼ △PQR by AA.`,`∠Q = 180° − ${x}° − ${180-x-y}° = ${y}° = ∠B，且 ∠A = ∠P，故 △ABC ∼ △PQR（兩角相等）。`),justify);
 if(kind===5)return task({a,b},choice(tests[1],tests[0],tests[2]),
  t(`AB, BC, CA measure ${4*a}, ${3*a}, ${5*a} cm. PQ, QR, RP measure ${4*b}, ${3*b}, ${5*b} cm. Which test uses just these data? Prove the similarity.`,
   `AB、BC、CA 分別長 ${4*a}、${3*a}、${5*a} cm，PQ、QR、RP 分別長 ${4*b}、${3*b}、${5*b} cm。哪項條件直接使用這些資料？證明兩三角形相似。`),
  match,t(`PQ/AB = ${4*b}/${4*a}, QR/BC = ${3*b}/${3*a}, RP/CA = ${5*b}/${5*a}. All equal ${b}/${a}, so △ABC ∼ △PQR.`,`PQ/AB = ${4*b}/${4*a}，QR/BC = ${3*b}/${3*a}，RP/CA = ${5*b}/${5*a}。三者均為 ${b}/${a}，故 △ABC ∼ △PQR。`),justify);
 if(kind===6||kind===7){
  const ok=kind===6;
  return task({a,b,x:ok?x:30},ok?choice(tests[2],tests[0],tests[1]):choice(t('Insufficient evidence','條件不足'),tests[2],tests[0]),
   t(`AB = ${4*a}, BC = ${3*a}, PQ = ${4*b}, QR = ${3*b} (cm). ${ok?'∠B = ∠Q':'∠A = ∠P'} = ${ok?x:30}°. Which test, if any, proves similarity? Explain.`,
    `AB = ${4*a}，BC = ${3*a}，PQ = ${4*b}，QR = ${3*b}（cm）。${ok?'∠B = ∠Q':'∠A = ∠P'} = ${ok?x:30}°。哪項條件可證明相似，還是資料不足？解釋原因。`),
   t('Where do the two named sides meet?','兩條已知邊在哪個頂點相交？'),
   ok?t(`PQ/AB = QR/BC = ${b}/${a}. The equal angles at B and Q lie between these sides, so △ABC ∼ △PQR.`,`PQ/AB = QR/BC = ${b}/${a}。B 和 Q 處的夾角相等，故 △ABC ∼ △PQR。`):
   t(`PQ/AB = QR/BC = ${b}/${a}, but the included angles are at B and Q. Equal angles at A and P leave two possible shapes. Similarity is unproved.`,`PQ/AB = QR/BC = ${b}/${a}，但夾角位於 B 和 Q。A 和 P 處的角相等仍有兩種可能的形狀，未能證明相似。`),
   t('Compare both ratios and identify the included angles.','比較兩組比值並指出夾角。'));
 }
 if(kind===8)return task({a,b},number(3*b,'m'),
  t(`On level ground at the same time, a vertical ${3*a} m pole casts a ${4*a} m shadow. A vertical tower casts a ${4*b} m shadow. Find its height. Prove similarity using parallel sunlight.`,
  `同一時間在水平地面上，直立的桿高 ${3*a} m，影長 ${4*a} m。直立的塔影長 ${4*b} m。利用平行的陽光證明三角形相似並求塔高。`),
  t('Mark both right angles and compare the angles at the shadow tips.','標示兩個直角，並比較影子末端的角。'),
  t(`Both have a right angle. Parallel rays make equal angles with level ground, so AA applies. Height = ${3*a} × ${4*b}/${4*a} = ${3*b} m.`,`兩三角形各有一直角，平行光線與水平地面所成的角相等，故兩三角形相似（兩角相等）。塔高 = ${3*a} × ${4*b}/${4*a} = ${3*b} m。`),justify);
 if(kind===9)return task({a,b},number(3*b,'cm'),
  t(`D lies on AB, E on AC and DE ∥ BC. AD = ${4*a} cm, DB = ${4*(b-a)} cm, DE = ${3*a} cm. Prove △ADE ∼ △ABC and find BC.`,
  `D、E 分別在 AB、AC 上，DE ∥ BC。AD = ${4*a} cm，DB = ${4*(b-a)} cm，DE = ${3*a} cm。證明 △ADE ∼ △ABC 並求 BC。`),
  t('Which full side corresponds to AD?','AD 對應哪一條完整的邊？'),
  t(`∠A is common and ∠ADE = ∠ABC (corresponding angles), so △ADE ∼ △ABC by AA. AB = ${4*a} + ${4*(b-a)} = ${4*b} cm. BC = ${3*a} × ${4*b}/${4*a} = ${3*b} cm.`,
   `∠A 為公共角，∠ADE = ∠ABC（同位角），故 △ADE ∼ △ABC（兩角相等）。AB = ${4*a} + ${4*(b-a)} = ${4*b} cm。BC = ${3*a} × ${4*b}/${4*a} = ${3*b} cm。`),justify);

 if(kind===10)return task({a,b},number(5*b,'cm'),
  t(`Similar rectangular screens have widths ${4*a} cm and ${4*b} cm. The smaller diagonal measures ${5*a} cm. Find the larger diagonal and explain.`,`兩相似長方形屏幕的闊度為 ${4*a} cm 和 ${4*b} cm。較小屏幕的對角線長 ${5*a} cm。求較大屏幕的對角線長並解釋。`),
  t('Does the scale factor also apply inside the shape?','比例因子也適用於圖形內部的長度嗎？'),
  t(`Diagonals are corresponding lengths. The larger one measures ${5*a} × ${4*b}/${4*a} = ${5*b} cm.`,`對角線是對應長度。較長的對角線為 ${5*a} × ${4*b}/${4*a} = ${5*b} cm。`),scale);
 if(kind===11||kind===12){
  const rh=kind===11;
  const angles=t('Angles differ','角度不同'),sides=t('Side ratios differ','邊長比不同');
  return task(rh?{a,b,x}:{a,b},choice(rh?angles:sides,rh?sides:angles,t('They are similar','兩者相似')),
   rh?t(`A square has side ${a} cm. A rhombus has side ${b} cm and one angle of ${x}°. Are they similar? Give a reason.`,`正方形邊長 ${a} cm。菱形邊長 ${b} cm，其中一角為 ${x}°。兩者是否相似？說明理由。`):
   t(`A square icon of side ${a} mm becomes a ${2*b} mm by ${b} mm rectangle. Is it still similar to the original? Explain.`,`邊長 ${a} mm 的正方形圖標變成 ${2*b} mm × ${b} mm 的長方形。它與原圖仍相似嗎？解釋原因。`),
   t('Check both angles and length ratios.','檢查角度及長度比。'),
   rh?t(`All side ratios are ${b}/${a}, but the square has only right angles. ${x}° ≠ 90°, so the figures are not similar.`,`各邊長比均為 ${b}/${a}，但正方形的內角全是直角。${x}° ≠ 90°，故兩者不相似。`):
   t(`All angles stay at 90°, but ${2*b}/${a} ≠ ${b}/${a}. There is no common scale factor, so the shapes are not similar.`,`各角仍為 90°，但 ${2*b}/${a} ≠ ${b}/${a}。沒有共同的比例因子，故兩圖不相似。`),
   t('Identify a property that holds and one that fails.','指出一項符合及一項不符合的性質。'));
 }
 const n=pick([1,2,3]),side=a*8;
 const rule=t('Join the midpoints of each filled triangle and remove the middle triangle.','連接每個實心三角形各邊的中點，移去中央的三角形。');
 const report=t('Draw or describe the next stage and justify the change in count or length.','畫出或描述下一階段，解釋數量或長度的變化。');
 if(kind===13)return task({n},choice(t('Keep three half-scale corners','保留三個角落，邊長減半'),t('Keep only the centre','只保留中央部分'),t('Keep all four parts','保留四個部分')),
  t(`Start with one solid triangle at stage 0. Which rule generates the holes shown at stage ${n}? Sketch the next step inside one small triangle.`,`第 0 階段有一個實心三角形。哪個規則產生圖中第 ${n} 階段的空洞？在一個小三角形內畫出下一步。`),
  t('Trace the three corners of one hole.','沿一個空洞找出三個頂點。'),
  t(`${rule.en} Each smallest triangle leaves three copies at half its side length. The next stage has ${3**n} × 3 = ${3**(n+1)} smallest copies.`,`${rule.zh}每個最小三角形留下三個邊長減半的副本。下一階段有 ${3**n} × 3 = ${3**(n+1)} 個最小副本。`),report);
 if(kind===14)return task({n},number(3**(n+1),''),
  t(`${rule.en} Stage 0 has one triangle. The diagram shows stage ${n}. How many smallest filled triangles occur at stage ${n+1}? Describe one corner.`,`${rule.zh}第 0 階段有一個三角形。圖示第 ${n} 階段。第 ${n+1} 階段有多少個最小實心三角形？描述其中一角。`),rule,
  t(`Each corner repeats the previous pattern at half scale. Multiply by 3 each time. Stage ${n} has ${3**n}, so the next has ${3**n} × 3 = ${3**(n+1)}.`,`每一角都重現上一階段的圖案，邊長減半。數量每次乘 3。第 ${n} 階段有 ${3**n} 個，下一階段有 ${3**n} × 3 = ${3**(n+1)} 個。`),report);
 if(kind===15)return task({n,side},number(side/2**(n+1),'cm'),
  t(`Stage 0 has side ${side} cm. ${rule.en} From stage ${n} shown, repeat once more. Find the smallest side and explain.`,`第 0 階段的邊長為 ${side} cm。${rule.zh}從圖示第 ${n} 階段再做一次。求最小邊長並解釋。`),rule,
  t(`Each side halves at every step. Stage ${n} gives ${side}/${2**n} = ${side/2**n} cm. The next gives ${side/2**n} ÷ 2 = ${side/2**(n+1)} cm.`,`每一步邊長減半。第 ${n} 階段為 ${side}/${2**n} = ${side/2**n} cm，下一階段為 ${side/2**n} ÷ 2 = ${side/2**(n+1)} cm。`),report);
 return task({n},number(8**(n+1),''),
  t(`Start with one square at stage 0. Split each filled square into a 3 × 3 grid and remove its centre. Stage ${n} is shown. Count the smallest filled squares one step later and compare with the triangle rule.`,
   `第 0 階段有一個正方形。把每個實心正方形分成 3 × 3 方格，移去中央一格。圖示第 ${n} 階段。求下一步最小實心正方形的數目，並與三角形規則比較。`),
  t('Count the cells around one centre.','數一數中央空格周圍的格數。'),
  t(`Keep 9 − 1 = 8 copies at one third scale instead of 3 at half scale. Stage ${n} has ${8**n}. Next there are ${8**n} × 8 = ${8**(n+1)}.`,`每次留下 9 − 1 = 8 個邊長為原來三分之一的副本，三角形則留下 3 個邊長減半的副本。第 ${n} 階段有 ${8**n} 個，下一步有 ${8**n} × 8 = ${8**(n+1)} 個。`),report);
}
export function generateSimilar(id,seed,version=1){
 const i=similarFamilies.findIndex(f=>f.id===id),f=similarFamilies[i];
 if(!f||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Similarity question version unavailable.');
 const rand=seededRandom(id+':'+seed),q=simProblem(i+1,values=>values[Math.floor(rand()*values.length)]);
 if(q.options)for(let j=q.options.length-1;j>0;j--){
  const k=Math.floor(rand()*(j+1));
  [q.options[j],q.options[k]]=[q.options[k],q.options[j]];
 }
 const contract={type:f.contract,answer:q.answer};
 if(f.contract==='number')contract.form='number-literal';
 return {id,seed,version,objective:f.objective,classification:f.classification,resourceState:'author-draft',contract,
  manualReason:true,marks:2,lines:5,math:'',diagram:{type:'similar-figure'},exposureKey:id+':'+JSON.stringify(q.model),...q};
}
export function similarFeedback(q,input){
 if(q.diagram?.type!=='similar-figure')return null;
 const {kind,a,b,n}=q.model;
 if(kind===9&&Number(input)===3*(b-a))return simText('DB is only the extra piece. Which length starts at A?','DB 只是多出的一段。哪段長度從 A 開始？');
 if(kind===14&&Number(input)===3**n)return simText('You counted the stage shown. Repeat the rule once more.','你數了圖示的階段。再做一次。');
 if(kind===7)return simText('Look for the vertex shared by AB and BC. Is the angle there given?','找出 AB 和 BC 的公共頂點。題目給了該處的角嗎？');
 return q.hint;
}
