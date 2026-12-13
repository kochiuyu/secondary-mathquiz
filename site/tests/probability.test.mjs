import test from 'node:test';
import assert from 'node:assert/strict';
import {generateProbability,probabilityFamilies,probabilityFeedback} from '../src/math/probability.mjs';
import {probabilityLessons,probabilityExamples,recordedProbabilityExamples} from '../src/lessons/probability.mjs';
import {probabilityDiagram} from '../src/renderers/probability.mjs';
import {probabilityActivityResult} from '../src/app/probability-views.mjs';
import {generate} from '../src/math/registry.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {createPaper,validatePaper} from '../src/papers/paper.mjs';
import {paginate} from '../src/papers/render.mjs';

function casesFor(kinds,verify){
 for(const k of kinds)for(let i=0;i<100;i++){
  const q=generateProbability(probabilityFamilies[k-1].id,'trial-'+i);
  assert.equal(q.model.kind,k);
  verify(q,q.model.grid,k);
 }
}
function exact(q,n,d){
 assert.equal(markAnswer(q.contract,2*n+'/'+(2*d)).status,'correct');
 assert.equal(markAnswer(q.contract,(n+1)+'/'+d).status,'incorrect');
 assert.equal(markAnswer(q.contract,'1/0').status==='correct',false);
}
test('S2 uses four Foundation goals and records every worked example',()=>{
 assert.equal(probabilityLessons.length,4);
 const seen=recordedProbabilityExamples(probabilityLessons.map(l=>'lesson:'+l.id+':v1'));
 assert.deepEqual(seen,probabilityLessons.flatMap(probabilityExamples));
 assert.equal(seen.length,12);
 for(const [i,q] of seen.entries()){
  assert.equal(q.objective,'JS-31-'+(1+Math.floor(i/3)));
  assert.equal(q.classification,'foundation');
  assert.deepEqual(generate(q.id,q.seed),q);
  assert.ok(q.manualReason&&q.marks===2);
  for(const l of ['en','zh'])for(const key of ['prompt','solution','reasonRubric','hint'])assert.ok(q[key][l]);
 }
 assert.throws(()=>generateProbability('PB01','trial',2));
});
test('Event classes respect strict and inclusive endpoints',()=>{
 const classes=new Set();
 casesFor([1,2,3],(q,[row],k)=>{
  const a=Number(q.prompt.en.match(/[0-9]+/)[0]);
  const good=row.filter(n=>k===1?+n<a:k===2?+n>=a:+n===a);
  assert.deepEqual(q.model.hits,good);
  const answer=good.length===0?'none':good.length===row.length?'all':'some';
  assert.equal(q.answer,answer);
  classes.add(answer);
  assert.equal(q.options.filter(o=>markAnswer(q.contract,o.id).status==='correct').length,1);
 });
 assert.equal(classes.size,3);
});
test('Tickets, observed frequencies and model probabilities have distinct denominators',()=>{
 casesFor([4,5,6],(q,grid,k)=>{
  if(k===4)exact(q,grid[0].length,grid.flat().length);
  if(k===5)exact(q,+grid[0][1],+grid[0][1]+ +grid[1][1]);
  if(k===6){
   assert.equal(q.options.find(o=>o.id===q.answer).label.en,'1/2');
   assert.equal(new Set(q.options.map(o=>o.label.en)).size,3);
  }
 });
});
test('Independent enumeration checks ordered pairs, exclusions and impossible sums',()=>{
 let zeros=0;
 casesFor([7,9,12],(q,grid,k)=>{
  const n=grid.length,t=q.model.target,all=[],good=[];
  for(let i=1;i<=n;i++)for(let j=1;j<=n;j++){
   if(k===9&&i===j)continue;
   all.push(String(10*i+j));
   if(i+j===t)good.push(String(10*i+j));
  }
  assert.deepEqual(grid.flat().filter(x=>x!=='×'),all);
  assert.deepEqual(q.model.hits,good);
  exact(q,good.length,all.length);
  if(!good.length)zeros++;
 });
 assert.ok(zeros>0);
});
test('Three fair tosses give eight distinct sequences in groups of 1,3,3,1',()=>{
 casesFor([8],(q,grid)=>{
  assert.equal(new Set(grid.flat()).size,8);
  assert.ok(grid.flat().every(s=>/^[HT]{3}$/.test(s)));
  const n=q.model.target;
  assert.deepEqual(q.model.hits,grid.flat().filter(s=>s.replaceAll('T','').length===n));
  exact(q,[1,3,3,1][n],8);
 });
});
test('Game comparisons include ties and a revised total for added tickets',()=>{
 const answers=new Set();
 casesFor([10,11],(q,grid,k)=>{
  if(k===11){
   const r=grid[0].length,b=grid[1].length;
   exact(q,b-r,1);
   assert.equal((r+Number(q.answer))/(r+b+Number(q.answer)),0.5);
  }else{
   const [a,b]=grid.map(row=>row.filter(v=>v==='W').length/(row.length-1));
   assert.equal(q.answer,a>b?'bagA':a<b?'bagB':'tie');
   answers.add(q.answer);
  }
 });
 assert.equal(answers.size,3);
});
test('Pupil grids conceal matches and worked cells show them in both languages',()=>{
 casesFor([7,8,9,12],q=>{
  for(const lang of ['en','zh']){
   const pupil=probabilityDiagram(q,lang),key=probabilityDiagram(q,lang,true);
   assert.doesNotMatch(pupil,/>[HT]{3}<|>\d\d<|#c5eee6/);
   assert.equal(key.split('#c5eee6').length-1,q.model.hits.length);
   assert.ok(probabilityFeedback(q,'2')[lang].length>0);
  }
 });
});
test('Cumulative simulation preserves trials across languages and extends a record',()=>{
 const values=[10,20,50,100].map((n,i)=>{
  const count=lang=>Number(probabilityActivityResult('PB-L2',i,lang).match(/= (\d+)\//)[1]);
  const h=count('en');
  assert.equal(h,count('zh'));
  assert.ok(h>=0&&h<=n);
  return [h,n-h];
 });
 for(let i=1;i<4;i++)assert.ok(values[i].every((v,j)=>v>=values[i-1][j]));
});
test('Both editions have 24 marks, six paired pages and fresh questions',()=>{
 const seen=new Set(probabilityLessons.flatMap(probabilityExamples).map(q=>q.exposureKey));
 for(const lang of ['en','zh']){
  const spec=createPaper(probabilityFamilies.map(f=>f.id),'s2-31-foundation-121',12,lang);
  validatePaper(spec);
  assert.equal(spec.items.reduce((n,x)=>n+x.marks,0),24);
  assert.ok(spec.items.every(x=>!seen.has(x.question.exposureKey)));
  for(const key of [false,true])assert.equal(paginate(spec,key).length,6);
 }
});
