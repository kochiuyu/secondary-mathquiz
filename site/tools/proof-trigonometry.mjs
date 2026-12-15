import assert from 'node:assert/strict';
import path from 'node:path';
import {trigonometryFamilies} from '../src/math/trigonometry.mjs';
import {trigonometryLessons,trigonometryTitles,trigonometryExamples} from '../src/lessons/trigonometry.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

const output=process.argv[2];
if(!output)throw Error('Supply an output directory for the S3 Unit 27 worksheets.');
const seen=new Set(trigonometryLessons.flatMap(trigonometryExamples).map(q=>q.exposureKey));
function checkTrigonometryQuestion({question:q,lang,key,printed}){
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
for(const [scope,seed] of [['foundation','s3-27-foundation-1'],['applications','s3-27-applications-1']]){
  const ids=trigonometryFamilies.filter((f,i)=>scope==='foundation'?i<12:i>=12).map(f=>f.id);
  await proofWorksheets({ids,seed,titles:trigonometryTitles[scope],tag:'S3_TG_'+scope.toUpperCase(),
    checkQuestion:checkTrigonometryQuestion},path.join(output,scope));
}
