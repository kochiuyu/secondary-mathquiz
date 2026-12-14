import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';

const itRows=[
 ['choice','One value or every value?','一個值還是所有值？'],
 ['manual','Prove by collecting terms','合併同類項證明恆等式'],
 ['number','Compare coefficients','比較係數'],
 ['manual','Find two fixed constants','求兩個常數'],
 ['expression','Expand a conjugate pair','展開和與差的積'],
 ['expression','Square a sum','展開和的平方'],
 ['expression','Square a difference','展開差的平方'],
 ['manual','Expand with a reciprocal','展開含倒數的式子'],
 ['manual','Reverse a difference of squares','用平方差作因式分解'],
 ['manual','Recognise a positive middle term','辨認正的中間項'],
 ['manual','Recognise a negative middle term','辨認負的中間項'],
 ['choice','Test the middle term','檢查中間項']
];
export const identitiesFamilies=itRows.map(([contract,en,zh],i)=>({
 id:'IT'+String(i+1).padStart(2,'0'),topic:'js-12',objective:'JS-12-'+(1+Math.floor(i/4)),
 contract,title:dataText(en,zh),classification:'foundation',state:'implemented-author-draft',version:1
}));

function itProblem(kind,pick){
 const t=dataText,a=pick([2,3,4,5]),b=pick([2,3,4,5,6,7].filter(n=>kind<9||![2,3,5].some(d=>a%d===0&&n%d===0))),c=pick([2,3,4,5,6,7,8,9].filter(n=>n!==a*b));
 const make=(given,rows,answer,prompt,hint,solution,reasonRubric,options)=>({
  model:{kind,given,rows},prompt,hint,solution,reasonRubric,answer,...(options?{options}:{})
 });
 const proof=t('Transform one side into the other for arbitrary x.','由其中一邊出發，對任意 x 化簡至另一邊。');
 const compare=t('Match the coefficients of x and the constant terms separately.','分別比較 x 的係數及常數項。');
 const middle=t('Check the sign and the factor 2 in the middle term.','檢查中間項的符號和因數 2。');
 const squares=t('Identify both squares before using the identity.','先找出兩個平方，再運用恆等式。');
 const verify=t('Expand the product to check all signs and coefficients.','展開所得的積，核對所有符號和係數。');
 if(kind===1){
  const yes=pick([true,false]),m=yes?2*b:0;
  const given=`(x + ${b})² = x²${yes?' + '+m+'x':''} + ${b*b}`;
  return make(given,[['x','L','R'],['0',String(b*b),String(b*b)],['1',String((b+1)**2),String(1+m+b*b)]],yes?'all':'some',
   t('Both sides agree at x = 0. Is this an identity? Justify your choice.','當 x = 0 時兩邊相等。這是恆等式嗎？試解釋。'),
   t('Test x = 1. If the sides still agree, compare the algebra.','試代入 x = 1。若兩邊仍相等，再用代數比較。'),
   yes?t(`Yes. For every x, (x + ${b})(x + ${b}) = x² + ${b}x + ${b}x + ${b*b}, which equals the right side.`,`是。對任意 x，(x + ${b})(x + ${b}) = x² + ${b}x + ${b}x + ${b*b}，等於右方。`):
    t(`No. At x = 1 the left side is ${(b+1)**2}, but the right side is ${1+b*b}. Agreement at zero is insufficient.`,`不是。當 x = 1 時，左方為 ${(b+1)**2}，右方為 ${1+b*b}。只在零處相等並不足夠。`),
   t('Give an algebraic proof or a counterexample. L and R denote the two sides.','給出代數證明或反例。L 和 R 分別表示左方和右方。'),
   [{id:'all',label:t('Yes, for every x','是，對所有 x 成立')},{id:'some',label:t('No, only for some x','否，只對部分 x 成立')}]);
 }
 if(kind===2)return make(`${a}(x + ${b}) − ${c} ≡ ${a}x ${a*b>=c?'+':'−'} ${Math.abs(a*b-c)}`,
  [[`${a}x`,`+${a*b}`,`−${c}`]],`${a}x ${a*b>=c?'+':'−'} ${Math.abs(a*b-c)}`,
  t('Prove this identity starting on the left.','由左方出發證明此恆等式。'),proof,
  t(`Distribute to get ${a}x + ${a*b} − ${c}. Combining the constants gives the right side for every real x.`,`運用分配律得 ${a}x + ${a*b} − ${c}。合併常數項即得右方，對所有實數 x 都成立。`),proof);
 if(kind===3)return make(`A(x + ${b}) − ${a*b} ≡ ${a}x`,[['x','1'],['A',`${b}A − ${a*b}`],[String(a),'0']],String(a),
  t('Find the constant A. Check the constant term too.','求常數 A，並核對常數項。'),compare,
  t(`The coefficient of x gives A = ${a}. The constant is ${b} × ${a} − ${a*b} = 0 as required.`,`比較 x 的係數得 A = ${a}。常數項為 ${b} × ${a} − ${a*b} = 0，符合要求。`),compare);
 if(kind===4)return make(`A(x + ${b}) + B ≡ ${a}x + ${a*b+c}`,[['x','1'],['A',`${b}A + B`],[String(a),String(a*b+c)]],`A = ${a}, B = ${c}`,
  t('Find the fixed values of A and B.','求 A 和 B 的固定值。'),compare,
  t(`Ax + ${b}A + B must match both coefficients. A = ${a} and ${b}A + B = ${a*b+c}, so B = ${c}.`,`左方為 Ax + ${b}A + B。比較係數得 A = ${a} 及 ${b}A + B = ${a*b+c}，故 B = ${c}。`),compare);
 const u=`${a}x`,u2=`${a*a}x²`,v=String(b),v2=String(b*b);
 const target=t('Expand using an identity.','運用恆等式展開。');
 if(kind===8){
  const sign=pick(['+','−']),answer=`x² ${sign} ${2*b} + ${b*b}/x²`;
  return make(`(x ${sign} ${b}/x)²`,[['x²',`${sign}${2*b}`,`${b*b}/x²`]],answer,
   t('Expand and state the restriction on x.','展開並寫出 x 的限制。'),middle,
   t(`For x ≠ 0, 2 × x × (${b}/x) = ${2*b}. Squaring both outer terms gives ${answer}.`,`當 x ≠ 0 時，2 × x × (${b}/x) = ${2*b}。兩端分別平方，得 ${answer}。`),
   t('Explain the middle term and why zero is excluded.','解釋中間項和不能取零的原因。'));
 }
 const diff=kind===5||kind===9,negative=kind===7||kind===11;
 const sign=negative?'−':'+',m=2*a*b;
 const product=diff?`(${u} − ${v})(${u} + ${v})`:`(${u} ${sign} ${v})²`;
 const expanded=diff?`${u2} − ${v2}`:`${u2} ${sign} ${m}x + ${v2}`;
 const rows=[['×',u,(diff?'+':sign)+v],[u,u2,(diff?'+':sign)+a*b+'x'],[(diff?'−':sign)+v,(diff?'−':sign)+a*b+'x',diff?'−'+v2:v2]];
 if(kind<=7)return make(product,rows,expanded,target,diff?squares:middle,
  diff?t(`The terms +${a*b}x and −${a*b}x cancel. The difference of squares is ${expanded}.`,`+${a*b}x 與 −${a*b}x 互相抵消。平方差為 ${expanded}。`):
  t(`The two cross products give ${sign}${m}x. The last term is positive. Result: ${expanded}.`,`兩個交叉乘積之和為 ${sign}${m}x，末項為正。得 ${expanded}。`),
  t('Name the two parts and show what happens to the cross products.','指出兩部分，並列出交叉乘積如何合併。'));
 if(kind===12){
  const k=pick([m,-m,a*b]),id=k===m?'plus':k===-m?'minus':'neither';
  return make(`${u2} ${k<0?'−':'+'} ${Math.abs(k)}x + ${v2}`,[[u2,`±${m}x`,v2]],id,
   t('Which square matches? Explain using the middle term.','哪個平方式符合？用中間項解釋。'),middle,
   t(`The middle term must be +${m}x or −${m}x. `+(id==='neither'?'Neither square matches.':id==='plus'?`Choose (${u} + ${v})².`:`Choose (${u} − ${v})².`),
    `中間項須為 +${m}x 或 −${m}x。`+(id==='neither'?'兩者均不符合。':id==='plus'?`選 (${u} + ${v})²。`:`選 (${u} − ${v})²。`)),middle,
   [{id:'plus',label:t(product,product)},{id:'minus',label:t(`(${u} − ${v})²`,`(${u} − ${v})²`)},{id:'neither',label:t('Neither','兩者皆非')}]);
 }
 return make(expanded,rows,product,t('Factorise using an identity.','運用恆等式作因式分解。'),diff?squares:middle,
  diff?t(`Write (${u})² − ${v}². The factors give ${product}.`,`寫成 (${u})² − ${v}²。因式分解得 ${product}。`):
  t(`The outer terms are (${u})² and ${v}². The middle term is ${sign}2 × ${u} × ${v}, so the square is ${product}.`,`首末兩項為 (${u})² 和 ${v}²。中間項為 ${sign}2 × ${u} × ${v}，故得 ${product}。`),verify);
}


export function generateIdentities(id,seed,version=1){
 const i=identitiesFamilies.findIndex(f=>f.id===id),f=identitiesFamilies[i];
 if(!f||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Identity question version unavailable.');
 const rand=seededRandom(id+':'+seed),q=itProblem(i+1,v=>v[Math.floor(rand()*v.length)]);
 if(q.options)for(let j=q.options.length-1;j>0;j--){
  const k=Math.floor(rand()*(j+1));
  [q.options[j],q.options[k]]=[q.options[k],q.options[j]];
 }
 const contract={type:f.contract};
 if(f.contract!=='manual')contract.answer=q.answer;
 if(f.contract==='number')contract.form='number-literal';
 if(f.contract==='expression')contract.form='expanded';
 return {id,seed,version,objective:f.objective,classification:f.classification,resourceState:'author-draft',contract,
  manualReason:true,marks:f.contract==='manual'?3:2,lines:5,math:'',diagram:{type:'identities-grid'},exposureKey:id+':'+q.model.given+':'+q.prompt.en,...q};
}
export function identitiesFeedback(q,input){
 if(q.diagram?.type!=='identities-grid')return null;
 if(q.id==='IT01')return dataText('One mismatch settles the question. One match leaves other values to check.','一個反例足以否定恆等式。只驗證一個值並不足夠。');
 return q.hint;
}
