import test from 'node:test';
import assert from 'node:assert/strict';
import {generate} from '../src/math/registry.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {mensurationFamilies,msVolume} from '../src/math/mensuration.mjs';
import {mensurationLessons,mensurationExamples,recordedMensurationExamples} from '../src/lessons/mensuration.mjs';
import {mensurationDiagram} from '../src/renderers/mensuration.mjs';
import {mensurationActivityResult} from '../src/app/mensuration-views.mjs';

test('S3 mensuration keeps the paper investigation optional',()=>{
 assert.deepEqual(mensurationLessons.flatMap(l=>l.families),mensurationFamilies.map(f=>f.id));
 for(const [i,l] of mensurationLessons.entries()){
  assert.equal(l.classification,i===4?'enrichment':'foundation');
  assert.deepEqual(recordedMensurationExamples(['lesson:'+l.id+':v1']),mensurationExamples(l));
  assert.ok(mensurationExamples(l).every(q=>q.objective==='JS-18-'+(i+1)));
  for(const lang of ['en','zh'])for(let j=0;j<[2,2,3,2,10][i];j++){
   const html=mensurationActivityResult(l.id,j,lang);
   assert.match(html,/aria-label/);
   assert.doesNotMatch(html,/NaN|Infinity|undefined/);
  }
 }
});

test('Unit 18 volumes, nets, similar solids, composite surfaces and exact marking',()=>{
 for(const f of mensurationFamilies)for(let i=0;i<100;i++){
  const q=generate(f.id,'trial-'+i),{kind:n,a,k,x,cuts}=q.model;
  for(const lang of ['en','zh']){
   for(const field of ['prompt','hint','solution','reasonRubric'])assert.ok(q[field][lang]);
   for(const key of [true,false])assert.doesNotMatch(mensurationDiagram(q,lang,key),/undefined|Infinity|NaN/);
  }
  if(cuts){
   assert.equal(markAnswer(q.contract,'report').status,'manual');
   const best=cuts.slice().sort((p,r)=>msVolume(r)-msVolume(p))[0];
   assert.ok(q.solution.en.includes('Choose '+best+' cm'));
   assert.ok(q.solution.zh.includes('選 '+best+' cm'));
   continue;
  }
  const v=a**3,s=a*a;
  // Frustum by V = πh(R² + Rr + r²)/3 and lateral area π(R+r)s.
  const answer=[0,36*v,36*v,48*v,12*v,36*v,84*s,42*s,96*s,24*s,36*s,10*a*k*k,a,
    4*a*(36+18+9)*s/3,(9*5+36+9)*s,51*s,4*a,msVolume(x),x][n];
  assert.equal(q.answer,String(answer));
  assert.equal(markAnswer(q.contract,String(answer)).status,'correct');
  assert.equal(markAnswer(q.contract,String(answer+1)).status,'incorrect');
  assert.equal(q.answerUnit.en.includes('π'),[2,4,5,7,9,10,13,14,15].includes(n));
 }
});

test('A4 capacity agrees with the expanded cubic, including both limiting cuts',()=>{
 for(let j=0;j<=1050;j++){
  const x=j/100;
  assert.ok(Math.abs(msVolume(x)-(4*x**3-101.4*x*x+623.7*x))<1e-8);
 }
 const trials=Array.from({length:10},(_,i)=>i+1);
 assert.equal(trials.sort((a,b)=>msVolume(b)-msVolume(a))[0],4);
 assert.ok(msVolume(4.04)>msVolume(4));
});
