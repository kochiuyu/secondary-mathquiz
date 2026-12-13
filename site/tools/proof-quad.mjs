import assert from 'node:assert/strict';
import path from 'node:path';
import {quadFamilies} from '../src/math/quad.mjs';
import {quadLessons,quadTitles,quadExamples} from '../src/lessons/quad.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

const output=process.argv[2];
if(!output)throw Error('Supply an output directory for the S2 Unit 23 worksheets.');
const seen=new Set(quadLessons.flatMap(quadExamples).map(q=>q.exposureKey));
function checkQuadQuestion({question:q,lang,key,printed}){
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
  if(m.kind===14)assert.ok(printed(key?'DE ∥ BC':'AD = DB'),'Midpoint labels');
  if(m.kind===16)assert.ok(printed(key?'DE = EF':'AD ∥ BE ∥ CF'),'Parallel lines');
}
for(const [scope,seed] of [['foundation','s2-23-foundation-2'],['non-foundation','s2-23-non-foundation-2'],['enrichment','s2-23-enrichment-1']]){
  const ids=quadFamilies.filter(f=>f.classification===scope).map(f=>f.id);
  await proofWorksheets({ids,seed,titles:quadTitles[scope],tag:'S2_QUAD_'+scope.toUpperCase(),
    checkQuestion:checkQuadQuestion},path.join(output,scope));
}
