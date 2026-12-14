import test from 'node:test';
import assert from 'node:assert/strict';
import {generateSimultaneous,simultaneousFamilies} from '../src/math/simultaneous.mjs';
import {simultaneousLessons,simultaneousExamples,recordedSimultaneousExamples} from '../src/lessons/simultaneous.mjs';
import {seSegment,simultaneousDiagram} from '../src/renderers/simultaneous.mjs';
import {simultaneousActivityResult} from '../src/app/simultaneous-views.mjs';
import {generate} from '../src/math/registry.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {createPaper,validatePaper} from '../src/papers/paper.mjs';
import {paginate} from '../src/papers/render.mjs';

function casesFor(kinds,verify){
 for(const k of kinds)for(let i=0;i<100;i++){
  const q=generateSimultaneous(simultaneousFamilies[k-1].id,'trial-'+i);
  assert.equal(q.model.kind,k);
  verify(q,q.model.given,k,q.model.given.join().match(/\d+/g).map(Number));
 }
}
test('Five Foundation objectives and twelve recorded examples share the registry',()=>{
 assert.equal(simultaneousLessons.length,5);
 const seen=recordedSimultaneousExamples(simultaneousLessons.map(l=>'lesson:'+l.id+':v1'));
 assert.deepEqual(seen,simultaneousLessons.flatMap(simultaneousExamples));
 assert.equal(seen.length,12);
 for(const [i,q] of seen.entries()){
  assert.equal(q.objective,'JS-9-'+[1,1,1,2,2,3,3,3,4,4,5,5][i]);
  assert.equal(q.classification,'foundation');
  assert.deepEqual(generate(q.id,q.seed),q);
  for(const l of ['en','zh'])for(const key of ['prompt','solution','reasonRubric','hint'])assert.ok(q[key][l]);
 }
 assert.throws(()=>generateSimultaneous('SE01','trial',2));
});
test('Line membership, fixed coordinates and clipped graph endpoints',()=>{
 casesFor([1,2,3,4,5],(q,g,k)=>{
  const {lines,points,positive}=q.model;
  for(const l of lines){
   const ends=seSegment(l,positive?0:-4,positive?8:4);
   assert.equal(ends.length,2);
   for(const [x,y] of ends)assert.equal(l[0]*x+l[1]*y,l[2]);
  }
  for(const [x,y] of points)for(const [a,b,c] of lines)
   assert.equal(Math.abs(a*x+b*y-c)<1e-9,k!==1||q.answer==='on');
  if(k===2)assert.equal(q.answer,g[0][0]==='x'?'V':'H');
  if(k===4)assert.deepEqual(points[0],q.contract.point);
  if(k===5){
   const expected='('+points[0].map(Math.round).join(', ')+')';
   assert.equal(q.options.find(o=>o.id===q.answer).label.en,expected);
   assert.equal(new Set(q.options.map(o=>o.label.en)).size,3);
  }
 });
});
test('Exact pairs in the specified order, including equivalent fractions',()=>{
 casesFor([4,6,7,11],(q,g,k)=>{
  const [x,y]=q.contract.point,num=i=>Number(g[i].split(' ').at(-1));
  assert.equal(markAnswer(q.contract,q.answer).status,'correct');
  assert.equal(markAnswer(q.contract,`${2*x}/2, ${3*y}/3`).status,'correct');
  assert.equal(markAnswer(q.contract,`${x+1}, ${y}`).status,'incorrect');
  if(x!==y)assert.equal(markAnswer(q.contract,`${y}, ${x}`).status,'incorrect');
  assert.equal(markAnswer(q.contract,'(1,2,3)').status,'invalid');
  if(k===4)assert.deepEqual([x+y,x-y],[num(0),num(1)]);
  if(k===6)assert.deepEqual([y-x,2*x+y],[num(0),num(1)]);
  if(k===7)assert.deepEqual([x+y,3*x+2*y],[num(0),num(1)]);
  if(k===11)assert.deepEqual([x+y,8*x+5*y],q.prompt.en.match(/\d+/g).slice(0,2).map(Number));
 });
});
test('Algebraic classification covers contradictions, independent and repeated equations',()=>{
 const found=new Set();
 casesFor([8],(q,g)=>{
  const c=Number(g[0].split(' = ')[1]),d=Number(g[1].split(' = ')[1]);
  assert.equal(q.answer,g[1].includes('3y')?'one':d===2*c?'many':'none');
  found.add(q.answer);
 });
 assert.equal(found.size,3);
});
test('Only final choices are scored automatically and impossible counts are rejected',()=>{
 const found=new Set();
 casesFor([1,2,5,8,12],(q,g,k)=>{
  assert.deepEqual(q.options.filter(o=>markAnswer(q.contract,o.id).status==='correct').map(o=>o.id),[q.answer]);
  if(k===12){
   const [n,c]=q.prompt.en.match(/\d+/g).map(Number);
   assert.equal(q.answer,Array.from({length:n+1},(_,i)=>8*i+5*(n-i)).includes(c)?'yes':'no');
   found.add(q.answer);
  }
 });
 assert.equal(found.size,2);
});
test('Teacher reviews the plotted line and both open models',()=>{
 casesFor([3,9,10],(q,g,k)=>{
  assert.equal(markAnswer(q.contract,'work').status,'manual');
  assert.equal(markAnswer(q.contract,'').status,'empty');
  if(k===9)assert.equal(q.answer,'2x + y = '+g[0].split('$')[1]+', x + 3y = '+g[1].split('$')[1]);
  if(k===10){
   const [n,d]=q.prompt.en.match(/\d+/g);
   assert.equal(q.answer,'x + y = '+n+', x − y = '+d);
  }
 });
});
test('Pupil grids omit solutions and explorers have descriptions',()=>{
 for(const lang of ['en','zh'])for(const l of simultaneousLessons){
  for(const q of simultaneousExamples(l)){
   const pupil=simultaneousDiagram(q,lang),worked=simultaneousDiagram(q,lang,true);
   assert.doesNotMatch(pupil,/<circle/);
   if(q.model.hidden)assert.doesNotMatch(pupil,/#00696e/);
   if(q.model.lines)assert.match(worked,/<circle/);
  }
  for(const v of [0,1,2])assert.match(simultaneousActivityResult(l.id,v,lang),/aria-label/);
 }
});
test('Fresh 31-mark paired sheets',()=>{
 const seen=new Set(simultaneousLessons.flatMap(simultaneousExamples).map(q=>q.exposureKey));
 for(const lang of ['en','zh']){
  const spec=createPaper(simultaneousFamilies.map(f=>f.id),'s2-9-foundation-19',12,lang);
  validatePaper(spec);
  assert.equal(spec.items[0].question.answer,'off');
  assert.equal(spec.items.reduce((n,x)=>n+x.marks,0),31);
  assert.ok(spec.items.every(x=>!seen.has(x.question.exposureKey)));
  for(const key of [false,true])assert.equal(paginate(spec,key).length,6);
 }
});
