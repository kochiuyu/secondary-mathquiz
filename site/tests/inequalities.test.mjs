import test from 'node:test';
import assert from 'node:assert/strict';
import {parseLinearInequality,linearInequalitiesEquivalent,markInequality,INEQUALITY_CONTRACT_VERSION,INEQUALITY_LIMITS} from '../src/math/inequalities.mjs';
import {InputError} from '../src/math/exact.mjs';

const relations=['<','<=','>','>='],reverse={'<':'>','<=':'>=','>':'<','>=':'<='};
const makeContract=(relation='<',n='3',d='1',form='solved')=>({type:'linear-inequality',version:1,variable:'x',domain:'real',relation,boundary:{n:String(n),d:String(d)},...(form===null?{}:{form})});
const status=(input,contract=makeContract(),lang='en')=>markInequality(contract,input,lang).status;
const gcd=(a,b)=>b?gcd(b,a%b):a<0n?-a:a;
function refFraction(n,d=1n){n=BigInt(n);d=BigInt(d);if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return {n:n/g,d:d/g};}
const refText=q=>`${q.n}/${q.d}`;
function reference(a,b,op,c,d){
 // Direct cross-products of independent rational pairs; no Q or production parser.
 const an=a.n*c.d-c.n*a.d,ad=a.d*c.d,bn=d.n*b.d-b.n*d.d,bd=d.d*b.d;
 if(!an){const left=b.n*d.d,right=d.n*b.d,truth=op==='<'?left<right:op==='<='?left<=right:op==='>'?left>right:left>=right;return {kind:truth?'all':'empty'};}
 return {kind:'ray',relation:an<0n?reverse[op]:op,boundary:refFraction(bn*ad,bd*an)};
}

test('2,400 affine comparisons match an independent rational cross-product oracle',()=>{
 let state=17017;const next=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state;},integer=(a,b)=>a+next()%(b-a+1),fraction=()=>refFraction(integer(-9,9),integer(1,5));
 const kinds=new Set(),directions=new Set();
 for(let i=0;i<600;i++)for(const op of relations){
  const a=fraction(),b=fraction(),c=i%11===0?a:fraction(),d=fraction();
  const input=`(${refText(a)})*x+(${refText(b)})${op}(${refText(c)})*x+(${refText(d)})`;
  const expected=reference(a,b,op,c,d),actual=parseLinearInequality(input);kinds.add(actual.kind);assert.equal(actual.kind,expected.kind,input);
  if(actual.kind==='ray'){assert.equal(actual.relation,expected.relation,input);assert.equal(String(actual.boundary.n),String(expected.boundary.n),input);assert.equal(String(actual.boundary.d),String(expected.boundary.d),input);directions.add(actual.relation);}
 }
 assert.deepEqual([...kinds].sort(),['all','empty','ray']);assert.equal(directions.size,4);
});

test('1,200 independently constructed equivalent comparisons preserve sign, boundary and requested form',()=>{
 for(let i=0;i<300;i++)for(const op of relations){
  const r=refFraction(i%23-11,i%5+1),k=i%2?-(i%5+2):i%5+2,b=BigInt(i%19-9);
  const right=refFraction(BigInt(k)*r.n+b*r.d,r.d),display=k<0?reverse[op]:op;
  const input=`(${k})*x+(${b})${display}(${refText(right)})`,contract=makeContract(op,r.n,r.d);
  assert.equal(status(input,contract),'wrong-form',input);assert.equal(status(input,{...contract,form:undefined}),'correct',input);
  assert.equal(status(`x${op}${refText(r)}`,contract),'correct');assert.equal(status(`${refText(r)}${reverse[op]}x`,contract),'correct');
  assert.ok(linearInequalitiesEquivalent(input,`x${op}${refText(r)}`));
 }
});

test('solved-form checking is structural and accepts harmless signs, parentheses and reversed sides',()=>{
 const contract=makeContract('<',3,2);
 for(const input of ['x<3/2','(x)<1.5','3/2>x','((1.5 > (+x)))','x<6/4','x<(-3)/(-2)','+x<+1.5'])assert.equal(status(input,contract),'correct',input);
 assert.equal(status('x<(.5)',contract),'incorrect');assert.equal(status('x<1/(2)',contract),'incorrect');
 for(const input of ['2x<3','x+0<1.5','x<1+.5','-x>-1.5','1x<3/2','x/1<3/2','x<(3/(2+0))','x<(1.5/1)'])assert.equal(status(input,contract),'wrong-form',input);
 assert.equal(status('x<(.5)',makeContract('<',1,2)),'correct');assert.equal(status('x<1/(2)',makeContract('<',1,2)),'correct');
});

test('direction and strictness are separate exact parts of every real-ray answer',()=>{
 for(const relation of relations){
  const expected=makeContract(relation,-3,2);
  for(const entered of relations)assert.equal(status(`x${entered}-3/2`,expected),entered===relation?'correct':'incorrect');
  assert.match(markInequality(expected,`x${reverse[relation]}-3/2`).message,/side/);
  const otherStrictness=relation.length===1?relation+'=':relation[0];assert.match(markInequality(expected,`x${otherStrictness}-3/2`).message,/included/);
 }
});

test('negative coefficients and bracketed both-side expressions reverse direction exactly once',()=>{
 const cases=[['-2x+1<=7','>=','-3','1'],['2(x-1)<x+3','<','5','1'],['(x+1)/(-2)>=3','<=','-7','1'],['-3(x-2)<x+8','>','-1','2'],['(2x-1)/3 > (x+2)/2','>','8','1']];
 for(const [input,relation,n,d] of cases){const result=parseLinearInequality(input);assert.equal(result.kind,'ray');assert.equal(result.relation,relation,input);assert.equal(result.boundary.toString(),d==='1'?n:n+'/'+d,input);assert.equal(status(input,makeContract(relation,n,d,null)),'correct');}
});

test('nearby finite decimals and boundaries beyond floating precision never become exact matches',()=>{
 assert.equal(status('x < 0.3333333333',makeContract('<',1,3)),'incorrect');assert.equal(status('x < 333333333/1000000000',makeContract('<',1,3)),'incorrect');
 assert.equal(status('x<1.5',makeContract('<',3,2)),'correct');
 const a=999999999999n**2n,input='(999999999999*999999999999)*x<(999999999999*999999999999)+1';
 assert.equal(status(input,makeContract('<',a+1n,a,null)),'correct');assert.equal(status(input,makeContract('<',1,1,null)),'incorrect');
 assert.equal(parseLinearInequality(input).boundary.n,a+1n);
});

test('nonlinear, variable-denominator, power, compound and code-like inputs remain unsupported',()=>{
 const inputs=['x*x<3','(x-x)*x<3','x/(x-x+1)<3','x/(0*x+1)<3','x/y<3','y<3','x^1<3','x^2-x^2+x<3','sqrt(x)<3','1<x<3','x<1 or x>3','x<1 and x>0','x<=3&&x>=1','(-infinity,3)','x!=3','x=3','Math.random()<3','globalThis.alert(1)','<img src=x onerror=alert(1)>'];
 for(const input of inputs)assert.equal(status(input),'unsupported',input);
 let called=false;const object={toString(){called=true;throw Error('Do not call learner code.');}};assert.equal(status(object),'unsupported');assert.equal(called,false);
});

test('malformed comparisons and missing operands are reported as invalid without inventing values',()=>{
 for(const input of ['x','3','x<','<3','x<()','x<(3','x<3)','x<1 2','x<3+','x<*3','x<1..2'])assert.ok(['invalid','unsupported'].includes(status(input)),input);
 assert.equal(status(''),'empty');assert.equal(status('   '),'empty');assert.equal(status('x<3'),'correct');
});

test('Unicode relation/minus/fullwidth notation is accepted while compatibility powers are rejected',()=>{
 assert.equal(status('ｘ ≤ １．５',makeContract('<=',3,2)),'correct');
 assert.equal(status('−２ｘ＋１≤７',makeContract('>=',-3,1,null)),'correct');
 assert.equal(status('x × 2 ÷ -1 ≥ −6',makeContract('<=',3,1,null)),'correct');
 for(const input of ['2²x<3','x²<3','x⁰<3','x₁<3','x⁻¹<3'])assert.equal(status(input),'unsupported',input);
});

test('character, token, sign and parenthesis limits include the combined recursive depth',()=>{
 assert.equal(INEQUALITY_LIMITS.characters,160);assert.equal(INEQUALITY_LIMITS.tokens,80);assert.equal(INEQUALITY_LIMITS.depth,12);assert.ok(Object.isFrozen(INEQUALITY_LIMITS));
 assert.equal(status('x<3'+' '.repeat(157)),'correct');assert.equal(status('x<3'+' '.repeat(158)),'unsupported');
 const eighty='x<+'+'1+'.repeat(38)+'1';assert.equal(parseLinearInequality(eighty).boundary.toString(),'39');assert.equal(status('x<++'+'1+'.repeat(38)+'1'),'unsupported');
 assert.equal(status('('.repeat(12)+'x'+')'.repeat(12)+'<3'),'correct');assert.equal(status('('.repeat(13)+'x'+')'.repeat(13)+'<3'),'unsupported');
 assert.equal(status('('.repeat(12)+'x<3'+')'.repeat(12)),'correct');assert.equal(status('('.repeat(12)+'+x<3'+')'.repeat(12)),'unsupported');
 assert.equal(status('+'.repeat(12)+'x<3'),'correct');assert.equal(status('+'.repeat(13)+'x<3'),'unsupported');
});

test('numeric literal and intermediate coefficient growth are bounded before large calculations',()=>{
 assert.equal(parseLinearInequality('x<999999999999').boundary.toString(),'999999999999');assert.equal(status('x<1000000000000'),'unsupported');
 assert.equal(parseLinearInequality('x<.000000000001').boundary.toString(),'1/1000000000000');
 const product=n=>'x<'+Array(n).fill('999999999999').join('*');assert.equal(parseLinearInequality(product(5)).kind,'ray');assert.equal(status(product(6)),'unsupported');
 assert.equal(status('x<1/('+Array(6).fill('999999999999').join('*')+')'),'unsupported');
});

test('zero net coefficients yield all/empty internally and never become an invented ray',()=>{
 const cases=[['x-x<1','all'],['0*x<0','empty'],['0*x<=0','all'],['0*x>0','empty'],['0*x>=0','all'],['2x+1<2x','empty'],['2x+1>2x','all'],['3<2','empty'],['1<2','all']];
 for(const [input,kind] of cases){assert.deepEqual(parseLinearInequality(input),{kind});assert.equal(status(input),'unsupported');}
 assert.ok(linearInequalitiesEquivalent('x-x<1','2>1'));assert.ok(linearInequalitiesEquivalent('x-x>1','2<1'));assert.ok(!linearInequalitiesEquivalent('x-x>1','2>1'));
 for(const input of ['x/(2-2)<3','x<1/0','0/0<x'])assert.equal(status(input),'invalid');
 assert.equal(status('x/(x-x)<3'),'unsupported');
});

test('versioned real-ray contracts round-trip and reject malformed, unreduced or out-of-scope encodings',()=>{
 assert.equal(INEQUALITY_CONTRACT_VERSION,1);const original=makeContract('<=',-3,2),before=JSON.stringify(original);assert.equal(status('x<=-1.5',JSON.parse(before)),'correct');assert.equal(JSON.stringify(original),before);
 const bad=[null,[],{}, {...original,version:2},{...original,variable:'n'},{...original,domain:'integer'},{...original,relation:'='},{...original,form:'expanded'},{...original,answer:'x<=-3/2'},
  ...[{n:'-6',d:'4'},{n:'0',d:'2'},{n:'-0',d:'1'},{n:'+3',d:'2'},{n:'03',d:'2'},{n:3,d:'2'},{n:'3',d:'0'},{n:'3',d:'-2'},{n:'3',d:'02'},{n:'3',d:'2',extra:true},{n:'9'.repeat(100000),d:'1'}].map(boundary=>({...original,boundary}))];
 for(const contract of bad)assert.equal(markInequality(contract,'x<=-3/2').status,'unsupported');
 for(const key of ['type','version','variable','domain','relation','boundary']){const contract={...original};delete contract[key];assert.equal(markInequality(contract,'x<=-3/2').status,'unsupported');}
 assert.equal(status('x<0',makeContract('<',0,1)),'correct');
});

test('feedback is bilingual, parsed values are caller-owned and failures do not poison later parses',()=>{
 const c=makeContract('<',3,2),frozen=Object.freeze({...c,boundary:Object.freeze({...c.boundary})});assert.equal(status('x<1.5',frozen),'correct');
 const q=parseLinearInequality('x<3/2');q.boundary.n=0n;assert.equal(parseLinearInequality('x<3/2').boundary.n,3n);
 for(const input of ['', 'x<', 'sqrt(x)<2', 'x<1/0', 'x-x<1','2x<3','x<=1.5','x>1.5','x<1.4']){
  const result=markInequality(c,input,'zh');assert.match(result.message,/[\u3400-\u9fff]/);assert.ok(!result.message.includes('\ufffd'));
 }
 assert.throws(()=>parseLinearInequality('x<1/0'),InputError);assert.equal(status('x<1.5',c),'correct');assert.equal(status('x<1.5',c,'unknown-language'),'correct');
});
