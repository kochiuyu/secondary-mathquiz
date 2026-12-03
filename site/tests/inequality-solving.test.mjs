import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
import {generate, families} from '../src/math/registry.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {inequalitySolvingFamilies,inequalitySolvingExposureKey} from '../src/math/inequality-solving.mjs';
import {inequalityPreview,inequalitySolutionDiagram} from '../src/renderers/inequality-answer.mjs';
import {inequalityLessons,recordedInequalityExamples} from '../src/lessons/inequalities.mjs';
import {inequalityLessonView,inequalityHub} from '../src/app/inequality-views.mjs';
import {createSession,answer,setReason,setAnswerDraft,selfReviewReason,evidenceSummary,validateBackup,avoidExposedExamples} from '../src/app/session.mjs';
import {createPaper,validatePaper,canonical,identity} from '../src/papers/paper.mjs';
import {renderPaper,paginate} from '../src/papers/render.mjs';
// Separate rational-pair arithmetic: never call the production parser or Q oracle.
const pair=q=>[BigInt(q.n),BigInt(q.d)],add=(a,b)=>[a[0]*b[1]+b[0]*a[1],a[1]*b[1]],neg=a=>[-a[0],a[1]],mul=(a,b)=>[a[0]*b[0],a[1]*b[1]],cmp=(a,b)=>a[0]*b[1]-b[0]*a[1];
const truth=(v,r)=>r==='<'?v<0n:r==='<='?v<=0n:r==='>'?v>0n:v>=0n;
test('1,200 solving models agree with independent rational reconstruction and neighboring real values',()=>{
 const shapes=new Set(),relations=new Set(),signs=new Set(),boundaries=new Set();
 for(const f of inequalitySolvingFamilies)for(let i=0;i<600;i++){
  const q=generate(f.id,'solve-oracle-'+i),m=q.model,a=pair(m.a),b=pair(m.b),c=pair(m.c),d=pair(m.d),r=pair(m.boundary);
  const coefficient=add(a,neg(c)),constant=m.kind==='bracket'?mul(a,b):b;
  assert.equal(cmp(pair(m.coefficient),coefficient),0n);assert.equal(cmp(pair(m.constant),constant),0n);
  assert.equal(cmp(add(mul(coefficient,r),constant),d),0n,q.math);
  assert.notEqual(coefficient[0],0n);const expected=coefficient[0]<0n?{'<':'>','<=':'>=','>':'<','>=':'<='}[m.relation]:m.relation;
  assert.equal(q.contract.relation,expected);assert.equal(markAnswer(q.contract,q.answer).status,'correct');assert.equal(markAnswer({...q.contract,form:undefined},q.math).status,'correct',q.math);
  for(const v of [add(r,[-1n,7n]),r,add(r,[1n,7n]),[1000n,1n]]){
   const original=cmp(add(mul(coefficient,v),constant),d),allowed=cmp(v,r);
   assert.equal(truth(original,m.relation),truth(allowed,q.contract.relation));
  }
  for(const field of ['prompt','hint','solution','reasonRubric'])assert.match(q[field].zh,/[\u3400-\u9fff]/);
  assert.ok(!q.diagram);assert.ok(q.manualReason);assert.deepEqual(q,generate(q.id,q.seed,q.version));
  shapes.add(m.kind);relations.add(q.contract.relation);signs.add(coefficient[0]<0n?-1:1);boundaries.add(m.boundary.n==='0'?'zero':m.boundary.d==='1'?'integer':'fraction');
 }
 assert.equal(shapes.size,3);assert.equal(relations.size,4);assert.equal(signs.size,2);assert.equal(boundaries.size,3);
 assert.throws(()=>generate('LI05','seed',2),/unavailable/);assert.equal(families.filter(f=>!f.development).length,145);
});
test('shared inequality dispatch retains exactness, solved form, bilingual feedback and legacy marking',()=>{
 const c={type:'linear-inequality',version:1,variable:'x',domain:'real',relation:'<',boundary:{n:'3',d:'2'},form:'solved'};
 for(const s of ['x < 3/2','1.5 > x','(x) < (3/2)','x < 1.5'])assert.equal(markAnswer(c,s).status,'correct');
 for(const s of ['2x < 3','x < 1+1/2'])assert.equal(markAnswer(c,s).status,'wrong-form');
 for(const s of ['x <= 3/2','x > 3/2','x < 1.50000000001'])assert.equal(markAnswer(c,s).status,'incorrect');
 for(const s of ['3/2','x/0 < 2','x*x < 3','0<x<3','<img onerror=alert(1)>','x < 1/0','x < 2'.repeat(40)])assert.ok(['invalid','unsupported'].includes(markAnswer(c,s).status));
 for(const change of [{version:2},{domain:'integer'},{boundary:{n:'6',d:'4'}},{unknown:true}])assert.equal(markAnswer({...c,...change},'x < 3/2').status,'unsupported');
 for(const s of ['x <= 3/2','x > 3/2','x < 2','2x < 3','x/0 < 3'])assert.match(markAnswer(c,s,'zh').message,/[\u3400-\u9fff]/);
 assert.equal(markAnswer({type:'number',answer:'2',form:'number-literal'},'1+1').status,'wrong-form');
 assert.equal(markAnswer({type:'expression',answer:'x+1'},'1+x').status,'correct');
});
test('preview retains unsolved input, rejects injection and does not reveal an answer diagram',()=>{
 for(const lang of ['en','zh']){const preview=inequalityPreview('2x < 6',lang);assert.ok(preview.includes('aria-label="2x &lt; 6"'));assert.ok(!preview.includes('<mn>3</mn>'));assert.ok(!preview.includes('inequality-line'));assert.ok(!inequalityPreview('<img src=x onerror=alert(1)>',lang).includes('<img'));assert.ok(!inequalityPreview('x^2 < 6',lang).includes('<msup>'));}
});
test('relation drafts and explanations invalidate review, survive backup and exclude invalid checks from attempts',()=>{
 const s=createSession(['LI05','LI06'],'solving-state','check',4),q=s.items[0];
 setAnswerDraft(s,0,'x/0 < 3');assert.equal(answer(s,0,s.responses[0].input).status,'invalid');assert.equal(s.responses[0].input,'x/0 < 3');assert.equal(s.responses[0].attempts.length,0);
 s.items.forEach((q,i)=>{answer(s,i,q.answer);setReason(s,i,'I checked the divisor sign and the endpoint; drawing retained on paper.');s.responses[i].solution=true;selfReviewReason(s,i);});
 assert.equal(evidenceSummary(s).correct,4);assert.equal(evidenceSummary(s).selfReviewed,4);
 setAnswerDraft(s,0,q.answer+' ');setReason(s,1,'Revised explanation');assert.equal(s.responses[0].manualReview,null);assert.equal(s.responses[1].manualReview,null);
 const backup={kind:'secondary-mathquiz-progress',schema:1,profile:{name:'Solving learner',sessions:[s],studied:[]}};validateBackup(JSON.parse(JSON.stringify(backup)));
 for(const mutate of [q=>q.contract.version=2,q=>q.contract.domain='integer',q=>q.contract.boundary.n='999',q=>q.model.kind='forged']){const bad=structuredClone(backup);mutate(bad.profile.sessions[0].items[0]);assert.throws(()=>validateBackup(bad),/snapshot/);}
});
test('bilingual lesson, semantic exposure and separate practice/check actions cover solving',()=>{
 assert.equal(inequalityLessons.length,4);
 for(const lang of ['en','zh']){const html=inequalityLessonView('LI-L3',lang);assert.ok(html.includes('inequalities-lesson-check'));assert.ok(html.includes('lesson-takeaway'));assert.ok(html.includes('inequality-solution'));assert.ok(inequalityHub(lang).includes('inequality-solving-check'));}
 const seen=recordedInequalityExamples(['lesson:LI-L3:v1']);assert.equal(seen.length,72);
 const s=avoidExposedExamples(createSession(['LI05','LI06'],'solving-exposure','check',4),[],seen);assert.ok(s.responses.every(r=>r.priorExposure));
 const q=generate('LI05','semantic');assert.equal(q.exposureKey,inequalitySolvingExposureKey(q.id,{...q.model,boundary:{n:'7',d:'3'}}).replace('"fraction"','"'+(q.model.boundary.n==='0'?'zero':q.model.boundary.d==='1'?'integer':'fraction')+'"'));
});
test('bilingual papers preserve snapshots, separate reference rays from student sketches and allocate manual credit',async()=>{
 for(const lang of ['en','zh']){const p=createPaper(['LI05','LI06'],'solving-paper',8,lang);validatePaper(p);const hash=await identity(p),student=renderPaper(p,hash),key=renderPaper(p,hash,true);
  assert.equal((student.match(/class="inequality-sketch-space"/g)||[]).length,8);assert.ok(!student.includes('inequality-line'));assert.ok(!student.includes('class="solution"'));
  assert.equal((key.match(/class="inequality-solution"/g)||[]).length,8);assert.ok(key.includes(lang==='zh'?'實數不等式':'Real inequality'));assert.ok(paginate(p).every(page=>page.items.length===1));assert.ok(inequalitySolutionDiagram(p.items[0].question,lang).includes('aria-label'));
  const bad=structuredClone(p);bad.items[0].question.contract.version=2;assert.throws(()=>validatePaper(bad),/snapshot/);
 }
});
test('module, default, portable and QA builds share the exact inequality contract, generator and entry preview',async()=>{
 for(const file of ['../index.html','../Secondary_MathQuiz_Prototype.html','../qa/app.html']){
  const html=fs.readFileSync(new URL(file,import.meta.url),'utf8'),script=html.match(/<script type="module">([\s\S]*?)<\/script>/)[1],prefix=script.slice(0,script.indexOf('// src/app/app.mjs'));
  const b=await vm.runInNewContext(`(async()=>{${prefix};return {generate,markAnswer,inequalityPreview,validateBackup,validatePaper};})()`,{TextEncoder,crypto:webcrypto,structuredClone,URL,location:{href:'https://example.invalid/qa/app.html?run=solving-1234'}});
  for(const id of ['LI05','LI06']){const q=generate(id,'portable-solving');assert.equal(canonical(b.generate(id,q.seed)),canonical(q));for(const value of [q.answer,q.math,'x/0 < 2','x < 0'])assert.equal(canonical(b.markAnswer(q.contract,value,'zh')),canonical(markAnswer(q.contract,value,'zh')));assert.equal(b.inequalityPreview('2x < 6'),inequalityPreview('2x < 6'));}
  b.validatePaper(createPaper(['LI05','LI06'],'portable-paper',4));
 }
});
