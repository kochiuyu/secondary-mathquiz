import test from 'node:test';
import assert from 'node:assert/strict';
import {generate} from '../src/math/registry.mjs';
import {sectionFamilies} from '../src/math/section.mjs';
import {sectionLessons,sectionExamples,recordedSectionExamples} from '../src/lessons/section.mjs';
import {sectionActivityResult} from '../src/app/section-views.mjs';
import {sectionDiagram} from '../src/renderers/section.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {createPaper,validatePaper} from '../src/papers/paper.mjs';

test('S3 coordinate routes separate midpoint, internal division and external division',()=>{
 assert.deepEqual(sectionLessons.map(l=>l.classification),[...Array(5).fill('foundation'),'non-foundation','enrichment']);
 assert.deepEqual(sectionLessons.flatMap(l=>l.families).sort(),sectionFamilies.map(f=>f.id));
 for(const l of sectionLessons){
  assert.deepEqual(sectionExamples(l),recordedSectionExamples(['lesson:'+l.id+':v1']));
  for(const lang of ['en','zh'])for(const v of [0,1,2]){
   const out=sectionActivityResult(l.id,v,lang);
   assert.match(out,/aria-label/);
   assert.doesNotMatch(out,/NaN|Infinity|undefined(?!"|$|<)/);
  }
 }
});

test('Signed changes, ratios, slope conditions, geometric proof and marking across 1800 questions',()=>{
 for(const f of sectionFamilies)for(let i=0;i<100;i++){
  const z=generate(f.id,'case-'+i);
  const {kind:j,a,b,x,y,p,q,m,n,c,d,r,s}=z.model;
  for(const lang of ['en','zh']){
   for(const attr of ['prompt','solution','hint','reasonRubric'])assert.ok(z[attr][lang]);
   for(const worked of [false,true])assert.doesNotMatch(sectionDiagram(z,lang,worked),/Infinity|NaN|undefined/);
  }
  if(j>=3&&j<=12){
   assert.equal((p-a)*(y-b),(q-b)*(x-a));
   assert.equal(Math.abs(p-a)*n,Math.abs(x-p)*m);
   assert.equal((p-a)*(p-x)>0,j>=9);
  }
  if(j===14)assert.ok(a===x&&b!==y);
  if(j===15)assert.equal((y-b)*(r-c),(x-a)*(s-d));
  if(j===16)assert.equal((y-b)*(s-d)+(x-a)*(r-c),0);
  if(j===17)assert.equal((y-b)*(d-b)+(x-a)*(c-a),0);
  if(j===18)assert.ok(a+c===x+r&&b+d===y+s&&(x-a)*(s-b)!==(y-b)*(r-a));
  if([14,17,18].includes(j)){
   assert.equal(markAnswer(z.contract,'proof').status,'manual');
   continue;
  }
  const squared=(x-a)**2+(y-b)**2;
  const expected=[null,Math.sqrt(squared),squared,(a+x)/2,2*q-b,p,q,m,x,p,q,m,y,(y-b)/(x-a),null,s,s][j];
  assert.equal(+z.answer,expected);
  assert.equal(markAnswer(z.contract,String(expected)).status,'correct');
  assert.notEqual(markAnswer(z.contract,String(expected+1)).status,'correct');
 }
});

test('S3 coordinate papers are fresh and match across languages by scope',()=>{
 const seen=new Set(sectionLessons.flatMap(sectionExamples).map(q=>q.exposureKey));
 for(const scope of ['foundation','non-foundation','enrichment']){
  const ids=sectionFamilies.filter(f=>f.classification===scope).map(f=>f.id);
  const [a,b]=['en','zh'].map(lang=>{
   const paper=createPaper(ids,'s3-26-'+scope+'-2',ids.length,lang);
   validatePaper(paper);
   return paper.items.map(item=>item.question.exposureKey);
  });
  assert.deepEqual(a,b);
  assert.ok(a.every(k=>!seen.has(k)));
 }
});
