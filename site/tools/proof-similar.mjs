import assert from 'node:assert/strict';
import path from 'node:path';
import {similarFamilies} from '../src/math/similar.mjs';
import {similarLessons,similarTitles,similarExamples} from '../src/lessons/similar.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

const output=process.argv[2];
if(!output)throw Error('Supply an output directory for the S2 Unit 22 worksheets.');
const seen=new Set(similarLessons.flatMap(similarExamples).map(q=>q.exposureKey));
function checkSimilarQuestion({question:q,lang,key,printed}){
  const z=lang==='zh',m=q.model;
  assert.ok(!seen.has(q.exposureKey),q.id+' repeats a lesson example');
  assert.equal(printed(q.solution[lang]),key,q.id+' worked answer');
  assert.equal(printed(q.reasonRubric[lang]),key,q.id+' criteria');
  for(const o of q.options||[])assert.ok(printed(o.label[lang]),q.id+' choice '+o.id);
  if(q.options){
    const letter=String.fromCharCode(65+q.options.findIndex(o=>o.id===q.answer));
    assert.equal(printed((z?'正確選項: ':'Correct option: ')+letter),key,q.id+' letter');
  }
  if(q.answerUnit&&!key)assert.ok(printed(q.answerUnit[lang]),q.id+' answer unit');
  if(m.kind>=13)assert.ok(printed((z?'階段 ':'Stage ')+(m.kind===13&&key?m.n+1:m.n)),'Stage label');
  if(m.kind===9)assert.ok(printed(key?'AD ↔ AB':'DE ∥ BC'),'Parallel segment');

}
for(const [scope,seed] of [['foundation','s2-22-foundation-53'],['enrichment','s2-22-enrichment-9']]){
  const ids=similarFamilies.filter(f=>f.classification===scope).map(f=>f.id);
  await proofWorksheets({ids,seed,titles:similarTitles[scope],tag:'S2_SIMILAR_'+scope.toUpperCase(),
    checkQuestion:checkSimilarQuestion},path.join(output,scope));
}
