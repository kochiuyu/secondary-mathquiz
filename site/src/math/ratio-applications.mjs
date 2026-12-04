import {Q,scalar} from './exact.mjs';

const ratioWords=(en,zh)=>({en,zh});
export function ratioGcd(a,b){while(b)[a,b]=[b,a%b];return a;}

export function linkedRatioTerms(model){
 const {left,right}=model;
 const middle=left[1]*right[0]/ratioGcd(left[1],right[0]);
 const triple=[left[0]*(middle/left[1]),middle,right[1]*(middle/right[0])];
 const common=triple.reduce(ratioGcd);
 return triple.map(term=>term/common);
}

export function markLinkedRatio(contract,input,lang='en'){
 const reply=(status,en,zh)=>({status,message:lang==='zh'?zh:en});
 const text=String(input??'').trim();
 if(!text)return reply('empty','Enter the three terms in A:B:C order.','請依 A:B:C 的次序輸入三個比項。');
 if(text.length>160)return reply('unsupported','Use at most 12 digits per term.','每個比項最多可用 12 位數字。');
 const terms=text.replace(/[０-９]/gu,d=>String(d.charCodeAt(0)-0xff10)).split(/[:：∶]/u).map(s=>s.trim());
 if(terms.length!==3||terms.some(t=>!/^\d{1,12}$/.test(t)||BigInt(t)===0n))return reply('invalid','Use three positive whole numbers separated by colons, for example 2:3:4.','請用冒號分隔三個正整數，例如 2:3:4。');
 const values=terms.map(BigInt),expected=contract.answer.split(':').map(BigInt);
 if(values.some((value,i)=>value*expected[0]!==expected[i]*values[0]))return reply('incorrect','Match the B terms first, then read A, B and C in that order.','先統一兩組比中的 B，再按 A、B、C 的次序寫出三項。');
 if(values[0]!==expected[0])return reply('wrong-form','The ratio is equivalent. Divide all three terms by their common factor.','這是等值比。把三項同除以公因數，化為最簡整數比。');
 return reply('correct','All three terms match in simplest form.','三個比項正確，並已化為最簡整數比。');
}

export function linkedRatioQuestion(pick){
 const pairs=[[1,2],[2,3],[2,5],[3,2],[3,4],[3,5],[4,3],[4,5],[5,2],[5,3],[5,4],[7,3]];
 const left=pick(pairs),right=pick(pairs.filter(([b])=>b!==left[1]));
 const model={kind:'linked-ratios',left,right},[a,b,c]=linkedRatioTerms(model),answer=[a,b,c].join(':');
 return {model,answer,contract:{type:'linked-ratio',answer},math:'',diagram:{type:'ratio-link'},
  prompt:ratioWords('The table compares the numbers of counters in bags A, B and C. Write the simplest whole-number ratio A:B:C. Explain how you made the two amounts for B agree.','下表比較 A、B、C 三袋籌碼的數目。寫出 A:B:C 的最簡整數比，並說明如何統一兩組比中 B 的份數。'),
  hint:ratioWords('Find a common multiple of the two B terms. Scale each pair together so that both have that many B parts.','先找出兩個 B 項的公倍數，再將每組比的兩項一同放大，使兩組的 B 所佔份數相同。'),
  solution:ratioWords(`Use ${b} for B. Multiply both terms of A:B by ${b/left[1]} to get ${a}:${b}. Multiply both terms of B:C by ${b/right[0]} to get ${b}:${c}. Reading across gives ${answer}.`,`把 B 統一為 ${b} 份。A:B 兩項同乘 ${b/left[1]}，得 ${a}:${b}。B:C 兩項同乘 ${b/right[0]}，得 ${b}:${c}。依序合併得 ${answer}。`),
  reasonRubric:ratioWords('Check the common B, both scaling factors and the order of the three reduced terms.','檢查共同的 B、兩組比各自的倍數，以及約簡後三個比項的次序。')};
}

export function proportionGapQuestion(int,pick){
 const context=pick(['printer','material']),printing=context==='printer';
 const small=int(2,7),large=small+int(2,6),rate=printing?int(4,15):pick([2,3,5,8]);
 const extra=rate*(large-small),target=pick(['small','large']),amount=target==='small'?small:large;
 const model={kind:'proportion-gap',context,small,large,extra,target},answer=String(rate*amount);
 const prompt=printing
  ?ratioWords(`A printer runs at a constant rate. In ${large} minutes it prints ${extra} more pages than in ${small} minutes. How many pages does it print in ${amount} minutes?`,`打印機以固定速率列印。它在 ${large} 分鐘內比在 ${small} 分鐘內多印 ${extra} 頁。它在 ${amount} 分鐘內印多少頁？`)
  :ratioWords(`Two solid blocks of the same uniform material have volumes of ${small} cm³ and ${large} cm³. The larger block has ${extra} g more mass. What is the mass in grams of the ${amount} cm³ block?`,`兩塊由同一均勻材料製成的實心物塊，體積分別為 ${small} cm³ 和 ${large} cm³。大塊的質量比小塊多 ${extra} 克。體積為 ${amount} cm³ 的物塊質量是多少克？`);
 const unit=printing?'pages/min':'g/cm³',unitZh=printing?'頁／分鐘':'克／立方厘米',quantity=printing?'page count':'mass in grams';
 return {model,answer,contract:{type:'number',answer,form:'number-literal'},math:'',
  prompt:ratioWords(prompt.en+' Enter the number. Explain with equal ratios or a unit rate.',prompt.zh+' 輸入數值，並用等比或每單位的數量說明。'),
  hint:ratioWords(`The extra ${extra} corresponds to the difference ${large} − ${small}. Find the amount for one unit first.`,`多出的 ${extra} 對應兩者之差 ${large} − ${small}。先求每一單位相當的數量。`),
  solution:ratioWords(`Let x be the smaller ${quantity}. Then x/${small} = (x + ${extra})/${large}. The unit rate is ${extra} ÷ (${large} − ${small}) = ${rate} ${unit}. The requested ${quantity} is ${rate} × ${amount} = ${answer}.`,`設較小的${printing?'頁數':'質量（克）'}為 x，則 x/${small} = (x + ${extra})/${large}。每單位為 ${extra} ÷（${large} − ${small}）= ${rate} ${unitZh}。所求${printing?'頁數':'質量（克）'} = ${rate} × ${amount} = ${answer}。`),
  reasonRubric:ratioWords('Check that the difference is paired with the extra amount. Accept a unitary method or an equation with one unknown.','檢查是否把兩者之差與增加量正確配對。可用歸一法或一元方程。')};
}

export function planKeyValues(m){
 const metresPerCm=new Q(m.referenceMetres,m.referenceCm),given=scalar(String(m.given));
 return {denominator:String(metresPerCm.mul(new Q(100))),
  plan:m.mode==='ground'?String(m.given):String(given.div(metresPerCm)),
  ground:m.mode==='ground'?String(given.mul(metresPerCm)):String(m.given)};
}

export function planKeyQuestion(pick){
 const referenceCm=pick([2,3,4,5]),metresPerCm=pick([2,4,5,10,20,25,50]);
 const referenceMetres=referenceCm*metresPerCm,planCm=pick([1.5,2.5,3.5,4.5,5.5,6.5,7.5,8.5]),mode=pick(['ground','plan']);
 const model={kind:'plan-key',referenceCm,referenceMetres,mode,given:mode==='ground'?planCm:planCm*metresPerCm};
 const values=planKeyValues(model),ground=mode==='ground',answer=ground?values.ground:values.plan;
 return {model,answer,contract:{type:'number',answer,form:'number-literal'},math:'',diagram:{type:'ratio-plan-key'},
  prompt:ratioWords(`Use the reference line on the park plan to find the missing ${ground?'ground length in metres':'plan length in centimetres'} of the path. Enter an exact number or fraction. In your working, also give the scale in the form 1:n. Use the labelled lengths.`,`利用公園平面圖的參考線，求小徑的${ground?'實際長度（米）':'圖上長度（厘米）'}。輸入準確數值或分數，並在步驟中用 1:n 的形式寫出比例尺。請用標示的長度計算。`),
  hint:ratioWords('Convert the reference ground length to centimetres to find 1:n. For the path, you can also use the ground metres represented by one plan centimetre.','先把參考線的實際長度換算為厘米，再求 1:n。計算小徑長度時，亦可用圖上每厘米所代表的實際米數。'),
  solution:ratioWords(`${referenceMetres} m = ${100*referenceMetres} cm, so ${referenceCm}:${100*referenceMetres} = 1:${values.denominator}. Each plan cm represents ${metresPerCm} m. ${ground?`${model.given} × ${metresPerCm} = ${answer} m on the ground.`:`${model.given} ÷ ${metresPerCm} = ${answer} cm on the plan.`}`,`${referenceMetres} 米 = ${100*referenceMetres} 厘米，故 ${referenceCm}:${100*referenceMetres} = 1:${values.denominator}。圖上每厘米代表實際 ${metresPerCm} 米。${ground?`實際長度 = ${model.given} × ${metresPerCm} = ${answer} 米。`:`圖上長度 = ${model.given} ÷ ${metresPerCm} = ${answer} 厘米。`}`),
  reasonRubric:ratioWords('Check that both sides of 1:n use the same units, and that the path calculation uses the scale in the required direction.','檢查比例尺兩邊的長度單位是否相同，以及求小徑長度時有否用對比例尺的方向。')};
}
