import {Q} from './exact.mjs';
import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';
import {pdStemRows} from './presentation.mjs';

export const centralFamilies=[
  ['CT01',2,'number','Share a total equally','把總量平均分配'],
  ['CT02',1,'number','Recover a missing observation from the mean','由平均數求遺漏的記錄'],
  ['CT03',2,'number','Find the middle of an ordered list','找出排列後的中位數'],
  ['CT04',2,'number','Read median positions in a frequency table','從頻數表找出中位數的位置'],
  ['CT05',2,'mode-list','Find all modes of a list','找出一組數據的所有眾數'],
  ['CT06',1,'choice','Interpret a reported modal class','解讀已知的眾數組'],
  ['CT07',4,'choice','Choose a measure for a particular purpose','按用途選擇合適的度量'],
  ['CT08',4,'choice','Check a claim against the observations','用數據查證一項說法'],
  ['CT09',2,'number','Find the mean from displayed records','從圖表讀取記錄並求平均數'],
  ['CT10',1,'median-candidates','Find every possible missing wait','找出所有可能的遺漏輪候時間'],
  ['CT11',4,'mean-counterexample','Build a group with the same mean and a different median','構作平均數相同而中位數不同的另一組數據']
].map(([id,objective,contract,en,zh])=>({id,topic:'js-30',objective:`JS-30-${objective}`,title:dataText(en,zh),
  contract,classification:'foundation',state:'implemented-author-draft',version:1}));

const ctContexts={
  wait:dataText('Example waiting times (minutes)','輪候時間示例（分鐘）'),
  pages:dataText('Pages read by each pupil','每名學生閱讀的頁數'),
  temperature:dataText('Daily temperature changes (°C)','每日氣溫的變化（°C）'),
  books:dataText('Books borrowed by each pupil','每名學生借閱的書本數目'),
  size:dataText('Uniform sizes requested (size numbers)','訂購的校服尺碼（碼數）'),
  stickers:dataText('Stickers on each pupil’s sheet','每名學生的貼紙數目')
};

const ctTotal=values=>values.reduce((sum,n)=>sum+n,0);

function ctRatio(sum,count){
  const q=new Q(sum,count);
  return 100n%q.d===0n?String(Number(q.n)/Number(q.d)):q.toString();
}

export function centralMeasures(values){
  if(!values.length)throw Error('At least one observation is required.');
  const sorted=[...values].sort((a,b)=>a-b),n=values.length,counts=new Map();
  for(const v of sorted)counts.set(v,(counts.get(v)||0)+1);
  const rows=[...counts].map(([value,count])=>({value,count}));
  const highest=Math.max(...counts.values());
  const modes=highest===1?[]:rows.filter(row=>row.count===highest).map(row=>row.value);
  const left=Math.floor((n-1)/2),right=Math.floor(n/2),sum=ctTotal(sorted);
  return {sorted,rows,modes,sum,mean:ctRatio(sum,n),median:ctRatio(sorted[left]+sorted[right],2),
    ranks:left===right?[left+1]:[left+1,right+1]};
}

export function centralModeText(values,lang){
  return values.length?values.join(lang==='zh'?'、':', '):(lang==='zh'?'沒有眾數':'No mode');
}

const ctOption=(id,en,zh)=>({id,label:dataText(en,zh)});
const ctRaw=(context,values)=>({kind:'raw',caption:ctContexts[context],values});
const ctTable=(context,rows)=>({kind:'values',caption:ctContexts[context],rows});
const ctSortedKey=values=>[...values].sort((a,b)=>a-b).join(',');
const ctSumText=values=>values.map(v=>v<0?`(${v})`:String(v)).join(' + ');

function ctMean(id,pick,int){
  const context=pick(['wait','pages','temperature']),n=pick([4,5,6,7]),start=context==='temperature'?-4:int(0,10);
  const values=Array.from({length:n},()=>start+int(0,8));
  const stats=centralMeasures(values),sum=ctSumText(values);
  if(id==='CT01')return {model:ctRaw(context,values),answer:stats.mean,
    key:context+':'+ctSortedKey(values),prompt:dataText('What is the mean of these observations? Give an exact answer.','這些記錄的平均數是多少？寫出準確值。'),
    hint:dataText('Count every observation, including any zero, before you divide the total.','先數清所有記錄，零也要計算在項數內，再把總和除以項數。'),
    solution:dataText(`The ${n} observations total ${sum} = ${stats.sum}. An equal share is ${stats.sum} ÷ ${n} = ${stats.mean}.`,`這 ${n} 項記錄的總和為 ${sum} = ${stats.sum}。平均分配後每份為 ${stats.sum} ÷ ${n} = ${stats.mean}。`),
    reasonRubric:dataText('Identify the total and the number of observations used as the divisor.','指出總和及用作除數的記錄項數。')};
  const index=int(0,n-1),hidden=values[index],shown=values.map((v,i)=>i===index?null:v),known=stats.sum-hidden;
  return {model:{...ctRaw(context,shown),givenMean:stats.mean},answer:String(hidden),
    key:context+':'+stats.mean+':'+ctSortedKey(shown.filter(v=>v!==null)),
    prompt:dataText(`These ${n} observations have a mean of ${stats.mean}. What value belongs in the empty space?`,`這 ${n} 項記錄的平均數是 ${stats.mean}。空格內應填哪個數值？`),
    hint:dataText('Use the mean and the number of observations to reconstruct their total.','用平均數和記錄項數還原總和。'),
    solution:dataText(`All ${n} observations together give ${n} × (${stats.mean}) = ${stats.sum}. The visible entries total ${known}, so the missing value is ${stats.sum} − (${known}) = ${hidden}.`,`全部 ${n} 項的總和是 ${n} × (${stats.mean}) = ${stats.sum}。已知各項合共 ${known}，所以遺漏的數值是 ${stats.sum} − (${known}) = ${hidden}。`),
    reasonRubric:dataText('Recover the original total, then account for all the visible entries.','先還原全部記錄的總和，再扣除已知各項的總和。')};
}

function ctMedian(id,pick,int,shuffle){
  const context=pick(['books','wait','temperature']),base=context==='temperature'?-5:int(0,9),step=int(1,3);
  let model,values;
  if(id==='CT03'){
    const offsets=pick([[0,2,2,4,7],[0,1,3,4,6,8],[0,1,3,3,5,8],[0,1,2,4,5,7,9],[0,0,2,5,6,6,7,9]]);
    values=shuffle(offsets.map(v=>base+v*step));
    if(values.every((v,i)=>i===0||values[i-1]<=v))values.reverse();
    model=ctRaw(context,values);
  }else{
    const counts=pick([[2,3,1,4],[1,4,3,1],[1,4,1,2],[1,2,3,2,4]]).slice();
    if(int(0,1))counts.reverse();
    const rows=counts.map((count,i)=>({value:base+i*step,count}));
    model=ctTable(context,rows);
    values=rows.flatMap(row=>Array(row.count).fill(row.value));
  }
  const {sorted,ranks,median}=centralMeasures(values),middle=ranks.map(k=>sorted[k-1]),n=values.length;
  const running=model.rows?.map((_,i)=>ctTotal(model.rows.slice(0,i+1).map(r=>r.count)));
  const locate=id==='CT03'?dataText(`In order the values are ${sorted.join(', ')}.`,`由小至大排列為 ${sorted.join('、')}。`):
    dataText(`The row frequencies add to ${n}. The running counts are ${running.join(', ')}.`,
      `各行頻數合共 ${n}，順序累加各行頻數得到 ${running.join('、')}。`);
  const work=ranks.length===1?dataText(`Position ${ranks[0]} gives the median ${median}.`,`第 ${ranks[0]} 項的數值為 ${median}，就是中位數。`):
    dataText(`Positions ${ranks.join(' and ')} contain ${middle.join(' and ')}. Their mean is (${ctSumText(middle)}) ÷ 2 = ${median}.`,
      `第 ${ranks.join(' 和第 ')} 項的數值分別為 ${middle.join(' 和 ')}。兩數的平均數為 (${ctSumText(middle)}) ÷ 2 = ${median}。`);
  return {model,key:context+':'+ctSortedKey(values),answer:median,
    prompt:id==='CT03'?dataText('Find the median of these observations.','求這些記錄的中位數。'):
      dataText('This ungrouped table lists individual values and their frequencies. What is the median of all the observations?','這個不分組頻數表列出各記錄值及其頻數。所有記錄的中位數是多少？'),
    hint:dataText('Start with the number of observations. Identify the middle position or the two middle positions in order.','先數清記錄項數，再找出排列後中間的一項或兩項。'),
    solution:dataText(locate.en+' '+work.en,locate.zh+work.zh),
    reasonRubric:dataText('State the middle position or positions and show which values occupy them.','指出中間的位置，並說明這些位置的數值。')};
}

function ctModes(pick,int,shuffle){
  const context=pick(['books','pages']),start=int(0,4),step=int(1,3);
  const counts=shuffle(pick([[1,1,1,1],[1,2,1,1,1],[3,1,3,2],[4],[3,1,1,3,3]]).slice());
  const values=shuffle(counts.flatMap((count,i)=>Array(count).fill(start+i*step)));
  const {modes,rows}=centralMeasures(values),highest=Math.max(...counts);
  const result=modes.length?dataText(`The highest frequency is ${highest}. ${modes.join(', ')} ${modes.length===1?'is the only value':'are all the values'} with that frequency.`,`最高頻數為 ${highest}。具有這個頻數的數值有 ${modes.join('、')}。`):
    dataText('Each value occurs once. There is no mode.','每個數值都只出現一次，這組數據沒有眾數。');
  return {model:ctRaw(context,values),key:context+':'+ctSortedKey(values),modes,answer:modes.length?modes.join(', '):'none',
    prompt:dataText('Give every mode of these observations. If every value occurs only once, answer “No mode”.','寫出這組記錄的所有眾數。若每個數值只出現一次，答「沒有眾數」。'),
    hint:dataText('Count the repetitions of each distinct value. Several values may share the highest frequency.','點算每個不同數值出現的次數。最高頻數可以由多個數值並列。'),
    solution:dataText(`The value–frequency pairs are ${rows.map(r=>`${r.value} (${r.count})`).join(', ')}. ${result.en}`,`數值（頻數）分別為 ${rows.map(r=>`${r.value}（${r.count}）`).join('、')}。${result.zh}`),
    reasonRubric:dataText('Compare the frequencies and include every value tied at the highest frequency.','比較各頻數，列齊並列最高頻數的所有數值。')};
}

function ctClasses(int){
  const start=int(0,3)*5,which=int(0,3),counts=Array.from({length:4},()=>int(2,5));
  counts[which]=Math.max(...counts)+int(1,3);
  const rows=counts.map((count,i)=>({lo:start+5*i,hi:start+5*i+4,count}));
  return {kind:'classes',caption:dataText('Example journeys to school (whole minutes)','上學車程示例（整數分鐘）'),rows,reported:which};
}

function ctClassConcept(int){
  const model=ctClasses(int),row=model.rows[model.reported],range=`${row.lo}–${row.hi}`,mid=row.lo+2;
  return {model,key:model.rows.map(r=>`${r.lo}.${r.count}`).join(','),answer:'interval',
    prompt:dataText(`A report identifies ${range} minutes as the modal class. Which statement does this establish?`,`報告指出 ${range} 分鐘是眾數組。由此可確定哪一項說法？`),
    options:[ctOption('interval','This time interval contains more journeys than any other listed interval.','這段時間所包含的車程數目比其他任何一個組別多。'),
      ctOption('exact',`Exactly ${mid} minutes is the most frequent single time.`,`恰好 ${mid} 分鐘是最常見的單一車程時間。`),
      ctOption('median',`The median journey must take exactly ${mid} minutes.`,`車程的中位數必定是 ${mid} 分鐘。`),
      ctOption('same','Every journey in the modal class took exactly the same time.','眾數組內每程所需的時間都完全相同。')],
    hint:dataText('The table counts journeys in intervals. Look at what the report says about individual times within an interval.','表內按區間點算車程。留意報告有否顯示同一區間內各次車程的實際時間。'),
    solution:dataText(`${range} minutes contains ${row.count} journeys, the largest class frequency. The table gives one count for the whole interval. The individual times inside it are unknown.`,`${range} 分鐘這一組有 ${row.count} 程，頻數最高。表中只列出整個組別的頻數，不能確定組內各程的實際時間。`),
    reasonRubric:dataText('Explain what a class frequency counts and which detail is lost when times are grouped.','解釋組頻數所點算的項目，以及分組後無法看到的資料。')};
}

function ctPurpose(pick,int,shuffle){
  const purpose=pick(['mean','median','mode']),base=int(1,6);
  const scenarios={
    mean:{context:'stickers',values:[base,base,base+1,base+2,base+7],prompt:dataText('Pupils pool all their stickers and share them equally. Which measure gives the number each pupil receives?','同學把貼紙放在一起，再平均分配。哪個度量直接表示每人應分得的貼紙數量？'),why:dataText('Pooling preserves the total. Dividing it equally among the same number of pupils is the definition of the mean.','把貼紙集中後，總數不變。把總數除以學生人數，就是平均數的定義。')},
    median:{context:'wait',values:[base,base+1,base+2,base+3,base+27],prompt:dataText('A delay affected one pupil. To describe the middle pupil’s wait after putting the waits in order, which measure should the report use?','其中一名學生遇上延誤。報告要說明按輪候時間排序後，中間那名學生等了多久。應選用哪個度量？'),why:dataText('The median locates the middle pupil in the ordered list. A much longer final wait can pull the mean upwards.','中位數指出排列後中間那名學生的輪候時間。最長的一項特別大時，平均數會被拉高。')},
    mode:{context:'size',values:[base+24,base+24,base+24,base+26,base+28,base+30,base+32],prompt:dataText('The uniform shop wants to stock the single size requested most often. Which measure identifies that size?','校服店想補充最多人訂購的單一尺碼。哪個度量可找出該尺碼？'),why:dataText('The highest frequency identifies the most requested size. That size is the mode.','頻數最高的尺碼最多人訂購，該尺碼就是眾數。')}
  };
  const s=scenarios[purpose],values=shuffle(s.values),stats=centralMeasures(values);
  const result=purpose==='mode'?stats.modes[0]:stats[purpose];
  return {model:ctRaw(s.context,values),key:purpose+':'+ctSortedKey(values),answer:purpose,
    options:[ctOption('mean','Mean','平均數'),ctOption('median','Median','中位數'),ctOption('mode','Mode','眾數')],prompt:s.prompt,
    hint:dataText('Decide whether the question concerns a fair share, an ordered position or the most frequent value.','先判斷問題要找的是平均分配的份量、排列後的位置，還是出現次數最多的數值。'),
    solution:dataText(`${s.why.en} Here it is ${result}.`,`${s.why.zh}這組記錄所得的數值是 ${result}。`),
    reasonRubric:dataText('Connect the stated decision to a defining property of the chosen measure.','用所選度量的一項特點，說明它如何配合題目的用途。')};
}

function ctClaims(pick,int,shuffle){
  const kind=pick(['extreme','middle','popular','class']),supported=!!int(0,1),b=int(2,9);
  let model,claim,evidence;
  if(kind==='extreme'){
    const values=shuffle([b,b+1,b+2,b+3,b+24]),s=centralMeasures(values);
    model=ctRaw('wait',values);
    claim=supported?dataText(`“The middle wait is ${s.median} minutes although the mean is ${s.mean} minutes.”`,`「中間的一項是 ${s.median} 分鐘，平均數則是 ${s.mean} 分鐘。」`):
      dataText(`“A mean of ${s.mean} minutes means at least half of these pupils waited ${s.mean} minutes or longer.”`,`「平均數是 ${s.mean} 分鐘，所以至少一半學生輪候了 ${s.mean} 分鐘或以上。」`);
    evidence=dataText(`In order the waits are ${s.sorted.join(', ')}. The third is ${s.median}. Only one of the five waits reaches the mean of ${s.mean}.`,`順序排列為 ${s.sorted.join('、')}。第 3 項是 ${s.median}。五人中只有一人的輪候時間達到平均數 ${s.mean}。`);
  }else if(kind==='middle'){
    const values=shuffle([b-2,b-1,b,b,b,b+1,b+3]);model=ctRaw('books',values);
    claim=supported?dataText(`“At least half the pupils borrowed ${b} books or fewer.”`,`「至少一半學生借閱了 ${b} 本或以下。」`):
      dataText(`“Because the median is ${b}, exactly half the pupils borrowed fewer than ${b} books.”`,`「中位數是 ${b}，所以恰好一半學生借閱了少於 ${b} 本。」`);
    evidence=dataText(`The fourth of seven entries is ${b}. Two are strictly below it and five are at or below it.`,`七項記錄的第 4 項是 ${b}。有兩項嚴格小於它，有五項小於或等於它。`);
  }else{
    const a=int(3,6),counts=[a,a+1,a],total=3*a+1;
    if(kind==='popular'){
      model=ctTable('size',counts.map((count,i)=>({value:26+b+2*i,count})));
      const chosen=model.rows[1].value;
      claim=supported?dataText(`“Size ${chosen} is the most requested, but it leads each other size by just one request.”`,`「${chosen} 碼最多人訂購，但只比其他每個尺碼多一人。」`):
        dataText(`“Because the mode is size ${chosen}, more than half the pupils requested that size.”`,`「眾數是 ${chosen} 碼，所以過半數學生訂購了這個尺碼。」`);
    }else{
      const start=5*b;model={kind:'classes',caption:dataText('Example journey times (whole minutes)','車程時間示例（整數分鐘）'),reported:1,
        rows:counts.map((count,i)=>({lo:start+5*i,hi:start+5*i+4,count}))};
      const group=`${start+5}–${start+9}`;
      claim=supported?dataText(`“The reported modal class, ${group} minutes, leads by just one journey.”`,`「已知的眾數組 ${group} 分鐘只比其他每組多一程。」`):
        dataText(`“More than half the journeys are in the reported modal class of ${group} minutes.”`,`「超過一半的車程屬於已知的眾數組 ${group} 分鐘。」`);
    }
    evidence=dataText(`The frequencies are ${counts.join(', ')}. The largest is ${a+1} out of ${total}. It leads each other row by one and accounts for less than half the records.`,`各頻數是 ${counts.join('、')}。最高頻數佔 ${total} 項中的 ${a+1} 項，只比其他每行多一項，佔總數少於一半。`);
  }
  return {model,key:kind+':'+(model.values?ctSortedKey(model.values):JSON.stringify(model.rows))+':'+supported,answer:supported?'supported':'unsupported',
    prompt:dataText(`A pupil reports ${claim.en} Do the example records support this claim?`,`一名學生指出${claim.zh}這些示例記錄是否支持這句話？`),
    options:[ctOption('supported','Yes, the records support it.','是，記錄支持這句話。'),ctOption('unsupported','No, the claim goes beyond the records.','否，這句話超出了記錄支持的範圍。')],
    hint:dataText('Test the exact wording against the counts or ordered positions in the records.','按記錄的頻數或排列位置，核對說法中每個數量詞。'),
    solution:dataText((supported?'Yes. ':'No. ')+evidence.en,(supported?'支持。':'不支持。')+evidence.zh),
    reasonRubric:dataText('Quote a count or an ordered position from this sample that tests the claim.','引用這個樣本中的項數或排列位置，指出說法是否成立。')};
}

function ctDisplayedMean(pick,int){
  const scale=pick([1,10]),start=int(0,2),repeat=int(1,8),next=start+pick([1,2]);
  const digits=[10*start,10*start+repeat,10*start+repeat,10*next+int(0,4),10*next+int(5,9),10*(next+1)+int(0,9)];
  if(pick([true,false]))digits.push(10*next+int(1,9));
  digits.sort((a,b)=>a-b);
  const stem=pick([true,false]),caption=dataText('Recorded queue waits (minutes)','輪候時間記錄（分鐘）');
  const format=v=>scale===10?(v/10).toFixed(1):String(v);
  const rows=stem?pdStemRows(digits):centralMeasures(digits).rows.map(r=>({value:format(r.value),count:r.count}));
  const model={kind:stem?'mean-stems':'mean-frequencies',caption,scale,rows};
  const total=ctRatio(ctTotal(digits),scale),n=digits.length,mean=ctRatio(ctTotal(digits),scale*n);
  const sum=stem?digits.map(format).join(' + '):rows.map(r=>`(${r.value} × ${r.count})`).join(' + ');
  return {model,answer:mean,answerUnit:dataText('min','分鐘'),key:JSON.stringify([stem,scale,digits]),
    prompt:dataText('Find the exact mean waiting time for all the pupils in this display. Explain how you counted the pupils.','根據圖表，求所有學生輪候時間的準確平均數，並說明怎樣點算總人數。'),
    hint:stem?dataText('Use the key to read each stem and leaf together. Count one pupil for each leaf, including repeats.','按圖例把幹和葉合起來讀。每片葉代表一名學生，重複的葉也要逐片點算。'):
      dataText('Each frequency tells you how many pupils had that exact wait. Count the wait once per pupil.','每行頻數表示有多少名學生的輪候時間等於該值。每名學生的時間都要計算一次。'),
    solution:dataText(`${stem?'Each leaf represents one pupil.':'Multiply each waiting time by its frequency.'} The ${n} pupils waited ${sum} = ${total} minutes in total. The mean is ${total} ÷ ${n} = ${mean} minutes.`,
      `${stem?'每片葉代表一名學生。':'把各輪候時間乘以相應頻數。'}${n} 名學生的輪候時間合共 ${sum} = ${total} 分鐘。平均數是 ${total} ÷ ${n} = ${mean} 分鐘。`),
    reasonRubric:dataText('Show how the leaves or frequencies give both the total waiting time and the number of pupils.','說明如何從葉或頻數求得輪候時間總和及學生總人數。')};
}

export function ctMedianTrials(known,low,high){
  return Array.from({length:high-low+1},(_,i)=>{
    const value=low+i,ordered=[...known,value].sort((a,b)=>a-b);
    return {value,median:ordered[2]};
  });
}

function ctMissingWait(pick,int,shuffle){
  const left=int(2,8),right=left+int(2,4);
  const values=shuffle([left-int(1,2),left,right,right+int(1,3)]);
  const low=left-int(1,2),high=right+int(1,2),target=pick([left,int(left+1,right-1),right]);
  const matching=ctMedianTrials(values,low,high).filter(t=>t.median===target).map(t=>t.value);
  const join=dataText(matching.join(', '),matching.join('、'));
  const condition=target===left?
    dataText(`Any candidate at or below ${left} leaves ${left} in third place.`,`凡不大於 ${left} 的候選值，都使 ${left} 排在第 3 位。`):
    target===right?dataText(`Any candidate at or above ${right} leaves ${right} in third place.`,`凡不小於 ${right} 的候選值，都使 ${right} 排在第 3 位。`):
    dataText(`Between ${left} and ${right}, the new wait itself is third. Only ${target} gives the required median.`,`在 ${left} 與 ${right} 之間，新增的時間本身就是第 3 項，只有 ${target} 能得出指定的中位數。`);
  return {model:{kind:'missing-wait',caption:dataText('Four recorded waits (minutes)','已記錄的四個輪候時間（分鐘）'),values,low,high,target},
    entryContract:{type:'median-candidates',known:[...values].sort((a,b)=>a-b),low,high,target},answer:matching.join(', '),
    key:JSON.stringify([ctSortedKey(values),low,high,target]),
    prompt:dataText(`Four waits are known. The fifth was one of the candidate times shown. The median of all five was ${target} minutes. List every candidate that could be the missing wait, and explain your choice.`,
      `已知四個輪候時間，第五個是所列候選值之一。五項記錄的中位數是 ${target} 分鐘。列出所有可能的第五個輪候時間，並解釋理由。`),
    hint:dataText('Insert one candidate at a time. Sort all five waits and read the third value. Repeated times occupy separate positions.','每次加入一個候選值，把五項記錄排列後讀取第 3 項。相同的時間各佔一個位置。'),
    solution:dataText(`The four known waits in order are ${[...values].sort((a,b)=>a-b).join(', ')}. ${condition.en} From the given list, keep ${join.en} (minutes).`,
      `四個已知時間依次為 ${[...values].sort((a,b)=>a-b).join('、')} 分鐘。${condition.zh}名單中符合條件的輪候時間為 ${join.zh} 分鐘。`),
    reasonRubric:dataText('Use the third ordered position to account for every candidate you include and exclude.','以排列後的第 3 項說明為何所列候選值全部可行，其他候選值則不可行。')};
}

function ctBuildCounterexample(pick,int,shuffle){
  const count=pick([4,5]),mean=int(3,10),outer=pick([2,3,mean]),inner=int(0,outer-1),high=2*mean;
  const offsets=count===4?[-outer,-inner,inner,outer]:[-outer,-inner,0,inner,outer];
  const values=shuffle(offsets.map(v=>mean+v));
  const sample=(count===4?[-1,-1,0,2]:[-1,-1,-1,1,2]).map(v=>mean+v);
  const stats=centralMeasures(sample),ranks=stats.ranks.map(k=>stats.sorted[k-1]);
  const middle=count===4?dataText(`The two middle values give (${ranks.join(' + ')}) ÷ 2 = ${stats.median} minutes.`,`中間兩項的平均數為 (${ranks.join(' + ')}) ÷ 2 = ${stats.median} 分鐘。`):
    dataText(`The third wait is ${stats.median} minutes.`,`第 3 項是 ${stats.median} 分鐘。`);
  return {model:{kind:'counterexample',caption:dataText('First group’s waits (minutes)','第一組的輪候時間（分鐘）'),values},
    entryContract:{type:'mean-counterexample',count,mean,high},answer:sample.join(', '),key:count+':'+mean,
    prompt:dataText(`The first group’s mean wait is ${mean} minutes. A pupil says any group with that mean must have the same median. Disprove the claim. Give ${count} whole-number waits from 0 to ${high} minutes for a second group. Keep the mean and change the median. Explain how your records do this.`,
      `第一組的平均輪候時間是 ${mean} 分鐘。一名學生認為平均數相同的組別，中位數也一定相同。請舉一個反例。為第二組寫出 ${count} 個介乎 0 至 ${high} 分鐘（包括兩端）的整數輪候時間，使平均數相同而中位數不同，並解釋理由。`),
    hint:dataText(`The second group needs a total of ${count} × ${mean} minutes. Change which values occupy the middle, then balance the total using the other waits.`,`第二組的輪候時間總和須為 ${count} × ${mean} 分鐘。先改變中間位置的數值，再利用其他時間調整總和。`),
    solution:dataText(`One possible second group is ${sample.join(', ')} minutes. Both groups total ${stats.sum} minutes, so both means are ${mean} minutes. The first median is ${mean} minutes. ${middle.en} Other groups can work too.`,
      `第二組的一個可行例子是 ${sample.join('、')} 分鐘。兩組的時間總和都是 ${stats.sum} 分鐘，因此平均數同為 ${mean} 分鐘。第一組的中位數是 ${mean} 分鐘。第二組中，${middle.zh}其他符合條件的組別也可接受。`),
    reasonRubric:dataText('Show how each group gives the same total. Use the middle of each ordered group to explain how their medians differ.','說明兩組各自的總和為何相同。把兩組數據依次排列，利用中間位置解釋中位數為何不同。')};
}

export function generateCentral(id,seed,version=1){
  const family=centralFamilies.find(f=>f.id===id);
  if(!family||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Central tendency question version unavailable.');
  const random=seededRandom(id+':'+seed),int=(lo,hi)=>lo+Math.floor(random()*(hi-lo+1)),pick=items=>items[int(0,items.length-1)];
  const shuffle=items=>{for(let i=items.length-1;i>0;i--){const j=int(0,i);[items[i],items[j]]=[items[j],items[i]];}return items;};
  let task;
  if(id==='CT01'||id==='CT02')task=ctMean(id,pick,int);
  else if(id==='CT03'||id==='CT04')task=ctMedian(id,pick,int,shuffle);
  else if(id==='CT05')task=ctModes(pick,int,shuffle);
  else if(id==='CT06')task=ctClassConcept(int);
  else if(id==='CT07')task=ctPurpose(pick,int,shuffle);
  else if(id==='CT08')task=ctClaims(pick,int,shuffle);
  else if(id==='CT09')task=ctDisplayedMean(pick,int);
  else if(id==='CT10')task=ctMissingWait(pick,int,shuffle);
  else task=ctBuildCounterexample(pick,int,shuffle);
  const {key,modes,entryContract,...q}=task;
  if(q.options)shuffle(q.options);
  const contract=entryContract ?? (family.contract==='mode-list'?{type:'mode-list',modes}:family.contract==='number'?{type:'number',form:'number-literal',answer:q.answer}:{type:'choice',answer:q.answer});
  return {id,seed,version,objective:family.objective,classification:'foundation',resourceState:'author-draft',contract,manualReason:true,
    marks:2,lines:2,math:'',diagram:{type:'central-data'},exposureKey:id+':'+key,...q};
}

function ctIntegerEntries(input,maxEntries){
  const raw=String(input??'').trim();
  if(!raw)return {status:'empty'};
  if(raw.length>100||!/^[\d０-９+＋−－.．,，、;；\s-]+$/u.test(raw))return {status:'invalid'};
  const parts=raw.normalize('NFKC').replace(/−/g,'-').split(/[,;、]/).map(s=>s.trim());
  if(parts.length>maxEntries||parts.some(s=>!/^[+-]?\d{1,4}(?:\.0{1,4})?$/.test(s)))return {status:'invalid'};
  return {values:parts.map(Number)};
}

function ctModeEntry(input){
  const raw=String(input??'').trim();
  if(/^(?:none|no mode|∅|沒有眾數|無眾數|無|沒有)$/iu.test(raw))return {values:[]};
  const entry=ctIntegerEntries(raw,8);
  if(entry.status)return entry;
  const {values}=entry;
  if(new Set(values).size!==values.length)return {status:'duplicate'};
  return {values:values.sort((a,b)=>a-b)};
}

export function markCentralModes(contract,input,lang='en'){
  const entry=ctModeEntry(input);
  if(entry.status){
    const messages={empty:dataText('Enter the mode or choose “No mode”.','請輸入眾數或選「沒有眾數」。'),
      duplicate:dataText('List each mode once.','每個眾數只須列出一次。'),
      invalid:dataText('Separate the recorded whole-number values with commas, or choose “No mode”.','用逗號分隔各個整數記錄值，或選「沒有眾數」。')};
    return {status:entry.status==='empty'?'empty':'invalid',message:messages[entry.status][lang]};
  }
  return {status:contract.modes.length===entry.values.length&&contract.modes.every((v,i)=>v===entry.values[i])?'correct':'incorrect'};
}

export function markCentralWaits(contract,input,lang='en'){
  const z=lang==='zh';
  const reply=(status,en,zh)=>({status,message:z?zh:en});
  const entry=ctIntegerEntries(input,12);
  if(entry.status==='empty')return reply('empty','Enter the waiting times in minutes.','請輸入輪候時間（分鐘）。');
  if(entry.status)return reply('invalid','Enter whole numbers separated by commas.','請輸入整數，並用逗號分隔。');
  const {values}=entry;
  if(contract.type==='median-candidates'){
    const {known,low,high,target}=contract;
    if(new Set(values).size!==values.length)return reply('invalid','List each candidate once.','每個候選值只須列出一次。');
    if(values.some(v=>v<low||v>high))return reply('incorrect','Choose from the displayed candidate times.','請從所列的候選時間中選取。');
    const trials=ctMedianTrials(known,low,high);
    for(const value of values){
      const {median}=trials[value-low];
      if(median!==target)return reply('incorrect',`With ${value} minutes added, the third wait is ${median} minutes. Compare it with the reported median.`,`加入 ${value} 分鐘後，第 3 項為 ${median} 分鐘。請與所報的中位數比較。`);
    }
    if(values.length!==trials.filter(t=>t.median===target).length)return reply('incorrect','Every time you listed works. Try the remaining candidates as well.','你列出的時間都符合條件。請再試其餘候選值。');
    return reply('correct','You found every candidate that gives the reported median.','你找出了所有符合所報中位數的候選值。');
  }
  const {count,mean,high}=contract;
  if(values.length!==count)return reply('invalid',`Enter one wait for each of the ${count} pupils.`,`請為 ${count} 名學生各填一個輪候時間。`);
  if(values.some(v=>v<0||v>high))return reply('incorrect',`Use whole minutes from 0 to ${high} inclusive.`,`請填寫 0 至 ${high} 分鐘（包括兩端）的整數。`);
  const stats=centralMeasures(values);
  if(stats.sum!==count*mean)return reply('incorrect',`Your waits total ${stats.sum} minutes. For a mean of ${mean}, the total needs to be ${count*mean} minutes.`,`你的時間總和是 ${stats.sum} 分鐘。要使平均數為 ${mean}，總和須為 ${count*mean} 分鐘。`);
  if(Number(stats.median)===mean)return reply('incorrect',`Your mean is ${mean} minutes. The median is also ${mean}. Change the middle while keeping the total.`,`你的平均數是 ${mean} 分鐘，中位數也是 ${mean} 分鐘。請在保持總和的同時改變中間的數值。`);
  return reply('correct',`Your group has mean ${mean} minutes and median ${stats.median} minutes. The first group’s median was ${mean} minutes.`,`你這組的平均數是 ${mean} 分鐘，中位數是 ${stats.median} 分鐘。第一組的中位數是 ${mean} 分鐘。`);
}

export function centralFeedback(q,input){
  if(!q.id.startsWith('CT'))return null;
  if(q.id==='CT01'&&Number(input)===ctTotal(q.model.values))return dataText('You have the total. How many observations share it?','這是總和。要把它平均分成多少份？');
  if(q.id==='CT04')return dataText('Each row can represent several observations. Accumulate the frequencies until you reach the middle position or positions.','每一行可代表多項記錄。逐行累加頻數，直至到達中間的位置。');
  if(q.id==='CT05'){
    const {values}=ctModeEntry(input);
    if(values?.length&&values.length<q.contract.modes.length&&values.every(v=>q.contract.modes.includes(v)))return dataText('Each value you entered is a mode. Check for another value with the same highest frequency.','你填的數值都是眾數。再找找有沒有其他數值的頻數並列最高。');
  }
  return q.hint;
}

export function centralAnswerText(q,input,lang){
  if(q.options)return q.options.find(o=>o.id===input)?.label[lang]||'—';
  if(q.contract.type==='mode-list'){
    const entry=ctModeEntry(input);
    if(entry.values)return centralModeText(entry.values,lang);
  }
  return input||'—';
}
