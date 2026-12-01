import test from 'node:test';
import assert from 'node:assert/strict';
import {parseRadixLiteral,formatRadixLiteral} from '../src/math/radix-integer.mjs';
import {families,generate} from '../src/math/registry.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {createSession,answer,validateSession,setAnswerDraft} from '../src/app/session.mjs';
import {createPaper,identity,validatePaper} from '../src/papers/paper.mjs';
import {renderPaper} from '../src/papers/render.mjs';
import {indicesLessons,indicesExamples,recordedIndexExamples} from '../src/lessons/indices.mjs';
import {math} from '../src/renderers/math.mjs';
const contract=(value='5',outputBase=2)=>({type:'radix-integer',version:1,inputBase:outputBase===2?10:2,outputBase,value});
test('0–255 round-trip in both directions with an independent position sum',()=>{
 for(let n=0;n<=255;n++){
  const binary=formatRadixLiteral(BigInt(n),2);
  assert.equal([...binary].reverse().reduce((v,d,i)=>v+Number(d)*2**i,0),n);
  assert.equal(parseRadixLiteral(binary,2).value,BigInt(n));
  assert.equal(markAnswer(contract(String(n)),'00'+binary).status,'correct');
  assert.equal(markAnswer(contract(String(n),10),String(n)).status,'correct');
 }
});
test('radix contract rejects truncated, mixed or unsupported literals',()=>{
 const c=contract();
 assert.equal(markAnswer(c,' 00101 ').status,'correct');
 assert.equal(markAnswer(c,'10').status,'incorrect');
 for(const bad of ['2','3','4','5','6','7','8','9','101z','0b101','0x5','+101','-101','1.01','1 01','1_01','101₂','１01','1/1','1\n01'])assert.equal(markAnswer(c,bad,'zh').status,'invalid',bad);
 assert.equal(markAnswer(c,'').status,'empty');
 assert.equal(markAnswer(c,'1'.repeat(65)).status,'unsupported');
 assert.equal(markAnswer({...c,version:2},'101').status,'unsupported');
 assert.equal(markAnswer({...c,outputBase:10},'5').status,'unsupported');
 assert.equal(parseRadixLiteral('18446744073709551616',10).status,'unsupported');
 assert.match(math('101_2','IX08','zh'),/二進數 101.*<msub>/);
 assert.doesNotMatch(math('<script>','IX08'),/<script>/);
});
test('both Non-foundation directions are reproducible across all shape pools',()=>{
 const l=indicesLessons.find(x=>x.id==='IX-L5');assert.equal(l.classification,'non-foundation');
 assert.deepEqual(indicesExamples(l).map(q=>q.id),l.families);
 assert.ok(indicesExamples(l).every(q=>recordedIndexExamples(['lesson:IX-L5:v1']).some(x=>x.exposureKey===q.exposureKey)));
 for(const id of l.families){
  assert.equal(families.find(x=>x.id===id).classification,'non-foundation');
  const modes=new Set();
  for(let i=0;i<1000;i++){
   const q=generate(id,'oracle-'+i),n=q.model.n;
   modes.add(q.model.mode);
   assert.ok(Number.isInteger(n)&&n>=0&&n<=255);
   assert.equal(q.math,(id==='IX08'?n.toString(2):String(n))+'_'+q.contract.inputBase);
   assert.equal(q.answer,id==='IX08'?String(n):n.toString(2));
   assert.equal(markAnswer(q.contract,'00'+q.answer).status,'correct');
   assert.deepEqual(q,generate(id,'oracle-'+i));
  }
  assert.equal(modes.size,6);
 }
 assert.throws(()=>generate('IX08','seed',2),/unavailable/);
});
test('saved drafts keep zeros and manual reasons separate; bilingual papers match their keys',async()=>{
 const s=createSession(['IX09'],'binary-draft','practice',4),value='00'+s.items[0].answer;
 assert.equal(answer(s,0,'2').status,'invalid');setAnswerDraft(s,0,value);
 assert.equal(s.responses[0].attempts.length,0);
 assert.equal(validateSession(JSON.parse(JSON.stringify(s))).responses[0].input,value);
 assert.equal(answer(s,0,value).status,'correct');assert.equal(s.responses[0].manualReview,null);
 for(const lang of ['en','zh']){
  const p=createPaper(['IX08','IX09'],'binary-test',6,lang),hash=await identity(p);
  assert.deepEqual(validatePaper(JSON.parse(JSON.stringify(p))),p);
  for(const key of [false,true]){
   const html=renderPaper(p,hash,key);
   assert.equal((html.match(/<msub>/g)||[]).length,6);
   assert.equal((html.match(/class="solution"/g)||[]).length,key?6:0);
   assert.ok(html.includes(hash.slice(0,12)));
  }
 }
});
