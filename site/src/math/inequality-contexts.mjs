import {Q} from './exact.mjs';
const liContextPair=(en,zh)=>({en,zh});
const liContextJSON=q=>({n:String(q.n),d:String(q.d)});
const liContextSymbol=s=>s.replace('<=','≤').replace('>=','≥');
const liContextReverse={'<':'>','<=':'>=','>':'<','>=':'<='};
const liContextToggle={'<':'<=','<=':'<','>':'>=','>=':'>'};
export function rationalFloor(value){const q=new Q(value.n,value.d),truncated=q.n/q.d;return q.n<0n&&q.n%q.d?truncated-1n:truncated;}
export function rationalCeiling(value){const q=new Q(value.n,value.d);return -rationalFloor(q.neg());}
// A count is nonnegative and integral. A negative maximum means no feasible count.
export function inequalityCountExtreme(boundary,relation){
 if(!['<','<=','>','>='].includes(relation))throw Error('Unsupported count relation.');
 const q=new Q(boundary.n,boundary.d),minimum=relation.startsWith('>');
 let count=relation==='<'?rationalCeiling(q)-1n:relation==='<='?rationalFloor(q):relation==='>'?rationalFloor(q)+1n:rationalCeiling(q);
 if(minimum&&count<0n)count=0n;
 return {kind:minimum?'minimum':'maximum',count:!minimum&&count<0n?null:String(count)};
}
export const inequalityContextFamilies=[
 ['LI07','Translate a contextual limit into a model','把情境中的限制寫成不等式','choice'],
 ['LI08','Find a limiting feasible whole-number count','求符合限制的整數數量','number']
].map(([id,en,zh,contract])=>({id,title:liContextPair(en,zh),objective:'JS-14-4',contract,topic:'js-14',version:1,state:'implemented-author-draft',source:'EDB JS 2017; explanatory notes 2020, Unit 14 foundation; independent review pending'}));
export function inequalityContextExposureKey(id,m){return id+':'+JSON.stringify({kind:m.kind,relation:m.relation,boundaryKind:m.boundary.d==='1'?'integer':'fraction',zeroCount:m.extreme.count==='0'});}
function liContextCompare(a,b,relation){const n=a.n*b.d-b.n*a.d;return relation==='<'?n<0n:relation==='<='?n<=0n:relation==='>'?n>0n:n>=0n;}
export function generateInequalityContext(id,seed,version=1){
 if(version!==1)throw Error('This inequality context version is unavailable.');
 if(!inequalityContextFamilies.some(f=>f.id===id))throw Error('Unknown inequality context family.');
 if(typeof seed!=='string'||seed.length>80)throw Error('Invalid seed.');
 let state=2166136261;for(const ch of id+':'+seed)state=Math.imul(state^ch.charCodeAt(0),16777619);
 const random=()=>{state+=0x6d2b79f5;let v=state;v=Math.imul(v^v>>>15,v|1);v^=v+Math.imul(v^v>>>7,v|61);return((v^v>>>14)>>>0)/4294967296;};
 const int=(a,b)=>a+Math.floor(random()*(b-a+1)),kind=['budget','target','remaining'][int(0,2)],inclusive=!!int(0,1);
 const rate=kind==='budget'?new Q(int(1,8),int(1,2)):new Q(2*int(1,4)),base=kind==='remaining'?rate.mul(new Q(12)).add(new Q(8)):new Q(int(1,12));
 let boundary=new Q(int(0,10)*2+int(0,1),2);
 if(kind!=='target'&&!inclusive&&!boundary.n)boundary=new Q(1,2);
 if(kind==='target'&&int(0,4)===0)boundary=new Q(-1).div(rate); // Existing stock already exceeds the target by one card.
 const coefficient=kind==='remaining'?rate.neg():rate,limit=base.add(coefficient.mul(boundary));
 const relation=kind==='budget'?(inclusive?'<=':'<'):(inclusive?'>=':'>'),solvedRelation=coefficient.n<0n?liContextReverse[relation]:relation,extreme=inequalityCountExtreme(boundary,solvedRelation);
 if(extreme.count===null)throw Error('Generated context has no feasible count.');
 const count=BigInt(extreme.count),neighbor=extreme.kind==='maximum'?count+1n:count-1n;
 const total=n=>base.add(coefficient.mul(new Q(n))),valid=n=>n>=0n&&liContextCompare(total(n),limit,relation);
 if(!valid(count)||valid(neighbor))throw Error('Generated count is not limiting.');
 const model={kind,relation,solvedRelation,base:liContextJSON(base),rate:liContextJSON(rate),coefficient:liContextJSON(coefficient),limit:liContextJSON(limit),boundary:liContextJSON(boundary),extreme,neighbor:String(neighbor),total:liContextJSON(total(count)),neighborTotal:liContextJSON(total(neighbor))};
 const amount=kind==='budget'?liContextPair('HK dollars','港元'):liContextPair('cards','張卡片'),countUnit=kind==='target'?liContextPair('packs','包'):liContextPair('items','件');
 const phrase=kind==='budget'?(inclusive?liContextPair('at most','最多'):liContextPair('strictly less than','少於')):(inclusive?liContextPair('at least','至少'):liContextPair('strictly more than','多於'));
 const story=kind==='budget'?liContextPair(`A fictional activity charges a fixed HK$${base} plus HK$${rate} per item. Total spending must be ${phrase.en} HK$${limit}. Let n be the nonnegative whole number of items bought.`,`某虛構活動收固定費 HK$${base}，每件另收 HK$${rate}。總支出須${phrase.zh} HK$${limit}。設 n 為購買件數，且 n 為非負整數。`):kind==='target'?liContextPair(`A fictional classroom already has ${base} cards. Each new pack adds ${rate} cards. The final total must be ${phrase.en} ${limit} cards. Let n be the nonnegative whole number of new packs.`,`某虛構課室已有 ${base} 張卡片，每包新卡增加 ${rate} 張。最後總數須${phrase.zh} ${limit} 張。設 n 為新增包數，且 n 為非負整數。`):liContextPair(`A fictional store has ${base} cards. Each item uses ${rate} cards. After making the items, the remaining stock must be ${phrase.en} ${limit} cards. Let n be the nonnegative whole number of items made.`,`某虛構小店有 ${base} 張卡片，每製作一件物品需用 ${rate} 張。製作後餘下的卡片須${phrase.zh} ${limit} 張。設 n 為製作件數，且 n 為非負整數。`);
 const expression=(r=relation,a=rate)=>`${base} ${kind==='remaining'?'−':'+'} (${a})n ${liContextSymbol(r)} ${limit}`,equation=expression();
 const q={id,seed,version,objective:'JS-14-4',marks:id==='LI07'?3:4,lines:6,resourceState:'author-draft',manualReason:true,model,
  math:id==='LI07'?'n':equation,
  prompt:liContextPair(story.en+' '+(id==='LI07'?'Choose the direct translation of the stated limit, before solving or simplifying for whole-number counts. Explain the quantity, unit and sign.':`What is the ${extreme.kind==='maximum'?'greatest feasible':'least sufficient'} number of ${countUnit.en}? Check that count and the adjacent count.`),story.zh+(id==='LI07'?'在解題或按整數條件化簡之前，選出直接對應文字限制的模型，並說明數量、單位及不等號。':`求${extreme.kind==='maximum'?'最多可行':'最少足夠'}的${countUnit.zh==='包'?'包數':'件數'}，並檢查該數量及相鄰數量。`)),
  hint:liContextPair('Define n and its unit first. Track the fixed amount, change per count, strict/inclusive limit and nonnegative whole-number domain. Use exact floor/ceiling logic, not nearest rounding.','先定義 n 及單位，再辨認原有數量、每單位的變化、是否容許等於限制，以及非負整數條件。須按準確界限取整，不能四捨五入。'),
  reasonRubric:liContextPair('Manual review: justify the unknown, units, fixed/per-count quantities, sign and inclusion. For a limiting count, verify it in the original model and reject the adjacent count by the original constraint or the stated nonnegative domain. Correct selection/count credit does not certify the modelling explanation.','人手評閱：說明未知數、單位、原有數量、每單位變化、不等號及是否容許相等。求極限數量時，須代入原模型驗證，並指出相鄰數量違反原限制或非負條件。選項或數量正確，不代表建模理由已獲核實。')};
 const neighborExplanation=neighbor<0n?liContextPair('The adjacent count −1 is outside the stated nonnegative domain.','相鄰數量 −1 不符合題目所定的非負條件。'):liContextPair(`At ${neighbor}, the total/remaining amount is ${total(neighbor)} ${amount.en}, which fails the original limit.`,`數量為 ${neighbor} 時，總量／餘額為 ${total(neighbor)} ${amount.zh}，不符合原限制。`);
 q.solution=liContextPair(`Direct model: ${equation}, with n a nonnegative whole count. The real boundary condition is n ${liContextSymbol(solvedRelation)} ${boundary}. The ${extreme.kind} feasible count is ${count}. At ${count}, the total/remaining amount is ${total(count)} ${amount.en} and the original condition holds. ${neighborExplanation.en} A fractional boundary does not permit a fractional item/pack.`,`直接模型：${equation}，n 為非負整數。實數的臨界條件是 n ${liContextSymbol(solvedRelation)} ${boundary}；符合情境的${extreme.kind==='maximum'?'最大':'最小'}整數數量是 ${count}。數量為 ${count} 時，總量／餘額為 ${total(count)} ${amount.zh}，符合原條件。${neighborExplanation.zh}臨界值是分數，也不代表可以購買或製作分數件／包。`);
 if(id==='LI07'){
  q.answer='model';q.contract={type:'choice',answer:'model'};
  q.options=[['model',equation],['direction',expression(liContextReverse[relation])],['inclusion',expression(liContextToggle[relation])],['rate',expression(relation,rate.add(new Q(1)))]].map(([id,text])=>({id,label:liContextPair(text,text)}));
  for(let i=q.options.length-1;i>0;i--){const j=int(0,i);[q.options[i],q.options[j]]=[q.options[j],q.options[i]];}
 }else{q.answer=String(count);q.contract={type:'number',answer:q.answer,form:'number-literal'};q.answerUnit=countUnit;}
 q.exposureKey=inequalityContextExposureKey(id,model);return q;
}
