import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
import {constructionFamilies,generateConstruction} from '../src/math/construction.mjs';
import {constructionLessons,recordedConstructionExamples} from '../src/lessons/construction.mjs';
import {generate} from '../src/math/registry.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {rationalHub,rationalLessonView} from '../src/app/rational-views.mjs';
import {diagram} from '../src/renderers/math.mjs';
import {markingGuide} from '../src/renderers/review.mjs';
import {createSession,answer,setAnswerDraft,setReason,selfReviewReason,evidenceSummary,avoidExposedExamples,validateBackup} from '../src/app/session.mjs';
import {createPaper,validatePaper,canonical,identity} from '../src/papers/paper.mjs';
import {renderPaper} from '../src/papers/render.mjs';

test('optional construction is one versioned manual investigation with independently checked geometric premises',()=>{
 assert.equal(constructionFamilies.length,1);const f=constructionFamilies[0];assert.equal(f.optional,true);assert.equal(f.classification,'enrichment');
 const q=generateConstruction('RI09','construction-model');assert.deepEqual(q,generate('RI09',q.seed));assert.equal(q.contract.type,'manual');
 const {A,B,C}=q.model.triangle,vector=(p,r)=>r.map((x,i)=>BigInt(x-p[i])),ab=vector(A,B),bc=vector(B,C),ac=vector(A,C),square=v=>v.reduce((n,x)=>n+x*x,0n);
 assert.equal(square(ab),1n);assert.equal(square(bc),1n);assert.equal(ab.reduce((n,x,i)=>n+x*bc[i],0n),0n);assert.equal(square(ac),2n);
 assert.equal(markAnswer(q.contract,'1.414').status,'manual');assert.equal(markAnswer(q.contract,'').status,'empty');
 assert.equal(generateConstruction('RI09','another-number-name').exposureKey,q.exposureKey);
 assert.throws(()=>generateConstruction('RI09','seed',2),/unavailable/);assert.throws(()=>generateConstruction('RI10','seed'),/Unknown/);
 for(const field of ['prompt','hint','solution','reasonRubric'])assert.match(q[field].zh,/[\u3400-\u9fff]/);
});
test('construction submissions never become automatically correct and editing clears the manual review',()=>{
 const s=createSession(['RI09'],'manual-construction','check',1);answer(s,0,'I constructed AM, AC and AP.');setReason(s,0,'I retain the arcs and justify the right angle, unit legs and transfer.');
 assert.deepEqual(evidenceSummary(s),{correct:0,attempted:1,independentCorrect:0,assisted:0,manualPending:1,selfReviewed:0,automaticTotal:0,manualSubmitted:1});
 s.responses[0].solution=true;selfReviewReason(s,0);assert.equal(evidenceSummary(s).selfReviewed,1);assert.equal(evidenceSummary(s).correct,0);
 setAnswerDraft(s,0,'Revised labels');assert.equal(s.responses[0].manualReview,null);answer(s,0,'Revised labels');selfReviewReason(s,0);setReason(s,0,'Changed compass radius');assert.equal(s.responses[0].manualReview,null);
 validateBackup({kind:'secondary-mathquiz-progress',schema:1,profile:{name:'Construction learner',sessions:[s],studied:[]}});
 const seen=recordedConstructionExamples(['lesson:RI-L5:v1']);const repeated=avoidExposedExamples(createSession(['RI09'],'repeat-construction','check',1),[],seen);assert.equal(repeated.responses[0].priorExposure,true);
});
test('bilingual construction lesson has actual construction recaps, classifications and separately revealed diagrams',()=>{
 const l=constructionLessons[0];assert.equal(l.optional,true);assert.deepEqual(l.families,['RI09']);assert.ok(l.sections.length>=5);
 for(const lang of ['en','zh']){
  const hub=rationalHub(lang),view=rationalLessonView('RI-L5',lang);assert.ok(hub.includes('construction-route'));assert.ok(hub.includes('data-action="construction-paper"'));
  assert.ok(view.includes(l.title[lang]));assert.ok(view.includes('#topic/js-20'));assert.ok(view.includes('#topic/js-25'));assert.ok(view.includes('data-phase="worked"'));
  const unit=diagram(generate('RI09','diagram'),lang);assert.ok(!unit.includes('AP ='));assert.ok(!unit.includes('>C<'));assert.ok(unit.includes('data-phase="unit"'));
  assert.match(l.sections.map(s=>s.text[lang]).join(' '),lang==='en'?/unmarked straightedge/:/無刻度直尺/);
 }
});
test('construction worksheets keep drawing space and all marks manual while preserving paper identity',async()=>{
 for(const lang of ['en','zh']){
  const p=createPaper(['RI09'],'construction-paper',1,lang),before=canonical(p);validatePaper(p);const hash=await identity(p),student=renderPaper(p,hash),key=renderPaper(p,hash,true);
  assert.equal(canonical(p),before);assert.equal((student.match(/class="paper-question"/g)||[]).length,1);
  assert.ok(student.includes('construction-space'));assert.ok(!key.includes('construction-space'));assert.ok(!student.includes('data-phase="worked"'));assert.ok(key.includes('data-phase="worked"'));
  assert.ok(!student.includes('class="solution"'));assert.equal((key.match(/class="solution"/g)||[]).length,1);
  for(const marks of [1,2,5,20]){const rubric=markingGuide({...p.items[0],marks},lang);assert.ok(rubric.includes(p.items[0].question.reasonRubric[lang]));if(lang==='en')assert.match(rubric,/requires? manual review/);}
 }
});
test('construction module, portable and QA builds retain identical manual contracts and snapshots',async()=>{
 for(const file of ['../index.html','../Secondary_MathQuiz_Prototype.html','../qa/app.html']){
  const html=fs.readFileSync(new URL(file,import.meta.url),'utf8'),script=html.match(/<script type="module">([\s\S]*?)<\/script>/)[1],prefix=script.slice(0,script.indexOf('// src/app/app.mjs'));
  const bundled=await vm.runInNewContext(`(async()=>{${prefix};return {generate,markAnswer,validatePaper};})()`,{TextEncoder,crypto:webcrypto,structuredClone,URL,location:{href:'http://localhost/qa/app.html?run=construction-qa-1234'}});
  const q=generate('RI09','bundle-construction');assert.equal(canonical(bundled.generate(q.id,q.seed)),canonical(q));assert.equal(bundled.markAnswer(q.contract,'sqrt(2)').status,'manual');bundled.validatePaper(createPaper(['RI09'],'bundle-construction',1));
 }
});
