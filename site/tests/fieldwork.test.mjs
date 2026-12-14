import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {families,generate} from '../src/math/registry.mjs';
import {fieldworkFamilies,generateFieldwork} from '../src/math/fieldwork.mjs';
import {fieldworkLessons,fieldworkExamples,recordedFieldworkExamples} from '../src/lessons/fieldwork.mjs';
import {fieldworkActivityResult} from '../src/app/fieldwork-views.mjs';
import {fieldworkDiagram} from '../src/renderers/fieldwork.mjs';
import {createSession,answer,setReason,selfReviewReason,evidenceSummary,validateBackup} from '../src/app/session.mjs';
import {createPaper,validatePaper} from '../src/papers/paper.mjs';
import {renderPaper,paginate} from '../src/papers/render.mjs';

const ids=fieldworkFamilies.map(f=>f.id);
function trials(i,verify){
 const seen=new Set();
 for(let j=0;j<250;j++){
  const q=generate(ids[i],'fw-'+j);
  seen.add(q.exposureKey);
  verify(q.model,q);
 }
 return seen.size;
}
test('The shared statement has separate S3 lessons and completes the S3 route',()=>{
 const route=JSON.parse(readFileSync(new URL('../curriculum/routes.json',import.meta.url))).first_teaching.S3;
 assert.equal(route.length,36);
 assert.ok(route.every(r=>families.some(f=>f.objective===r&&!f.development)));
 assert.deepEqual(fieldworkLessons.flatMap(l=>l.families),ids);
 for(const l of fieldworkLessons)for(const q of fieldworkExamples(l)){
  assert.equal(q.objective,'JS-UNIT32-STATEMENT');
  assert.equal(q.classification,'integrated-statement');
  assert.equal(q.contract.type,'manual');
  assert.deepEqual(q,generate(q.id,q.seed));
  for(const lang of ['en','zh'])for(const field of ['solution','prompt','hint','reasonRubric'])assert.ok(q[field][lang]);
 }
 assert.throws(()=>generateFieldwork('FW01','a',2));
 assert.throws(()=>generateFieldwork('IQ01','a'));
});
test('Explorers and record sheets separate prompts from worked evidence',()=>{
 for(const lang of ['en','zh'])for(const l of fieldworkLessons){
  for(const value of [0,1,2])assert.match(fieldworkActivityResult(l.id,value,lang),/aria-label/);
  for(const q of fieldworkExamples(l)){
   const blank=fieldworkDiagram(q,lang),worked=fieldworkDiagram(q,lang,true);
   assert.doesNotMatch(blank,/data-phase="worked"/);
   assert.ok(worked.split('<text').length>blank.split('<text').length);
  }
 }
});
test('Written evidence stays outside automatic scores through review and restore',()=>{
 const studied=fieldworkLessons.map(l=>'lesson:'+l.id+':v1'),s=createSession(ids,'review','check',6);
 assert.equal(recordedFieldworkExamples(studied).length,6);
 for(let i=0;i<6;i++){
  assert.equal(answer(s,i,'A conclusion').status,'manual');
  setReason(s,i,'Two cases and a check');
 }
 assert.equal(evidenceSummary(s).automaticTotal,0);
 assert.equal(evidenceSummary(s).manualPending,6);
 s.responses[0].solution=true;selfReviewReason(s,0);setReason(s,0,'Revised claim');
 assert.equal(s.responses[0].manualReview,null);
 const profile={name:'Inquiry',studied,sessions:[s]};
 assert.deepEqual(validateBackup(JSON.parse(JSON.stringify({kind:'secondary-mathquiz-progress',schema:1,profile}))),profile);
});
test('Six S3 investigations give six fresh matched pages in each language',()=>{
 const seen=new Set(fieldworkLessons.flatMap(fieldworkExamples).map(q=>q.exposureKey));
 for(const lang of ['en','zh']){
  const p=createPaper(ids,'s3-32-integrated-1',6,lang);
  validatePaper(p);
  assert.equal(p.items.reduce((s,item)=>s+item.marks,0),30);
  assert.ok(p.items.every(i=>!seen.has(i.question.exposureKey)));
  for(const key of [false,true]){
   assert.equal(paginate(p,key).length,6);
   const html=renderPaper(p,'0123456789abcdef',key);
   assert.equal(html.includes('class="solution"'),key);
   assert.equal(html.includes('data-phase="worked"'),key);
  }
 }
});

test('Verify perimeter, capacity and the reversal when the lid is removed',()=>{
 assert.equal(trials(0,({n,rows})=>{
  for(const [k,a,b,area] of rows){
   assert.equal(2*(a+b),4*n);
   assert.equal(a*b,area);
   assert.equal(n*n-area,k*k);
  }
  for(let a=1;a<2*n;a++)assert.ok(a*(2*n-a)<=n*n);
 }),12);
 assert.equal(trials(1,({n,rows})=>{
  for(const [s,h,ends,sides,total] of rows){
   assert.equal(s*s*h,16*n**3);
   assert.deepEqual([ends,sides,total],[2*s*s,4*s*h,2*s*(s+2*h)]);
  }
  const closed=rows.map(r=>r[4]),open=rows.map(r=>r[4]-r[0]**2);
  assert.equal(closed.indexOf(Math.min(...closed)),1);
  assert.equal(open.indexOf(Math.min(...open)),2);
 }),12);
});
test('Squared distances and midpoint equations work in both directions',()=>{
 trials(2,({n,rows})=>{
  for(const [y,a,b] of rows){
   assert.equal(a,n*n+y*y);
   assert.equal(a,b);
   for(let x=-2*n;x<=2*n;x++)assert.equal(x*x+y*y===(x-2*n)**2+y*y,x===n);
  }
 });
 trials(3,({n,rows})=>{
  for(const [x,y,u,v] of rows)assert.deepEqual([y,u,v],[2*x+n,x/2,2*u+n/2]);
  for(const u of [-3,0,1.5,7])assert.equal(2*(2*u+n/2),2*(2*u)+n);
 });
});
test('List all four awards and optimise the chance of meeting the target',()=>{
 trials(4,({n,rows})=>{
  for(const col of [1,2]){
   const values=rows.map(r=>r[col]);
   assert.equal(values.reduce((x,y)=>x+y)/4,n);
   assert.equal(values.filter(x=>x<n).length,col===1?0:3);
   assert.equal(values.filter(x=>x>=2*n).length,col===1?0:1);
  }
 });
 trials(5,({n,rows})=>{
  const successes=rows.map(([j,p,chance])=>{
   const cards=[1,2,3,4].map(k=>k<=j?p:0);
   assert.equal(cards.reduce((x,y)=>x+y)/4,n);
   assert.equal(chance,cards.filter(x=>x>0).length+'/4');
   return cards.filter(x=>x>=2*n).length;
  });
  assert.deepEqual(successes,[1,2,0,0]);
 });
});
