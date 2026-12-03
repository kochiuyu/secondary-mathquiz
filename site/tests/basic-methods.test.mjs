import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {basicFamilies,basicExposureKey,generateBasic} from '../src/math/basic.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {shortDivision} from '../src/math/basic-methods.mjs';
import {basicLessons,basicLessonExamples,recordedBasicExamples} from '../src/lessons/basic.mjs';
import {answer,createSession,evidenceSummary,setReason,validateSession} from '../src/app/session.mjs';
import {identity,validatePaper} from '../src/papers/paper.mjs';
import {basicLadderResult} from '../src/renderers/basic-ladder.mjs';
import {diagram} from '../src/renderers/math.mjs';

test('prime products distinguish equivalent value, requested form and unrecognised notation',()=>{
 const contract={type:'prime-product',target:72};
 const inputs={
  correct:['2³ × 3²','3^2 * 2^3','3²x2³','２＾３＊３＾２','3 ^ 2 ⋅ 2³'],
  'wrong-form':['72','8 × 9','2 × 2² × 3²','1 × 2³ × 3²','3² × 2 × 2 × 2'],
  incorrect:['2² × 3³','2^3','2 × 3','7^99'],
  invalid:['2²3','2²^3','2^3²','2⁰','2⁰²','2₃','2^-3','2×','2××3','2 ** 3',
   '2.0 × 36','0^1','1/2','(2^3)*9','2^100','72=2^3*3^2'],
  empty:['','  '],unsupported:['2'.repeat(161)]
 };
 for(const lang of ['en','zh'])for(const [status,answers] of Object.entries(inputs))for(const input of answers){
  const result=markAnswer(contract,input,lang);
  assert.equal(result.status,status,JSON.stringify(input));
  assert.ok(lang==='zh'?/\p{Script=Han}/u.test(result.message):/[a-z]/i.test(result.message));
 }
 assert.equal(markAnswer({type:'prime-product',target:13},'13^1').status,'correct');
 assert.equal(markAnswer({type:'prime-product',target:1024},'2¹⁰').status,'correct');
});

function primeList(value){
 const factors=[];
 for(let n=value;n>1;){
  let divisor=2;
  while(n%divisor!==0)divisor++;
  factors.push(divisor);n/=divisor;
 }
 return factors;
}
function commonDivisor(values){
 for(let n=Math.min(...values);n>=1;n--)if(values.every(v=>v%n===0))return n;
}
function commonMultiple(values){
 const stride=Math.max(...values);
 for(let n=stride;n<=values.reduce((a,b)=>a*b,1);n+=stride)if(values.every(v=>n%v===0))return n;
}
function verifyLadder(values,operation,reverse,expected){
 const ladder=shortDivision(values,operation,reverse);
 let current=[...values],product=1;
 for(const {divisor,values:row} of ladder.rows){
  assert.deepEqual(row,current);
  assert.deepEqual(primeList(divisor),[divisor]);
  const multiples=row.filter(n=>n%divisor===0).length;
  assert.ok(multiples>=(operation==='gcd'?values.length:2));
  current=row.map(n=>n%divisor===0?n/divisor:n);
  product*=divisor;
 }
 assert.deepEqual(ladder.bottom,current);
 if(operation==='gcd')assert.equal(commonDivisor(current),1);
 else{
  for(let i=0;i<current.length;i++)for(let j=i+1;j<current.length;j++)assert.equal(commonDivisor([current[i],current[j]]),1);
  product*=current.reduce((a,b)=>a*b,1);
 }
 assert.equal(product,expected);assert.equal(ladder.result,expected);
}

test('1,200 generated method questions agree with independent factors, divisors, multiples and row arithmetic',()=>{
 const seen=new Set(),shapes=new Set();
 for(let i=0;i<400;i++){
  const factor=generateBasic('BC09','method-'+i);
  const primes=primeList(factor.model.n),counts=new Map();
  for(const p of primes)counts.set(p,(counts.get(p)||0)+1);
  const alternate=[...counts].reverse().map(([base,power])=>base+'^'+power).join('*');
  assert.equal(markAnswer(factor.contract,alternate).status,'correct');
  assert.equal(markAnswer(factor.contract,factor.answer).status,'correct');
  assert.deepEqual(factor,generateBasic('BC09','method-'+i));
  seen.add(primes.length===1?'prime':counts.size===1?'power':counts.size===primes.length?'square-free':'mixed');
  for(const [id,op] of [['BC10','gcd'],['BC11','lcm']]){
   const q=generateBasic(id,'method-'+i),values=q.model.numbers;
   const expected=op==='gcd'?commonDivisor(values):commonMultiple(values);
   assert.equal(q.answer,String(expected));assert.deepEqual(q,generateBasic(id,'method-'+i));
   for(const reverse of [false,true])verifyLadder(values,op,reverse,expected);
   assert.equal(q.manualReason,true);assert.ok(q.reasonRubric.en&&q.reasonRubric.zh);
   shapes.add(values.length);if(values.includes(1))shapes.add('unit');if(new Set(values).size===1)shapes.add('equal');
  }
 }
 assert.deepEqual(seen,new Set(['prime','power','square-free','mixed']));
 assert.deepEqual(shapes,new Set([2,3,'unit','equal']));
 for(const lang of ['en','zh'])for(const first of [2,3]){
  const text=basicLadderResult(first,lang);
  assert.match(text,new RegExp('<tbody><tr><th scope="row">'+first+'</th>'));
  assert.match(text,/180/);
 }
});

test('freshness spans prime-recognition and written tasks and both methods of finding GCD or LCM',()=>{
 const [prime,gcd,lcm]=basicLessonExamples(basicLessons.find(l=>l.id==='BC-L4'));
 assert.match(prime.answer,/²|³/);assert.match(prime.answer,/ × /);
 assert.ok(shortDivision(gcd.model.numbers,'gcd').rows.length>=2);
 assert.ok(shortDivision(lcm.model.numbers,'lcm').rows.some(r=>r.values.some(n=>n%r.divisor!==0)));
 const lessonIds=basicLessons.map(l=>'lesson:'+l.id+':v1');
 const seen=new Set(recordedBasicExamples(lessonIds).map(q=>q.exposureKey));
 for(const n of [60,72])assert.ok(seen.has(basicExposureKey('BC09',{kind:'write-primes',n})));
 assert.equal(basicExposureKey('BC03',{kind:'prime-factorisation',powers:[3,2,0]}),basicExposureKey('BC09',{kind:'write-primes',n:72}));
 for(const [newId,oldId,kind] of [['BC10','BC04','gcd'],['BC11','BC05','lcm']]){
  const original=basicExposureKey(oldId,{kind,numbers:[20,18,12]});
  assert.equal(original,basicExposureKey(newId,{numbers:[12,18,20]}));assert.ok(seen.has(original));
 }
});

test('historical bilingual eight-question papers reopen and new attempts and methods survive a saved session',async()=>{
 for(const lang of ['en','zh']){
  const saved=JSON.parse(readFileSync(new URL('../samples/basic/'+lang+'_Specification.json',import.meta.url),'utf8'));
  const oldHash=await identity(saved);assert.equal(validatePaper(saved),saved);assert.equal(await identity(saved),oldHash);
  for(const item of saved.items)assert.deepEqual(generateBasic(item.question.id,item.question.seed),item.question);
 }
 assert.equal(basicFamilies.length,11);
 const session=createSession(['BC09','BC10','BC11'],'saved-methods','check',3);
 for(const [i,q] of session.items.entries()){
  if(i===0){assert.equal(answer(session,i,'1 × '+q.model.n).status,'wrong-form');}
  else{
   setReason(session,i,'My rows\nMy stopping rule');
   for(const lang of ['en','zh']){
    const blank=diagram(q,lang),key=diagram(q,lang,true);
    assert.match(blank,/data-ladder="record"/);assert.match(blank,/____/);
    assert.match(key,/data-ladder="worked"/);assert.doesNotMatch(key,/____/);
   }
  }
  assert.equal(answer(session,i,q.answer).status,'correct');
 }
 assert.deepEqual(validateSession(structuredClone(session)),session);
 assert.equal(evidenceSummary(session).correct,3);assert.equal(evidenceSummary(session).manualPending,2);
});
