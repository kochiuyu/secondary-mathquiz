import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';

const gmText=dataText;
const gmRows=[
  [3,'number','Estimate a mean from class marks','用組中點估計平均數'],
  [3,'choice','Identify every modal class','找出所有眾數組'],
  [3,'choice','Compare two samples with the same frequencies','比較兩組頻數分佈相同的數據'],
  [3,'number','Estimate a median inside a class','估計組內的中位數'],
  [3,'number','Read a cumulative frequency polygon','閱讀累積頻數多邊形'],
  [3,'number','Recover a missing frequency from the median estimate','由中位數估計值求未知頻數'],
  [6,'choice','Choose the denominator of a weighted mean','選擇加權平均數的分母'],
  [6,'choice','Predict the effect of changing weights','預測改變權數的影響'],
  [6,'choice','Decide which group pulls the mean closer','判斷總平均數較接近哪一組的平均數'],
  [7,'number','Calculate a weighted report mark','計算成績表的加權分數'],
  [7,'number','Combine two groups of passengers','合併兩組乘客的輪候記錄'],
  [7,'number','Meet a selection score','達到甄選分數要求']
];
export const groupedFamilies=gmRows.map(([n,contract,en,zh],i)=>({
  id:'GM'+String(i+1).padStart(2,'0'),topic:'js-30',objective:'JS-30-'+n,contract,title:gmText(en,zh),
  classification:'foundation',state:'implemented-author-draft',version:1
}));
const gmOption=(id,en,zh=en)=>({id,label:gmText(en,zh)});
const gmMinutes=gmText('minutes','分鐘'),gmMarks=gmText('marks','分');
const gmSum=values=>values.reduce((s,v)=>s+v,0);
const gmDot=(values,weights)=>gmSum(values.map((v,i)=>v*weights[i]));
const gmClass=(start,width,i)=>`${start+i*width} ≤ t < ${start+(i+1)*width}`;

// The polygon joins cumulative frequencies at the class boundaries.
// Only interpolate on a rising segment. At a vertex the two readings agree.
export function groupedSummary({start,width,counts}){
  const n=gmSum(counts),mid=counts.map((_,i)=>start+(i+.5)*width);
  const cumulative=[0];
  counts.forEach(f=>cumulative.push(cumulative.at(-1)+f));
  const index=cumulative.findIndex(c=>c>=n/2)-1;
  const median=start+width*index+width*(n/2-cumulative[index])/counts[index];
  const modes=counts.flatMap((f,i)=>f===Math.max(...counts)?[i]:[]);
  const total=gmDot(mid,counts);
  return {mid,n,total,mean:total/n,median,index,cumulative,modes};
}
function gmMean(pick){
  const model={kind:'mean',start:pick([0,1,2,5]),width:pick([3,4,5,6,8,10]),
    counts:pick([[3,6,7,4],[2,4,6,8],[3,0,9,8],[7,8,4,1],[8,3,5,4],[1,4,10,5]])};
  const {mid,n,total,mean}=groupedSummary(model);
  const products=mid.map((m,i)=>m+' × '+model.counts[i]).join(' + ');
  return {model,answer:String(mean),answerUnit:gmMinutes,
    prompt:gmText('Use class marks to estimate the mean waiting time in minutes. Give the result without rounding and explain why it is an estimate.',
      '用組中點估計平均輪候時間（分鐘）。答案毋須捨入，並解釋為何所得的是估計值。'),
    hint:gmText('Find each interval’s midpoint. How many waits does that midpoint represent?','求各組的中點。每個中點代表多少個輪候時間？'),
    solution:gmText(`The class marks are ${mid.join(', ')}. The estimated total is ${products} = ${total} minutes. Divide by ${n} passengers to get ${mean} minutes. We used midpoints because the individual waits are unknown.`,
      `各組中點為 ${mid.join('、')}。估計總輪候時間為 ${products} = ${total} 分鐘。除以乘客人數 ${n}，得 ${mean} 分鐘。由於不知道每人的實際輪候時間，所以用組中點代表各組的數值。`),
    reasonRubric:gmText('Show how frequencies enter the calculation and explain what information was lost.','列出頻數如何參與計算，並說明分組後失去了甚麼資料。')};
}
function gmMode(pick){
  const start=pick([0,1,3,5]),width=pick([3,4,5,6,10]),a=pick([0,1,2,3]),b=(a+pick([1,2,3]))%4;
  const counts=[2,4,3,5],high=pick([7,8,9,10]);
  counts[a]=high;
  if(pick([true,false]))counts[b]=high;
  const model={kind:'mode',start,width,counts},modes=groupedSummary(model).modes;
  const interval=i=>gmClass(start,width,i);
  const pair=[a,b].sort(),other=[0,1,2,3].filter(i=>!pair.includes(i));
  const sets=[[a],[b],pair,other];
  return {model,answer:modes.join('-'),options:sets.map(is=>gmOption(is.join('-'),is.map(interval).join(' and '),is.map(interval).join(' 及 '))),
    prompt:gmText('Which option lists all the modal classes for these waits? Explain your choice using the frequencies.','哪一項列出這批輪候時間的所有眾數組？用頻數解釋你的選擇。'),
    hint:gmText('Compare the frequencies of the equal-width classes. Check for a tie.','比較各個等組距組別的頻數，留意有沒有並列的情況。'),
    solution:gmText(`The largest frequency is ${high}. ${modes.map(interval).join(' and ')} ${modes.length>1?'both reach':'alone reaches'} this count. We can identify the modal ${modes.length>1?'classes':'class'} without knowing the most common individual wait.`,
      `最高頻數是 ${high}。只有 ${modes.map(interval).join(' 及 ')} 的頻數達到此數，所以可確定眾數組，卻未能確定哪個輪候時間最常出現。`),
    reasonRubric:gmText('Quote the highest frequency and account for every class with that count.','指出最高頻數，並列出達到該頻數的所有組別。')};
}
function gmSamples(pick){
  const start=pick([0,2,3,4,6,10]),width=pick([5,6,8,10]);
  const first=[1,2,width+1,width+3,2*width+2].map(v=>v+start);
  const second=[...first],change=pick(['both','mean','median','neither']);
  if(change==='both'||change==='median')second[2]++;
  if(change==='mean'||change==='neither')second[0]--;
  if(change==='median')second[4]--;
  if(change==='neither')second[4]++;
  const model={kind:'compare',start,width,counts:[2,2,1],first,second};
  const summary=v=>`${gmSum(v)} ÷ 5 = ${gmSum(v)/5}`;
  return {model,answer:change,options:[gmOption('both','Both change','兩者都改變'),gmOption('mean','Only the mean changes','只有平均數改變'),
    gmOption('median','Only the median changes','只有中位數改變'),gmOption('neither','Neither changes','兩者都不變')],
    prompt:gmText('Samples A and B give the same grouped table. Compare their exact means and medians using the original waits. What changes from A to B? Show both comparisons.',
      '樣本 A 和 B 所得的分組頻數表相同。利用原始輪候時間比較兩組數據的準確平均數和中位數。由 A 到 B，哪個度量有改變？列出兩項比較。'),
    hint:gmText('Check the total of each list and the third wait in order.','核對每列的總和，再查看由小至大排列的第三個數。'),
    solution:gmText(`For A the mean is ${summary(first)} minutes. For B it is ${summary(second)} minutes. The third waits give medians of ${first[2]} and ${second[2]} minutes respectively. Grouping hides the positions within each interval, so the same table can represent different records.`,
      `平均數分別為 A 的 ${summary(first)} 分鐘及 B 的 ${summary(second)} 分鐘。取第三項，得中位數分別為 ${first[2]} 和 ${second[2]} 分鐘。分組會隱去組內的數值，所以同一個表可代表不同的原始記錄。`),
    reasonRubric:gmText('Use the raw totals and the ordered middle entries for both samples.','用兩組原始數據的總和及排序後的中間一項比較。')};
}
function gmMedian(pick,boundary){
  const start=pick([0,2,4,5]),width=pick([4,6,8,10]),a=pick([2,3,4,5,6,7]);
  const counts=boundary?[a,10-a,9-a,1+a]:pick([[4,8,5,3],[3,5,8,4],[6,8,2,4],[4,2,8,6],[2,6,4,8],[5,4,4,7]]);
  const model={kind:boundary?'boundary':'median',start,width,counts};
  const {n,median,index:i,cumulative:c}=groupedSummary(model);
  const left=start+i*width,above=n/2-c[i];
  const calc=`${left} + (${above}/${counts[i]}) × ${width} = ${median}`;
  return {model,answer:String(median),answerUnit:gmMinutes,
    prompt:boundary?gmText('Estimate the median wait in minutes from the cumulative frequency polygon. A passenger says this must be the exact median. Do you agree? Give a reason.',
      '從累積頻數多邊形估計輪候時間的中位數（分鐘）。有乘客說這一定是準確的中位數。你同意嗎？解釋原因。'):gmText('Use the straight segments of the cumulative frequency polygon to estimate the median wait in minutes. Show the halfway level and how you read the time. Do not round.',
      '用累積頻數多邊形的直線段估計輪候時間的中位數（分鐘）。寫出總頻數的一半，並說明讀數方法。答案毋須捨入。'),
    hint:gmText('Start at half the total frequency on the vertical axis. Move across to the polygon, then down to the time axis.','從縱軸上總頻數一半的位置水平移至多邊形，再垂直向下讀取時間。'),
    solution:boundary?gmText(`Half the total is ${n} ÷ 2 = ${n/2}. The polygon reaches this level at the class boundary t = ${median}. The median estimate is ${median} minutes. The two central waits are unknown, so their exact average could differ.`,
      `總頻數的一半是 ${n} ÷ 2 = ${n/2}。多邊形在組界 t = ${median} 處達到這個數值，故估計中位數是 ${median} 分鐘。中間兩個輪候時間未知，兩者的實際平均值可能不同。`):
      gmText(`Half of ${n} is ${n/2}. At ${left} minutes the cumulative frequency is ${c[i]}. We need ${above} more out of ${counts[i]} in this class. On the straight line the estimate is ${calc} minutes. The actual waits need not be evenly spread.`,
        `${n} 的一半是 ${n/2}。在 ${left} 分鐘處，累積頻數是 ${c[i]}。在該組的 ${counts[i]} 人中還要計入 ${above} 人。沿直線估計得 ${calc} 分鐘。實際輪候時間未必在組內均勻分佈。`),
    reasonRubric:boundary?gmText('Read the time at half the total and assess the claim about the original waits.','從總頻數一半的位置讀取時間，並評論有關原始數據的說法。'):gmText('Identify the halfway level and show how it gives the estimated time.','指出總頻數的一半，並列出求估計時間的步驟。')};
}
function gmRecover(pick){
  const start=pick([0,1,3,5,10]),width=pick([4,6,8,10]),a=pick([5,6,7,8,9]),b=pick([4,6,8,10]),c=pick([1,2,3,4]);
  const model={kind:'recover',start,width,counts:[a,b,c,null]},median=start+1.5*width,half=a+b/2;
  return {model,answer:String(a-c),answerUnit:gmText('passengers','人'),
    prompt:gmText(`Joining cumulative frequencies at class boundaries with straight lines gives a median estimate of ${median} minutes. How many passengers are in the last class? Explain how you found the total.`,
      `把各組界的累積頻數以直線連接，估計中位數為 ${median} 分鐘。最後一組有多少名乘客？解釋你如何求出總人數。`),
    hint:gmText('Where does the given time lie between the two boundaries? Use the same fraction of the class frequency.','已知時間在兩個組界之間的甚麼位置？取該組頻數的相同比例。'),
    solution:gmText(`${median} is halfway from ${start+width} to ${start+2*width}. The line gives a cumulative frequency of ${a} + ${b} ÷ 2 = ${half}. This is half the total, so there are ${2*half} passengers. The last class has ${2*half} − (${a} + ${b} + ${c}) = ${a-c} passengers.`,
      `${median} 是 ${start+width} 和 ${start+2*width} 的中點。沿直線可得累積頻數為 ${a} + ${b} ÷ 2 = ${half}，即總頻數的一半。共有 ${2*half} 人，最後一組有 ${2*half} − (${a} + ${b} + ${c}) = ${a-c} 人。`),
    reasonRubric:gmText('Connect the position in the interval to half the total frequency.','說明該數值在組內的位置與總頻數一半的關係。')};
}

function gmExpression(pick){
  const marks=[pick([50,54,60,64,68]),pick([72,76,80,84,90])],weights=pick([[1,3],[2,3],[3,2],[4,1],[2,5],[5,3]]);
  const [x,y]=marks,[a,b]=weights,n=a+b,correct=`(${a} × ${x} + ${b} × ${y})`;
  return {model:{kind:'expression',marks,weights},answer:'weighted',
    options:[gmOption('simple',`(${x} + ${y}) ÷ 2`),gmOption('weighted',`${correct} ÷ ${n}`),
      gmOption('two',`${correct} ÷ 2`),gmOption('swap',`(${b} × ${x} + ${a} × ${y}) ÷ ${n}`)],
    prompt:gmText('Each component is marked out of 100. Which calculation gives the weighted mean mark? Explain what the divisor counts.',
      '每個項目的滿分均為 100 分。哪個算式可計出加權平均分？解釋除數代表甚麼。'),
    hint:gmText('Imagine repeating each mark as many times as its weight. How many entries would you have?','想像把每個分數按權數重複列出。列出的分數共有多少個？'),
    solution:gmText(`Count ${x} with weight ${a} and ${y} with weight ${b}. Their weighted total is ${gmDot(marks,weights)}. The total weight is ${a} + ${b} = ${n}, so the calculation is ${correct} ÷ ${n}.`,
      `取 ${a} 個 ${x} 和 ${b} 個 ${y}，總和為 ${gmDot(marks,weights)}。除數是分數的總個數 ${a} + ${b} = ${n}，故算式為 ${correct} ÷ ${n}。`),
    reasonRubric:gmText('Match each mark with its own weight and interpret the divisor.','把每個分數配上相應權數，並解釋除數的意思。')};
}
function gmDirection(before,after){
  return after>before?'higher':after<before?'lower':'same';
}
const gmDirections=()=>[gmOption('higher','Higher','較高'),gmOption('lower','Lower','較低'),gmOption('same','The same','相同')];
function gmReweight(pick){
  const marks=[pick([52,60,64,68]),pick([74,82,88,94])],weights=pick([[1,2],[2,1],[2,3],[3,2],[1,4]]);
  const [a,b]=weights,k=pick([2,3,4]),next=pick([[a*k,b*k],[a*k,b],[a,b*k],[a+1,b+1]]);
  const [c,d]=next,n=a+b,m=c+d,answer=gmDirection(b*m,d*n);
  const sign={higher:'>',lower:'<',same:'='}[answer],result=gmDirections().find(o=>o.id===answer).label;
  return {model:{kind:'weights',marks,weights,next},answer,options:gmDirections(),
    prompt:gmText('The marks stay fixed. Compared with plan A, is the weighted mean in plan B higher, lower or the same? Justify your prediction using the shares of the weights.',
      '兩項分數不變。與方案 A 相比，方案 B 的加權平均分較高、較低還是相同？用權數所佔的比例說明你的預測。'),
    hint:gmText('Compare the fraction of the total weight given to the higher mark in each plan.','比較兩個方案中較高分數的權數各佔總權數的幾分之幾。'),
    solution:gmText(`The higher mark, ${marks[1]}, has share ${b}/${n} in A and ${d}/${m} in B. Since ${d}/${m} ${sign} ${b}/${n}, plan B’s mean is ${result.en.toLowerCase()}. Only the relative weights matter.`,
      `較高的分數 ${marks[1]} 在 A 和 B 所佔的比例分別為 ${b}/${n} 及 ${d}/${m}。因為 ${d}/${m} ${sign} ${b}/${n}，所以 B 的加權平均分與 A 相比${result.zh}。關鍵是兩個權數的比例。`),
    reasonRubric:gmText('Compare the shares of the same component in both plans.','比較同一項目在兩個方案中所佔的比例。')};
}
function gmGroups(pick){
  const lower=pick([5,7,8,10,12]),higher=lower+pick([2,4,6,8]),n=pick([6,8,10,12]);
  const means=pick([[lower,higher],[higher,lower]]),sizes=[n,n+pick([-4,-2,0,0,2,4])];
  const answer=sizes[0]===sizes[1]?'equal':sizes[0]>sizes[1]?'A':'B';
  const why=answer==='equal'?gmText('Both groups have the same size. The combined mean is exactly halfway between their two means.',
    '兩組人數相同，總平均數正好是兩組平均數的中點。'):
    gmText(`Group ${answer} has more pupils. Its mean has more weight, so the combined mean lies closer to that group’s mean.`,
      `${answer} 組人數較多，該組平均數的權數較大，所以總平均數較接近該組的平均數。`);
  return {model:{kind:'groups',means,sizes},answer,
    options:[gmOption('A','Closer to group A’s mean','較接近 A 組的平均數'),gmOption('B','Closer to group B’s mean','較接近 B 組的平均數'),
      gmOption('equal','Equally close to both','與兩者的距離相等')],
    prompt:gmText('Everyone submits one reading time. Where does the mean for all pupils lie relative to the two group means? Explain without calculating it.',
      '每人交一項閱讀時間記錄。全體學生的平均閱讀時間較接近哪一組的平均數，還是與兩者距離相等？不用計算，解釋你的判斷。'),
    hint:gmText('When every pupil counts once, what fixes the weight of each group mean?','每人只計一次，甚麼決定了各組平均數的權數？'),
    solution:gmText(`The weights are the numbers of pupils, ${sizes[0]} and ${sizes[1]}. ${why.en}`,`權數是兩組的人數，分別為 ${sizes[0]} 和 ${sizes[1]}。${why.zh}`),
    reasonRubric:gmText('Connect the two group sizes to the position of the combined mean.','以兩組人數說明總平均數的位置。')};
}
function gmReport(pick){
  const marks=[pick([62,66,69,74]),pick([78,82,85,89]),pick([72,76,88,95])];
  const weights=pick([[20,30,50],[15,25,60],[40,25,35],[30,50,20],[25,45,30]]);
  const result=gmDot(marks,weights)/100;
  const calc=marks.map((x,i)=>x+' × '+weights[i]+'%').join(' + ')+' = '+result;
  return {model:{kind:'report',marks,weights},answer:String(result),answerUnit:gmMarks,
    prompt:gmText('Find the overall mark out of 100 for this report card. Show the contribution of each component. Do not round.',
      '求這份成績表的總評分數（滿分 100 分）。列出各項所佔的分數，答案毋須捨入。'),
    hint:gmText('Write each percentage as a fraction of 100. Do the three fractions add to one?','把每個百分數寫成分母為 100 的分數。三個分數的和是否等於 1？'),
    solution:gmText(`The weights add to 100%. The three contributions give ${calc} marks. Each percentage already includes division by 100.`,
      `各權數合共 100%。三項所佔分數相加得 ${calc} 分。每個百分數已包含除以 100 的步驟。`),
    reasonRubric:gmText('Show three matching products and use each percentage only once.','列出三個相應的乘積，每個百分數只使用一次。')};
}
function gmCombine(pick){
  const a=pick([3,4,5,6,7,8,12,14,15]),sizes=[a,20-a],means=[pick([4,6,7,8]),pick([9,10,12,13,15])];
  const totals=means.map((x,i)=>x*sizes[i]),total=gmSum(totals),n=gmSum(sizes);
  const working=means.map((x,i)=>`${sizes[i]} × ${x} = ${totals[i]}`);
  return {model:{kind:'passengers',means,sizes},answer:String(total/n),answerUnit:gmMinutes,
    prompt:gmText('The two bus stops recorded different passengers. Both means are exact. Find the mean wait for all passengers in minutes without rounding. Explain why the simple mean of the two means would be wrong.',
      '兩個巴士站記錄的是不同乘客，兩個平均數都是準確值。求所有乘客的平均輪候時間（分鐘），答案毋須捨入。解釋為何不能把兩個平均數相加再除以 2。'),
    hint:gmText('Recover the total minutes at each stop first.','先還原各站的總輪候時間。'),
    solution:gmText(`The totals are ${working.join(' and ')} minutes. Divide ${total} minutes by ${n} passengers to get ${total/n} minutes. The two means differ and the stops have unequal numbers of passengers, so equal weights give a different result.`,
      `兩站的總輪候時間分別是 ${working.join(' 和 ')} 分鐘。用 ${total} 分鐘除以 ${n} 人，得 ${total/n} 分鐘。兩站的平均數不同，乘客人數也不同，給予相同權數會得出不同結果。`),
    reasonRubric:gmText('Use passenger counts to recover the totals and justify the choice of weights.','用乘客人數還原總和，並解釋所選的權數。')};
}
function gmSelection(pick){
  const target=pick([70,72,75,78,80]),weights=pick([[2,3],[3,2],[1,3],[3,4]]),[a,b]=weights;
  const written=target-pick([4,5,7,8,9,11]),needed=target*(a+b)-written*a,answer=Math.ceil(needed/b);
  const model={kind:'selection',written,weights,target};
  const check=`${a} × ${written} + ${b} × ${answer} = ${a*written+b*answer}`;
  return {model,answer:String(answer),answerUnit:gmMarks,
    prompt:gmText(`A fictional college requires a weighted mean of at least ${target}. Both tests are out of 100 and the college uses the unrounded mean. Find the lowest whole-number interview mark that qualifies. Show why one mark less fails.`,
      `某虛構學院規定加權平均分最少為 ${target} 分。兩項滿分各為 100 分，計算平均分時不作捨入。面試最少須得多少整數分才達標？說明為何少 1 分便不達標。`),
    hint:gmText('Multiply the target mean by the total weight. What weighted total must the interview supply?','把目標平均分乘以總權數。面試需提供多少加權分數？'),
    solution:gmText(`The total must reach ${target} × ${a+b} = ${target*(a+b)}. After the written test we still need ${target*(a+b)} − ${a*written} = ${needed}. The least whole mark at or above ${needed}/${b} is ${answer}. Check ${check}. With ${answer-1} the total is ${a*written+b*(answer-1)}, below the target.`,
      `加權總分須達 ${target} × ${a+b} = ${target*(a+b)}。扣除筆試後尚欠 ${target*(a+b)} − ${a*written} = ${needed}。不小於 ${needed}/${b} 的最小整數是 ${answer}。驗算得 ${check}。若面試得 ${answer-1} 分，總分只有 ${a*written+b*(answer-1)}，未達標。`),
    reasonRubric:gmText('Check the weighted totals at the proposed minimum and one mark below.','驗算所求最低分及少 1 分時的加權總分。')};
}
const gmTasks=[gmMean,gmMode,gmSamples,p=>gmMedian(p,false),p=>gmMedian(p,true),gmRecover,
  gmExpression,gmReweight,gmGroups,gmReport,gmCombine,gmSelection];

export function generateGrouped(id,seed,version=1){
  const i=groupedFamilies.findIndex(f=>f.id===id),family=groupedFamilies[i];
  if(!family||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Grouped data question version unavailable.');
  const rand=seededRandom(id+':'+seed),pick=values=>values[Math.floor(rand()*values.length)];
  const q=gmTasks[i](pick),contract={type:family.contract,answer:q.answer};
  if(q.options)for(let j=q.options.length-1;j>0;j--){
    const k=Math.floor(rand()*(j+1));
    [q.options[j],q.options[k]]=[q.options[k],q.options[j]];
  }
  if(family.contract==='number')contract.form='number-literal';
  return {id,seed,version,objective:family.objective,classification:family.classification,resourceState:'author-draft',contract,
    manualReason:true,marks:2,lines:5,math:'',diagram:{type:'grouped-means'},exposureKey:id+':'+JSON.stringify(q.model),...q};
}

// Feedback points out a specific misconception without giving the requested result.
export function groupedFeedback(q,input){
  const m=q.model;
  if(q.diagram?.type!=='grouped-means')return null;
  const v=Number(input);
  if(m.kind==='mean'&&v===m.start+m.width*m.counts.length/2)
    return gmText('That treats every class as equally full. Multiply each midpoint by its own frequency.','這樣假設各組人數相同。把每個組中點乘以該組的頻數。');
  if(m.kind==='mode'&&groupedSummary(m).modes.length>1)
    return gmText('Look for another class with the same highest count.','再找找看，有沒有另一組同樣達到最高頻數？');
  if(['median','boundary'].includes(m.kind)&&v===gmSum(m.counts)/2)
    return gmText('That is a count on the vertical axis. Read a time on the horizontal axis.','這是縱軸上的人數。請在橫軸上讀取時間。');
  if(m.kind==='expression'&&input==='swap')
    return gmText('The divisor fits. Check which weight belongs to each component.','除數正確。請核對每個項目所配的權數。');
  if(m.kind==='expression'&&input==='two')
    return gmText('There are two components. Does each count just once?','項目有兩個。是否每項都只計一次？');
  if(m.kind==='passengers'&&v===gmSum(m.means)/2)
    return gmText('That gives each stop the same weight. Each passenger should count once.','這個算法給兩站相同的權數。每位乘客應各計一次。');
  if(m.kind==='selection'&&v===Number(q.answer)-1)
    return gmText('Substitute your mark without rounding. Does the total actually reach the target?','代入你所得的分數，不要捨入。加權總分真的達到要求嗎？');
  return q.hint;
}
