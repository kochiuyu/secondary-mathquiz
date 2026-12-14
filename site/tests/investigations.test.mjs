import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {families,generate} from '../src/math/registry.mjs';
import {investigationsFamilies,generateInvestigations} from '../src/math/investigations.mjs';
import {investigationsLessons,investigationsExamples,recordedInvestigationsExamples} from '../src/lessons/investigations.mjs';
import {investigationsActivityResult} from '../src/app/investigations-views.mjs';
import {investigationsDiagram} from '../src/renderers/investigations.mjs';
import {createSession,answer,setReason,selfReviewReason,evidenceSummary,validateBackup} from '../src/app/session.mjs';
import {createPaper,validatePaper} from '../src/papers/paper.mjs';
import {renderPaper,paginate} from '../src/papers/render.mjs';

const ids=investigationsFamilies.map(f=>f.id);
function trials(i,verify){
 const seen=new Set();
 for(let j=0;j<250;j++){
  const q=generate(ids[i],'iv-'+j);
  seen.add(q.exposureKey);
  verify(q.model,q);
 }
 return seen.size;
}
test('The shared statement has separate S2 lessons and completes the S2 route',()=>{
 const route=JSON.parse(readFileSync(new URL('../curriculum/routes.json',import.meta.url))).first_teaching.S2;
 assert.equal(route.length,55);
 assert.ok(route.every(r=>families.some(f=>f.objective===r&&!f.development)));
 assert.deepEqual(investigationsLessons.flatMap(l=>l.families),ids);
 for(const l of investigationsLessons)for(const q of investigationsExamples(l)){
  assert.equal(q.objective,'JS-UNIT32-STATEMENT');
  assert.equal(q.classification,'integrated-statement');
  assert.equal(q.contract.type,'manual');
  assert.deepEqual(q,generate(q.id,q.seed));
  for(const lang of ['en','zh'])for(const field of ['solution','prompt','hint','reasonRubric'])assert.ok(q[field][lang]);
 }
 assert.throws(()=>generateInvestigations('IV01','a',2));
 assert.throws(()=>generateInvestigations('IQ01','a'));
});
test('Independent cell counts verify thin and scaled borders',()=>{
 function count(n,w){
  let tiles=0;
  for(let x=0;x<n;x++)for(let y=0;y<n;y++)if(Math.min(x,y,n-x-1,n-y-1)<w)tiles++;
  return tiles;
 }
 assert.equal(trials(0,({rows})=>{
  for(const [s,area,centre,ring] of rows){
   assert.equal(count(s,1),ring);
   assert.equal(area-centre,ring);
  }
 }),6);
 assert.equal(trials(1,({n,k,rows})=>{
  for(const [s,per,ring,area] of rows)assert.deepEqual([per,ring,area],[4*s,count(s,1),s*s]);
  assert.ok(count(n*k,1)>k*count(n,1));
  assert.equal(count(n*k,k),k*k*count(n,1));
 }),12);
});
test('Enumerate ordered pairs, complement totals and fair replay cases',()=>{
 for(const i of [2,3])trials(i,({n,rows,target})=>{
  const freq=Array(2*n+1).fill(0);
  for(let a=1;a<=n;a++)for(let b=1;b<=n;b++){
   assert.equal(rows[a-1][b-1],a+b);freq[a+b]++;
  }
  if(i===2){
   assert.ok(freq[n+1]>freq[target]);
   assert.equal(freq[target],freq[2*n+2-target]);
   assert.equal(freq[target],2*n+1-target);
  }else{
   const outcomes=rows.flat();
   assert.equal(outcomes.filter(x=>x<n+1).length,n*(n-1)/2);
   assert.equal(outcomes.filter(x=>x>n+1).length,n*(n-1)/2);
   assert.equal(freq[n+1],n);
  }
 });
});
test('Enumerate whole orders and verify first saving, tie and revised fee',()=>{
 for(const i of [4,5])assert.equal(trials(i,({n,r,fee,rows})=>{
  const diff=x=>fee+(r-2)*x-r*x;
  for(const [x,a,b] of rows)assert.equal(b-a,diff(x));
  const orders=Array.from({length:20},(_,j)=>j+1);
  assert.equal(orders.find(x=>diff(x)<0),n+1);
  assert.deepEqual(orders.filter(x=>!diff(x)),i===4?[n]:[]);
  assert.equal(2*n+(r-2)*n,r*n);
 }),18);
});
test('Explorers and record sheets separate prompts from worked evidence',()=>{
 for(const lang of ['en','zh'])for(const l of investigationsLessons){
  for(const value of [0,1,2])assert.match(investigationsActivityResult(l.id,value,lang),/aria-label/);
  for(const q of investigationsExamples(l)){
   const blank=investigationsDiagram(q,lang),worked=investigationsDiagram(q,lang,true);
   assert.doesNotMatch(blank,/data-phase="worked"/);
   assert.ok(worked.split('<text').length>blank.split('<text').length);
  }
 }
});
test('Written evidence stays outside automatic scores through review and restore',()=>{
 const studied=investigationsLessons.map(l=>'lesson:'+l.id+':v1'),s=createSession(ids,'review','check',6);
 assert.equal(recordedInvestigationsExamples(studied).length,6);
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
test('Six investigations give six fresh matched pages in each language',()=>{
 const seen=new Set(investigationsLessons.flatMap(investigationsExamples).map(q=>q.exposureKey));
 for(const lang of ['en','zh']){
  const p=createPaper(ids,'s2-32-integrated-1',6,lang);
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
