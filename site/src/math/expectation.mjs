import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';

const evRows=[
 ['Average of four cards','四張卡的平均分'],['Weight a repeated prize','重複獎分的權重'],['Recover a missing score','求未知分數'],['Can the mean occur?','能抽中平均分嗎？'],
 ['Net change per draw','每次淨得分'],['Set a fair cost','訂定公平費用'],['Plan a prize budget','估計獎分預算'],['Compare two offers','比較兩個方案']
];
export const expectationFamilies=evRows.map(([en,zh],i)=>({
 id:'EV0'+(i+1),topic:'js-31',objective:i<4?'JS-31-5':'JS-31-6',classification:'non-foundation',
 contract:i===3||i===7?'manual':'number',title:dataText(en,zh),state:'implemented-author-draft',version:1
}));
export function generateExpectation(id,seed,version=1){
 const i=expectationFamilies.findIndex(f=>f.id===id),f=expectationFamilies[i],kind=i+1,t=dataText;
 if(!f||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Expectation version unavailable.');
 const rand=seededRandom(id+':'+seed),roll=n=>Math.floor(rand()*n);
 const a=2+roll(8),b=kind===4?3*a+2+4*roll(4):a+2+roll(16);
 const values=kind===2?[0,a,a,b]:[0,0,a,b],sum=values.reduce((x,y)=>x+y),mean=sum/4;
 const cost=kind===8&&roll(3)===0?b+roll(2):
  kind===5||kind===8?Math.floor(mean)+1+roll(3):0;
 const rounds=kind===7?20*(1+roll(6)):1;
 const model={kind,values,cost,rounds},calc='('+a+(kind===2?' × 2':'')+' + '+b+') ÷ 4 = '+mean;
 const start=t('Draw one of the four cards at random. Each is equally likely. ','隨機抽一張卡，四張卡被抽中的機會相同。');
 let question,answer,solution,hint=t('Give each card weight 1/4, even a zero.','每張卡的權重都是 1/4，包括零分卡。');
 let reasonRubric=t('Show the weights and the weighted sum.','列出權重及加權總和。');
 if(kind<=2){
  question=t('Find the expected score.', '求所得分數的期望值。');
  answer=mean;
  solution=kind===1?t('Zero has probability 2/4. Each other score has probability 1/4. '+calc+'.','零分的概率是 2/4，其餘各分數的概率是 1/4。'+calc+'。'):
   t('Two cards score '+a+', so its weight is 2/4. '+calc+'.','有兩張卡得 '+a+' 分，權重為 2/4。'+calc+'。');
 }else if(kind===3){
  question=t('The expected score is '+mean+'. Find the hidden score x.','得分的期望值是 '+mean+'。求遮蓋了的分數 x。');
  answer=b;
  hint=t('Multiply the mean by the number of cards.','把平均分乘以卡的數目。');
  solution=t('The four scores total '+4*mean+'. Hence x = '+4*mean+' − '+a+' = '+b+'.','四張卡的總分為 '+4*mean+'，所以 x = '+4*mean+' − '+a+' = '+b+'。');
  reasonRubric=t('Recover the total and subtract all known scores.','求總分，再減去所有已知分數。');
 }else if(kind===4){
  question=t('Find the expectation. Can a single draw score exactly that? Explain its meaning.','求期望值。一次抽卡能得到這個分數嗎？解釋期望值的意義。');
  solution=t(calc+'. No card shows '+mean+'. This is the long-run average per draw with replacement. ',calc+'。沒有卡顯示 '+mean+' 分。這是每次放回卡再抽的長期平均得分。');
  reasonRubric=t('Compare with the possible scores and interpret the average.','與所有可能得分比較，並解釋平均分的意義。');
 }else if(kind===5){
  question=t('Pay '+cost+' points to draw. Find the expected net change, using a minus sign for a loss.','每次付 '+cost+' 分。求淨得分的期望值，虧損用負號表示。');
  answer=mean-cost;
  solution=t(calc+'. Deduct the cost once. '+mean+' − '+cost+' = '+answer+'.',calc+'。扣除一次費用，'+mean+' − '+cost+' = '+answer+'。');
  hint=t('Subtract the cost from the expected prize.','從獎分的期望值減去費用。');
  reasonRubric=t('Show the expected prize and the signed difference.','列出獎分期望值和帶正負號的差。');
 }else if(kind===6){
  question=t('What cost per draw gives an expected net change of zero? Fractional points are allowed.','每次收多少分才使淨得分的期望值為零？可收取非整數分。');
  answer=mean;
  solution=t(calc+'. Charge '+mean+' points so the expected prize covers the cost exactly.',calc+'。收取 '+mean+' 分，剛好等於獎分的期望值。');
  reasonRubric=t('Show why expected prize minus cost equals zero.','說明獎分的期望值減去費用為何等於零。');
 }else if(kind===7){
  question=t('Replace and shuffle after each draw. Find the expected total prize for '+rounds+' draws.','每次抽卡後放回再洗牌。求抽 '+rounds+' 次所得總獎分的期望值。');
  answer=mean*rounds;
  solution=t(calc+'. Expected total = '+rounds+' × '+mean+' = '+answer+'. The actual total can vary.',calc+'。總獎分的期望值 = '+rounds+' × '+mean+' = '+answer+'。實際總分可以不同。');
  reasonRubric=t('Scale the expected prize per draw by the number of draws.','把每次獎分的期望值乘以次數。');
 }else{
  question=t('Plan A costs '+cost+' points per draw. Plan B lets you keep your points without drawing. Which has the higher expected net change? Can A still beat B once?','方案 A 每次抽卡付 '+cost+' 分。方案 B 不抽卡，保留原有分數。哪個方案的淨得分期望值較高？A 有可能在一次比試中勝過 B 嗎？');
  solution=t(calc+'. A averages '+(mean-cost)+' after costs. B gives 0, so B is higher. '+(b>cost?'Yes, '+b+' exceeds '+cost+'.':'No, even '+b+' cannot exceed '+cost+'.'),calc+'。扣費後 A 平均淨得 '+(mean-cost)+' 分，B 為 0 分，所以 B 較高。'+(b>cost?'有可能，因為 '+b+' 大於 '+cost+'。':'不可能，因為最高分 '+b+' 也不超過 '+cost+'。'));
  reasonRubric=t('Compare net averages and test the largest prize against the cost.','比較平均淨得分，再把最高獎分與費用比較。');
 }
 const prompt=t(start.en+question.en,start.zh+question.zh);
 return {id,seed,version,objective:f.objective,classification:f.classification,resourceState:'author-draft',
 contract:f.contract==='manual'?{type:'manual'}:{type:'number',answer:String(answer),form:'number-literal'},
 manualReason:true,marks:f.contract==='manual'?3:2,lines:5,math:'',diagram:{type:'expectation-figure'},
 model,exposureKey:id+':'+JSON.stringify(model),prompt,hint,solution,reasonRubric,
 ...(answer===undefined?{}:{answer:String(answer),answerUnit:t('points','分')})};
}
export function expectationFeedback(q,input){
 if(q.diagram?.type!=='expectation-figure')return null;
 if(q.model.kind===5&&Number(input)===-Number(q.answer))return dataText('A loss has a negative sign.','虧損用負號表示。');
 return q.hint;
}
