import test from 'node:test';
import assert from 'node:assert/strict';
import {parseRadixLiteral,formatRadixLiteral} from '../src/math/radix-integer.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {generate,families,makeItems} from '../src/math/registry.mjs';
import {indicesLessons,indicesExamples} from '../src/lessons/indices.mjs';
import {createPaper,identity,validatePaper} from '../src/papers/paper.mjs';
import {renderPaper} from '../src/papers/render.mjs';
import {createSession,answer,setAnswerDraft,validateSession} from '../src/app/session.mjs';
const hexContract=n=>({type:'radix-integer',version:1,inputBase:10,outputBase:16,value:String(n)});
test('every whole number 0–255 round-trips by independent hexadecimal positional weights',()=>{
 for(let n=0;n<=255;n++){
  const hex=formatRadixLiteral(BigInt(n),16);
  assert.equal([...hex].reduce((x,c)=>x*16+'0123456789ABCDEF'.indexOf(c),0),n);
  assert.equal(parseRadixLiteral(hex,16).value,BigInt(n));
  assert.equal(markAnswer(hexContract(n),'00'+hex.toLowerCase()).status,'correct');
  assert.equal(markAnswer({...hexContract(n),inputBase:16,outputBase:10},String(n)).status,'correct');
 }
 for(const x of ['0x2a','2G','-2a','+2A','2.A','2 a','２Ａ','F/2'])assert.equal(markAnswer(hexContract(42),x).status,'invalid',x);
 assert.equal(markAnswer(hexContract(42),'29').status,'incorrect');
});
test('enrichment alternates both directions in sessions, papers, retries and authored examples',()=>{
 const lesson=indicesLessons.find(l=>l.id==='IX-L6');
 assert.equal(lesson.classification,'enrichment');
 assert.equal(families.find(f=>f.id==='IX10').classification,'enrichment');
 assert.deepEqual(indicesExamples(lesson).map(q=>q.contract.inputBase),[16,10]);
 let models=new Set(),values=new Set();
 for(let i=0;i<100;i++){
  const items=makeItems(['IX10'],'hex-'+i,6);
  assert.deepEqual(items.map(q=>q.contract.inputBase),[16,10,16,10,16,10]);
  for(const [j,q] of items.entries()){
   const {n,inputBase,outputBase,mode}=q.model;
   models.add(mode);values.add(n);
   assert.equal(q.math,n.toString(inputBase).toUpperCase()+'_'+inputBase);
   assert.equal(q.answer,n.toString(outputBase).toUpperCase());
   assert.equal(generate('IX10','hex-'+i+':'+j+':retry-4').contract.inputBase,inputBase);
  }
 }
 assert.equal(models.size,5);assert.ok(values.has(255)&&values.has(0));
});
test('hex input retains original case and leading zeros; both paper languages label bases',async()=>{
 const s=createSession(['IX10'],'hex-draft','practice',4),q=s.items[1],raw='00'+q.answer.toLowerCase();
 setAnswerDraft(s,1,raw);
 assert.equal(validateSession(JSON.parse(JSON.stringify(s))).responses[1].input,raw);
 assert.equal(answer(s,1,raw).status,'correct');
 assert.equal(s.responses[1].manualReview,null);
 for(const lang of ['en','zh']){
  const p=createPaper(['IX10'],'hex-paper',6,lang),hash=await identity(p);
  assert.deepEqual(validatePaper(JSON.parse(JSON.stringify(p))),p);
  const paper=renderPaper(p,hash),key=renderPaper(p,hash,true);
  assert.equal((paper.match(/<msub>/g)||[]).length,6);
  assert.equal((key.match(/class="solution"/g)||[]).length,6);
  assert.ok(!paper.includes('class="solution"')&&key.includes(hash.slice(0,12)));
 }
});
