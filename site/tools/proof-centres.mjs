import assert from 'node:assert/strict';
import path from 'node:path';
import {centresFamilies} from '../src/math/centres.mjs';
import {centresLessons,centresTitles,centresExamples} from '../src/lessons/centres.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

const output=process.argv[2];
if(!output)throw Error('Supply an output directory for the S3 Unit 24 worksheets.');
const seen=new Set(centresLessons.flatMap(centresExamples).map(q=>q.exposureKey));
function checkCentresQuestion({question:q,lang,key,printed}){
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
}
for(const [scope,seed] of [['foundation','s3-24-foundation-2'],['non-foundation','s3-24-non-foundation-2'],]){
  const ids=centresFamilies.filter(f=>f.classification===scope).map(f=>f.id);
  await proofWorksheets({ids,seed,titles:centresTitles[scope],tag:'S3_TC_'+scope.toUpperCase(),
    checkQuestion:checkCentresQuestion},path.join(output,scope));
}
