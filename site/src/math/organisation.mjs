import {seededRandom} from './fixtures.mjs';

export const dataText = (en, zh) => ({en, zh});

export const organisationFamilies = [
  ['OD01',1,'choice','Decide what a variable can measure or count','辨別量度或點算所得的數據'],
  ['OD02',2,'frequency-table','Build an ungrouped frequency table','製作不分組頻數分佈表'],
  ['OD03',2,'number','Recover a missing frequency','找出遺漏的頻數'],
  ['OD04',3,'choice','Place a value in its class','判斷數值所屬的組別'],
  ['OD05',3,'frequency-table','Group a list of observations','把原始數據分組'],
  ['OD06',3,'choice','Check whether each observation has one class','檢查每項數據是否恰好屬於一組'],
  ['OD07',3,'frequency-table','Combine neighbouring classes','合併相鄰組別'],
  ['OD08',3,'choice','Choose a grouping for a question','按問題選用分組方式']
].map(([id,objective,contract,en,zh])=>({
  id, topic:'js-28', objective:`JS-28-${objective}`, title:dataText(en,zh),
  contract, classification:'foundation', state:'implemented-author-draft', version:1
}));

// Store measurements as integer tenths throughout classification and counting.
export const organisationContexts = {
  books: {scale:1, start:[0,1,2], label:dataText('Books borrowed per pupil','每名學生借閱的書本數目'), symbol:'b'},
  pages: {scale:1, start:[0,2,4], label:dataText('Pages read by each pupil at lunch','每名學生在午膳時段閱讀的頁數'), symbol:'p'},
  wait: {scale:10, start:[30,50,80], label:dataText('Canteen waiting time (min), recorded to 0.1 min','飯堂輪候時間（分鐘），記錄至 0.1 分鐘'), symbol:'t'},
  flight: {scale:10, start:[40,60,80], label:dataText('Paper-plane flight distance (m), recorded to 0.1 m','紙飛機的飛行距離（米），記錄至 0.1 米'), symbol:'d'}
};

const odScenarios = [
  ['bus','discrete','The number of pupils who get on a school bus at one stop.','在某一站登上校巴的學生人數。','Each pupil contributes one to the count. Between two consecutive whole counts there is no possible count.','每名學生計作一人，兩個相鄰整數之間沒有其他可能的人數。'],
  ['pages','discrete','The number of complete pages printed in one job.','一次列印工作所印出的完整頁數。','One complete page is the counting unit, so only whole numbers of pages are possible.','以完整的一頁作點算單位，頁數只可取整數。'],
  ['points','discrete','The score in a quiz that awards points only in steps of half a point.','某小測的得分，每半分為一級。','The allowed scores are separated by half a point. A score such as 2.25 cannot occur under this rule.','得分每次相差半分，按這規則不會出現 2.25 分。'],
  ['tokens','discrete','The total value of a collection of 50-cent tokens.','若干枚面值五毫的代幣的總值。','Adding a token increases the total by exactly 50 cents. Its possible values are separated by fixed steps.','每加一枚代幣，總值就增加五毫。可能的總值按固定間隔遞增。'],
  ['time','continuous','The time taken for a bus journey, even when the time is recorded to the nearest minute.','一程巴士車程所需的時間，即使只記錄至最接近的一分鐘。','The journey can take any duration within an interval. Rounding changes the record’s precision.','車程可為一個區間內的任意時長，取近似值只會改變記錄的精確程度。'],
  ['ribbon','continuous','The length of a ribbon before its length is rounded to the nearest centimetre.','把長度記錄至最接近的厘米前，一段絲帶的實際長度。','Intermediate lengths are possible between any two different lengths, even if the ruler displays whole centimetres.','任何兩個不同的長度之間都有其他可能的長度，即使尺上只標有整厘米。'],
  ['water','continuous','The volume of water poured into a jug, measured in millilitres.','倒入水壺的水量，以毫升量度。','The water level can vary continuously. A jug’s scale limits the precision of the reading.','水量可以連續變化，壺上的刻度只會限制讀數的精確程度。'],
  ['mass','continuous','The mass of a schoolbag, recorded to the nearest 0.1 kg.','書包的質量，記錄至最接近的 0.1 公斤。','The actual mass can lie between two adjacent scale readings.','實際質量可以介乎兩個相鄰的刻度讀數之間。']
];

function odOption(id,en,zh) { return {id,label:dataText(en,zh)}; }

function odShuffle(items,random) {
  for (let i=items.length-1;i>0;i--) {
    const j=Math.floor(random()*(i+1));
    [items[i],items[j]]=[items[j],items[i]];
  }
  return items;
}

export function dataValue(context,ticks) {
  return context.scale===10 ? (ticks/10).toFixed(1) : String(ticks);
}

export function dataRowLabel(context,row,exact=false) {
  const left=dataValue(context,row.lo);
  if (exact) return left;
  if (context.scale===1) return row.hi-row.lo===1 ? left : `${left}–${dataValue(context,row.hi-1)}`;
  return `${left} ≤ ${context.symbol} < ${dataValue(context,row.hi)}`;
}

export function dataClasses(start,width,count) {
  return Array.from({length:count},(_,i)=>({lo:start+i*width,hi:start+(i+1)*width}));
}

export function dataFrequencies(values,rows) {
  return rows.map(({lo,hi})=>values.filter(value=>value>=lo&&value<hi).length);
}

const odSum = values => values.reduce((sum,value)=>sum+value,0);
const odSignature = values => values.slice().sort((a,b)=>a-b).join('.');

function odTypeTask(int) {
  const [scenario,answer,en,zh,why,reason]=odScenarios[int(odScenarios.length)];
  return {model:{scenario},answer,exposureKey:'OD-type:'+scenario,
    options:[odOption('discrete','Discrete data','離散數據'),odOption('continuous','Continuous data','連續數據')],
    prompt:dataText(`Classify the underlying variable. ${en}`,`判斷以下變量屬於哪類數據。${zh}`),
    hint:dataText('Think about which values are possible before the result is written down.','想想未把結果記錄下來之前，這個量可以有哪些取值。'),
    solution:dataText(`${answer==='discrete'?'Discrete':'Continuous'}. ${why}`,`${answer==='discrete'?'離散':'連續'}數據。${reason}`),
    reasonRubric:dataText('Describe the steps between possible values, or explain why intermediate values are possible.','說明可能取值之間的間隔，或解釋為何可以取兩個數值之間的其他值。')};
}

function odValueTask(id,int,pick,random) {
  const context=pick(Object.keys(organisationContexts)), meta=organisationContexts[context];
  const start=pick(meta.start), size=4+int(2);
  const rows=dataClasses(start,1,size);
  const counts=rows.map(()=>1+int(4));
  const values=odShuffle(rows.flatMap((r,i)=>Array(counts[i]).fill(r.lo)),random);
  const model={context,rows,values}, n=values.length;
  const common={model,diagram:{type:'organisation-data'},exposureKey:`${id}:${context}:${odSignature(values)}`};
  if (id==='OD02') {
    return {...common, counts,
      prompt:dataText('Complete the ungrouped frequency table for these example records. Give one frequency for each recorded value.','根據這組示例記錄，完成不分組頻數分佈表。填上每個記錄值的頻數。'),
      hint:dataText('Take one raw reading at a time. Make one tally in the row bearing that exact value.','逐項查看原始記錄，每項都在相同數值的一行劃一筆。'),
      solution:dataText(`In increasing value order the frequencies are ${counts.join(', ')}. They add to ${n}, the number of observations.`,`按記錄值由小至大排列，各行頻數為 ${counts.join('、')}，合共 ${n}，與記錄總數相同。`),
      reasonRubric:dataText('Explain how you kept repeated values together and checked the total against the raw list.','說明如何把相同數值歸入同一行，並按原始記錄核對總數。')};
  }
  model.missing=int(rows.length);
  const shown=counts.filter((_,i)=>i!==model.missing), label=dataRowLabel(meta,rows[model.missing],true);
  return {...common,answer:String(counts[model.missing]),exposureKey:common.exposureKey+':'+model.missing,
    prompt:dataText(`The table summarises ${n} example observations. How many have the recorded value ${label}?`,`表內共有 ${n} 項示例記錄。有多少項的記錄值是 ${label}？`),
    hint:dataText('Add the frequencies that are shown. What is left of the total?','把已知頻數相加，再看看與總數相差多少。'),
    solution:dataText(`The visible rows total ${shown.join(' + ')} = ${odSum(shown)}. The missing frequency is ${n} − ${odSum(shown)} = ${counts[model.missing]}.`,`已知各行合共 ${shown.join(' + ')} = ${odSum(shown)}，所以遺漏的頻數是 ${n} − ${odSum(shown)} = ${counts[model.missing]}。`),
    reasonRubric:dataText('Show how the known frequencies and the missing row account for all observations.','說明已知各行和遺漏的一行如何合成總數。')};
}

function odGroupedRecords(model,int,random,allowEmpty) {
  const {rows}=model;
  const empty=allowEmpty && int(3)===0 ? 1+int(rows.length-2) : -1;
  const values=[];
  rows.forEach(({lo,hi},i)=>{
    if (i===empty) return;
    const count=1+int(4);
    for(let k=0;k<count;k++) values.push(lo+int(hi-lo));
  });
  // Include the lowest mark, an internal boundary and the highest recorded tick.
  values.push(rows[0].lo,rows[rows.length-1].lo,rows[rows.length-1].hi-1);
  return odShuffle(values,random);
}

function odBoundary(model,int,pick) {
  const {rows}=model, context=organisationContexts[model.context], boundary=1+int(rows.length-1);
  const offset=pick([-1,0,0,1]), value=rows[boundary].lo+offset;
  const index=rows.findIndex(r=>r.lo<=value&&value<r.hi);
  const label=dataRowLabel(context,rows[index]), reading=dataValue(context,value);
  const options=rows.map((r,i)=>{const name=dataRowLabel(context,r);return odOption('row-'+i,name,name);});
  const convention=context.scale===1?dataText('Both whole-number endpoints of a displayed range are included.','每組兩端的整數都包括在該組內。'):
    dataText('The lower boundary is included and the upper boundary is excluded. A reading on a shared boundary starts the next class.','每組包括下界，不包括上界。在兩組交界的讀數屬於下一組。');
  return {model:{...model,value},answer:'row-'+index,options,exposureKey:`OD-boundary:${model.context}:${rows.map(r=>r.lo)}:${value}`,
    prompt:dataText(`${context.label.en}. Which class contains the recorded value ${reading}?`,`${context.label.zh}。記錄值 ${reading} 屬於哪一組？`),
    hint:convention,solution:dataText(`${reading} belongs in ${label}. ${convention.en}`,`${reading} 屬於 ${label} 這一組。${convention.zh}`),
    reasonRubric:dataText('Compare the observation with the endpoints of its class.','比較這項記錄與該組兩端的數值。')};
}

function odGroupedTable(model,values) {
  const meta=organisationContexts[model.context], counts=dataFrequencies(values,model.rows);
  return {model:{...model,values},diagram:{type:'organisation-data'},counts,
    exposureKey:`OD-grouped:${model.context}:${model.rows[0].hi}:${odSignature(values)}`,
    prompt:dataText('Put these example observations into the displayed classes. Enter every frequency, including zero for an empty class.','把這些示例記錄分配到所列組別，填上各組頻數。沒有記錄的組別填零。'),
    hint:meta.scale===1?dataText('Both displayed endpoints count. Cross off each observation once as you assign it.','每組兩端的整數都屬於該組。每分配一項記錄就把它劃去。'):
      dataText('A value exactly equal to a lower boundary starts that class. Check each reading against both limits.','剛好等於下界的數值屬於該組。檢查每項讀數是否符合上下界的條件。'),
    solution:dataText(`Read the classes in table order. Their frequencies are ${counts.join(', ')}. The total ${odSum(counts)} accounts for every observation.`,`按表內的組別次序，頻數為 ${counts.join('、')}，合共 ${odSum(counts)}，每項記錄都計算了一次。`),
    reasonRubric:dataText('Explain one boundary decision and how you checked that each record was counted once.','舉一個臨界數值說明它應歸入哪一組，並說明如何核對每項記錄只計一次。')};
}

function odAudit(model,values,pick,random) {
  const {rows}=model, meta=organisationContexts[model.context], witness=rows[1].lo;
  const fault=pick(['valid','overlap','gap','maximum']);
  const proposed=rows.map(r=>({...r}));
  if (fault==='overlap') proposed[0].hi++;
  if (fault==='gap') proposed[1].lo++;
  if (fault==='maximum') proposed.at(-1).hi--;
  const records=odShuffle([...values,witness],random);
  const boundary=dataValue(meta,witness), maximum=dataValue(meta,Math.max(...records));
  const why={
    valid:meta.scale===1
      ?dataText('The classes cover consecutive whole numbers from the lowest count to the highest. Each observation belongs to exactly one row.','各組連續涵蓋由最小至最大記錄值之間的所有整數，每項記錄都恰好屬於一行。')
      :dataText('Each class includes its lower limit. Where one class ends, the next begins. The smallest and largest readings are covered, so each observation has exactly one place.','每組都包括其下界，相鄰組別首尾銜接。最小和最大的讀數均在組別範圍內，每項記錄都恰好屬於一組。'),
    overlap:dataText(`The recorded value ${boundary} fits both of the first two classes. Counting both rows would count that observation twice.`,`記錄值 ${boundary} 同時屬於首兩組，若兩組都計算它，就會重複計數。`),
    gap:dataText(`The recorded value ${boundary} falls between the first two classes and fits neither one.`,`記錄值 ${boundary} 落在首兩組之間的空隙，兩組都不包括它。`),
    maximum:dataText(`The highest recorded value, ${maximum}, is outside the last class. The table cannot account for all observations.`,`最大的記錄值 ${maximum} 超出最後一組，因此這個分組方式未能涵蓋所有記錄。`)
  };
  return {model:{context:model.context,rows:proposed,values:records},diagram:{type:'organisation-data'},answer:fault,
    exposureKey:`OD-audit:${model.context}:${fault}:${proposed.map(r=>r.lo+'-'+r.hi)}:${odSignature(records)}`,
    options:[odOption('valid','Every observation fits exactly one class.','每項記錄都恰好屬於一組。'),odOption('overlap','An observation fits two classes.','有一項記錄同時屬於兩組。'),odOption('gap','An observation falls in a gap between classes.','有一項記錄落在相鄰組別之間的空隙。'),odOption('maximum','The highest observation is outside all classes.','最大的一項記錄不屬於任何一組。')],
    prompt:dataText('A pupil proposes these classes for the example records. What happens when the observations are assigned?','一名學生建議用以下組別整理這些示例記錄。把記錄分組時，會出現哪種情況？'),
    hint:dataText('Test the lowest and highest observations, then check the records at the join between the first and second classes.','先檢查最小和最大的記錄，再檢查首兩組交界附近的數值。'),
    solution:why[fault],reasonRubric:dataText('Use the class limits and actual observations to justify your decision.','利用組別界限及實際記錄值說明判斷。')};
}

function odRegroup(id,model,values,int,pick) {
  const rows=model.rows, meta=organisationContexts[model.context], start=rows[0].lo, width=rows[0].hi-start;
  const wideRows=dataClasses(start,2*width,rows.length/2), fine=dataFrequencies(values,rows), wide=dataFrequencies(values,wideRows);
  const fields={model:{...model,values,wideRows},diagram:{type:'organisation-data'},exposureKey:`${id}:${model.context}:${start}:${width}:${fine}`};
  if(id==='OD07') {
    const sums=wide.map((v,i)=>`${fine[2*i]} + ${fine[2*i+1]} = ${v}`);
    return {...fields,counts:wide,
      prompt:dataText('Use the completed table to fill the wider classes. Each new class joins two neighbouring rows.','利用已完成的頻數分佈表，填上較闊組別的頻數。每個新組別合併了相鄰的兩行。'),
      hint:dataText('Match the limits first. Add only the rows lying wholly inside the new class.','先對照組別界限，只把完整落在新組別內的各行頻數相加。'),
      solution:dataText(`Add neighbouring frequencies. ${sums.join(', ')}. The total stays at ${values.length}.`,`把相鄰各組的頻數相加。${sums.join('，')}。總頻數仍是 ${values.length}。`),
      reasonRubric:dataText('Name a pair of classes that were joined and check the total before and after regrouping.','指出其中兩個被合併的組別，再核對合併前後的總頻數。')};
  }
  const answer=pick(['both','narrow','neither']);
  const boundaryIndex=answer==='both'?pick([2,4]):pick([1,3,5]);
  const target=rows[boundaryIndex].lo+(answer==='neither'?Math.max(1,Math.floor(width/2)):0);
  const reading=dataValue(meta,target), count=values.filter(v=>v<target).length;
  fields.model.threshold=target; fields.exposureKey+=':'+target;
  const why={
    both:dataText(`In both tables a new class starts at ${reading}. Add the rows below it in either table to get ${count}.`,`兩個表都有一組由 ${reading} 開始。把界線以下各行的頻數相加，均得 ${count}。`),
    narrow:dataText(`Only the narrower table has a class starting at ${reading}. The rows below it total ${count}. The wider class straddles the cut-off.`,`只有組別較窄的表有一組由 ${reading} 開始，該組之前各行的頻數合共 ${count}。較闊的一組橫跨這個分界值。`),
    neither:dataText(`In both tables ${reading} falls inside an occupied class. Neither table says how many observations in that class lie below the cut-off.`,`在兩表中，${reading} 都落在一個頻數大於零的組別內。兩表都沒有列明該組內有多少項小於分界值。`)
  };
  return {...fields,answer,options:[odOption('both','Either table on its own','兩個表各自都可以'),odOption('narrow','Only the table with narrower classes','只有組別較窄的表可以'),odOption('wide','Only the table with wider classes','只有組別較闊的表可以'),odOption('neither','Neither table on its own','兩個表各自都不能')],
    prompt:dataText(`Two tables group the same example observations. Which table, used on its own, gives the exact number of recorded values below ${reading}?`,`兩表以不同組距整理同一批示例記錄。單看哪個表便可確定小於 ${reading} 的記錄項數？`),
    hint:dataText('Can you take whole rows up to the cut-off? A row crossing the cut-off may hide how its observations are divided.','能否只靠完整組別計至分界值？橫跨分界值的一行可能無法顯示組內數據如何分佈。'),
    solution:why[answer],reasonRubric:dataText('Explain whether the cut-off separates whole classes or splits an occupied class.','說明分界值是否把完整的組別分開，還是位於有記錄的組別之內。')};
}

export function generateOrganisation(id,seed,version=1) {
  const family=organisationFamilies.find(f=>f.id===id);
  if (!family || version!==1 || typeof seed!=='string' || seed.length>80) throw Error('Data organisation family or version unavailable.');
  const random=seededRandom(id+':'+seed), int=limit=>Math.floor(random()*limit), pick=list=>list[int(list.length)];
  let fields;
  if (id==='OD01') fields=odTypeTask(int);
  else if (id==='OD02'||id==='OD03') fields=odValueTask(id,int,pick,random);
  else {
    const context=pick(Object.keys(organisationContexts)), meta=organisationContexts[context];
    const width=meta.scale===1?pick([2,3,4]):pick([5,10,20]);
    const model={context,rows:dataClasses(pick(meta.start),width,id==='OD07'||id==='OD08'?6:4)};
    if (id==='OD04') fields=odBoundary(model,int,pick);
    else {
      const values=odGroupedRecords(model,int,random,id==='OD05'||id==='OD07');
      if(id==='OD05') fields=odGroupedTable(model,values);
      else if(id==='OD06') fields=odAudit(model,values,pick,random);
      else fields=odRegroup(id,model,values,int,pick);
    }
  }
  if(fields.options) odShuffle(fields.options,random);
  const {counts,...question}=fields;
  const answer=counts?JSON.stringify(counts.map(String)):question.answer;
  const contract=counts?{type:'frequency-table',counts}:{type:family.contract,answer};
  if(family.contract==='number') contract.form='number-literal';
  return {id,seed,version,objective:family.objective,classification:'foundation',resourceState:'author-draft',
    math:'',manualReason:true,marks:counts?3:2,lines:2,...question,answer,contract};
}

export function frequencyDraft(raw,size) {
  if (!raw) return Array(size).fill('');
  try {
    const values=JSON.parse(raw);
    return Array.isArray(values)&&values.length===size&&values.every(v=>typeof v==='string'&&v.length<=5)?values:null;
  } catch { return null; }
}

function odInteger(text) {
  const digits=text.trim().replace(/[０-９]/gu,c=>String(c.charCodeAt(0)-0xff10));
  return /^\d{1,5}$/.test(digits)?Number(digits):null;
}

export function markFrequencyTable(contract,raw,lang='en') {
  const cells=frequencyDraft(raw,contract.counts.length);
  if (cells?.every(s=>!s.trim())) return {status:'empty',message:dataText('Enter the frequency in each row.','請在各行填上頻數。')[lang]};
  if (!cells || cells.some(s=>odInteger(s)===null)) return {status:'invalid',message:dataText('Use a nonnegative whole number in every row. Enter 0 for an empty class.','每行請填上一個非負整數。沒有記錄的組別填 0。')[lang]};
  return {status:cells.every((v,i)=>odInteger(v)===contract.counts[i])?'correct':'incorrect'};
}

export function organisationFeedback(q,input) {
  if (!q.id.startsWith('OD')) return null;
  if (q.contract.type==='frequency-table') {
    const cells=frequencyDraft(input,q.contract.counts.length);
    if (cells && cells.every(v=>odInteger(v)!==null)) {
      const numbers=cells.map(odInteger), total=odSum(numbers);
      if (total!==q.model.values.length) return dataText(`Your frequencies add to ${total}. Check them against the ${q.model.values.length} observations.`,`你填的頻數合共 ${total}。請與 ${q.model.values.length} 項記錄核對。`);
      const wrong=numbers.findIndex((v,i)=>v!==q.contract.counts[i]);
      if (wrong>=0) {
        const row=(q.id==='OD07'?q.model.wideRows:q.model.rows)[wrong];
        const label=dataRowLabel(organisationContexts[q.model.context],row,q.id==='OD02');
        return dataText(`The total agrees. Recheck the row for ${label} and which observations belong there.`,`總頻數相符。再核對 ${label} 這一行及哪些記錄屬於它。`);
      }
    }
  }
  return q.hint;
}
