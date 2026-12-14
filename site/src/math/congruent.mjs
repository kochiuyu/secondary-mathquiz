import {cgMethods,cgSpecial,cgInvestigations} from './triangle-constructions.mjs';
import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';

const cgRows=[
  [1,'choice','Match corresponding vertices','配對對應頂點'],[1,'number','Transfer a corresponding measure','求對應邊長或角度'],
  [2,'choice','Decide which data determine a triangle','判斷資料是否足以確定三角形'],[2,'manual','Prove two triangles congruent','證明兩個三角形全等'],
  [3,'number','Use the base angles of an isosceles triangle','運用等腰三角形的底角'],[3,'manual','Prove the base-angle property','證明等腰三角形底角相等'],
  [4,'number','Find the opposite side from equal angles','由相等的角求對邊'],[4,'manual','Prove the converse','證明等腰三角形性質的逆命題'],
  [5,'manual','Construct a perpendicular bisector','作垂直平分線'],[5,'manual','Bisect an angle','作角平分線'],
  [5,'manual','Construct a perpendicular line','作垂線'],[5,'manual','Construct a parallel line','作平行線'],
  [5,'manual','Construct a special angle','作特殊角'],[5,'manual','Construct a square','作正方形'],
  [6,'choice','Superpose rigid copies','重疊剛性移動後的圖形'],[6,'choice','Compare closed figures','比較封閉平面圖形'],
  [7,'number','Investigate repeated angle bisection','探究反覆平分角度'],[7,'manual','Construct an angle in two ways','用兩種方法作同一角度']
];
export const congruentFamilies=cgRows.map(([n,contract,en,zh],i)=>({
  id:'CG'+String(i+1).padStart(2,'0'),topic:'js-21',objective:'JS-21-'+n,contract,title:dataText(en,zh),
  classification:n<=4?'foundation':n<=6?'non-foundation':'enrichment',state:'implemented-author-draft',version:1
}));
const cgText=dataText;
const cgOptions=rows=>rows.map(([id,en,zh])=>({id,label:cgText(en,zh)}));
const cgLetters=['PQR','PRQ','QPR','QRP','RPQ','RQP'];
function cgCorrespond(pick,id){
  const match=pick(cgLetters),[a,b,c]=match,part=pick(['side','angle']),length=pick([5,7,9,11]),angle=pick([35,47,65,73]);
  const model=id==='CG01'?{kind:'pair',match}:{kind:'pair',match,part,value:part==='side'?length:angle};
  if(id==='CG01')return {model,answer:match,options:cgOptions(cgLetters.map(s=>[s,'△'+s,'△'+s])),
    prompt:cgText('The triangles are congruent. Equal tick marks pair their edges. Complete △ABC ≅ △___ and explain how the two sides at A locate its partner.','兩個三角形全等。相同的短劃表示對應邊。完成 △ABC ≅ △___，並解釋如何利用頂點 A 的兩條邊找出其對應頂點。'),
    hint:cgText('Find where the one-tick and three-tick sides meet in each triangle.','在兩個三角形中，找出一劃邊和三劃邊相交的頂點。'),
    solution:cgText(`AB matches ${a}${b} and AC matches ${a}${c}. Their common vertex matches A to ${a}. Following B then C gives △ABC ≅ △${match}.`,`AB 對應 ${a}${b}，AC 對應 ${a}${c}。這兩邊共用的頂點 ${a} 對應 A。再依次配對 B 和 C，得 △ABC ≅ △${match}。`),
    reasonRubric:cgText('Use the matching side marks to justify the order of all three vertices.','根據邊上的記號說明三個頂點的配對次序。')};
  const side=part==='side';
  return {model,answer:String(side?length:angle),
    prompt:side?cgText(`△ABC ≅ △${match}. Given AC = ${length} cm, find ${a}${c} in cm. Name the corresponding side. The sketches show the matching order only.`,`已知 △ABC ≅ △${match}，AC = ${length} cm。求 ${a}${c} 的長度（cm），並指出對應邊。示意圖只用來顯示配對次序。`):
      cgText(`△ABC ≅ △${match}. Given ∠ABC = ${angle}°, find ∠${a}${b}${c} in degrees. Identify its vertex. The sketches show the matching order only.`,`已知 △ABC ≅ △${match}，∠ABC = ${angle}°。求 ∠${a}${b}${c} 的度數，並指出它的頂點。示意圖只用來顯示配對次序。`),
    hint:cgText('Align the letters in the two triangle names from left to right.','把兩個三角形名稱中的字母由左至右對齊。'),
    solution:side?cgText(`A corresponds to ${a} and C to ${c}. Their joining sides are equal, so ${a}${c} = AC = ${length} cm.`,`A 對應 ${a}，C 對應 ${c}。對應邊相等，所以 ${a}${c} = AC = ${length} cm。`):
      cgText(`B corresponds to ${b}, the middle letter. Corresponding angles are equal, so ∠${a}${b}${c} = ${angle}°.`,`中間的字母 B 對應 ${b}。對應角相等，因此 ∠${a}${b}${c} = ${angle}°。`),
    reasonRubric:cgText('Identify the corresponding vertices and use equality of corresponding parts.','指出對應頂點，再運用對應邊或對應角相等。')};
}
export const cgConditions={
  SSS:['AB = PQ, BC = QR, AC = PR','Three corresponding side lengths fix the triangle.','三組對應邊的長度確定三角形。'],
  SAS:['AB = PQ, BC = QR, ∠ABC = ∠PQR','The equal angle lies between the two known sides.','相等的角是兩條已知邊的夾角。'],
  ASA:['∠A = ∠P, AB = PQ, ∠B = ∠Q','The known side joins the two known angles.','已知邊連接兩個已知角的頂點。'],
  AAS:['∠A = ∠P, ∠B = ∠Q, BC = QR','Two angles and a corresponding non-included side fix the triangle.','兩個角及一條對應非夾邊可確定三角形。'],
  RHS:['∠B = ∠Q = 90°, AC = PR, AB = PQ','The triangles are right-angled. AC and PR are hypotenuses and AB and PQ are corresponding legs.','兩者都是直角三角形。AC 和 PR 是斜邊，AB 和 PQ 是對應的直角邊。'],
  AAA:['∠A = ∠P, ∠B = ∠Q, ∠C = ∠R','An enlargement keeps all angles but changes the side lengths. Equilateral triangles of sides 3 cm and 6 cm are a counterexample.','放大可保留各角而改變邊長。邊長分別為 3 cm 和 6 cm 的等邊三角形就是反例。'],
  SSA:['∠A = ∠P = 30°, AB = PQ = 8 cm, BC = QR = 5 cm','Place B 8 cm from A at 30° to ray AC. A compass arc centred at B with radius 5 cm meets the ray twice, at C₁ and C₂. Both triangles fit the givens, with different third sides.','在與射線 AC 成 30° 的方向取 B，使 AB = 8 cm。以 B 為圓心、5 cm 為半徑畫弧，與射線相交於兩點 C₁、C₂。兩個三角形均符合條件，但第三邊不同。']
};
function cgCondition(pick){
  const rule=pick(Object.keys(cgConditions)),[facts,en,zh]=cgConditions[rule],answer=['SSA','AAA'].includes(rule)?'insufficient':rule;
  return {model:{kind:'condition',rule},answer,options:cgOptions([...['SSS','SAS','ASA','AAS','RHS'].map(s=>[s,s,s]),['insufficient','Insufficient information','資料不足']]),
    prompt:cgText(`For △ABC and △PQR the only givens are ${facts}. Which test applies directly to these givens? If they are insufficient, explain why.`,`△ABC 和 △PQR 的已知條件只有 ${facts}。哪一個判別法可直接應用於這些條件？若資料不足，說明原因。`),
    hint:cgText('Locate the angle between the known sides, or the side between the known angles. For RHS, locate the hypotenuse.','找出兩條已知邊的夾角或兩個已知角的夾邊。若考慮 RHS，先確定斜邊。'),
    solution:cgText((answer==='insufficient'?'The givens do not guarantee congruence. ':rule+'. ')+en,(answer==='insufficient'?'這些條件不足以保證全等。':rule+'。')+zh),
    reasonRubric:cgText('Name the applicable data, or give a valid counterexample if they are insufficient.','指出所用條件。若資料不足，舉出有效反例。')};
}
const cgKiteFacts={
  ASA:['∠ABD = ∠CBD, ∠ADB = ∠CDB','The corresponding angles at B and D are equal. BD = BD is their included side.','B 和 D 處的對應角分別相等，夾邊 BD = BD。'],
  AAS:['∠BAD = ∠BCD, ∠ADB = ∠CDB','The corresponding angles at A and C match and the angles at D match. BD is a common side opposite the first angle pair.','A 和 C 處的角相等，D 處的角也對應相等。BD 是第一組等角的對邊，且為公共邊。'],
  SSS:['AB = CB, AD = CD','AB = CB and AD = CD are given. BD = BD is the common third side.','已知 AB = CB 及 AD = CD，且 BD = BD 是公共邊。'],
  SAS:['AB = CB, ∠ABD = ∠CBD','AB = CB, the included angles at B are equal and BD is a common side.','AB = CB，B 點的兩個夾角相等，且 BD 是公共邊。'],
  RHS:['∠ADB = ∠CDB = 90°, AB = CB','Both triangles are right-angled at D, their hypotenuses AB and CB are equal, and BD is a common leg.','兩個三角形在 D 點均為直角，斜邊 AB 和 CB 相等，且 BD 是公共直角邊。']
};
function cgProof(pick){
  const rule=pick(Object.keys(cgKiteFacts)),[given,en,zh]=cgKiteFacts[rule];
  const target=rule==='AAS'?'∠ABD = ∠CBD':'∠BAD = ∠BCD';
  return {model:{kind:'proof',rule},prompt:cgText(`In the diagram, ${given}. Prove △ABD ≅ △CBD and deduce ${target}. Give a reason for each step.`,`圖中已知 ${given}。證明 △ABD ≅ △CBD，再推得 ${target}。寫出每步的理由。`),
    hint:cgText('Check which segment belongs to both triangles and where the right angle is, if given.','找出兩個三角形共用的線段。若已知直角，留意它的位置。'),
    solution:cgText(`${en} Hence △ABD ≅ △CBD by ${rule}. Corresponding angles now give ${target}.`,`${zh} 因此根據 ${rule}，△ABD ≅ △CBD。由對應角相等得 ${target}。`),
    reasonRubric:cgText('Check the givens and shared part, the correct test and vertex order, then the deduction about the angles.','核對已知條件和公共部分、判別法和頂點次序，以及對應角的結論。')};
}
function cgIsosceles(pick,id){
  const [a,b,c]=pick(['ABC','PQR','XYZ']),letters=a+b+c,base=pick([38,47,54,65,72]),exterior=pick([true,false]),length=pick([5,7,9]),edge=pick([4,6,8]);
  const model={kind:'isosceles',letters,equalAngles:id==='CG07'||id==='CG08',external:id==='CG05'&&exterior};
  if(id==='CG05')model.base=base;
  if(id==='CG07')Object.assign(model,{length,edge});
  const equalSides=`${a}${b} = ${a}${c}`, equalAngles=`∠${b} = ∠${c}`,forward=id==='CG06';
  if(id==='CG05'){
    const known=exterior?180-base:180-2*base,result=exterior?180-2*base:base;
    return {model,answer:String(result),prompt:exterior?
      cgText(`In △${letters}, ${equalSides}. The exterior angle at ${b} between ${b}${a} and the extension of ${c}${b} is ${known}°. Find ∠${a} in degrees.`,`在 △${letters} 中，${equalSides}。${b}${a} 與 ${c}${b} 的延長線在 ${b} 點所成的外角為 ${known}°。求 ∠${a} 的度數。`):
      cgText(`In △${letters}, ${equalSides} and ∠${a} = ${known}°. Find ∠${c} in degrees and explain your calculation.`,`在 △${letters} 中，${equalSides}，∠${a} = ${known}°。求 ∠${c} 的度數並解釋計算方法。`),
      hint:cgText('Mark the angles opposite the equal sides. A straight angle and the three interior angles each total 180°.','標示兩條等邊的對角。平角和三角形內角和均為 180°。'),
      solution:exterior?cgText(`∠${b} = 180° − ${known}° = ${base}°. The equal sides give ∠${c} = ${base}°. Hence ∠${a} = 180° − 2 × ${base}° = ${result}°.`,`∠${b} = 180° − ${known}° = ${base}°。由等邊對等角，∠${c} = ${base}°。所以 ∠${a} = 180° − 2 × ${base}° = ${result}°。`):
        cgText(`The equal sides have equal opposite angles. Thus ∠${c} = (180° − ${known}°) ÷ 2 = ${base}°.`,`等邊的對角相等，故 ∠${c} = (180° − ${known}°) ÷ 2 = ${base}°。`),
      reasonRubric:cgText('Pair the opposite base angles and use the appropriate angle sum.','配對底角，並運用適當的角度總和。')};
  }
  if(id==='CG07')return {model,answer:String(length),prompt:cgText(`In △${letters}, ${equalAngles}. Its perimeter is ${2*length+edge} cm and ${b}${c} is ${edge} cm. Find ${a}${b} in cm and justify the equality you used.`,`在 △${letters} 中，${equalAngles}。周界為 ${2*length+edge} cm，${b}${c} 為 ${edge} cm。求 ${a}${b} 的長度（cm），並說明所用的相等關係。`),
    hint:cgText('Cross from each equal angle to its opposite side.','由每個等角找出它的對邊。'),
    solution:cgText(`The sides opposite the equal angles are equal, so ${equalSides}. Removing the base leaves ${2*length} cm. Each equal side is ${2*length} ÷ 2 = ${length} cm.`,`等角對等邊，故 ${equalSides}。扣除底邊後餘下 ${2*length} cm，每條等邊長 ${2*length} ÷ 2 = ${length} cm。`),
    reasonRubric:cgText('Justify which sides are equal and halve the remaining perimeter.','指出等邊及理由，再把餘下的周界除以二。')};
  const reverse=a+c+b;
  return {model,prompt:forward?cgText(`Given ${equalSides}, prove ${equalAngles} by comparing △${letters} with △${reverse}. Use SAS. Do not assume the base angles are equal.`,`已知 ${equalSides}。比較 △${letters} 和 △${reverse}，用 SAS 證明 ${equalAngles}。須從已知條件出發。`):
      cgText(`Given ${equalAngles}, prove ${equalSides} by comparing △${letters} with △${reverse}. Start from the given angles and the shared base.`,`已知 ${equalAngles}。比較 △${letters} 和 △${reverse}，由已知角及公共底邊出發，證明 ${equalSides}。`),
    hint:cgText('Write the vertices in both orders. Follow each side and angle as the base vertices exchange places.','把兩組頂點次序寫下，觀察交換底邊兩端時各邊和角的配對。'),
    solution:forward?cgText(`In the two orders, ${equalSides}, ∠${b}${a}${c} = ∠${c}${a}${b} (the same angle), and ${a}${c} = ${a}${b}. Thus △${letters} ≅ △${reverse} by SAS, so ${equalAngles} as corresponding angles.`,`兩個次序中有 ${equalSides}，∠${b}${a}${c} = ∠${c}${a}${b}（同一角），且 ${a}${c} = ${a}${b}。由 SAS 得 △${letters} ≅ △${reverse}，故對應角 ${equalAngles}。`):
      cgText(`The two angles at the ends of ${b}${c} match in reverse order by the given equality. ${b}${c} = ${c}${b} is the included side. By ASA, △${letters} ≅ △${reverse}. Corresponding sides give ${equalSides}.`,`由已知條件，${b}${c} 兩端的角可按相反次序配對，夾邊 ${b}${c} = ${c}${b}。由 ASA 得 △${letters} ≅ △${reverse}。對應邊相等，所以 ${equalSides}。`),
    reasonRubric:cgText('Check the three correspondences, the criterion and the conclusion. The conclusion must follow from the givens.','核對三組對應、判別法及結論。結論須由已知條件推得。')};
}

function cgConstruct(pick,id){
  const method={CG09:'median',CG10:'bisect',CG11:pick(['onLine','offLine']),CG12:'parallel',CG13:'special',CG14:'square'}[id];
  const degrees=method==='special'?pick([30,45,60,90]):null;
  const entry=method==='special'?{
    task:cgText(`Starting with ray OE, construct an angle of ${degrees}° at O.`,`以射線 OE 為始邊，在 O 作 ${degrees}° 角。`),
    steps:cgSpecial[degrees],
    check:cgText('Check the generating angle or perpendicular and the equal arcs used for any bisection.','檢查基本角或垂線，以及平分角時所用的相等圓弧。')
  }:cgMethods[method];
  return {model:{kind:'construction',method,degrees},prompt:cgText(`${entry.task.en} Use compasses and an unmarked straightedge. Leave the construction arcs visible.`,`${entry.task.zh}只用圓規和無刻度直尺，保留作圖弧線。`),
    hint:cgText('Start from the given points or line. Fix the compass opening before transferring a length.','從已給的點或直線開始。轉移長度前先固定圓規的張幅。'),
    solution:entry.steps,reasonRubric:cgText(`Inspect the construction and its arcs. ${entry.check.en} Accept an equivalent construction. A written proof is optional.`,`檢查作圖及弧線。${entry.check.zh}其他等效作法亦可，毋須另寫證明。`)};
}
function cgFigures(pick,id){
  if(id==='CG15'){
    const order=pick(['RST','STR','TRS','SRT','RTS','TSR']),reflect=pick([true,false]);
    return {model:{kind:'traces',order,reflect},answer:order[0],options:cgOptions(['R','S','T'].map(v=>[v,v,v])),
      prompt:cgText('Which outline R, S or T can exactly cover K by sliding, turning or flipping the tracing? Use the unit grid to justify the choice.','把圖形 K 平移、旋轉或翻轉後，可與 R、S、T 中哪一個完全重疊？利用方格說明。'),
      hint:cgText('Compare the two long edges and the depth of the notch. A flip preserves each length.','比較兩條長邊和凹位的深度。翻轉會保留各邊長度。'),
      solution:cgText(`${order[0]} has exactly the same boundary as K under a rigid motion. The six successive edge lengths, starting along the longest edge of K, are 4, 1, 3, 1, 1, 2 grid units. The other outlines change at least one length.`,`${order[0]} 經剛性移動後可與 K 的邊界重合。由 K 的最長邊起沿圖形依次量度，邊長為 4、1、3、1、1、2 格。其他圖形至少有一條邊的長度改變了。`),
      reasonRubric:cgText('Identify the rigid copy and justify it with corresponding grid lengths or a tracing.','找出剛性移動所得的圖形，並用對應長度或描圖說明。')};
  }
  const form=pick(['semicircle','rectangle']),r=pick([2,3,4]),same=pick([true,false]),other=same?r:r+1;
  const measures=form==='semicircle'?cgText(`The badges are complete semicircular regions with radii ${r} cm and ${other} cm. One has been turned.`,`兩個襟章都是完整的半圓形區域，半徑分別為 ${r} cm 和 ${other} cm，其中一個轉了方向。`):
    cgText(`The rectangles have side lengths ${r} cm and ${r+3} cm, and ${other} cm and ${same?r+3:r+2} cm. They have equal perimeters.`,`兩個長方形的邊長分別為 ${r} cm、${r+3} cm，以及 ${other} cm、${same?r+3:r+2} cm。它們的周界相等。`);
  return {model:{kind:'closed',form,r,other,same},answer:same?'yes':'no',options:cgOptions([['yes','Congruent','全等'],['no','Not congruent','不全等']]),
    prompt:cgText(measures.en+' Could one exactly cover the other? Give a length that decides.',measures.zh+'它們能否完全重疊？指出可用來判斷的長度。'),
    hint:cgText('Check a corresponding radius or pair of adjacent sides.','檢查對應半徑或一組相鄰邊。'),
    solution:form==='semicircle'?(same?cgText(`Both radii are ${r} cm. Align the centres and diameters, then turn or flip to align the curved halves. The regions coincide.`,`兩個半徑均為 ${r} cm。對齊圓心與直徑，再旋轉或翻轉以對齊弧形部分，兩個區域完全重疊。`):cgText(`Their radii are ${r} cm and ${other} cm. Rigid motions preserve radius, so the semicircles cannot coincide.`,`半徑分別為 ${r} cm 和 ${other} cm。剛性移動保留半徑，兩個半圓不能完全重疊。`)):
      (same?cgText('The two adjacent side lengths match and all corners are right angles. Align a corner and the matching sides to cover the second rectangle.','相鄰的兩條邊長均對應相等，四角均為直角。對齊一個角及兩條對應邊，兩個長方形便會重疊。'):cgText(`The shorter sides have different lengths, ${r} cm and ${other} cm. Equal perimeters alone cannot guarantee congruence.`,`短邊長度不同，分別為 ${r} cm 和 ${other} cm。僅周界相等不足以保證全等。`)),
    reasonRubric:cgText('Use preserved corresponding measurements or describe how the complete boundaries coincide.','運用保持不變的對應量值，或說明整個邊界如何重疊。')};
}
function cgExplore(pick,id){
  if(id==='CG17'){
    const start=pick([120,360]),n=pick(start===360?[2,3,4,5]:[1,2,3,4]),value=start/(2**n);
    return {model:{kind:'halves',start,n},answer:String(value),prompt:cgText(`Begin with ${start}°. Each step halves the previous angle. Find the angle at step ${n}, in degrees. Give a rule for step k and describe how to construct your first step.`,`由 ${start}° 開始，每步把上一個角平分。求第 ${n} 步後的角度，並寫出第 k 步的規律及首步的作圖方法。`),
      hint:cgText('Write your starting angle as step zero, then halve it once for each step.','把起始角記為第零步，每步除以二。'),
      solution:cgText(`Step k is ${start}° ÷ 2^k. At step ${n} this gives ${start}° ÷ ${2**n} = ${value}°. `+(start===360?'Start with opposite rays for a half turn of 180°, then bisect each angle.':'Construct 120° as the supplement of 60° and bisect it; the first step gives 60°.'),`第 k 步是 ${start}° ÷ 2^k。第 ${n} 步為 ${start}° ÷ ${2**n} = ${value}°。`+(start===360?'首步用相反射線得到 180° 平角，然後逐步平分。':'先作 60° 的補角得 120°，再平分，首步得 60°。')),
      reasonRubric:cgText('Check the angular measure, the power of two and a real starting construction.','核對角度、2 的冪及實際可行的起始作圖。')};
  }
  const degrees=pick([15,75,105,135]),[first,second]=cgInvestigations[degrees];
  return {model:{kind:'investigate',degrees},prompt:cgText(`Can you construct ${degrees}° in two ways? With compasses and an unmarked straightedge, draw one method. Describe another and check both using angle arithmetic.`,`能否用兩種方法作 ${degrees}°？用圓規和無刻度直尺畫出其中一種，描述另一種，並用角度計算核對兩者。`),
    hint:cgText('Try a sum, a difference or a bisector, using angles you can already construct.','利用已會作的角，試用角的和、差或平分線。'),
    solution:cgText(first.en+' '+second.en,first.zh+second.zh),
    reasonRubric:cgText('Review the retained construction arcs, two valid routes and the angle calculation for each. Other exact methods are welcome.','檢查保留的弧線、兩條可行途徑及各自的角度計算。其他準確方法亦可。')};
}
const cgTasks=[cgCorrespond,cgCorrespond,cgCondition,cgProof,cgIsosceles,cgIsosceles,cgIsosceles,cgIsosceles,
  cgConstruct,cgConstruct,cgConstruct,cgConstruct,cgConstruct,cgConstruct,cgFigures,cgFigures,cgExplore,cgExplore];
export function generateCongruent(id,seed,version=1){
  const index=congruentFamilies.findIndex(f=>f.id===id),family=congruentFamilies[index];
  if(!family||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Congruent triangles question version unavailable.');
  const random=seededRandom(id+':'+seed),pick=items=>items[Math.floor(random()*items.length)];
  const q=cgTasks[index](pick,id),contract={type:family.contract};
  if(q.options)for(let i=q.options.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[q.options[i],q.options[j]]=[q.options[j],q.options[i]];}
  if(contract.type!=='manual')contract.answer=q.answer;
  if(contract.type==='number')contract.form='number-literal';
  return {id,seed,version,objective:family.objective,classification:family.classification,resourceState:'author-draft',contract,
    manualReason:true,marks:contract.type==='manual'?3:2,lines:2,math:'',diagram:{type:'congruent-triangle'},
    exposureKey:id+':'+JSON.stringify(q.model),...q};
}
