import {Q} from './exact.mjs';
import {QuadraticSurd,SURD_CONTRACT_VERSION} from './quadratic-surds.mjs';
const suPair=(en,zh)=>({en,zh});
export const surdFamilies=[
 ['RI05','Simplify a quadratic surd','化簡二次根式'],
 ['RI06','Collect like surds','合併同類根式'],
 ['RI07','Multiply quadratic surds','二次根式的乘法'],
 ['RI08','Divide and rationalise a single surd denominator','根式除法與單項分母有理化']
].map(([id,en,zh])=>({id,title:suPair(en,zh),objective:'JS-4-3',contract:'quadratic-surd',topic:'js-4',classification:'non-foundation',version:1,state:'implemented-author-draft',source:'EDB JS 2017; explanatory notes 2020, Unit 4 non-foundation; independent review pending'}));
export function surdAnswerText(value){
 const terms=value.entries();if(!terms.length)return '0';
 return terms.map(([d,c],i)=>{
  const negative=c.n<0n,n=negative?-c.n:c.n,den=c.d;
  const term=d===1?`${n}${den===1n?'':'/'+den}`:`${n===1n?'':n+'*'}sqrt(${d})${den===1n?'':'/'+den}`;
  return (negative?'-':i?'+':'')+term;
 }).join('');
}
export function surdExposureKey(id,m){
 // A change in coefficients or radicands alone is not a new conceptual model.
 return id+':'+m.kind;
}
export function generateSurd(id,seed,version=1){
 if(version!==1)throw Error('This surd-question version is unavailable.');
 if(typeof seed!=='string'||seed.length>80)throw Error('Invalid seed.');
 if(!surdFamilies.some(f=>f.id===id))throw Error('Unknown surd family.');
 let state=2166136261;for(const c of id+':'+seed)state=Math.imul(state^c.charCodeAt(0),16777619);
 const next=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 const int=(a,b)=>a+Math.floor(next()*(b-a+1)),pick=a=>a[int(0,a.length-1)];
 const d=pick([2,3,5,6,7]),k=int(2,3),a=pick([-3,-2,-1,1,2,3]),b=pick([-3,-2,-1,1,2,3]);
 const root=n=>QuadraticSurd.root(new Q(n)),rational=n=>QuadraticSurd.rational(new Q(n));
 let model,math,value,method;
 if(id==='RI05'){
  const kind=pick(['integer-radicand','rational-radicand','rational-coefficient']);
  const den=kind==='rational-radicand'?pick([2,3,5]):1,cd=kind==='rational-coefficient'?pick([2,3]):1;
  const n=k*k*d,c=new Q(a,cd),radicand=new Q(n,den);value=QuadraticSurd.root(radicand).mul(QuadraticSurd.rational(c));
  model={kind,n,den,coefficient:String(c.n),coefficientDen:String(c.d)};
  math=`(${c})*sqrt(${radicand})`;
  method=suPair('Extract square factors. For a rational radicand p/q, use sqrt(p*q)/q (q > 0), then reduce the rational coefficient.','先提出平方因數。若被開方數為 p/q，可用 sqrt(p*q)/q（q > 0），再約簡有理數係數。');
 }else if(id==='RI06'){
  const kind=pick(['like','unlike','cancellation','rational-result']),e=pick([2,3,5,6,7].filter(x=>x!==d));
  if(kind==='cancellation'){
   math=`${a}*sqrt(${k*k*d})-${a*k}*sqrt(${d})`;value=new QuadraticSurd();
  }else if(kind==='rational-result'){
   math=`${a}*sqrt(${k*k})+${b}*sqrt(${(k+1)*(k+1)})`;value=rational(a*k+b*(k+1));
  }else{
   math=`${a}*sqrt(${k*k*d})+${b}*sqrt(${d})${kind==='unlike'?'+sqrt('+e+')':''}`;
   value=root(d).mul(rational(a*k+b));if(kind==='unlike')value=value.add(root(e));
  }
  model={kind,d,e,k,a,b};
  method=suPair('Simplify each root first. Add coefficients only when the remaining squarefree radicands match; unlike surds stay separate. Cancellation may give zero.','先化簡每個根式；只有被開方數相同的同類根式才可合併係數。不同類的根式保留，互相抵消可得零。');
 }else if(id==='RI07'){
  const kind=pick(['rational-product','unlike-product','rational-coefficients']);
  const e=kind==='rational-product'?d:pick([2,3,5,6,7].filter(x=>x!==d)),den=kind==='rational-coefficients'?pick([2,3]):1;
  math=`(${a}/${den})*sqrt(${d})*(${b})*sqrt(${e})`;
  value=root(d).mul(root(e)).mul(QuadraticSurd.rational(new Q(a*b,den)));
  model={kind,d,e,a,b,den};
  method=suPair('Multiply the rational coefficients and the nonnegative radicands separately, then extract square factors. In particular, sqrt(d)*sqrt(d) = d.','分別相乘有理數係數和非負的被開方數，再提出平方因數。特別是 sqrt(d)*sqrt(d) = d。');
 }else{
  const kind=pick(['rationalise','rational-quotient','mixed']);
  const e=kind==='rational-quotient'?d:pick([2,3,5,6,7].filter(x=>x!==d));
  const divisorCoefficient=kind==='mixed'?1:b;
  const numerator=kind==='rationalise'?rational(a):root(d).mul(rational(a)),divisor=root(e).mul(rational(divisorCoefficient));
  value=numerator.div(divisor);math=`(${a}${kind==='rationalise'?'':'*sqrt('+d+')'})/(${kind==='mixed'?'':b+'*'}sqrt(${e}))`;
  if(kind==='mixed'){math=`(${math})+sqrt(${d})`;value=value.add(root(d));}
  model={kind,d,e,a,b:divisorCoefficient};
  method=suPair('The single-term divisor is nonzero. Multiply numerator and denominator by its radical, simplify, then collect any like terms. Binomial denominators are outside this lesson.','除數是非零的單項根式。分子和分母同乘分母的根式，再化簡並合併同類項。本課不包括二項式分母。');
 }
 const answer=surdAnswerText(value);
 return {id,seed,version,objective:'JS-4-3',classification:'non-foundation',marks:3,lines:5,resourceState:'author-draft',manualReason:true,model,math,answer,
  prompt:suPair('Give the exact value in simplest form. Collect like surds, use reduced coefficients and leave no surd in a denominator. Explain your steps.','求最簡根式的準確值。合併同類根式、約簡係數，並把分母有理化。說明你的步驟。'),
  hint:method,solution:suPair(`${method.en} Answer: ${answer}.`,`${method.zh} 答案：${answer}。`),
  reasonRubric:suPair('Check each equality and sign, square-factor extraction and any rationalisation. Automatic checking verifies the final value and requested form; the explanation requires manual review.','檢查每一步等式、正負號、平方因數的提出及分母有理化。自動批改只檢查答案的值和指定形式，解說須另作人手評閱。'),
  contract:{type:'quadratic-surd',version:SURD_CONTRACT_VERSION,answer,canonical:value.toJSON(),form:'simplest'},exposureKey:surdExposureKey(id,model)};
}
