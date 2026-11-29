import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
import {surdFamilies,generateSurd,surdAnswerText,surdExposureKey} from '../src/math/surds.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {parseSurd} from '../src/math/quadratic-surds.mjs';
import {generate} from '../src/math/registry.mjs';
import {surdLessons,recordedSurdExamples} from '../src/lessons/surds.mjs';
import {rationalHub,rationalLessonView} from '../src/app/rational-views.mjs';
import {math} from '../src/renderers/math.mjs';
import {surdPreview} from '../src/renderers/surds.mjs';
import {createSession,answer,setReason,setAnswerDraft,selfReviewReason,evidenceSummary,validateBackup,avoidExposedExamples} from '../src/app/session.mjs';
import {createPaper,validatePaper,canonical,identity} from '../src/papers/paper.mjs';
import {renderPaper} from '../src/papers/render.mjs';

// An independent small-integer oracle uses trial square divisors and rational
// pairs. It does not call the production parser or canonical arithmetic.
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
function fraction(n,d=1){if(d<0){n=-n;d=-d;}const g=gcd(n,d);return [n/g,d/g];}
function reference(terms){const map=new Map();for(let [rad,n,den] of terms){
 let out=1;for(let k=2;k*k<=rad;k++)while(rad%(k*k)===0){out*=k;rad/=k*k;}
 n*=out;const [old,od]=map.get(rad)||[0,1];const reduced=fraction(n*od+old*den,den*od);if(reduced[0])map.set(rad,reduced);else map.delete(rad);
 }return [...map].sort(([a],[b])=>a-b).map(([radicand,[n,d]])=>({radicand,n:String(n),d:String(d)}));}
function expected(q){const m=q.model;
 if(q.id==='RI05')return reference([[m.n*m.den,Number(m.coefficient),Number(m.coefficientDen)*m.den]]);
 if(q.id==='RI06')return reference(m.kind==='cancellation'?[]:m.kind==='rational-result'?[[1,m.a*m.k+m.b*(m.k+1),1]]:[[m.d,m.a*m.k+m.b,1],...(m.kind==='unlike'?[[m.e,1,1]]:[])]);
 if(q.id==='RI07')return reference([[m.d*m.e,m.a*m.b,m.den]]);
 const terms=m.kind==='rationalise'?[[m.e,m.a,m.b*m.e]]:[[m.d*m.e,m.a,m.b*m.e]];if(m.kind==='mixed')terms.push([m.d,1,1]);return reference(terms);
}
test('1,600 surd models match an independent integer oracle and bounded exact contracts',()=>{
 const seen=new Map(surdFamilies.map(f=>[f.id,new Set()]));
 for(const f of surdFamilies)for(let i=0;i<400;i++){
  const q=generateSurd(f.id,'surd-boundary-'+i);seen.get(f.id).add(q.model.kind);
  assert.deepEqual(q,generate(q.id,q.seed));assert.deepEqual(q.contract.canonical,expected(q),q.math);
  assert.equal(markAnswer(q.contract,q.answer).status,'correct',q.answer);assert.equal(surdAnswerText(parseSurd(q.answer)),q.answer);
  assert.equal(q.classification,'non-foundation');assert.ok(q.manualReason);
  for(const field of ['prompt','hint','solution','reasonRubric'])assert.match(q[field].zh,/[\u3400-\u9fff]/);
  for(const term of q.contract.canonical){assert.ok(term.radicand<=1000000);assert.ok(BigInt(term.d)>0n);}
  const wrong=q.answer+'+1';assert.equal(markAnswer(q.contract,wrong).status,'incorrect');
 }
 assert.deepEqual([...seen.values()].map(s=>s.size),[3,4,3,3]);
 assert.throws(()=>generateSurd('RI05','seed',2),/unavailable/);
 assert.equal(surdExposureKey('RI05',{kind:'integer-radicand',n:8}),surdExposureKey('RI05',{kind:'integer-radicand',n:18}));
});
test('shared marking is exact, versioned and form-aware, without changing historical contracts',()=>{
 const contract={type:'quadratic-surd',version:1,answer:'2*sqrt(3)',form:'simplest'};
 assert.equal(markAnswer(contract,'sqrt(12)').status,'wrong-form');assert.equal(markAnswer(contract,'3.464101615').status,'incorrect');
 assert.equal(markAnswer(contract,'sqrt(3)+sqrt(3)').status,'wrong-form');assert.equal(markAnswer(contract,'2sqrt(3)').status,'correct');
 assert.equal(markAnswer({...contract,version:2},'2sqrt(3)').status,'unsupported');
 assert.equal(markAnswer({...contract,answer:'sqrt(2)/2'},'1/sqrt(2)').status,'wrong-form');
 for(const input of ['1/(1+sqrt(2))','sqrt(sqrt(2))','sqrt(-2)','sqrt(1000001)','x','alert(1)'])assert.ok(['invalid','unsupported'].includes(markAnswer(contract,input).status));
 assert.match(markAnswer(contract,'sqrt(12)','zh').message,/[\u3400-\u9fff]/);
 assert.equal(markAnswer({type:'number',answer:'2',form:'number-literal'},'1+1').status,'wrong-form');
 assert.equal(markAnswer({type:'expression',answer:'x+1'},'1+x').status,'correct');
});
test('session drafts, backups and papers preserve surd snapshots and invalidate reviewed work on edits',async()=>{
 const s=createSession(surdFamilies.map(f=>f.id),'surd-state','check',4);
 for(let i=0;i<4;i++){const q=s.items[i];answer(s,i,q.answer);setReason(s,i,'Extract square factors and check every equality.');s.responses[i].solution=true;selfReviewReason(s,i);}
 assert.equal(evidenceSummary(s).correct,4);assert.equal(evidenceSummary(s).selfReviewed,4);
 setAnswerDraft(s,0,'sqrt(12)');assert.equal(s.responses[0].manualReview,null);
 setReason(s,1,'Changed reason');assert.equal(s.responses[1].manualReview,null);
 const backup={kind:'secondary-mathquiz-progress',schema:1,profile:{name:'Surd learner',sessions:[s],studied:[]}};validateBackup(JSON.parse(JSON.stringify(backup)));
 for(const mutate of [q=>q.contract.version=2,q=>q.contract.canonical[0].n='999',q=>q.model.kind='unverified']){const bad=structuredClone(backup);mutate(bad.profile.sessions[0].items[0]);assert.throws(()=>validateBackup(bad),/snapshot|unavailable/);}
 for(const lang of ['en','zh']){const p=createPaper(surdFamilies.map(f=>f.id),'surd-paper',8,lang);validatePaper(JSON.parse(JSON.stringify(p)));const hash=await identity(p),student=renderPaper(p,hash),key=renderPaper(p,hash,true);assert.ok(!student.includes('class="solution"'));assert.equal((key.match(/class="solution"/g)||[]).length,8);assert.match(student,/<msqrt>/);}
});
test('bilingual additional route keeps foundation actions and records authored exposure',()=>{
 assert.equal(surdLessons.length,2);
 for(const lang of ['en','zh']){
  const hub=rationalHub(lang);assert.ok(hub.includes('data-action="rational-check"'));assert.ok(hub.includes('data-action="surds-check"'));
  for(const l of surdLessons){const view=rationalLessonView(l.id,lang);assert.match(view,/<msqrt>/);assert.ok(view.includes(l.title[lang]));assert.ok(view.includes('data-action="rational-lesson-check"'));assert.ok(l.sections.length>=4);}
 }
 const seen=recordedSurdExamples(['lesson:RI-L3:v1','lesson:RI-L4:v1']);
 const s=avoidExposedExamples(createSession(['RI06'],'surd-exposure','check',4),[],seen);assert.ok(s.responses.every(r=>r.priorExposure));
 assert.match(math('sqrt(2)+sqrt(3)/2'),/<mfrac>/);assert.ok(!surdPreview('<img src=x onerror=alert(1)>').includes('<img'));
 assert.ok(!surdPreview('sqrt(12)').includes('<mn>3</mn>'),'preview must not simplify the learner input');
});
test('published and isolated QA builds share the versioned marker and preview with modules',async()=>{
 for(const file of ['../index.html','../Secondary_MathQuiz_Prototype.html','../qa/app.html']){
  const html=fs.readFileSync(new URL(file,import.meta.url),'utf8'),script=html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
  const prefix=script.slice(0,script.indexOf('// src/app/app.mjs'));
  const bundled=await vm.runInNewContext(`(async()=>{${prefix};return {generate,markAnswer,surdPreview,validatePaper,validateBackup};})()`,{TextEncoder,crypto:webcrypto,structuredClone,URL,location:{href:'http://localhost/qa/app.html?run=surd-qa-1234'}});
  for(const f of surdFamilies){const q=generate(f.id,'bundle-surd');assert.equal(canonical(bundled.generate(f.id,q.seed)),canonical(q));assert.equal(bundled.markAnswer(q.contract,q.answer).status,'correct');assert.equal(bundled.surdPreview('sqrt(12)'),surdPreview('sqrt(12)'));}
  const paper=createPaper(['RI05','RI06','RI07','RI08'],'bundle-paper',4);bundled.validatePaper(paper);
 }
});
