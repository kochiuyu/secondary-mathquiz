import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
import {generate,families} from '../src/math/registry.mjs';
import {rationalFloor,rationalCeiling,inequalityCountExtreme,inequalityContextFamilies,inequalityContextExposureKey} from '../src/math/inequality-contexts.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {inequalityLessons,recordedInequalityExamples} from '../src/lessons/inequalities.mjs';
import {inequalityHub,inequalityLessonView} from '../src/app/inequality-views.mjs';
import {createSession,answer,setReason,setAnswerDraft,selfReviewReason,evidenceSummary,avoidExposedExamples,validateBackup} from '../src/app/session.mjs';
import {createPaper,validatePaper,canonical,identity} from '../src/papers/paper.mjs';
import {renderPaper} from '../src/papers/render.mjs';
const icPair=q=>[BigInt(q.n),BigInt(q.d)],icAdd=(a,b)=>[a[0]*b[1]+b[0]*a[1],a[1]*b[1]],icMul=(a,b)=>[a[0]*b[0],a[1]*b[1]],icDiff=(a,b)=>a[0]*b[1]-b[0]*a[1];
const icTruth=(n,r)=>r==='<'?n<0n:r==='<='?n<=0n:r==='>'?n>0n:n>=0n;
test('exact floor and ceiling respect signed rational ordering, large integers and strict limits',()=>{
 for(let n=-600;n<=600;n++)for(let d=1;d<=7;d++){
  const q={n:String(n),d:String(d)},f=rationalFloor(q),c=rationalCeiling(q),N=BigInt(n),D=BigInt(d);
  assert.ok(f*D<=N&&(f+1n)*D>N);assert.ok(c*D>=N&&(c-1n)*D<N);
 }
 const big=10n**50n;assert.equal(rationalFloor({n:String(-big-1n),d:'3'}),(-big-1n)/3n-((-big-1n)%3n?1n:0n));
 assert.deepEqual(['<','<=','>','>='].map(r=>inequalityCountExtreme({n:'6',d:'1'},r).count),['5','6','7','6']);
 assert.deepEqual(['<','<=','>','>='].map(r=>inequalityCountExtreme({n:'13',d:'2'},r).count),['6','6','7','7']);
 assert.equal(inequalityCountExtreme({n:'-7',d:'3'},'>=').count,'0');assert.equal(inequalityCountExtreme({n:'0',d:'1'},'<').count,null);
 assert.equal(inequalityCountExtreme({n:'-1',d:'2'},'<=').count,null);assert.throws(()=>inequalityCountExtreme({n:'1',d:'0'},'<='));assert.throws(()=>inequalityCountExtreme({n:'1',d:'1'},'='));
});
test('2,000 contextual models match independent original-constraint enumeration and adjacent-count checks',()=>{
 const kinds=new Set(),relations=new Set(),boundaries=new Set(),extrema=new Set(),zeros=new Set();let negative=false;
 for(const f of inequalityContextFamilies)for(let i=0;i<1000;i++){
  const q=generate(f.id,'context-oracle-'+i),m=q.model,b=icPair(m.base),rate=icPair(m.rate),a=icPair(m.coefficient),limit=icPair(m.limit),r=icPair(m.boundary);
  const original=n=>icAdd(b,icMul(a,[BigInt(n),1n])),valid=n=>n>=0&&icTruth(icDiff(original(n),limit),m.relation);
  const feasible=Array.from({length:51},(_,n)=>n).filter(valid);assert.ok(feasible.length);const expected=m.extreme.kind==='minimum'?feasible[0]:feasible.at(-1);
  assert.equal(m.extreme.count,String(expected));assert.equal(m.neighbor,String(m.extreme.kind==='minimum'?expected-1:expected+1));assert.ok(valid(expected));assert.ok(!valid(Number(m.neighbor)));
  assert.equal(icDiff(icAdd(b,icMul(a,r)),limit),0n);assert.equal(icDiff(icPair(m.total),original(expected)),0n);assert.equal(icDiff(icPair(m.neighborTotal),original(Number(m.neighbor))),0n);
  assert.equal(a[0]<0n,m.kind==='remaining');assert.ok(rate[0]>0n);assert.ok(limit[0]>=0n);assert.equal(markAnswer(q.contract,q.answer).status,'correct');assert.deepEqual(q,generate(q.id,q.seed,q.version));
  for(const field of ['prompt','hint','solution','reasonRubric'])assert.match(q[field].zh,/[\u3400-\u9fff]/);
  assert.match(q.prompt.en,/nonnegative whole/);assert.ok(q.manualReason);assert.ok(q.solution.en.includes('original'));
  if(q.id==='LI07'){
   assert.equal(q.options.length,4);assert.equal(new Set(q.options.map(o=>o.id)).size,4);assert.equal(new Set(q.options.map(o=>o.label.en)).size,4);assert.ok(q.prompt.en.includes('direct translation'));
   const correct=q.options.find(o=>o.id===q.answer).label.en;assert.ok(correct.includes(String(m.base.n/m.base.d))||correct.includes(m.base.n));assert.ok(correct.includes(m.kind==='remaining'?'−':'+'));assert.ok(correct.includes(m.relation.replace('<=','≤').replace('>=','≥')));
  }else{assert.equal(q.answer,String(expected));assert.equal(markAnswer(q.contract,String(expected+1)).status,'incorrect');assert.equal(markAnswer(q.contract,q.answer+'+0').status,'wrong-form');assert.ok(q.answerUnit.en);}
  kinds.add(m.kind);relations.add(m.solvedRelation);boundaries.add(m.boundary.d==='1'?'integer':'fraction');extrema.add(m.extreme.kind);if(expected===0)zeros.add(m.kind);negative||=BigInt(m.boundary.n)<0n;
 }
 assert.equal(kinds.size,3);assert.equal(relations.size,4);assert.equal(boundaries.size,2);assert.equal(extrema.size,2);assert.ok(zeros.size>=2);assert.ok(negative);assert.equal(families.filter(f=>!f.development).length,162);
 assert.throws(()=>generate('LI07','seed',2),/unavailable/);
});
test('context choices and final counts preserve drafts, manual reasons, backups and reviewed-answer invalidation',()=>{
 const s=createSession(['LI07','LI08'],'context-state','check',4);
 s.items.forEach((q,i)=>{answer(s,i,q.answer);setReason(s,i,'I defined the count and unit, modelled the original limit and checked the adjacent count.');s.responses[i].solution=true;selfReviewReason(s,i);});
 assert.equal(evidenceSummary(s).automaticTotal,4);assert.equal(evidenceSummary(s).correct,4);assert.equal(evidenceSummary(s).selfReviewed,4);
 setAnswerDraft(s,0,'changed');setReason(s,1,'Revised domain explanation');assert.equal(s.responses[0].manualReview,null);assert.equal(s.responses[1].manualReview,null);
 const backup={kind:'secondary-mathquiz-progress',schema:1,profile:{name:'Context learner',sessions:[s],studied:[]}};validateBackup(JSON.parse(JSON.stringify(backup)));
 for(const mutate of [q=>q.model.extreme.count='999',q=>q.model.base.n='999',q=>q.answer='forged',q=>q.version=2]){const bad=structuredClone(backup);mutate(bad.profile.sessions[0].items[0]);assert.throws(()=>validateBackup(bad),/snapshot|unavailable/);}
});
test('four-lesson bilingual route links contextual and whole-unit checks and conservatively records method exposure',()=>{
 assert.equal(inequalityLessons.length,4);
 for(const lang of ['en','zh']){const view=inequalityLessonView('LI-L4',lang),hub=inequalityHub(lang);assert.ok(view.includes('lesson-takeaway'));assert.ok(view.includes('inequalities-lesson-check'));assert.ok(view.includes('inequality-count-rules'));assert.ok(hub.includes('inequality-context-check'));assert.ok(hub.includes('inequality-unit-check'));}
 const seen=recordedInequalityExamples(['lesson:LI-L4:v1']),s=avoidExposedExamples(createSession(['LI07','LI08'],'context-exposure','check',4),[],seen);assert.ok(seen.length>4);assert.ok(s.responses.every(r=>r.priorExposure));
 const q=generate('LI08','semantic-count'),changed={...q.model,base:{n:'999',d:'1'},rate:{n:'100',d:'1'}};assert.equal(q.exposureKey,inequalityContextExposureKey(q.id,changed));
});
test('context worksheets retain model snapshots, bilingual units and separate manual modelling credit',async()=>{
 for(const lang of ['en','zh']){const p=createPaper(['LI07','LI08'],'context-paper',8,lang);validatePaper(p);const hash=await identity(p),student=renderPaper(p,hash),key=renderPaper(p,hash,true);assert.ok(!student.includes('class="solution"'));assert.equal((key.match(/class="solution"/g)||[]).length,8);assert.ok(!student.includes('inequality-solution'));assert.ok(key.includes(lang==='zh'?'人手評閱':'Manual review'));assert.ok(student.includes(hash.slice(0,12)));const bad=structuredClone(p);bad.items[0].question.model.neighbor='999';assert.throws(()=>validatePaper(bad),/snapshot/);}
});
test('module, default, portable and QA copies agree on context models, exact limits and historical solving contracts',async()=>{
 for(const file of ['../index.html','../Secondary_MathQuiz_Prototype.html','../qa/app.html']){
  const html=fs.readFileSync(new URL(file,import.meta.url),'utf8'),script=html.match(/<script type="module">([\s\S]*?)<\/script>/)[1],prefix=script.slice(0,script.indexOf('// src/app/app.mjs'));
  const b=await vm.runInNewContext(`(async()=>{${prefix};return {generate,markAnswer,inequalityCountExtreme,validateBackup,validatePaper};})()`,{TextEncoder,crypto:webcrypto,structuredClone,URL,location:{href:'https://example.invalid/qa/app.html?run=context-1234'}});
  for(const id of ['LI07','LI08','LI05','LI06']){const q=generate(id,'portable-context');assert.equal(canonical(b.generate(id,q.seed)),canonical(q));assert.equal(b.markAnswer(q.contract,q.answer).status,'correct');}
  for(const relation of ['<','<=','>','>='])assert.equal(canonical(b.inequalityCountExtreme({n:'-7',d:'3'},relation)),canonical(inequalityCountExtreme({n:'-7',d:'3'},relation)));
  b.validatePaper(createPaper(['LI07','LI08'],'portable-context-paper',4));
 }
});
