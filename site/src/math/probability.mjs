import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';

const pbRows=[
 ['Classify a draw','判斷抽卡事件的類別'],['Check the endpoints','檢查上下限'],['Can a rare event happen?','罕見事件可能發生嗎？'],
 ['Count individual tickets','逐張數票'],['Estimate from trials','從試驗估計概率'],['Compare a record with a model','比較紀錄與模型'],
 ['List ordered pairs','列出有序數對'],['Count sequences','數出排列結果'],['Remove the repeated cards','剔除重複抽到同一卡的情況'],
 ['Choose a prize bag','選擇獎品袋'],['Design a game','設計遊戲'],['Check a scoring rule','檢驗得分規則']
];
export const probabilityFamilies=pbRows.map(([en,zh],i)=>({
 id:'PB'+String(i+1).padStart(2,'0'),topic:'js-31',objective:'JS-31-'+(1+Math.floor(i/3)),
 contract:[0,1,2,5,9].includes(i)?'choice':'number',title:dataText(en,zh),
 classification:'foundation',state:'implemented-author-draft',version:1
}));

export function pbPairs(n,replace=true){
 const rows=Array.from({length:n},(_,i)=>i+1);
 return rows.map(a=>rows.map(b=>replace||a!==b?String(a)+b:'×'));
}
export function pbSequences(){
 return ['H','T'].flatMap(a=>['H','T'].map(b=>['H','T'].map(c=>a+b+c)));
}
function pbProblem(kind,pick){
 const t=dataText,n=pick([3,4,5,6,7,8]),a=pick([1,2,3,4,5,6,7,8,9]),d=pick([3,4]);
 const row=Array.from({length:n},(_,i)=>String(a+i)),last=a+n-1;
 const choices=(answer,labels)=>({answer,options:labels.map(([id,en,zh])=>({id,label:t(en,zh)}))});
 const make=(grid,hits,response,prompt,hint,solution,reasonRubric)=>({
  model:{kind,grid,hits},...(typeof response==='string'?{answer:response}:response),prompt,hint,solution,reasonRubric
 });
 if(kind<=3){
  const limit=pick([a-1,a,a+1,last,last+1]);
  const event=kind===1?t(`less than ${limit}`,`小於 ${limit}`):kind===2?t(`at least ${limit}`,`不小於 ${limit}`):t(`equal to ${limit}`,`等於 ${limit}`);
  const hits=row.filter(x=>kind===1?+x<limit:kind===2?+x>=limit:+x===limit);
  const labels=[['all','Certain','必然事件'],['none','Impossible','不可能事件'],['some','Random','隨機事件']];
  const [answer,en,zh]=labels[hits.length===n?0:hits.length?2:1];
  return make([row],hits,choices(answer,labels),
   t(`Draw one of these cards at random. Classify the event “number ${event.en}”. Explain.`,`隨機抽出圖中一張卡。「數字${event.zh}」是哪類事件？試解釋。`),
   t('Test every card. Does the endpoint count?','逐張檢查，留意是否包括端點。'),
   t(`${en}. Matching cards: ${hits.length} out of ${n}, so P = ${hits.length}/${n}.`,`${zh}。${n} 張中有 ${hits.length} 張符合，故概率為 ${hits.length}/${n}。`),
   t('Compare the matching count with zero and the total.','把符合條件的數目與零及總數比較。'));
 }
 if(kind===4||kind===11){
  const r=pick([1,2,3]),b=kind===4?n:n+1;
  const grid=[Array.from({length:r},(_,i)=>'R'+(i+1)),Array.from({length:b},(_,i)=>'B'+(i+1))];
  if(kind===4)return make(grid,grid[0],r+'/'+(r+b),
   t('One ticket is drawn. Each ticket is equally likely. Find P(red), where R means red and B means blue.','每張票被抽中的機會相同。抽一張，求抽中紅票的概率。R 代表紅票，B 代表藍票。'),
   t('Are the two colours equally common?','兩種顏色的票一樣多嗎？'),
   t(`Of ${r+b} equally likely tickets, ${r} ${r===1?"is":"are"} red. P(red) = ${r}/${r+b}.`,`${r+b} 張等可能被抽中的票中有 ${r} 張紅票，故概率為 ${r}/${r+b}。`),
   t('Count tickets, including those of the same colour.','數出所有票，包括同色的票。'));
  return make(grid,grid[0],String(b-r),
   t('Each card has the same chance. Add only red cards so that P(red) = 1/2. How many must you add? R is red, B is blue.','每張卡被抽中的機會相同。只加入紅卡，使抽中紅卡的概率為 1/2。須加多少張？R 是紅卡，B 是藍卡。'),
   t('The blue count stays fixed.','藍卡數目不變。'),
   t(`Match the ${b} blue cards. Add ${b} − ${r} = ${b-r} red ${b-r===1?'card':'cards'}. Check ${b}/${2*b} = 1/2.`,`紅卡須與 ${b} 張藍卡一樣多。加 ${b} − ${r} = ${b-r} 張紅卡。驗算：${b}/${2*b} = 1/2。`),
   t('Check the new total as well as the new red count.','核對新的總數和紅卡數目。'));
 }
 if(kind<=6){
  const total=n*10,h=total/2-a;
  const grid=[['H',String(h)],['T',String(total-h)]];
  const work=t(`H occurred ${h} times in ${total} tosses. Relative frequency = ${h}/${total}.`,`${total} 次中有 ${h} 次正面。相對次數為 ${h}/${total}。`);
  return kind===5?make(grid,['H'],h+'/'+total,
   t('A coin gave these head (H) and tail (T) counts. Estimate P(H) from the record.','表中列出擲硬幣所得的正面（H）和反面（T）次數。根據紀錄估計正面的概率。'),
   t('Divide the head count by all tosses.','用正面次數除以總次數。'),work,
   t('Identify the total and state this is an estimate.','指出總次數並說明這是估計值。')):
   make(grid,['H'],choices('half',[['half','1/2','1/2'],['record',h+'/'+total,h+'/'+total],['due','Greater than 1/2','大於 1/2']]),
   t('These are counts of heads (H) and tails (T) for a fair coin. Tosses are independent. What is P(H) next? Explain.','表中是公平硬幣出現正面（H）和反面（T）的次數。各次拋擲互不影響。下次出現正面的概率是多少？試解釋。'),
   t('Separate the past record from the next toss.','分清過去的紀錄與下一次拋擲。'),
   t(work.en+' The next fair toss still has two equally likely outcomes, so P(H) = 1/2.',work.zh+'下一次仍有兩個等可能結果，故正面的概率為 1/2。'),
   t('Use fairness and independence.','指出硬幣公平，各次互不影響。'));
 }
 if(kind===10){
  const x=n-2,y=x+1,loss=pick([1,2,3]);
  const grid=[['A',...Array(x).fill('W'),'L'],['B',...Array(y).fill('W'),...Array(loss).fill('L')]];
  const diff=x*(y+loss)-y*(x+1);
  return make(grid,['W'],choices(diff>0?'bagA':diff<0?'bagB':'tie',[['bagA','A','A'],['bagB','B','B'],['tie','Equal chances','機會相同']]),
   t('Choose a bag, then draw one ticket uniformly. W wins, L loses. Which bag gives a higher chance of winning?','選一袋，再等可能地抽一張票。W 代表得獎，L 代表落選。哪袋的得獎機會較大？'),
   t('Compare proportions using each bag’s own total.','用每袋各自的總數比較比例。'),
   t(`A gives ${x}/${x+1}, B gives ${y}/${y+loss}. With denominator ${(x+1)*(y+loss)}, compare ${x*(y+loss)} with ${y*(x+1)}. ${diff>0?'Choose A.':diff<0?'Choose B.':'Equal chances.'}`,`A 為 ${x}/${x+1}，B 為 ${y}/${y+loss}。通分至分母 ${(x+1)*(y+loss)}，比較 ${x*(y+loss)} 和 ${y*(x+1)}。${diff>0?'選 A。':diff<0?'選 B。':'機會相同。'}`),
   t('Find and compare both probabilities.','求出並比較兩個概率。'));
 }
 const target=kind===8?pick([0,1,2,3]):pick([2,3,4,5,6].filter(v=>v<=2*d));
 const coin=kind===8,without=kind===9;
 const grid=coin?pbSequences():pbPairs(d,!without);
 const outcomes=grid.flat().filter(x=>x!=='×');
 const hits=outcomes.filter(s=>coin?s.split('H').length-1===target:+s[0]+ +s[1]===target);
 const game=kind===12;
 const task=coin?t(`Toss a fair coin independently three times. List the H/T sequences in a table. Find P(exactly ${target} ${target===1?"head":"heads"}).`,`獨立拋擲公平硬幣三次。用表列出正面 H 和反面 T 的排列，求恰有 ${target} 次正面的概率。`):
  t(`Draw twice from cards 1 to ${d}, ${without?'without replacement':'replacing and mixing after the first draw'}. Each available card is equally likely. ${game?'Win if the sum is '+target+'. Find P(win).':'Find P(sum = '+target+').' } Complete the table.`,
  `從 1 至 ${d} 號卡中抽兩次，首次抽後${without?'不放回':'放回並洗勻'}。每次餘下各卡被抽中的機會相同。${game?'和為 '+target+' 即得獎。求得獎概率。':'求和為 '+target+' 的概率。'}完成表格。`);
 const count=hits.length+'/'+outcomes.length;
 const result=make(grid,hits,count,task,
  coin?t('HHT and HTH have different orders.','HHT 和 HTH 次序不同。'):t('Rows give the first card, columns the second. Use × for an impossible pair.','行代表第一張，列代表第二張。以 × 表示不可能的數對。'),
  t(`${outcomes.length} equally likely outcomes. Matches: ${hits.join(', ')||'none'}. Probability = ${count}.`,`共有 ${outcomes.length} 個等可能結果。符合條件的結果：${hits.join('、')||'沒有'}。概率為 ${count}。`),
  t('List the full table and identify all matches.','列出完整表格並指出所有符合條件的結果。'));
 result.model.target=target;
 return result;
}

export function generateProbability(id,seed,version=1){
 const i=probabilityFamilies.findIndex(f=>f.id===id),f=probabilityFamilies[i];
 if(!f||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Probability question version unavailable.');
 const rand=seededRandom(id+':'+seed),q=pbProblem(i+1,v=>v[Math.floor(rand()*v.length)]);
 if(q.options)for(let j=q.options.length-1;j>0;j--){
  const k=Math.floor(rand()*(j+1));
  [q.options[j],q.options[k]]=[q.options[k],q.options[j]];
 }
 const contract={type:f.contract,answer:q.answer};
 if(f.contract==='number')contract.form='number-literal';
 return {id,seed,version,objective:f.objective,classification:f.classification,resourceState:'author-draft',contract,
  manualReason:true,marks:2,lines:5,math:'',diagram:{type:'probability-grid'},exposureKey:id+':'+JSON.stringify(q.model),...q};
}
export function probabilityFeedback(q,input){
 if(q.diagram?.type!=='probability-grid')return null;
 if(q.contract.type==='number'&&q.id!=='PB11'&&Number(input)>1)return dataText('A probability cannot exceed 1. Check the denominator.','概率不能大於 1。檢查分母。');
 return q.hint;
}
