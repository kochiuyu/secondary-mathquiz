import assert from 'node:assert/strict';
import path from 'node:path';
import {identitiesFamilies} from '../src/math/identities.mjs';
import {identitiesLessons,identitiesTitles,identitiesExamples} from '../src/lessons/identities.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

const output=process.argv[2];
if(!output)throw Error('Supply an output directory for the S2 Unit 12 worksheets.');
const seen=new Set(identitiesLessons.flatMap(identitiesExamples).map(q=>q.exposureKey));
function checkIdentitiesQuestion({question:q,lang,key,printed}){
  const z=lang==='zh';
  assert.ok(!seen.has(q.exposureKey),q.id+' repeats a lesson example');
  assert.equal(printed(q.solution[lang]),key,q.id+' worked answer');
  assert.equal(printed(q.reasonRubric[lang]),key,q.id+' criteria');
  for(const o of q.options||[])assert.ok(printed(o.label[lang]),q.id+' choice '+o.id);
  if(q.options){
    const letter=String.fromCharCode(65+q.options.findIndex(o=>o.id===q.answer));
    assert.equal(printed((z?'正確選項: ':'Correct option: ')+letter),key,q.id+' letter');
  }
  if(q.answerUnit&&!key)assert.ok(printed(q.answerUnit[lang]),q.id+' answer unit');
}
for(const [scope,seed] of [['foundation','s2-12-foundation-1']]){
  const ids=identitiesFamilies.filter(f=>f.classification===scope).map(f=>f.id);
  await proofWorksheets({ids,seed,titles:identitiesTitles[scope],tag:'S2_IDENTITIES_'+scope.toUpperCase(),
    checkQuestion:checkIdentitiesQuestion},path.join(output,scope));
}
