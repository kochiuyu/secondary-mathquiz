import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';
import {centralMeasures,centralModeText} from './central-tendency.mjs';

const dcRows=[
 ['Correct a batch of readings','修正整組讀數'],['Shift the middle pair','平移中間兩項'],['Shift tied modes','平移並列眾數'],['Recover a common correction','求共同修正值'],
 ['Change the unit of length','轉換長度單位'],['Scale a median','把中位數按比例放大'],['Test for a new mode','檢查有沒有新眾數'],['Recover a multiplier','求共同倍數'],
 ['Reverse the order','反轉次序'],['Reflect two modes','反轉兩個眾數'],['What if the multiplier is zero?','乘數為零時會怎樣？'],['Check a partial change','檢驗只改一項的情況']
];
export const changesFamilies=dcRows.map(([en,zh],i)=>({
 id:'DC'+String(i+1).padStart(2,'0'),topic:'js-30',objective:'JS-30-5',classification:'non-foundation',
 contract:[2,6,9].includes(i)?'mode-list':i>=10?'manual':'number',
 title:dataText(en,zh),state:'implemented-author-draft',version:1
}));
export function changedValues({values,factor,shift,firstOnly}){
 return values.map((v,i)=>firstOnly&&i>0?v:v*factor+shift);
}
export function generateChanges(id,seed,version=1){
 const i=changesFamilies.findIndex(f=>f.id===id),f=changesFamilies[i],kind=i+1,t=dataText;
 if(!f||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Data change version unavailable.');
 const rand=seededRandom(id+':'+seed),pick=arr=>arr[Math.floor(rand()*arr.length)];
 const base=pick([1,2,3,4,5,6,7,8,9,10,11,12]),gap=pick([1,2,3,4]);
 const offsets=[3,10].includes(kind)?[0,1,1,3,3,4]:[7,11].includes(kind)?[0,1,3,5,6]:[2,6,9].includes(kind)?[0,1,1,4,5,7]:[0,1,1,3,5];
 const values=offsets.map(n=>base+n*gap);
 for(let j=values.length-1;j>0;j--){const k=Math.floor(rand()*(j+1));[values[j],values[k]]=[values[k],values[j]];}
 const shift=kind===12?pick([5,10,15,20]):kind<=4?pick([-7,-5,-3,-2,2,3,5,7]):0;
 const factor=kind===5?100:kind===11?0:kind>=9&&kind<=10?pick([-1,-2,-3,-4]):kind>=6&&kind<=8?pick([2,3,4,5]):1;
 const model={kind,values,factor,shift,firstOnly:kind===12};
 const before=centralMeasures(values),after=centralMeasures(changedValues(model));
 const change=shift?(shift>0?'+ ':'− ')+Math.abs(shift):'× ('+factor+')';
 const operation=shift?t('Apply '+change+' to every reading. ','每個讀數都作 '+change+' 的運算。'):t('Multiply every value by '+factor+'. ','每項都乘以 '+factor+'。');
 let prompt,solution,hint,answer;
 const meanHint=t('Track the total, then divide by the unchanged count.','先看總和的變化，再除以不變的項數。');
 const medHint=t('Order the list and average its two middle values.','先排序，再求中間兩項的平均數。');
 const modeHint=t('Count how many times each distinct value occurs.','數出各個不同數值出現的次數。');
 let reasonRubric=t('Show the original measure and explain how it changes.','寫出原來的度量並解釋其變化。');
 if(kind===1||kind===5){
  answer=after.mean;
  prompt=kind===1?t(operation.en+'Find the corrected mean.',operation.zh+'求修正後的平均數。'):t('The lengths are in metres. Find their mean in centimetres.','各長度以米為單位。求以厘米為單位的平均長度。');
  hint=meanHint;
  const calc=before.sum+' ÷ 5 = '+before.mean+'. '+before.mean+' '+change+' = '+answer;
  solution=kind===1?t('All five readings shift equally. '+calc+'.','五個讀數同樣平移。'+calc+'。'):t('Each metre gives 100 cm. '+calc+' cm.','每米等於 100 厘米。'+calc+' 厘米。');
 }else if([2,6,9].includes(kind)){
  answer=after.median;
  prompt=t(operation.en+'Find the new median.',operation.zh+'求新的中位數。');
  hint=medHint;
  const calc='('+before.sorted[2]+' + '+before.sorted[3]+') ÷ 2 = '+before.median+'. '+before.median+' '+change+' = '+answer+'.';
  solution=t((factor<0?'The order reverses. The two middle items swap places. ':'The middle pair stays in order. ')+calc,(factor<0?'次序反轉，中間兩項互換位置。':'中間兩項的次序不變。')+calc);
 }else if(f.contract==='mode-list'){
  answer=after.modes.length?after.modes.join(', '):'none';
  prompt=t(operation.en+'List all new modes, or write “no mode”.',operation.zh+'列出所有新眾數，若沒有則寫「沒有眾數」。');
  hint=modeHint;
  solution=kind===7?t('All five original values are different. The nonzero factor keeps them distinct. There is no mode.','原來五項各不相同。乘以非零常數後仍各不相同，所以沒有眾數。'):t('Both '+centralModeText(before.modes,'en')+' occur twice. Frequencies stay the same. New modes are '+centralModeText(after.modes,'en')+'.','原來的眾數為 '+centralModeText(before.modes,'zh')+'，各出現兩次。頻數不變，新眾數為 '+centralModeText(after.modes,'zh')+'。');
 }else if(kind===4||kind===8){
  const add=kind===4;
  answer=String(add?shift:factor);
  prompt=add?t('Add c to every value. The new mean is '+after.mean+'. Find c.','每項都加上 c，新平均數為 '+after.mean+'。求 c。'):t('Multiply every value by k. The new mean is '+after.mean+'. Find k.','每項都乘以 k，新平均數為 '+after.mean+'。求 k。');
  hint=meanHint;
  const calc=before.sum+' ÷ 5 = '+before.mean+'. '+(add?'c = ':'k = ')+after.mean+(add?' − ':' ÷ ')+before.mean+' = '+answer+'.';
  solution=t('Compare the two means. '+calc,'比較兩個平均數。'+calc);
 }else if(kind===11){
  prompt=t('Multiply every value by 0. Give the new mean, median and mode. Explain why a mode appears.','每項都乘以 0。寫出新的平均數、中位數和眾數，解釋為何出現眾數。');
  hint=modeHint;
  solution=t('All five distinct values become 0. The total and middle value are 0. The value 0 now occurs five times, so the mean, median and sole mode are all 0.','原來五項各異，現全變成 0。總和與中間一項均為 0，而 0 出現五次，所以平均數、中位數及唯一眾數均為 0。');
  reasonRubric=t('Give all three measures and compare the frequencies before and after.','列出三個度量，並比較運算前後的頻數。');
 }else{
  prompt=t('Add '+shift+' to the first entry only. A pupil says the mean rises by '+shift+'. Evaluate the claim and find the new mean.','只把首項加上 '+shift+'。有同學說平均數增加 '+shift+'。判斷這說法並求新平均數。');
  hint=meanHint;
  const calc=before.mean+' + '+shift+' ÷ 5 = '+after.mean+'.';
  solution=t('False. The total increases only once. '+calc,'不正確。總和只增加一次。'+calc);
  reasonRubric=t('Compare the change in total with the change in mean.','比較總和及平均數的變化。');
 }
 const contract=f.contract==='mode-list'?{type:f.contract,modes:after.modes}:f.contract==='manual'?{type:'manual'}:{type:'number',answer,form:'number-literal'};
 const exposureKey=id+':'+JSON.stringify([model.firstOnly?values:before.sorted,factor,shift]);
 return {id,seed,version,objective:f.objective,classification:f.classification,resourceState:'author-draft',
  contract,manualReason:true,marks:f.contract==='manual'?3:2,lines:5,math:'',diagram:{type:'changes-figure'},
  model,exposureKey,prompt,hint,solution,reasonRubric,...(answer===undefined?{}:{answer}),...(kind===5?{answerUnit:t('cm','厘米')}:{})};
}
export function changesFeedback(q,input){
 if(q.diagram?.type!=='changes-figure')return null;
 if(q.model.kind===9&&Number(input)===-Number(q.answer))return dataText('The order reverses, but keep the negative multiplier.','次序反轉，計算時仍須保留乘數的負號。');
 return q.hint;
}
