import {Q,scalar} from './exact.mjs';
import {seededRandom} from './fixtures.mjs';
import {estimationDecimal,estimationRound} from './estimation.mjs';
import {dataText} from './organisation.mjs';

export const measurementFamilies=[
  ['ME01',1,'choice','Which values could give this reading?','哪些數值可能產生這個讀數？'],
  ['ME02',1,'number','Find the actual discrepancy in a simulation','求模擬量度的實際差距'],
  ['ME03',2,'number','Find the maximum absolute error','求最大絕對誤差'],
  ['ME04',2,'number','Express the error relative to the reading','以相對誤差表示量度的準確度'],
  ['ME05',2,'number','Express the error as a percentage','把誤差表示為百分數'],
  ['ME06',3,'choice','Compare the precision of two readings','比較兩個讀數的相對準確度'],
  ['ME07',3,'number','Recover a limit from the percentage error','由百分誤差求實際值的界限'],
  ['ME08',3,'number','Bound the area of a rectangular panel','求長方形板面積的界限'],
  ['ME09',4,'number','Estimate one object from a batch','由一批相同物件估算單件的量'],
  ['ME10',4,'manual','Design a measurement and test the estimate','設計量度方法並檢驗估算']
].map(([id,objective,contract,en,zh])=>({id,topic:'js-15',objective:`JS-15-${objective}`,contract,
  classification:objective===4?'enrichment':'foundation',title:dataText(en,zh),state:'implemented-author-draft',version:1}));

// Lengths, masses and volumes in the model are integers in thousandths of the named unit.
export function meFormat(numerator,denominator=1000){
  const q=new Q(numerator,denominator);
  if(q.d===1n)return q.toString();
  const scale=1000000n;
  if(scale%q.d)return q.toString();
  return estimationDecimal(Number(q.n*(scale/q.d)),6).replace(/0+$/,'');
}

export const meUnits={cm:dataText('cm','厘米'),g:dataText('g','克'),mL:dataText('mL','毫升'),mm:dataText('mm','毫米'),area:dataText('cm²','平方厘米')};

export function meReading(m){
  return m.step<1000?estimationDecimal(m.reading/100,1):meFormat(m.reading);
}

export function meBounds(m){
  const half=m.step/2;
  return {half,low:m.reading-half,high:m.reading+half};
}

function meScale(pick,unit,counts){
  const step=pick([100,500,1000,2000,5000,10000]);
  return {unit:unit||pick(['cm','g','mL']),step,reading:step*pick(counts||[7,9,12,16,20,24,30,40,50,60])};
}

export function meRange(m,variable='x'){
  const {low,high}=meBounds(m);
  return `${meFormat(low)} ≤ ${variable} < ${meFormat(high)}`;
}

const meOpt=(id,en,zh)=>({id,label:dataText(en,zh)});
const meRoundHint=dataText('Find the halfway point on each side. An exact tie rounds to the higher mark.','找出讀數兩旁的中點。剛好在中點時，取較大的刻度值。');
const meRatioHint=dataText('Halve the spacing of the graduations. Divide that amount by the measured value, using the same unit for both.','先把刻度間距除以 2，再除以量度所得的值，兩者須用相同單位。');

function mePossible(pick){
  const m=meScale(pick),{low,high}=meBounds(m),u=meUnits[m.unit];
  const left=pick([true,false]),inside=left?low:m.reading+m.step/4;
  const values=[inside,high,low-m.step/4,high+m.step/4];
  return {model:{kind:'reading',scale:m},variant:inside,answer:String(inside),
    options:values.map(v=>meOpt(String(v),`${meFormat(v)} ${u.en}`,`${meFormat(v)} ${u.zh}`)),
    prompt:dataText('The instrument rounds to its nearest mark, with halfway values rounded up. Which actual value could give the reading shown?', '量度工具把數值取至最接近的刻度，剛好在中點時向上取。哪個實際值可能得出圖中的讀數？'),
    hint:meRoundHint,solution:dataText(`In ${u.en}, ${meRange(m)}. The lower midpoint rounds up to ${meReading(m)}. The upper midpoint rounds up to the next mark. Only ${meFormat(inside)} ${u.en} fits.`,`以${u.zh}計，${meRange(m)}。下方中點向上取至 ${meReading(m)}，上方中點向上取至下一個刻度。選項中只有 ${meFormat(inside)} ${u.zh}符合條件。`),
    reasonRubric:dataText('Give both limits and say which midpoint belongs to this reading.','列出上限和下限，並說明哪個中點屬於此讀數。')};
}

function meDiscrepancy(pick){
  const m=meScale(pick),offset=pick([-5,-3,-1,0,2,4])*m.step/10,actual=m.reading+offset;
  const u=meUnits[m.unit],answer=meFormat(Math.abs(offset));
  return {model:{kind:'reference',scale:m,actual},answer,answerUnit:u,
    prompt:dataText('A simulation reveals the actual value after the instrument takes a reading. What is the absolute error?','模擬器在讀數後顯示實際值。這次量度的絕對誤差是多少？'),
    hint:dataText('Find the distance between the two values. A distance can be zero.','求兩個數值之間的距離，距離可以是零。'),
    solution:dataText(`The distance between ${meReading(m)} and ${meFormat(actual)} is ${answer} ${u.en}. This is the discrepancy in this particular reading.`,`讀數 ${meReading(m)} 和實際值 ${meFormat(actual)} 相距 ${answer} ${u.zh}。這就是這一次量度的絕對誤差。`),
    reasonRubric:dataText('Use the two supplied values and express their distance in the measurement unit.','用題目提供的兩個數值求距離，並寫出量度單位。')};
}

function meErrorSize(pick,id){
  const m=meScale(pick),{low,high,half}=meBounds(m),u=meUnits[m.unit],h=meFormat(half),reading=meReading(m);
  const fromRange=id==='ME03'&&pick([false,true]),ratio=meFormat(half,m.reading);
  const evidence=dataText(`The graduation spacing is ${meFormat(m.step)} ${u.en}, so the maximum absolute error is ${h} ${u.en}.`,`刻度間距為 ${meFormat(m.step)} ${u.zh}，最大絕對誤差為 ${h} ${u.zh}。`);
  const common={model:{kind:fromRange?'limits':'reading',scale:m}};
  if(id==='ME03')return {...common,answer:h,answerUnit:u,
    prompt:dataText('Find the maximum absolute error of this rounded reading.','求這個捨入讀數的最大絕對誤差。'),
    hint:fromRange?dataText('Find the distance from the reported value to either limit.','求讀數與上限或下限之間的距離。'):meRoundHint,
    solution:fromRange?dataText(`The limits are ${meFormat(low)} and ${meFormat(high)} ${u.en}. Each is ${h} ${u.en} from the reading ${reading} ${u.en}.`,`上、下限分別是 ${meFormat(high)} 和 ${meFormat(low)} ${u.zh}，與讀數 ${reading} ${u.zh} 均相距 ${h} ${u.zh}。`):evidence,
    reasonRubric:dataText('Relate the error bound to half a division or to the distance from the reading to either limit.','以半個刻度間距，或讀數至界限的距離，解釋誤差的界限。')};
  const percent=id==='ME05',answer=percent?meFormat(100*half,m.reading):ratio;
  return {...common,answer,...(percent?{answerUnit:dataText('%','%')}:{}),
    prompt:percent?dataText('Find the percentage error for the precision of this reading. Give an exact value in percent.','求這個讀數的百分誤差，寫出準確的百分數。'):
      dataText('Find the relative error for the precision of this reading. Give an exact fraction or decimal.','求這個讀數的相對誤差，以準確的分數或小數作答。'),
    hint:meRatioHint,
    solution:dataText(`${evidence.en} Dividing by the reading gives ${h} ÷ ${reading} = ${ratio}.${percent?` As a percentage this is (${ratio}) × 100% = ${answer}%.`: ' The units cancel.'}`,`${evidence.zh}再除以讀數，得 ${h} ÷ ${reading} = ${ratio}。${percent?`化為百分數是 (${ratio}) × 100% = ${answer}%。`:'相除後單位相消。'}`),
    reasonRubric:dataText('Use the measured value as the denominator and distinguish the ratio from its percentage form.','以量度值作分母，並分清比值和百分數的寫法。')};
}

function meCompare(pick){
  const k=pick([10,16,20,30,40]),j=k*pick([0.5,1,2]),a=meScale(pick,'cm',[k]),b=meScale(pick,'cm',[j]);
  const answer=k===j?'equal':k>j?'a':'b',rA=meFormat(1,2*k),rB=meFormat(1,2*j);
  const conclusion={a:dataText('A has the smaller relative error.','A 的相對誤差較小。'),b:dataText('B has the smaller relative error.','B 的相對誤差較小。'),equal:dataText('The relative errors are equal.','兩者的相對誤差相等。')};
  return {model:{kind:'comparison',a,b},answer,options:[meOpt('a','Reading A','讀數 A'),meOpt('b','Reading B','讀數 B'),meOpt('equal','They are equally precise in relative terms.','兩者的相對準確度相同。')],
    prompt:dataText('Which length measurement has the smaller relative error, or are the relative errors equal?','哪個長度讀數的相對誤差較小，還是兩者相等？'),
    hint:meRatioHint,solution:dataText(`For A, ${meFormat(a.step/2)} ÷ ${meReading(a)} = ${rA}. For B, ${meFormat(b.step/2)} ÷ ${meReading(b)} = ${rB}. ${conclusion[answer].en}`,`A 的相對誤差為 ${meFormat(a.step/2)} ÷ ${meReading(a)} = ${rA}。B 的相對誤差為 ${meFormat(b.step/2)} ÷ ${meReading(b)} = ${rB}。${conclusion[answer].zh}`),
    reasonRubric:dataText('Calculate both ratios in matching units and compare their sizes.','用相同單位求出兩個比值，再比較大小。')};
}

function meLimit(pick){
  const m=meScale(pick,null,[10,20,25,40,50,100]),{half,low,high}=meBounds(m),upper=pick([true,false]);
  const percent=meFormat(100*half,m.reading),u=meUnits[m.unit],answer=meFormat(upper?high:low);
  return {model:{kind:'accuracy',scale:m,percent,upper},answer,answerUnit:u,
    prompt:dataText(`The reading was rounded to the nearest mark, with ties rounded up. Use its percentage error to find the ${upper?'upper':'lower'} limit of the actual value.`,`讀數取至最接近的刻度，中點向上取。利用百分誤差求實際值的${upper?'上':'下'}限。`),
    hint:dataText('Multiply the reading by the percentage written as a fraction. How far is the requested limit from the reading?','把百分數化為分數，再乘以讀數。所求的界限與讀數相距多少？'),
    solution:dataText(`The maximum absolute error is ${meReading(m)} × (${percent}/100) = ${meFormat(half)} ${u.en}. Thus ${meRange(m)} in ${u.en}. The ${upper?'upper':'lower'} limit is ${answer} ${u.en}.`,`最大絕對誤差為 ${meReading(m)} × (${percent}/100) = ${meFormat(half)} ${u.zh}。以${u.zh}計，${meRange(m)}，故${upper?'上':'下'}限為 ${answer} ${u.zh}。`),
    reasonRubric:dataText('Recover the absolute error from the percentage before adding or subtracting it.','先利用百分誤差求最大絕對誤差，再加上或減去此值。')};
}

function meArea(pick){
  const sides=[meScale(pick,'cm',[16,20,24,30,36]),meScale(pick,'cm',[6,8,10,12])];
  const [length,width]=sides.sort((a,b)=>b.reading-a.reading),upper=pick([false,true]);
  const a=meBounds(length),b=meBounds(width),low=meFormat(a.low*b.low,1000000),high=meFormat(a.high*b.high,1000000);
  return {model:{kind:'rectangle',length,width,upper},answer:upper?high:low,answerUnit:meUnits.area,
    prompt:dataText(`Each side of a rectangular panel was rounded as shown. Find the ${upper?'upper':'lower'} limit of its area in square centimetres.`,`長方形板的兩邊按圖中所示的方法捨入。求面積的${upper?'上':'下'}限，以平方厘米作答。`),
    hint:dataText('Work out both length limits and both width limits. With positive sides, which two limits give the requested area bound?','先求長和闊各自的上下限。兩邊均為正數，應取哪兩個界限來求所需的面積界限？'),
    solution:dataText(`In cm, ${meRange(length,'L')} and ${meRange(width,'W')}. The lower area limit is ${meFormat(a.low)} × ${meFormat(b.low)} = ${low} cm². The upper limit is ${meFormat(a.high)} × ${meFormat(b.high)} = ${high} cm². Thus ${low} ≤ A < ${high} in cm².`,`以厘米計，${meRange(length,'L')}，${meRange(width,'W')}。面積下限為 ${meFormat(a.low)} × ${meFormat(b.low)} = ${low} 平方厘米，上限為 ${meFormat(a.high)} × ${meFormat(b.high)} = ${high} 平方厘米。因此以平方厘米計，${low} ≤ A < ${high}。`),
    reasonRubric:dataText('Bound each side and multiply the matching endpoints. Give the area in square units.','先求兩邊的界限，再把相應的端點相乘，並寫出面積單位。')};
}

const meBatchContexts={
  card:{unit:'mm',object:dataText('sheets of card','硬卡紙'),quantity:dataText('thickness','厚度'),range:[600,1200]},
  disc:{unit:'g',object:dataText('counters','棋子'),quantity:dataText('mass','質量'),range:[2000,5000]}
};

function meBatch(pick,id){
  const context=pick(['card','disc']),c=meBatchContexts[context],n=pick([10,20,25,50]),u=meUnits[c.unit];
  const plausible=id==='ME09'||pick([true,false]);
  const perItem=plausible?pick(context==='card'?[700,800,900,1050]:[2500,3100,3800,4400]):pick(context==='card'?[3000,4000]:[9000,10000]);
  const total=estimationRound(n*perItem,1000)/1000;
  const estimate=meFormat(total,n),bound=meFormat(1,2*n),lo=meFormat(c.range[0]),hi=meFormat(c.range[1]);
  const calc=dataText(`Divide the rounded total by the count. The estimate for one item is ${total} ÷ ${n} = ${estimate} ${u.en}. The half-division allowance per item is 0.5 ÷ ${n} = ${bound} ${u.en}.`,`把總讀數除以件數，每件的${c.quantity.zh}估算為 ${total} ÷ ${n} = ${estimate} ${u.zh}。把半個刻度間距分攤至每件，每件的誤差界限為 0.5 ÷ ${n} = ${bound} ${u.zh}。`);
  if(id==='ME09')return {model:{kind:'batch',context,n,total},answer:estimate,answerUnit:u,
    prompt:dataText(`Use the batch reading to estimate the ${c.quantity.en} of one ${context==='card'?'sheet':'counter'}.`,`利用整批的讀數，估算${context==='card'?'一張硬卡紙的厚度':'一個棋子的質量'}。`),
    hint:dataText('All the objects share the total equally. Keep the unit when dividing by their count.','相同的物件平均分攤總量。把總量除以件數時，保留單位。'),
    solution:calc,reasonRubric:dataText('Use the count of equal items and explain why measuring them together reduces the rounding allowance per item.','指出相同物件的件數，並解釋一起量度如何減少每件分攤的捨入誤差。')};
  const procedure=context==='card'?dataText('Line up equal sheets without gaps or compression and read the stack edge-on.','把相同的硬卡紙疊齊，避免空隙及擠壓，從側面平視讀數。'):
    dataText('Zero the balance with the empty tray, then weigh equal counters together.','把空盤放在磅上歸零，再把相同的棋子一起稱量。');
  const inRange=total*1000>=c.range[0]*n&&total*1000<=c.range[1]*n;
  const verdict=inRange?dataText('The estimate is within the reference interval.','估算在參考範圍內。'):
    dataText('The estimate falls outside the reference interval. Recheck the count, setup and unit before using it.','估算超出參考範圍。採用結果前，應重新核對件數、量度方法和單位。');
  return {model:{kind:'design',context,n,total,reference:[...c.range]},answer:'',prompt:dataText(`Plan how to estimate the ${c.quantity.en} of one of these ${c.object.en} using an instrument with divisions of 1 ${u.en}. A trial gives the record below. Check it against the reference range and explain what you would repeat.`,`你只有刻度間距為 1 ${u.zh} 的工具。試設計方法估算${context==='card'?'一張硬卡紙的厚度':'一個棋子的質量'}。利用下列試測記錄，對照參考範圍，說明你會怎樣覆核。`),
    hint:dataText('Choose how many equal items to measure together, explain your setup, and check the implied value for one item.','選擇一起量度的相同物件數目，說明量度方法，再檢查每件物件的估算。'),
    solution:dataText(`One possible plan is to use ${n} items. ${procedure.en} ${calc.en} The reference range is ${lo}–${hi} ${u.en}. ${verdict.en} Repeat with a fresh counted batch and compare.`,`例如可用 ${n} 件。${procedure.zh}${calc.zh}參考範圍是 ${lo} 至 ${hi} ${u.zh}。${verdict.zh}另取一批，重新點算和量度，再比較結果。`),
    reasonRubric:dataText('Review the choice of batch, equal-item assumption, method, numerical estimate, comparison with the reference range and a practical repeat check. Other justified plans can earn full credit.','評閱選取的件數、物件相同的假設、量度方法、估算、與參考範圍的比較及實際覆核方法。其他有理據的方案也可得全分。')};
}

const meTasks={
  ME01:mePossible, ME02:meDiscrepancy, ME03:meErrorSize, ME04:meErrorSize, ME05:meErrorSize,
  ME06:meCompare, ME07:meLimit, ME08:meArea, ME09:meBatch, ME10:meBatch
};

export function generateMeasurement(id,seed,version=1){
  const family=measurementFamilies.find(f=>f.id===id);
  if(!family||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Measurement question version unavailable.');
  const random=seededRandom(id+':'+seed),pick=items=>items[Math.floor(random()*items.length)];
  const {variant,...q}=meTasks[id](pick,id);
  if(q.options)for(let i=q.options.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[q.options[i],q.options[j]]=[q.options[j],q.options[i]];}
  const contract={type:family.contract};
  if(contract.type!=='manual')contract.answer=q.answer;
  if(contract.type==='number')contract.form='number-literal';
  if(id==='ME05')contract.unit='percent';
  return {id,seed,version,objective:family.objective,classification:family.classification,resourceState:'author-draft',contract,
    manualReason:true,marks:id==='ME10'?4:2,lines:id==='ME10'?5:2,math:'',diagram:{type:'measurement'},
    exposureKey:id+':'+JSON.stringify([q.model,variant??null]),...q};
}

export function measurementFeedback(q,input){
  if(!q.id.startsWith('ME'))return null;
  if(q.id==='ME03'||q.id==='ME04'||q.id==='ME05'){
    let value;try{value=scalar(String(input).replace(/[%％]$/,'').trim());}catch{return q.hint;}
    const m=q.model.scale;
    if(q.id==='ME03'&&value.eq(new Q(m.step,1000)))return dataText('That is one full division. How far is the midpoint from the reading?','這是一整個刻度間距。中點與讀數相距多少？');
    if(q.id==='ME05'&&value.eq(new Q(m.step,2*m.reading)))return dataText('You have the relative error. How do you express that ratio as a percentage?','這是相對誤差。怎樣把這個比值化為百分數？');
  }
  return q.hint;
}
