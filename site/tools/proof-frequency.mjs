import assert from 'node:assert/strict';
import path from 'node:path';
import {frequencyFamilies} from '../src/math/frequency.mjs';
import {frequencyLessons,frequencyTitles,frequencyExamples} from '../src/lessons/frequency.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

const output=process.argv[2];
if(!output)throw Error('Supply an output directory for the S3 Unit 29 worksheets.');
const seen=new Set(frequencyLessons.flatMap(frequencyExamples).map(q=>q.exposureKey));
function checkFrequencyQuestion({question:q,lang,key,printed}){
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
for(const [scope,seed] of [['foundation','s3-29-foundation-1'],['applications','s3-29-applications-1']]){
  const ids=frequencyFamilies.filter((f,i)=>scope==='foundation'?i<8:i>=8).map(f=>f.id);
  await proofWorksheets({ids,seed,titles:frequencyTitles[scope],tag:'S3_FC_'+scope.toUpperCase(),
    checkQuestion:checkFrequencyQuestion},path.join(output,scope));
}
