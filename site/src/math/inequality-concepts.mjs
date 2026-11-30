import {Q} from './exact.mjs';
const liPair=(en,zh)=>({en,zh});
const liRelations=[['lt','<'],['le','≤'],['gt','>'],['ge','≥']];
const liReverse={lt:'gt',le:'ge',gt:'lt',ge:'le'};
const liSymbol=id=>liRelations.find(r=>r[0]===id)[1];
const liJSON=q=>({n:String(q.n),d:String(q.d)});
export const inequalityConceptFamilies=[
 ['LI01','Translate an inequality phrase','把文字條件寫成不等式','JS-14-1'],
 ['LI02','Read an inequality on a number line','在數線上表示不等式','JS-14-1'],
 ['LI03','Check an allowed value','判斷某個數是否符合條件','JS-14-1'],
 ['LI04','Reason about order-preserving steps','判斷運算對大小關係的影響','JS-14-2']
].map(([id,en,zh,objective])=>({id,title:liPair(en,zh),objective,contract:'choice',topic:'js-14',version:1,state:'implemented-author-draft',source:'EDB JS 2017; explanatory notes 2020, Unit 14 foundation; independent review pending'}));
function liRandom(seed){let s=2166136261;for(const c of seed)s=Math.imul(s^c.charCodeAt(0),16777619);return()=>{s+=0x6d2b79f5;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
export function inequalityConceptExposureKey(id,m){
 const semantic=id==='LI01'?{relation:m.relation,phrase:m.phrase}:id==='LI02'?{relation:m.relation,boundaryKind:m.boundary.n==='0'?'zero':m.boundary.d==='1'?'integer':'fraction'}:id==='LI03'?{relation:m.relation,category:m.category}:{kind:m.kind,relation:m.relation,sign:m.k===undefined?undefined:Math.sign(m.k)};
 return id+':'+JSON.stringify(semantic);
}
export function generateInequalityConcept(id,seed,version=1){
 if(version!==1)throw Error('This inequality concept version is unavailable.');
 if(typeof seed!=='string'||seed.length>80)throw Error('Invalid seed.');
 const f=inequalityConceptFamilies.find(f=>f.id===id);if(!f)throw Error('Unknown inequality concept family.');
 const rnd=liRandom(id+':'+seed),int=(a,b)=>Math.floor(rnd()*(b-a+1))+a,pick=a=>a[int(0,a.length-1)],shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=int(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;};
 const relation=pick(liRelations)[0],symbol=liSymbol(relation),b=new Q(int(-12,12),int(1,4)),bs=b.toString();
 const q={id,seed,version,objective:f.objective,marks:3,lines:4,resourceState:'author-draft',manualReason:true};
 q.model={relation,boundary:liJSON(b)};
 if(id==='LI01'){
  const phrases={lt:[liPair('less than','小於')],le:[liPair('at most','至多'),liPair('not more than','不多於')],gt:[liPair('greater than','大於')],ge:[liPair('at least','至少'),liPair('not less than','不少於')]};
  const phrase=int(0,phrases[relation].length-1),p=phrases[relation][phrase];q.model.phrase=phrase;q.math='x';q.answer=relation;
  q.prompt=liPair(`The real number x is ${p.en} ${bs}. Choose the matching inequality and explain whether the boundary is allowed.`,`實數 x ${p.zh} ${bs}。選出相應的不等式，並說明是否包括臨界值。`);
  q.options=shuffle(liRelations.map(([id,s])=>({id,label:liPair(`x ${s} ${bs}`,`x ${s} ${bs}`)})));
  q.hint=liPair('Separate the direction of the comparison from whether equality is allowed.','先判斷大小方向，再判斷是否容許相等。');
  q.solution=liPair(`x ${symbol} ${bs}. ${['le','ge'].includes(relation)?'Equality is allowed: the boundary itself satisfies the condition.':'Equality is excluded: the boundary itself does not satisfy the condition.'}`,`x ${symbol} ${bs}。${['le','ge'].includes(relation)?'容許相等，因此臨界值符合條件。':'不容許相等，因此臨界值不符合條件。'}`);
 }else if(id==='LI02'){
  q.math=`x ${symbol} ${bs}`;q.answer=relation;
  q.prompt=liPair('Here x may be any real number. Choose the number line showing all allowed values. Explain the endpoint and the direction of the ray.','x 可以是任何實數。選出表示所有符合條件的數的數線，並解釋端點及射線的方向。');
  q.options=shuffle(liRelations.map(([id,s])=>{const left=['lt','le'].includes(id),closed=['le','ge'].includes(id);return {id,label:liPair(`At ${bs}: ${closed?'filled':'open'} endpoint; ray extends ${left?'left':'right'} without bound.`,`在 ${bs} 處用${closed?'實心':'空心'}端點；射線向${left?'左':'右'}方無限延伸。`),diagram:{type:'inequality-line',boundary:liJSON(b),relation:s}};}));
  q.hint=liPair('A filled endpoint includes equality. Greater values lie to the right. The arrow continues beyond the displayed window.','實心端點表示包括相等的情況。較大的數在右方；箭頭表示超出圖中範圍後仍繼續延伸。');
  q.solution=liPair(`Use a ${['le','ge'].includes(relation)?'filled':'open'} endpoint at ${bs} and a ray to the ${['lt','le'].includes(relation)?'left':'right'}. Every real number on that ray is allowed, including numbers between the labelled ticks.`,`在 ${bs} 處畫${['le','ge'].includes(relation)?'實心':'空心'}端點，射線向${['lt','le'].includes(relation)?'左':'右'}方延伸。射線上的每個實數都符合條件，也包括刻度之間的數。`);
 }else if(id==='LI03'){
  const category=pick(['endpoint','inside','outside']),delta=new Q(1,int(1,4)),left=['lt','le'].includes(relation),candidate=category==='endpoint'?b:b.add((category==='inside')===left?delta.neg():delta);
  const cmp=candidate.n*b.d-b.n*candidate.d,allowed=relation==='lt'?cmp<0n:relation==='le'?cmp<=0n:relation==='gt'?cmp>0n:cmp>=0n;
  Object.assign(q.model,{category,candidate:liJSON(candidate)});q.math=`x ${symbol} ${bs}`;q.answer=allowed?'yes':'no';
  q.prompt=liPair(`Does x = ${candidate} satisfy this inequality over the real numbers? Give an exact comparison.`,`在實數範圍內，x = ${candidate} 是否符合這個不等式？用準確的大小比較說明。`);
  q.options=shuffle([{id:'yes',label:liPair('Yes','是')},{id:'no',label:liPair('No','否')}]);
  q.hint=liPair('Substitute the candidate and compare exact fractions. Check equality separately if the candidate is the boundary.','代入這個數，準確比較分數的大小。若代入的是臨界值，要留意是否容許相等。');
  q.solution=liPair(`${candidate} is ${cmp<0n?'less than':cmp>0n?'greater than':'equal to'} ${bs}, so the displayed condition is ${allowed?'true':'false'}. This checks one value; it does not list every allowed value.`,`${candidate} ${cmp<0n?'小於':cmp>0n?'大於':'等於'} ${bs}，因此所示條件${allowed?'成立':'不成立'}。這只檢查了一個數，並沒有列出所有符合條件的數。`);
 }else{
  const kind=pick(['add','subtract','multiply','divide','swap','chain','unknown','zero-product','zero-divisor']);q.model.kind=kind;q.math=`a ${symbol} b`;
  let lhs='a',rhs='b',answer=relation,operation,explanation;
  if(kind==='add'||kind==='subtract'){
   const k=int(1,6);q.model.k=k;const sign=kind==='add'?'+':'−';lhs=`a ${sign} ${k}`;rhs=`b ${sign} ${k}`;
   operation=liPair(`${kind==='add'?'Add':'Subtract'} ${k} ${kind==='add'?'to':'from'} both sides.`,`兩邊同時${kind==='add'?'加上':'減去'} ${k}。`);
   explanation=liPair('Adding or subtracting the same number translates both positions equally, so the order and inclusion of equality are unchanged.','兩邊同加或同減一個數，相當於在數線上平移相同距離；大小方向及是否容許相等均不變。');
  }else if(kind==='multiply'||kind==='divide'){
   const k=pick([-4,-3,-2,-1,1,2,3,4]);q.model.k=k;lhs=kind==='multiply'?`(${k})a`:`a/(${k})`;rhs=kind==='multiply'?`(${k})b`:`b/(${k})`;answer=k<0?liReverse[relation]:relation;
   operation=liPair(`${kind==='multiply'?'Multiply':'Divide'} both sides by ${k}.`,`兩邊同時${kind==='multiply'?'乘以':'除以'} ${k}。`);
   explanation=liPair(`The common factor/divisor is ${k<0?'negative, so reverse':'positive, so retain'} the direction. Equality remains ${['le','ge'].includes(relation)?'allowed':'excluded'}.`,`共同的乘數／除數是${k<0?'負數，因此要反轉':'正數，因此保持'}不等號方向；${['le','ge'].includes(relation)?'仍容許相等。':'仍不容許相等。'}`);
  }else if(kind==='swap'){
   lhs='b';rhs='a';answer=liReverse[relation];operation=liPair('Write b on the left and a on the right.','改寫成 b 在左、a 在右。');explanation=liPair('The same comparison read in the opposite order uses the reversed sign. No multiplication is involved.','把同一個大小關係由另一方向讀出，要反轉不等號；這一步沒有做乘法。');
  }else if(kind==='chain'){
   q.math=`a ${symbol} b, b ${symbol} c`;lhs='a';rhs='c';operation=liPair('Combine these two comparisons.','根據這兩個大小關係判斷 a 與 c 的關係。');explanation=liPair('Following the two comparisons in the same direction gives this comparison between a and c. Equality is possible only when the premises allow it.','沿同一大小方向連接兩個比較，便得到 a 與 c 的關係。只有原來條件容許相等時，才可能出現相等。');
  }else if(kind==='unknown'){
   answer='unknown';operation=liPair('Multiply both sides by an arbitrary real k whose sign is unknown. What can you conclude about ka and kb without extra information?','兩邊同乘一個正負未明的任意實數 k。在沒有其他資料時，能怎樣判斷 ka 與 kb 的大小關係？');
   q.options=[{id:'same',label:liPair('Always keep the same inequality sign','必定保持原來的不等號')},{id:'reverse',label:liPair('Always reverse the inequality sign','必定反轉不等號')},{id:'unknown',label:liPair('The sign of k is needed; k = 0 also gives equality','需要知道 k 的正負；k = 0 時兩邊相等')}];
   explanation=liPair('For k = 1 the original direction remains; for k = −1 it reverses; for k = 0 both products are zero. Hence no single one of the four inequality signs is an equivalent condition for every k.','k = 1 時保留原方向；k = −1 時反轉方向；k = 0 時兩邊乘積都是零。因此，不能選定一個不等號，對所有 k 都表示等價的條件。');
  }else if(kind==='zero-product'){
   answer='equal';operation=liPair('Multiply both sides by zero. What happens to the comparison information?','兩邊同乘零，原來的大小關係資料會怎樣？');q.options=[{id:'equal',label:liPair('Both sides become 0; the original order cannot be recovered','兩邊都變成 0，無法據此還原原來的大小關係')},{id:'reverse',label:liPair('Zero reverses the original order','零會反轉原來的大小關係')},{id:'undefined',label:liPair('Multiplication by zero is undefined','乘以零沒有定義')}];
   explanation=liPair('Both products equal zero. Multiplication by zero is defined, but it erases order information and is not a reversible equivalence step.','兩邊的乘積均為零。乘以零有定義，卻會失去原來的大小關係資料，不能用作可逆的等價步驟。');
  }else{
   answer='undefined';operation=liPair('Can you divide both sides by zero?','可以把兩邊同除以零嗎？');q.options=[{id:'same',label:liPair('Yes, keep the sign','可以，保留不等號')},{id:'reverse',label:liPair('Yes, reverse the sign','可以，反轉不等號')},{id:'undefined',label:liPair('No; division by zero is undefined','不可以，除以零沒有定義')}];explanation=liPair('Division by zero is undefined, so it cannot produce a valid equivalent comparison.','除以零沒有定義，因此不能得到有效的等價大小關係。');
  }
  q.answer=answer;q.prompt=liPair(`${operation.en} Choose the equivalent comparison, or the stated limitation. Explain your choice.`,`${operation.zh} 選出等價的大小關係或正確的限制，並解釋。`);
  if(kind==='chain')q.prompt=liPair('From these two premises, choose the strongest comparison guaranteed between a and c. Explain why equality is or is not possible.','根據這兩個條件，選出 a 與 c 之間必定成立、且最明確的大小關係，並解釋是否可能相等。');
  if(!q.options)q.options=liRelations.map(([id,s])=>({id,label:liPair(`${lhs} ${s} ${rhs}`,`${lhs} ${s} ${rhs}`)}));q.options=shuffle(q.options);
  q.hint=liPair('Identify the operation and the sign of any multiplier or divisor before deciding the inequality sign.','先辨認運算及乘數或除數的正負，再決定不等號方向。');
  const chosen=q.options.find(o=>o.id===answer);q.solution=liPair(`${chosen.label.en}. ${explanation.en}`,`${chosen.label.zh}。${explanation.zh}`);
 }
 q.reasonRubric=liPair('Review the explanation manually: identify the comparison, boundary inclusion or operation sign, and justify the chosen direction. A correct selection alone does not verify the reasoning.','理由須由人手評閱：辨認大小關係、是否包括臨界值或運算所涉的正負，並說明方向的依據。選對答案並不代表理由已獲驗證。');
 q.contract={type:'choice',answer:q.answer};q.exposureKey=inequalityConceptExposureKey(id,q.model);return q;
}
