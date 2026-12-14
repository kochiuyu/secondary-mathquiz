import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';

const qdRows=[
 [1,'number','Find the opposite side','求對邊長'],
 [1,'number','Follow consecutive angles','求鄰角'],
 [1,'number','Rebuild a diagonal','求整條對角線的長度'],
 [2,'number','Compare rectangle diagonals','比較長方形的對角線'],
 [2,'number','Split a rhombus angle','平分菱形的內角'],
 [2,'choice','Identify a square by its diagonals','從對角線辨認正方形'],
 [3,'manual','Use two pairs of equal sides','運用兩組相等的對邊'],
 [3,'manual','Use two pairs of equal angles','運用兩組相等的對角'],
 [3,'manual','Use the common midpoint','運用公共中點'],
 [3,'manual','Use one pair of equal parallel sides','運用一組相等且平行的對邊'],
 [4,'manual','Prove a frame is rectangular','證明框架是長方形'],
 [4,'manual','Prove a parallelogram is a rhombus','證明平行四邊形是菱形'],
 [4,'manual','Combine two tests for a square','結合兩項條件證明正方形'],
 [5,'number','Find a mid-segment','求中點連線的長度'],
 [5,'number','Locate the second midpoint','找出另一中點'],
 [5,'number','Compare intercepts on a transversal','比較截線上的線段'],
 [6,'choice','Match two squares','配對兩個正方形'],
 [6,'choice','Compare rectangular frames','比較長方形框架'],
 [6,'manual','Build a hinged counterexample','構作鉸接反例'],
 [6,'manual','Brace a convex quadrilateral','固定凸四邊形']
];
export const quadFamilies=qdRows.map(([n,contract,en,zh],i)=>({
 id:'QD'+String(i+1).padStart(2,'0'),topic:'js-23',objective:'JS-23-'+n,contract,title:dataText(en,zh),
 classification:n<=2?'foundation':n===6?'enrichment':'non-foundation',state:'implemented-author-draft',version:1
}));
function qdProblem(kind,pick){
 const a=pick([4,5,6,7,8,9,10,11,12,13]),b=a+pick([2,3,4,5]),x=pick([50,56,60,64,70,76,80,84]);
 const t=dataText;
 const num=(n,u='cm')=>({answer:String(n),answerUnit:t(u,u)});
 const choose=(...labels)=>({answer:'match',options:labels.map((label,i)=>({id:['match','alt','miss'][i],label}))});
 const make=(params,response,prompt,hint,solution,reasonRubric)=>({model:{kind,...params},...response,prompt,hint,solution,reasonRubric});
 const property=t('Name the property and show how it gives your answer.','指出所用性質，並列出求解步驟。');
 const half=t('Mark the halves of each diagonal separately.','分別標示每條對角線的兩半。');
 const proof=t('Identify the matching parts, justify the deduction and state the conclusion.','指出對應部分，說明推理依據並寫出結論。');
 const test=t('Explain why the given measurements force a match or give a counterexample.','解釋為何已知數據可確定全等，或舉出反例。');
 const ac=t('Draw AC. Which angles are equal along this transversal?','連接 AC。這條截線形成哪些相等的角？');
 const split=t('Compare the two triangles on opposite sides of AC.','比較 AC 兩側的三角形。');
 const para=t('Start with the shared midpoint. What does it prove before you use the lengths or angles?','先考慮公共中點。還未比較長度或角度前，可證明甚麼？');
 switch(kind){
 case 1:return make({a,b},num(b),
  t(`In parallelogram ABCD, AB = ${b} cm and AD = ${a} cm. Find CD. Explain why the lengths agree.`,`在平行四邊形 ABCD 中，AB = ${b} cm，AD = ${a} cm。求 CD 並解釋原因。`),
  ac,t(`AC gives two equal pairs of alternate angles. With AC common, △ABC ≅ △CDA by ASA. Thus CD = AB = ${b} cm.`,`沿 AC 有兩組相等的內錯角，且 AC 為公共邊，故 △ABC ≅ △CDA（角邊角）。因此 CD = AB = ${b} cm。`),property);
 case 2:return make({x},num(180-x,'°'),
  t(`In parallelogram ABCD, ∠A = ${x}°. Find ∠C, then give ∠B as your final answer. Justify both.`,`在平行四邊形 ABCD 中，∠A = ${x}°。先求 ∠C，再以 ∠B 作最後答案。說明兩步的理由。`),
  t('Which angles are opposite? Which lie on the same side of AB?','哪些是對角？哪些是 AB 形成的同旁內角？'),
  t(`Opposite angles give ∠C = ${x}°. As AD ∥ BC, ∠B = 180° − ${x}° = ${180-x}° (co-interior angles).`,`對角相等，故 ∠C = ${x}°。由 AD ∥ BC，得 ∠B = 180° − ${x}° = ${180-x}°（同旁內角互補）。`),property);
 case 3:return make({a,b},num(2*b),
  t(`In parallelogram ABCD the diagonals meet at O. AO = ${b} cm and BO = ${a} cm. Find AC and explain which lengths you add.`,`平行四邊形 ABCD 的對角線交於 O。AO = ${b} cm，BO = ${a} cm。求 AC 並解釋把哪兩段相加。`),
  half,t(`Diagonals bisect each other. OC = AO, so AC = ${b} + ${b} = ${2*b} cm. BO lies on BD.`,`對角線互相平分，故 OC = AO。AC = ${b} + ${b} = ${2*b} cm。BO 在 BD 上。`),property);
 case 4:return make({a},num(a),
  t(`The diagonals of rectangle ABCD meet at O. AC = ${2*a} cm. Find OD. Explain both steps.`,`長方形 ABCD 的對角線交於 O。AC = ${2*a} cm。求 OD，並解釋兩個步驟。`),
  half,t(`The diagonals are equal, so BD = ${2*a} cm. They bisect each other, so OD = ${2*a} ÷ 2 = ${a} cm.`,`對角線相等，所以 BD = ${2*a} cm。它們互相平分，故 OD = ${2*a} ÷ 2 = ${a} cm。`),property);
 case 5:return make({x},num(x/2,'°'),
  t(`In rhombus ABCD, ∠DAB = ${x}°. Find ∠BAC. Also state the angle between the diagonals.`,`在菱形 ABCD 中，∠DAB = ${x}°。求 ∠BAC，並寫出兩條對角線的夾角。`),
  t('Which diagonal passes through A?','哪條對角線經過 A？'),
  t(`AC bisects ∠DAB, so ∠BAC = ${x}° ÷ 2 = ${x/2}°. The diagonals are perpendicular, so they meet at 90°.`,`AC 平分 ∠DAB，故 ∠BAC = ${x}° ÷ 2 = ${x/2}°。對角線互相垂直，夾角為 90°。`),property);
 case 6:return make({a},choose(t('Equal and perpendicular','相等且互相垂直'),t('Equal but oblique','相等但不垂直'),t('Perpendicular but unequal','互相垂直但不等長')),
  t(`A square has side ${a} cm. Which description fits its diagonals? Explain and find the angle each makes with a side at a vertex.`,`正方形邊長為 ${a} cm。哪項描述符合它的對角線？解釋並求對角線與鄰邊的夾角。`),
  t('A square belongs to two special families.','正方形同時屬於兩類特殊四邊形。'),
  t('As a rectangle it has equal diagonals. As a rhombus it has perpendicular diagonals that bisect the vertex angles. Each half is 90° ÷ 2 = 45°.','正方形是長方形，故對角線等長。它也是菱形，故對角線互相垂直且平分頂角。每半為 90° ÷ 2 = 45°。'),property);
 case 7:return make({a,b},{},
  t(`In convex ABCD, AB = CD = ${b} cm and BC = DA = ${a} cm. Prove ABCD is a parallelogram from the definition.`,`在凸四邊形 ABCD 中，AB = CD = ${b} cm，BC = DA = ${a} cm。由定義證明 ABCD 是平行四邊形。`),
  split,t('AC is common, so △ABC ≅ △CDA by SSS. Thus ∠BAC = ∠DCA and ∠BCA = ∠DAC. Equal alternate angles give AB ∥ CD and BC ∥ AD. Hence ABCD is a parallelogram.','AC 為公共邊，故 △ABC ≅ △CDA（邊邊邊）。因此 ∠BAC = ∠DCA 且 ∠BCA = ∠DAC。由內錯角相等得 AB ∥ CD 及 BC ∥ AD，故 ABCD 是平行四邊形。'),proof);
 case 8:return make({x},{},
  t(`In convex ABCD, ∠A = ∠C = ${x}° and ∠B = ∠D. Find ∠B and prove both pairs of opposite sides parallel.`,`在凸四邊形 ABCD 中，∠A = ∠C = ${x}°，∠B = ∠D。求 ∠B 並證明兩組對邊分別平行。`),
  t('Group the four angles into two equal sums.','把四個內角分成總和相等的兩組。'),
  t(`2(∠A + ∠B) = 360°, so ∠B = ${180-x}°. Then ∠A + ∠B = ∠B + ∠C = 180°. Supplementary co-interior angles give AD ∥ BC and AB ∥ CD.`,`2(∠A + ∠B) = 360°，故 ∠B = ${180-x}°。因此 ∠A + ∠B = ∠B + ∠C = 180°。由同旁內角互補得 AD ∥ BC 及 AB ∥ CD。`),proof);
 case 9:return make({a,b},{},
  t(`AC and BD meet at O inside ABCD. AO = OC = ${b} cm and BO = OD = ${a} cm. Prove ABCD is a parallelogram from the definition.`,`AC 和 BD 在 ABCD 內交於 O。AO = OC = ${b} cm，BO = OD = ${a} cm。由定義證明 ABCD 是平行四邊形。`),
  t('Compare triangles across O using vertically opposite angles.','運用對頂角比較 O 兩側的三角形。'),
  t('By SAS with vertical angles, △AOB ≅ △COD and △BOC ≅ △DOA. Thus ∠BAO = ∠DCO and ∠CBO = ∠ADO. Equal alternate angles give AB ∥ CD and BC ∥ AD, as required.','利用對頂角相等，由邊角邊得 △AOB ≅ △COD 及 △BOC ≅ △DOA。故 ∠BAO = ∠DCO，∠CBO = ∠ADO。由內錯角相等得 AB ∥ CD 及 BC ∥ AD，得證。'),proof);
 case 10:return make({b},{},
  t(`In convex ABCD, AB ∥ CD and AB = CD = ${b} cm. Prove AD ∥ BC without assuming ABCD is a parallelogram.`,`在凸四邊形 ABCD 中，AB ∥ CD，AB = CD = ${b} cm。不可假設 ABCD 是平行四邊形，證明 AD ∥ BC。`),
  ac,t('∠BAC = ∠DCA by alternate angles. AB = CD and AC is common, so △BAC ≅ △DCA by SAS. Then ∠BCA = ∠DAC, giving AD ∥ BC by equal alternate angles.','∠BAC = ∠DCA（內錯角）。AB = CD，AC 為公共邊，故 △BAC ≅ △DCA（邊角邊）。於是 ∠BCA = ∠DAC，由內錯角相等得 AD ∥ BC。'),proof);

 case 11:return make({a},{},
  t(`In parallelogram ABCD, AC = BD = ${2*a} cm. Prove that ABCD is a rectangle.`,`在平行四邊形 ABCD 中，AC = BD = ${2*a} cm。證明 ABCD 是長方形。`),
  t('Compare △DAB and △CBA with common base AB.','比較以 AB 為公共底邊的 △DAB 和 △CBA。'),
  t('AD = BC, AB is common and DB = CA, so △DAB ≅ △CBA by SSS. Thus ∠A = ∠B. As adjacent angles sum to 180°, both are 90°. Opposite angles are equal, so all four are right angles.','AD = BC，AB 為公共邊，DB = CA，故 △DAB ≅ △CBA（邊邊邊）。於是 ∠A = ∠B。鄰角之和為 180°，兩角均為 90°。由對角相等得四角均為直角，故為長方形。'),proof);
 case 12:return make({a,b},{},
  t(`In parallelogram ABCD the diagonals meet at right angles at O. AO = ${b} cm, BO = ${a} cm. Prove ABCD is a rhombus.`,`平行四邊形 ABCD 的對角線垂直相交於 O。AO = ${b} cm，BO = ${a} cm。證明 ABCD 是菱形。`),
  t('Find two right triangles sharing BO.','找出以 BO 為公共邊的兩個直角三角形。'),
  t('AO = CO by bisection, BO is common and both angles at O are right angles. Hence △AOB ≅ △COB by SAS and AB = CB. Opposite sides are equal, so all four sides are equal.','對角線互相平分，故 AO = CO。BO 為公共邊，O 處兩角均為直角。故 △AOB ≅ △COB（邊角邊），AB = CB。又對邊相等，故四邊相等，為菱形。'),proof);
 case 13:return make({a},{},
  t(`The diagonals of ABCD meet at O at right angles. OA = OB = OC = OD = ${a} cm. Prove ABCD is a square.`,`ABCD 的對角線垂直相交於 O，OA = OB = OC = OD = ${a} cm。證明 ABCD 是正方形。`),
  para,t('The diagonals bisect each other, giving a parallelogram. Its equal diagonals make it a rectangle. Its perpendicular diagonals make it a rhombus. With four right angles and four equal sides it is a square.','對角線互相平分，故為平行四邊形。其對角線相等，故為長方形。其對角線又互相垂直，故亦為菱形。四角均為直角且四邊相等，故為正方形。'),proof);
 case 14:return make({a},num(a),
  t(`D and E are the midpoints of AB and AC in △ABC. BC = ${2*a} cm. Find DE and state its direction relative to BC.`,`D、E 分別為 △ABC 的 AB、AC 的中點。BC = ${2*a} cm。求 DE 並寫出它與 BC 的位置關係。`),
  t('Which two sides have been halved?','哪兩條邊已被平分？'),
  t(`By the mid-point theorem, DE ∥ BC and DE = BC ÷ 2 = ${2*a} ÷ 2 = ${a} cm.`,`由中點定理，DE ∥ BC 且 DE = BC ÷ 2 = ${2*a} ÷ 2 = ${a} cm。`),property);
 case 15:return make({a},num(2*a),
  t(`D is the midpoint of AB in △ABC. DE ∥ BC with E on AC. EC = ${a} cm. Find AC and justify why E is a midpoint.`,`D 是 △ABC 的 AB 的中點。DE ∥ BC，E 在 AC 上。EC = ${a} cm。求 AC 並解釋為何 E 是中點。`),
  t('Imagine joining D to the midpoint of AC. How many parallels through D are possible?','試連接 D 與 AC 的中點。過 D 可作多少條 BC 的平行線？'),
  t(`The line from D to the midpoint of AC is parallel to BC by the mid-point theorem. Only one such parallel passes through D, so E is that midpoint. AC = 2 × ${a} = ${2*a} cm.`,`由中點定理，D 與 AC 中點的連線平行於 BC。過 D 只有一條這樣的平行線，所以 E 是該中點。AC = 2 × ${a} = ${2*a} cm。`),property);
 case 16:return make({a,b},num(b),
  t(`AD ∥ BE ∥ CF. A, B, C lie in order on one line and D, E, F on another. AB = BC = ${a} cm and DE = ${b} cm. Find EF. Explain.`,`AD ∥ BE ∥ CF。A、B、C 依次共線，D、E、F 依次共線。AB = BC = ${a} cm，DE = ${b} cm。求 EF 並解釋。`),
  t('Which other segment lies on the same transversal as EF?','找出與 EF 在同一截線上的線段。比較 DE 和 EF。'),
  t(`The three parallels cut equal lengths on ABC. By the intercept theorem they also cut equal lengths on DEF, so EF = DE = ${b} cm. The two transversals may have different scales.`,`三條平行線在 ABC 上截得相等的線段。由截線定理，它們在 DEF 上也截得相等的線段，故 EF = DE = ${b} cm。兩截線上的長度可以不同。`),property);
 case 17:return make({a},choose(t('Always congruent','必定全等'),t('Only if aligned','只限方向相同時'),t('More data needed','需要更多資料')),
  t(`Two squares each have a diagonal of ${2*a} cm. Must they be congruent? Justify your choice by cutting along that diagonal.`,`兩個正方形各有一條長 ${2*a} cm 的對角線。它們是否必定全等？沿該對角線分割並解釋。`),
  t('Find the angles at the ends of the diagonal.','求對角線兩端的角。'),
  t('In each square the diagonal forms 45° with both adjacent sides. The triangles match by ASA using the equal diagonal. Each square consists of two such halves, so the squares are congruent.','每個正方形的對角線與兩鄰邊成 45°。對角線等長，故三角形全等（角邊角）。每個正方形由兩個這樣的半部組成，故兩正方形全等。'),test);
 case 18:return make({a,b},choose(t('Equal adjacent side lengths','兩組對應鄰邊等長'),t('Equal perimeters alone','只有周界相等'),t('One equal side alone','只有一邊等長')),
  t(`A rectangle measures ${a} cm by ${b} cm. Which data guarantee a second rectangle is congruent? Give a different rectangle with the same perimeter.`,`長方形長 ${b} cm、闊 ${a} cm。哪項資料保證另一長方形與它全等？舉出周界相同但不全等的例子。`),
  t('Increase one dimension by 1 cm and reduce the other by 1 cm.','把一個尺寸增加 1 cm，另一個減少 1 cm。'),
  t(`Two adjacent lengths and the right angle fix each rectangle by SAS on its halves. A ${a-1} cm by ${b+1} cm rectangle also has perimeter ${2*(a+b)} cm but different sides.`,`兩鄰邊長和直角可由邊角邊確定兩個半部。${a-1} cm × ${b+1} cm 的長方形周界同為 ${2*(a+b)} cm，但邊長不同。`),test);
 case 19:return make({a,x},{},
  t(`Four hinged rods each measure ${a} cm. Make a square, then change one angle to ${x}°. Sketch both. Do four matching sides force congruence? Explain.`,`四條長 ${a} cm 的棒以鉸接相連。先拼成正方形，再把一角改為 ${x}°。畫出兩圖。四組對應邊相等是否足以保證全等？解釋。`),
  t('Which measurement changes while the rods keep their lengths?','棒的長度不變，甚麼量度值改變了？'),
  t(`No. The square has only right angles. The rhombus has angles of ${x}° and ${180-x}°. The sides still match but no turn or reflection can match the angles.`,`不足夠。正方形只有直角，菱形則有 ${x}° 和 ${180-x}° 的角。邊長雖相同，但旋轉或反射也不能使角重合。`),
  t('Show two labelled shapes, matching sides and a mismatched angle.','畫出兩個有標示的圖形，指出邊長相同而角度不同。'));
 case 20:return make({b},{},
  t(`Convex ABCD and PQRS have equal corresponding sides in order. AC = PR = ${b} cm. Prove they are congruent. Why does convexity help?`,`凸四邊形 ABCD 與 PQRS 的對應邊依次相等，AC = PR = ${b} cm。證明兩者全等。凸性有何作用？`),
  t('Split both shapes along the named diagonals.','沿指定對角線分割兩個圖形。'),
  t('△ABC ≅ △PQR and △ACD ≅ △PRS by SSS. Align AC with PR. In each convex figure the two remaining vertices lie on opposite sides of the diagonal. Both halves therefore match, allowing a reflection.','由邊邊邊，△ABC ≅ △PQR，△ACD ≅ △PRS。把 AC 與 PR 重疊。因圖形為凸，餘下兩頂點在對角線兩側。若有需要可反射圖形，兩半均能重合。'),
  t('Give both SSS matches and explain how the halves fit together.','寫出兩組邊邊邊全等關係，解釋如何拼合兩半。'));
 }
}
export function generateQuad(id,seed,version=1){
 const i=quadFamilies.findIndex(f=>f.id===id),f=quadFamilies[i];
 if(!f||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Quadrilateral question version unavailable.');
 const rand=seededRandom(id+':'+seed),q=qdProblem(i+1,v=>v[Math.floor(rand()*v.length)]);
 if(q.options)for(let j=q.options.length-1;j>0;j--){
  const k=Math.floor(rand()*(j+1));
  [q.options[j],q.options[k]]=[q.options[k],q.options[j]];
 }
 const contract={type:f.contract};
 if(f.contract!=='manual')contract.answer=q.answer;
 if(f.contract==='number')contract.form='number-literal';
 return {id,seed,version,objective:f.objective,classification:f.classification,resourceState:'author-draft',contract,
  manualReason:true,marks:f.contract==='manual'?3:2,lines:5,math:'',diagram:{type:'quad-figure'},exposureKey:id+':'+JSON.stringify(q.model),...q};
}
export function quadFeedback(q,input){
 if(q.diagram?.type!=='quad-figure')return null;
 const {kind,a,b}=q.model;
 if(kind===3&&Number(input)===a+b)return dataText('AO and BO are on different diagonals. Trace AC through O.','AO 與 BO 在不同的對角線上。沿 AC 經過 O。');
 if(kind===16&&Number(input)===a)return dataText('Compare lengths along DEF. AB is on a different line.','比較 DEF 上的長度。AB 在另一條直線上。');
 return q.hint;
}
