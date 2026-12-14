import test from 'node:test';
import assert from 'node:assert/strict';
import {generate} from '../src/math/registry.mjs';
import {changesFamilies,changedValues} from '../src/math/changes.mjs';
import {changesLessons,changesExamples,recordedChangesExamples} from '../src/lessons/changes.mjs';
import {changesActivityResult,changesHub} from '../src/app/changes-views.mjs';
import {changesDiagram} from '../src/renderers/changes.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {createPaper,validatePaper} from '../src/papers/paper.mjs';

test('S3 data changes use one non-foundation scope and three bilingual lessons',()=>{
 assert.deepEqual(changesLessons.flatMap(l=>l.families),changesFamilies.map(f=>f.id));
 for(const lang of ['en','zh']){
  const hub=changesHub(lang,[]);
  assert.doesNotMatch(hub,/Foundation lessons|基礎綜合練習/);
  assert.equal((hub.match(/data-scope="non-foundation"/g)||[]).length,3);
  for(const l of changesLessons){
   assert.deepEqual(changesExamples(l),recordedChangesExamples(['lesson:'+l.id+':v1']));
   const results=[0,1,2].map(v=>changesActivityResult(l.id,v,lang));
   assert.equal(new Set(results).size,3);
   for(const html of results){
    assert.match(html,/aria-label/);
    assert.doesNotMatch(html,/NaN|Infinity|undefined/);
   }
  }
 }
});

test('Recompute each statistic from 1200 generated lists, including negative factors and tied modes',()=>{
 for(const f of changesFamilies)for(let trial=0;trial<100;trial++){
  const task=generate(f.id,'sample-'+trial);
  assert.equal(task.objective,'JS-30-5');
  assert.equal(task.classification,'non-foundation');
  const {kind:k,values,shift,factor}=task.model;
  const sorted=values.map((x,j)=>k===12&&j?x:x*factor+shift).sort((a,b)=>a-b);
  assert.deepEqual(changedValues(task.model).sort((a,b)=>a-b),sorted);
  const average=a=>a.reduce((s,v)=>s+v,0)/a.length;
  const mean=average(sorted),median=average(sorted.slice(Math.floor((sorted.length-1)/2),Math.floor(sorted.length/2)+1));
  const counts=sorted.map(x=>sorted.filter(y=>y===x).length);
  const modes=[...new Set(sorted.filter((v,j)=>counts[j]>1&&counts[j]===Math.max(...counts)))];
  for(const lang of ['en','zh']){
   for(const attr of ['prompt','solution','hint','reasonRubric'])assert.ok(task[attr][lang]);
   for(const key of [true,false])assert.doesNotMatch(changesDiagram(task,lang,key),/NaN|Infinity|undefined/);
  }
  if(k===11||k===12){
   assert.equal(markAnswer(task.contract,'0').status,'manual');
   if(k===11)assert.deepEqual([mean,median,modes],[0,0,[0]]);
   else assert.equal(mean,average(values)+shift/values.length);
  }else if(task.contract.type==='mode-list'){
   assert.deepEqual(task.contract.modes,modes);
   assert.equal(markAnswer(task.contract,modes.length?[...modes].reverse().join('、'):'沒有眾數','zh').status,'correct');
   assert.notEqual(markAnswer(task.contract,modes.length?String(modes[0]):'0').status,'correct');
   if(modes.length)assert.equal(markAnswer(task.contract,[...modes,modes[0]].join(',')).status,'invalid');
  }else{
   const expected=[null,mean,median,null,mean-average(values),mean,median,null,mean/average(values),median][k];
   assert.equal(markAnswer(task.contract,String(expected)).status,'correct');
   assert.notEqual(markAnswer(task.contract,String(expected+1)).status,'correct');
  }
 }
});

test('Matched English and Traditional Chinese worksheets avoid all lesson examples',()=>{
 const seen=new Set(changesLessons.flatMap(changesExamples).map(q=>q.exposureKey));
 for(const [i,l] of changesLessons.entries()){
  const papers=['en','zh'].map(lang=>{
   const spec=createPaper(l.families,'s3-30-'+(i+1),4,lang);
   validatePaper(spec);
   return spec.items.map(item=>item.question.exposureKey);
  });
  assert.deepEqual(...papers);
  assert.ok(papers[0].every(key=>!seen.has(key)));
 }
});
