import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';

export const inquiryFamilies=[
  ['IQ01','Predict the seats in a row of tables','預測一排桌子可設的座位數'],
  ['IQ02','Test a seating rule on a new layout','改變桌子排列，檢驗座位規律'],
  ['IQ03','Design a garden with a fixed length of fence','用固定長度的圍欄設計花圃'],
  ['IQ04','Test a claim about gardens of equal area','檢驗關於等面積花圃的猜想'],
  ['IQ05','Recommend a desk using waiting times','用輪候時間比較服務櫃位'],
  ['IQ06','Revise a recommendation when a record changes','更正記錄後重新檢視建議'],
  ['IQ07','Can adding a table reduce the number of seats?','加一張桌子，座位反而會減少嗎？'],
  ['IQ08','Fence a garden beside a wall','沿牆設計花圃'],
  ['IQ09','Compare queues at similar times','比較相同時段的人龍']
].map(([id,en,zh])=>({id,topic:'js-32',objective:'JS-UNIT32-STATEMENT',classification:'integrated-statement',
  contract:'manual',title:dataText(en,zh),state:'implemented-author-draft',version:1}));

function iqSeats(id,pick){
  const k=pick([1,2,3]);
  const rule=dataText(`Allow ${k} seat${k===1?'':'s'} along each exposed table edge. Shared edges and corners have no seats.`,`每條外露桌邊設 ${k} 個座位。相接的桌邊及桌角均不設座位。`);
  if(id==='IQ01'){
    const n=pick([5,6,7,8,9,10,11,12]),total=k*(2*n+2);
    return {model:{kind:'row',k,n},rule,
      prompt:dataText(`At the school fair, identical square tables touch edge to edge in a straight row. Predict the seats for ${n} tables. Choose and test a smaller row of your own, then explain a rule for any positive number of tables.`,`校園同樂日把相同的正方形桌子沿整條桌邊接成一排。預測 ${n} 張桌子可設多少個座位。自選較短的一排作檢驗，再說明適用於任何正整數張桌子的規律。`),
      hint:dataText('Colour the two ends in one colour and the two long sides in another. What changes when one table is added?','用一種顏色標記兩端，用另一種顏色標記兩側。加一張桌子時，哪些部分會改變？'),
      solution:dataText(`One possible test uses 3 tables and gives ${8*k} seats. With n tables there are n exposed edges along each long side and one at each end. This gives (2n + 2) × ${k} seats, or ${total} for ${n} tables. The edge count explains every straight row under the stated seating rule.`,`可選 3 張桌子作檢驗，共有 ${8*k} 個座位。一排有 n 張桌子，兩側各有 n 條外露桌邊，兩端各有一條。因此共有 (2n + 2) × ${k} 個座位，${n} 張桌子便有 ${total} 個。只要依照題設排成一排，這個點算方法都適用。`),
      reasonRubric:dataText('Look for a prediction, a counted case chosen by the pupil, a rule with a reason, and the layout to which it applies. A diagram, a recurrence with its starting value, or an expression can explain the rule.','評閱預測、自選例子的點算記錄、有理據的規律及其適用的排列。可用圖解、有起始值的遞推方法或代數式說明。')};
  }
  const rows=pick([2,3]),cols=pick([2,3,4,5,6]),count=rows*cols;
  const testCols=count===4?3:2;
  return {model:{kind:'layout',k,rows,cols},rule,
    prompt:dataText(`“Using the same ${count} square tables gives the same number of seats.” Test this claim with one long row and a filled ${rows} by ${cols} rectangle. Try another number of tables that you choose. Revise the claim and use the exposed edges to defend it.`,`「只要都用 ${count} 張正方形桌子，座位數便相同。」比較一排桌子與 ${rows} 行 ${cols} 列的長方形排列（中間沒有空隙），檢驗這個說法。另選桌子數目再試，修訂說法，並用外露桌邊解釋。`),
    hint:dataText('Trace the outside of each arrangement. Which edges become shared when you bring rows together?','沿兩種排列的外圍走一圈。把數排桌子併在一起時，哪些桌邊會相接？'),
    solution:dataText(`The long row seats ${2*(count+1)*k}, while the rectangle seats ${2*(rows+cols)*k}. With ${2*testCols} tables, a row gives ${(4*testCols+2)*k} seats and a 2 by ${testCols} rectangle gives ${(4+2*testCols)*k}. A filled rectangle with r rows and c columns has 2r + 2c exposed edges. Its seating depends on the outside boundary and the seats allowed per edge.`,`長排有 ${2*(count+1)*k} 個座位，長方形排列則有 ${2*(rows+cols)*k} 個。另以 ${2*testCols} 張桌子為例，排成一排有 ${(4*testCols+2)*k} 個座位，排成 2 行 ${testCols} 列則有 ${(4+2*testCols)*k} 個。排成 r 行 c 列並填滿的長方形共有 2r + 2c 條外露桌邊。座位數取決於外圍的邊數及每邊可設的座位數。`),
    reasonRubric:dataText('Check that each comparison uses the same tables and seating rule. Look for two layouts, another test, a revised claim and an explanation based on the boundary. Accept a valid verbal or diagrammatic argument.','核對每組比較是否使用相同數量的桌子及相同的座位規則。評閱兩種排列、另一組測試、修訂後的說法，以及利用外圍說明的理據。合理的文字或圖解均可。')};
}

export function iqGardenPairs(kind,given){
  const pairs=[];
  for(let w=1;kind==='fence'?2*w<=given:w*w<=given;w++){
    if(kind==='fence')pairs.push([w,given-w]);
    else if(given%w===0)pairs.push([w,given/w]);
  }
  return pairs;
}

function iqGardens(id,pick){
  if(id==='IQ03'){
    const half=pick([6,7,8,9,10,11,12,13]),fence=2*half;
    const pairs=iqGardenPairs('fence',half),[w,l]=pairs.at(-1);
    return {model:{kind:'fence',half},rule:dataText('Use all the fence around four straight sides. Both side lengths must be positive whole metres. Turning a plan gives the same garden.','四邊都要圍好，並須用盡圍欄。長和闊均須為正整數米。把圖則轉向後視為同一個花圃。'),
      prompt:dataText(`The gardening club has ${fence} m of fence. Predict which rectangular garden will enclose the greatest area. Plan a systematic search, record the possible sizes, then convince the club that you considered them all.`,`園藝學會有 ${fence} 米圍欄。預測哪一個長方形花圃的面積最大。設計有系統的搜尋方法，記下可能的尺寸，再向學會說明你已考慮所有情況。`),
      hint:dataText(`Two neighbouring sides add to ${half} m. Start with the shorter side at 1 m and increase it by 1 m. When would you start repeating a plan?`,`相鄰兩邊共長 ${half} 米。由較短的一邊長 1 米開始，每次增加 1 米。甚麼時候會開始重複？`),
      solution:dataText(`The two side lengths add to ${half} m. Listing the shorter side from 1 to ${w} m covers every whole-metre rectangle once because exchanging the sides only turns the plan. The table gives a greatest area of ${w*l} m² at ${w} m by ${l} m. This search establishes the result for the stated fence and whole-metre lengths.`,`兩個邊長之和是 ${half} 米。由較短邊為 1 米列至 ${w} 米，便能把所有以整米為邊長的長方形各列一次，因為對調兩邊只是把圖則轉向。表中最大面積為 ${w*l} 平方米，尺寸為 ${w} 米乘 ${l} 米。這項窮舉已涵蓋題設的圍欄長度及整米限制。`),
      reasonRubric:dataText('Check the initial prediction, the fixed perimeter, the area calculations and an argument that every allowed shape is included. Accept any complete ordering or a valid general argument.','評閱最初的預測、固定周界、面積計算，以及涵蓋所有容許形狀的理由。任何完整的排列次序或合理的一般論證均可。')};
  }
  const area=pick([12,18,20,24,28,30,32,36,40,42,48]);
  const pairs=iqGardenPairs('area',area),[w,l]=pairs.at(-1);
  return {model:{kind:'area',area},rule:dataText('Use positive whole-metre sides and fence all four sides. A rotated plan counts once.','邊長均為正整數米，四邊都要設圍欄。只是在方向上不同的圖則只計一次。'),
    prompt:dataText(`Two pupils claim that all rectangular gardens of area ${area} m² need the same length of fence. Find a counterexample or explain why you cannot. Then recommend the plan using the least fence and justify your search.`,`兩名同學認為面積同為 ${area} 平方米的長方形花圃都需要同樣長的圍欄。嘗試找出反例，或解釋為何找不到。再建議用最少圍欄的圖則，並說明搜尋方法的理據。`),
    hint:dataText('List pairs of factors of the area. For each pair, walk around all four sides and record the perimeter.','列出面積的因數對。對每一組尺寸，沿四邊走一圈，記下周界。'),
    solution:dataText(`A 1 m by ${area} m garden needs ${2*(area+1)} m, while ${w} m by ${l} m needs ${2*(w+l)} m. Both enclose ${area} m², so the first claim fails. Every allowed rectangle corresponds to a factor pair. Comparing their perimeters gives a minimum of ${2*(w+l)} m.`,`1 米乘 ${area} 米的花圃需要 ${2*(area+1)} 米圍欄，${w} 米乘 ${l} 米的花圃則需要 ${2*(w+l)} 米。兩者面積同為 ${area} 平方米，足以推翻原說法。每個容許的長方形對應一組因數對。比較各組的周界可得最小值 ${2*(w+l)} 米。`),
    reasonRubric:dataText('Look for two correct equal-area plans that test the claim, correct fence lengths, a justified minimum and a clear statement of the whole-metre restriction. Other valid counterexamples earn credit.','評閱用來檢驗猜想的兩個等面積圖則、圍欄長度、選取最小值的理據及整米限制。其他有效的反例均可。')};
}

export function iqWaitSummary(values){
  const ordered=[...values].sort((a,b)=>a-b);
  return {mean:values.reduce((sum,v)=>sum+v,0)/values.length,median:ordered[2]};
}

function iqQueues(id,pick){
  const b=pick([3,4,5,6,7,8]),gap=pick([1,2]),long=b+5*gap+pick([2,4,5,6,8,10]);
  const a=[b,b-1,long,b+1,b],other=b+gap,deskB=[other+1,other,other-1,other,other];
  const mean=iqWaitSummary(a).mean;
  const rule=dataText('These are simulated waits in minutes for five visitors at each desk on one morning. Each desk served its visitors separately.','這是模擬的輪候記錄，單位為分鐘。兩個櫃位在同一個早上各自接待五名訪客。');
  if(id==='IQ05'){
    return {model:{kind:'waits',a,b:deskB},rule,
      prompt:dataText('A visitor asks which desk usually has a shorter wait. Write a question that gives “usually” a meaning you can test. Compare the mean and the median and make a recommendation. Explain why another visitor might choose differently and what observations would strengthen your advice.','有訪客想知道哪個櫃位的輪候時間通常較短。把「通常」寫成一個可用數據檢驗的問題。比較平均數和中位數，再提出建議。解釋另一名訪客可能作出不同選擇的原因，並指出還可收集甚麼記錄來支持建議。'),
      hint:dataText('Order each group to find its middle wait. Then share its total wait equally among five visitors. Who might care most about each measure?','把各組記錄排序，找出中間的輪候時間。再把每組的總時間平分給五人。哪些訪客會較關心其中一種度量？'),
      solution:dataText(`My question is “Which desk had the shorter middle wait?” I would choose A. Its median is ${b} min and B’s is ${other} min. For the lowest mean in these records I would choose B. Its mean is ${other} min against A’s ${mean} min. A’s ${long}-minute wait raises its mean. Compare similar arrival periods on several other days before advising future visitors.`,`我的問題是「哪個櫃位的輪候時間中位數較小？」我會選甲。甲的中位數為 ${b} 分鐘，乙為 ${other} 分鐘。若以這批記錄的平均輪候時間為準，我會選乙，因乙為 ${other} 分鐘，甲為 ${mean} 分鐘。甲有一項 ${long} 分鐘的記錄，令平均數上升。向日後的訪客提出建議前，可在其他日子的相若時段再收集記錄。`),
      reasonRubric:dataText('Check the definition of a typical wait, both measures with units, and the link between the chosen measure and the recommendation. Look for a sampling limitation and a feasible follow-up. Either desk can be defended.','評閱「一般輪候時間」的定義、兩種度量及單位，以及所選度量如何支持建議。留意抽樣限制和可行的後續調查。兩個櫃位的選擇均可有合理理據。')};
  }
  const correction=b+pick(Array.from({length:5*gap},(_,i)=>i)),tie=b+5*gap;
  return {model:{kind:'correction',a,b:deskB,correction},rule,
    prompt:dataText(`The third visitor at desk A may have waited ${correction} minutes instead of ${long}. Predict which comparison will change. Check both desks’ means and medians before and after the correction. Choose a third value for that visitor, test it, and tell the organiser when the recommendation depends on that one record.`,`甲櫃位第三名訪客的輪候時間可能應為 ${correction} 分鐘，原記錄為 ${long} 分鐘。預測哪項比較會改變。核對更正前後兩個櫃位的平均數和中位數。再自選第三個數值作測試，向主辦人說明建議在甚麼情況下會受這項記錄影響。`),
    hint:dataText('Keep the other four A records fixed. Compare the total of all five A waits with the total at B. Reorder the five A waits for each new value.','保持甲櫃位其餘四項記錄不變。比較甲、乙各自五人的總時間，並在每次更改後重新排列甲的五項記錄。'),
    solution:dataText(`A’s mean changes from ${mean} to ${(4*b+correction)/5} min, crossing B’s ${other} min. A’s median stays ${b} min and B’s stays ${other} min. For another test, a replacement of ${tie} min gives the same mean at both desks because the other four A waits total ${4*b} min. A has the shorter mean below that replacement and B above it. The organiser should verify the record.`,`甲的平均數由 ${mean} 分鐘變為 ${(4*b+correction)/5} 分鐘，由高於乙的 ${other} 分鐘變為低於乙。甲的中位數仍為 ${b} 分鐘，乙仍為 ${other} 分鐘。另試 ${tie} 分鐘，兩櫃位的平均數相等，因為甲其餘四項合計 ${4*b} 分鐘。替代值低於 ${tie} 時甲的平均較短，高於該值時則乙較短。主辦人應核實這項記錄。`),
    reasonRubric:dataText('Look for a prediction, the two before-and-after comparisons, an additional value the pupil tested and a conditional recommendation. Credit a sound comparison made with totals, ordered lists or a table.','評閱預測、更正前後兩項度量的比較、自選數值的測試和附帶條件的建議。以總和、排序或表格作出合理比較均可。')};
}

export function iqTableBoard(m){
  const top=Array(m.width).fill('T').concat(m.labels[0]);
  const bottom=Array(m.width+1).fill('');
  bottom[0]='T';bottom[1]=m.labels[2];bottom[2]='T';bottom[3]=m.labels[1];
  return m.flipped?[top.reverse(),bottom.reverse()]:[top,bottom];
}

export function iqTableChanges(m){
  const board=iqTableBoard(m),trials=[];
  let boundary=0;
  for(const [r,row] of board.entries())for(const [c,cell] of row.entries()){
    if(!cell)continue;
    const neighbours=[board[r-1]?.[c],board[r+1]?.[c],row[c-1],row[c+1]].filter(v=>v==='T').length;
    if(cell==='T')boundary+=4-neighbours;
    else trials.push({position:cell,shared:neighbours,change:(4-2*neighbours)*m.k});
  }
  return {before:boundary*m.k,trials:trials.sort((a,b)=>a.position.localeCompare(b.position))};
}

function iqExtraTable(id,pick){
  const m={kind:'extra-table',k:pick([1,2,3]),width:pick([4,5,6]),flipped:pick([false,true]),labels:pick(['PQR','PRQ','QPR','QRP','RPQ','RQP'])};
  const {before,trials}=iqTableChanges(m);
  const values=(lang)=>trials.map(t=>`${t.position} ${lang==='zh'?'有':'gives'} ${before+t.change}`).join(lang==='zh'?'、':', ');
  return {model:m,
    rule:dataText(`Each T is a square table. P, Q and R are alternative positions for one extra table. Empty squares are unused. Each exposed edge seats ${m.k} ${m.k===1?'person':'people'}. Shared edges and corners have no seats.`,`T 代表一張正方形桌子。P、Q、R 是加一張桌子時可選的位置，每次只選一個。其餘空格不放桌子。每條外露桌邊可設 ${m.k} 個座位，相接的桌邊和桌角均不設座位。`),
    prompt:dataText('The organiser expects an extra table to give more seats. Predict what happens at P, Q and R. Check your predictions by counting seats before and after. Explain how the number of shared sides lets you predict the change for another position.','主辦人預期加一張桌子就會增加座位。預測把它放在 P、Q、R 各會怎樣，再點算加桌前後的座位數目。解釋如何利用新桌與原有桌子相接的邊數，預測把它放在另一位置時座位數會怎樣改變。'),
    hint:dataText('Trace the boundary before placing the new table. At a shared side, an old seating edge disappears and the new table cannot use that side either.','先沿原有排列的外圍點算。在相接處，原有的一條外露邊會消失，而新桌的該邊也不能設座位。'),
    solution:dataText(`I counted ${before} seats before adding a table. Afterwards, ${values('en')} seats. If the new table shares j sides, it covers j old seating edges and adds 4 − j exposed edges. The change in seats is (4 − 2j) × ${m.k}. Sharing one side gains seats, two keeps the count, and three loses seats.`,`加桌前共有 ${before} 個座位。加桌後，${values('zh')} 個座位。假設新桌有 j 條邊與舊桌相接，原有的外露邊減少 j 條，新桌則增加 4 − j 條外露邊。座位數的變化是 (4 − 2j) × ${m.k}。一邊相接時座位增加，兩邊相接時不變，三邊相接時減少。`),
    reasonRubric:dataText('Show the original boundary, evidence from the three placements and how both the old and the new edges affect the seat count. A labelled sketch or a verbal rule can explain the change.','標示原來的外圍，記錄三種放法的結果，說明舊邊和新邊如何影響座位數。可以有標示的草圖或文字說明規律。')};
}

export function iqWallPlans(fence,wall){
  const plans=[];
  for(let depth=1;2*depth<fence;depth++){
    const along=fence-2*depth;
    if(along<=wall)plans.push({depth,along,area:depth*along});
  }
  return plans;
}

function iqBestPlans(plans){
  const area=Math.max(...plans.map(p=>p.area));
  return plans.filter(p=>p.area===area);
}

function iqWallGarden(id,pick){
  const fence=pick([14,15,16,17,18,19,20,21,22,23,24]),wall=Math.floor(fence/2)+pick([-3,-2,-1,0,1]);
  const all=iqWallPlans(fence,wall+2),first=iqBestPlans(all.filter(p=>p.along<=wall)),next=iqBestPlans(all);
  const names=(plans,lang)=>plans.map(p=>`${p.depth} × ${p.along}`).join(lang==='zh'?' 和 ':' and ');
  return {model:{kind:'wall-garden',fence,wall},
    rule:dataText('One side of a rectangular garden runs along a straight wall. Fence the two depths and the side parallel to the wall. Use all the fence and positive whole-metre lengths. The side on the wall can use any part of its clear length.','長方形花圃的一邊靠直牆。兩條垂直於牆的邊及對面與牆平行的一邊都須設圍欄。須用盡圍欄，邊長均為正整數米。靠牆的一邊可使用牆上任何一段可用長度。'),
    prompt:dataText(`The club has ${fence} m of fence and ${wall} m of clear wall. Predict the best garden. Find every design giving the greatest area and justify where your search stops. If 2 m more wall becomes available, which designs now give the greatest area? Keep the fence length fixed.`,`園藝學會有 ${fence} 米圍欄，牆上有 ${wall} 米可用。先預測最佳設計，再找出所有面積最大的尺寸，說明為何搜尋至此已足夠。如果可用的牆身增加 2 米，而圍欄長度不變，哪些設計的面積最大？`),
    hint:dataText('Choose a depth. Subtract twice that depth from the fence length to find the length along the wall. Check that it fits before comparing areas.','先選一個垂直於牆的邊長，把圍欄長度減去這邊長的兩倍，便得平行於牆的邊長。先檢查是否放得下，再比較面積。'),
    solution:dataText(`For depth d the side along the wall is ${fence} − 2d metres. I tried each positive whole depth while that side stayed positive, keeping only lengths that fitted the wall. With ${wall} m of wall, the maximum is ${first[0].area} m². The best dimensions (depth × length along wall, in metres) are ${names(first,'en')}. With ${wall+2} m available, the best dimensions are ${names(next,'en')} and the maximum is ${next[0].area} m².`,`若垂直於牆的邊長為 d 米，沿牆邊長就是 ${fence} − 2d 米。我從 1 米起逐一嘗試整數 d，直至沿牆邊長不再是正數，並只保留牆身足夠長的設計。可用牆長 ${wall} 米時，最佳尺寸為 ${names(first,'zh')}（垂直邊長 × 沿牆邊長，單位為米），最大面積為 ${first[0].area} 平方米。可用牆長 ${wall+2} 米時，最佳尺寸為 ${names(next,'zh')}，最大面積為 ${next[0].area} 平方米。`),
    reasonRubric:dataText('State which side touches the wall, account for all three fenced sides and record every maximum for both wall lengths. Explain why every permitted whole-metre depth has been covered.','指出哪一邊靠牆，計算需要圍欄的三條邊，並列出兩種可用牆長下所有達最大面積的設計。說明為何已涵蓋每個可行的整數垂直邊長。')};
}

export function iqPeriodMeans(desk){
  const mean=values=>values.reduce((sum,x)=>sum+x,0)/values.length;
  return {quiet:mean(desk.quiet),busy:mean(desk.busy),all:mean([...desk.quiet,...desk.busy])};
}

function iqComparePeriods(id,pick){
  const base=pick([3,4,5,6,7]),delay=pick([1,2]),gap=3*delay+pick([3,6]),fastA=pick([true,false]);
  const pair=v=>[v+1,v-1],four=v=>[v,v+1,v-1,v];
  const fast={quiet:pair(base),busy:four(base+gap)},slow={quiet:four(base+delay),busy:pair(base+gap+delay)};
  const a=fastA?fast:slow,b=fastA?slow:fast,fastName=fastA?'A':'B',slowName=fastA?'B':'A',fastZh=fastA?'甲':'乙',slowZh=fastA?'乙':'甲';
  const af=iqPeriodMeans(fast),bs=iqPeriodMeans(slow);
  return {model:{kind:'queue-periods',a,b},
    rule:dataText('These simulated waits are in minutes. Each number represents one visitor. Both desks use the same quiet and busy periods. Six visitors were recorded at each desk.','這是模擬輪候時間，每個數字代表一名訪客的輪候分鐘數。兩個櫃位採用相同的清閒及繁忙時段，每個櫃位各記錄了六名訪客。'),
    prompt:dataText('A poster recommends the desk with the shorter mean across all six visitors. Test whether its advice holds in each arrival period. Frame a question for a visitor who knows when they will arrive, use the records to answer it and propose a fair way to collect more evidence.','海報建議訪客選擇六人整體平均輪候時間較短的櫃位。檢驗這個建議在兩個到達時段是否都成立。為知道自己到達時段的訪客擬定一個問題，用記錄作答，並提出公平收集更多數據的方法。'),
    hint:dataText('Group each desk’s waits by arrival period, then combine its six records. Count how many visitors at each desk were recorded in the busy period.','先按到達時段分開比較兩個櫃位，再合併各櫃位的六項記錄。數一數每個櫃位有多少項來自繁忙時段。'),
    solution:dataText(`Across all six visitors, desk ${slowName} has the shorter mean (${bs.all} min against ${af.all} min). My question is “Which desk had the shorter mean during the busy period?” Desk ${fastName} did (${af.busy} min against ${bs.busy} min). It also had the shorter quiet-period mean (${af.quiet} min against ${bs.quiet} min). Four of its six records came from the busy period, compared with two at ${slowName}. I would record the same number at each desk in each matching period on several days before advising future visitors.`,`合併六項記錄後，${slowZh}櫃位的平均較短（${bs.all} 分鐘，另一櫃位為 ${af.all} 分鐘）。我的問題是「繁忙時段哪個櫃位的平均輪候時間較短？」答案是${fastZh}櫃位（${af.busy} 分鐘，另一櫃位為 ${bs.busy} 分鐘）。清閒時段也是${fastZh}櫃位較短（${af.quiet} 分鐘，另一櫃位為 ${bs.quiet} 分鐘）。${fastZh}櫃位有四項繁忙時段記錄，${slowZh}櫃位只有兩項。我會一連數天在兩個櫃位的相同時段各記錄相同數目的訪客，再向日後的訪客提出建議。`),
    reasonRubric:dataText('Give a question with a stated period, compare both desks using the same measure and explain how the mix of visitors affects the overall result. Describe a practical plan to sample comparable periods.','寫明問題所指的時段，以相同度量比較兩個櫃位，並解釋來自不同時段的訪客比例如何影響整體結果。說明怎樣在相若時段抽取可比較的樣本。')};
}

const inquiryTasks=[iqSeats,iqSeats,iqGardens,iqGardens,iqQueues,iqQueues,iqExtraTable,iqWallGarden,iqComparePeriods];
export function generateInquiry(id,seed,version=1){
  const i=inquiryFamilies.findIndex(f=>f.id===id);
  if(i<0||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Inquiry activity version unavailable.');
  const f=inquiryFamilies[i],random=seededRandom(id+':'+seed);
  const q=inquiryTasks[i](id,items=>items[Math.floor(random()*items.length)]);
  return {id,seed,version,objective:f.objective,classification:f.classification,resourceState:'author-draft',
    contract:{type:'manual'},manualReason:true,marks:5,lines:6,answer:'',math:'',diagram:{type:'inquiry'},
    exposureKey:id+':'+JSON.stringify(q.model),...q};
}
