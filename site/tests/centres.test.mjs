import test from 'node:test';
import assert from 'node:assert/strict';
import {generate} from '../src/math/registry.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {centresFamilies,centresFeedback} from '../src/math/centres.mjs';
import {centresLessons,centresExamples,recordedCentresExamples} from '../src/lessons/centres.mjs';
import {centresDiagram,tcGeometry} from '../src/renderers/centres.mjs';
import {centresActivityResult} from '../src/app/centres-views.mjs';
import {createPaper,validatePaper} from '../src/papers/paper.mjs';

test('Unit 24 separates the two bisector converses from triangle concurrence',()=>{
 assert.deepEqual(centresLessons.map(l=>l.classification),['foundation','non-foundation','non-foundation']);
 assert.deepEqual(centresLessons.flatMap(l=>l.families),centresFamilies.map(f=>f.id));
 for(const [i,l] of centresLessons.entries()){
  const examples=centresExamples(l);
  assert.ok(examples.every(q=>q.objective==='JS-24-'+(i+1)&&q.classification===l.classification));
  assert.deepEqual(recordedCentresExamples(['lesson:'+l.id+':v1']),examples);
  for(const lang of ['en','zh'])for(let j=0;j<[2,3,4][i];j++){
   const html=centresActivityResult(l.id,j,lang);
   assert.match(html,/aria-label/);
   assert.doesNotMatch(html,/NaN|Infinity|undefined/);
  }
 }
});

test('Unit 24 generated answers, distractors and manual proofs',()=>{
 for(const f of centresFamilies)for(let i=0;i<100;i++){
  const q=generate(f.id,'trial-'+i),{kind:k,a,r}=q.model;
  for(const lang of ['en','zh']){
   for(const field of ['prompt','hint','solution','reasonRubric'])assert.ok(q[field][lang]);
   for(const key of [true,false])assert.doesNotMatch(centresDiagram(q,lang,key),/undefined|Infinity|NaN/);
  }
  assert.ok(q.manualReason);
  if([7,8].includes(k)){
   assert.equal(markAnswer(q.contract,'proof').status,'manual');
   continue;
  }
  const value=[null,a,r,a+5,'match',2*a,a,'','','match','match'][k];
  assert.equal(markAnswer(q.contract,String(value)).status,'correct');
  if(q.options){
   assert.equal(new Set(q.options.map(o=>o.id)).size,3);
   for(const o of q.options.filter(o=>o.id!=='match'))assert.equal(markAnswer(q.contract,o.id).status,'incorrect');
  }else assert.equal(markAnswer(q.contract,String(value+1)).status,'incorrect');
  if(k===5)assert.match(centresFeedback(q,String(a)).en,/radius/);
 }
});

test('Constructed centres satisfy all three defining conditions for each shape',()=>{
 const sub=(p,q)=>p.map((x,i)=>x-q[i]),norm=p=>Math.hypot(...p);
 const cross=([x,y],[u,v])=>x*v-y*u,dot=([x,y],[u,v])=>x*u+y*v;
 const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8);
 for(const shape of ['acute','right','obtuse']){
  const {A,B,C,I,O,G,H}=tcGeometry(shape),vs=[A,B,C];
  vs.forEach((v,i)=>{
   const b=vs[(i+1)%3],c=vs[(i+2)%3],side=sub(b,c),mid=b.map((x,j)=>(x+c[j])/2);
   near(norm(sub(O,v)),norm(sub(O,A)));
   near(Math.abs(cross(side,sub(I,c)))/norm(side),I[1]);
   near(dot(sub(H,v),side),0);
   near(cross(sub(G,v),sub(mid,v)),0);
  });
  if(shape==='acute')assert.ok(H[1]<A[1]&&O[1]>0);
  if(shape==='right')near(norm(sub(H,B)),0);
  if(shape==='obtuse')assert.ok(H[1]>A[1]&&O[1]<0);
 }
});

test('Printed questions are fresh and match across languages',()=>{
 const seen=new Set(centresLessons.flatMap(centresExamples).map(q=>q.exposureKey));
 for(const scope of ['foundation','non-foundation']){
  const ids=centresFamilies.filter(f=>f.classification===scope).map(f=>f.id);
  const copies=['en','zh'].map(lang=>{
   const paper=createPaper(ids,'s3-24-'+scope+'-2',ids.length,lang);
   validatePaper(paper);
   return paper.items.map(({question:q})=>q.exposureKey);
  });
  assert.deepEqual(...copies);
  assert.ok(copies[0].every(x=>!seen.has(x)));
 }
});
