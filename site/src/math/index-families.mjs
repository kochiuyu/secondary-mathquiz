import {Q} from './exact.mjs';
import {integerPower} from './integer-powers.mjs';
import {parseIndexMonomial} from './index-monomial.mjs';

const ixPair=(en,zh=en)=>({en,zh});
export const indexFamilies=[
 ['IX01','Choose a positive-index law','選用正整數指數定律','JS-10-1','choice'],
 ['IX02','Evaluate a signed power','計算含正負號的乘方','JS-10-1','number'],
 ['IX03','Use zero and negative indices','運用零指數及負整數指數','JS-10-2','mixed'],
 ['IX04','Collect terms using positive indices','以正整數指數化簡','JS-10-3','index-monomial'],
].map(([id,en,zh,objective,contract])=>({id,title:ixPair(en,zh),objective,contract,topic:'js-10',version:1,classification:'foundation',state:'implemented-author-draft',source:'EDB JS 2017 and explanatory notes 2020, Unit 10; examples are author drafts'}));
export const ixPatterns={
 IX01:['same-base-product','same-base-quotient','power-of-power','same-index-product','same-index-quotient'],
 IX02:['bracket-even','bracket-odd','leading-even','leading-odd'],
 IX03:['zero-index','negative-index','negative-base-even','negative-base-odd','zero-to-zero','zero-to-negative','zero-to-positive'],
 IX04:['reciprocal-cancel','power-of-quotient','coefficient-quotient','zero-index'],
};
const ixNotationOptions=(values,order)=>order(values.map(([id,v])=>({id,label:ixPair(v),notation:'index'})));
const ixString=(v,k)=>k===1?v:v+'^'+k;
const ixVectorText=(c,powers)=>{
 const num=[],den=[];
 if(c.n!==1n||Object.values(powers).every(p=>p<=0))num.push(String(c.n));
 if(c.d!==1n)den.push(String(c.d));
 for (const [v,p] of Object.entries(powers))if(p!==0)(p>0?num:den).push(ixString(v,Math.abs(p)));
 const top=num.join(' × ')||'1',bottom=den.join(' × ');
 return !bottom?top:top+'/'+(den.length>1?'('+bottom+')':bottom);
};
export function generateIndexFamily(id,seed,version=1){
 if(version!==1)throw new Error('This index family version is unavailable.');
 if(!ixPatterns[id]||typeof seed!=='string'||seed.length>80)throw new Error('Unknown index family or invalid seed.');
 let h=2166136261;for(const c of id+':'+seed)h=Math.imul(h^c.charCodeAt(0),16777619);
 const rand=()=>{h+=0x6d2b79f5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
 const pick=x=>x[Math.floor(rand()*x.length)],shuffle=x=>{for(let i=x.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;};
 const mode=pick(ixPatterns[id]),a=pick([2,3,4,5,6]),n=pick([2,3]),m=n===2?3:2;
 const q={id,seed,version,objective:indexFamilies.find(f=>f.id===id).objective,model:{mode},marks:3,lines:4,resourceState:'author-draft',manualReason:true,exposureKey:id+':'+mode};
 const ixExact=(value)=>{
  q.answer=value.toString();q.contract={type:'number',answer:q.answer,form:'number-literal'};
 };
 if(id==='IX01'){
  const law={
   'same-base-product':['a^'+n+' × a^'+m,'a^'+(n+m),'a^'+(n*m),'a^'+(n+m+2),'The base is the same: add the indices.','底數相同，指數相加。'],
   'same-base-quotient':['a^'+(n+m)+' ÷ a^'+m,'a^'+n,'a^'+(n+m+m),'a^'+(n+1),'For a nonzero common base, subtract the divisor’s index.','共同底數不為零時，用被除式的指數減去除式的指數。'],
   'power-of-power':['(a^'+n+')^'+m,'a^'+(n*m),'a^'+(n+m),'a^'+(n*m+1),'Each group has the same number of factors: multiply the indices.','每組有相同數目的因數，指數相乘。'],
   'same-index-product':['a^'+n+' × b^'+n,'(a × b)^'+n,'(a × b)^'+(2*n),'(a + b)^'+n,'The index is shared: regroup each pair of factors.','指數相同，可以把每對因數重新分組。'],
   'same-index-quotient':['a^'+n+' ÷ b^'+n,'(a ÷ b)^'+n,'(a ÷ b)^'+(2*n),'(b ÷ a)^'+n,'The index is shared: divide the bases first; the divisor must be nonzero.','指數相同，可以先把底數相除；除數不可為零。'],
  }[mode];
  q.math=law[0];q.answer='law';q.contract={type:'choice',answer:q.answer};q.options=ixNotationOptions([['law',law[1]],['other-law',law[2]],['changed',law[3]]],shuffle);
  q.model.exponents=[n,m];q.prompt=ixPair('Assume a and b are nonzero. Choose the expression that is equivalent for every allowed value, and explain the law.','假設 a 和 b 都不為零。選出對所有容許數值都等價的算式，並解釋所用定律。');
  q.hint=ixPair('Is the base shared, is the index shared, or is one power raised to another?','底數相同、指數相同，還是一個乘方再乘方？');
  q.solution=ixPair(law[1]+'. '+law[4],law[1]+'。'+law[5]);
 }else if(id==='IX02'){
  const k=mode.endsWith('even')?pick([2,4]):pick([3,5]),grouped=mode.startsWith('bracket');
  q.model.base=a;q.model.exponent=k;
  q.math=(grouped?'(-'+a+')':'-'+a)+'^'+k;
  ixExact(grouped?integerPower(new Q(-a),k):integerPower(new Q(a),k).neg());
  q.prompt=ixPair('Evaluate the expression. Explain what the brackets or the leading minus sign mean.','計算下列算式，並解釋括號或前置負號的作用。');
  q.hint=ixPair('Decide whether the negative sign belongs to the repeated factor.','先判斷負號是否屬於重複相乘的因數。');
  q.solution=ixPair(q.answer+'. '+(grouped?'The negative sign is part of the base. An even number of negative factors gives a positive product; an odd number gives a negative product.':'First raise the positive base to its power, then take the negative of that result.'),q.answer+'。'+(grouped?'負號是底數的一部分。偶數個負因數相乘結果為正；奇數個則為負。':'先計算正底數的乘方，再取結果的相反數。'));
 }else if(id==='IX03'){
  const zeroBase=mode.startsWith('zero-to-'),base=zeroBase?0:mode.startsWith('negative-base')?-a:a;
  const k=mode==='zero-index'||mode==='zero-to-zero'?0:mode==='zero-to-positive'?n:mode.endsWith('even')?-2:mode.endsWith('odd')?-3:-n;
  q.model.base=base;q.model.exponent=k;q.math=(base<0?'('+base+')':String(base))+'^'+k;
  if(zeroBase){
   q.answer=k>0?'zero':'undefined';q.contract={type:'choice',answer:q.answer};
   q.options=shuffle([['zero',ixPair('0')],['one',ixPair('1')],['undefined',ixPair('Undefined in this lesson','本課中沒有定義')]].map(([id,label])=>({id,label})));
   q.prompt=ixPair('What is the value of this power, if it is defined here? Explain why.','這個乘方在本課中有定義嗎？如有，求其值，並解釋。');
  }else{
   ixExact(integerPower(new Q(base),k));
   q.prompt=ixPair('Give the exact value as a number or fraction, and explain the index rule.','以數或分數寫出準確值，並解釋指數定律。');
  }
  q.hint=ixPair('The zero-index and negative-index rules require a nonzero base.','零指數及負指數定律要求底數不為零。');
  q.solution=zeroBase?(k>0?ixPair('0. Multiplying one or more zero factors gives zero.','0。若相乘的因數全是零，積便是零。'):ixPair('Undefined here. The zero and reciprocal rules cannot be applied to a zero base.','本課中沒有定義。零底數不可套用零指數及倒數的規則。')):k===0?ixPair('1. Dividing a nonzero power by itself gives 1.','1。非零乘方除以自身得 1。'):ixPair(q.answer+'. Use the reciprocal of the positive-index power; keep the sign of the base within the brackets.',q.answer+'。取相應正指數乘方的倒數；括號內底數的正負號要保留。');
 }else{
  q.math={
   'reciprocal-cancel':'a^-'+n+' × b^'+(m+1)+' ÷ b',
   'power-of-quotient':'(a/b)^-'+n,
   'coefficient-quotient':'('+a+' × a^-'+n+')/(2 × b^-'+m+')',
   'zero-index':'(a/b)^0 × a^-'+m,
  }[mode];
  q.model.exponents=[n,m];
  const out=parseIndexMonomial(q.math,{variables:['a','b'],domain:'nonzero-real'});
  q.answer=ixVectorText(out.coefficient,out.powers);
  q.contract={type:'index-monomial',version:1,variables:['a','b'],domain:'nonzero-real',coefficient:{n:String(out.coefficient.n),d:String(out.coefficient.d)},powers:out.powers,form:'positive-indices'};
  q.prompt=ixPair('Assume a ≠ 0 and b ≠ 0. Simplify using collected positive indices. Explain one step and why the restriction matters.','已知 a ≠ 0 及 b ≠ 0。化簡算式，合併同一變量並只用正整數指數。說明其中一步及限制條件的重要性。');
  q.hint=ixPair('Collect the indices of each variable before moving factors with negative indices across the fraction line.','先按變量合併指數，再把含負指數的因式移到分數線的另一邊。');
  q.solution=ixPair(q.answer+'. The collected indices before rewriting are a: '+out.powers.a+', b: '+out.powers.b+'. Zero-index factors are 1 only because the bases are nonzero.',q.answer+'。改寫前合併得 a 的指數為 '+out.powers.a+'，b 的指數為 '+out.powers.b+'。底數不為零，所以零指數因式才等於 1。');
 }
 q.reasonRubric=ixPair('Check the named law, the grouping or nonzero condition, and the stated reasoning manually. Automatic credit checks the answer only.','人手評閱所用定律、分組或非零條件，以及推理過程。自動評分只核對答案。');
 return q;
}
