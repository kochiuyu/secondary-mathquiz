import assert from 'node:assert/strict';
import path from 'node:path';
import {mensurationFamilies} from '../src/math/mensuration.mjs';
import {mensurationLessons,mensurationTitles,mensurationExamples} from '../src/lessons/mensuration.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

const output=process.argv[2];
if(!output)throw Error('Supply an output directory for the S3 Unit 18 worksheets.');
const seen=new Set(mensurationLessons.flatMap(mensurationExamples).map(q=>q.exposureKey));
function checkMensurationQuestion({question:q,lang,key,printed}){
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
for(const [scope,seed] of [['foundation','s3-18-foundation-2'],['applications','s3-18-applications-4'],['enrichment','s3-18-enrichment-6'],]){
  const ids=mensurationFamilies.filter((f,i)=>scope==='foundation'?i<10:scope==='applications'?i>=10&&i<16:i>=16).map(f=>f.id);
  await proofWorksheets({ids,seed,titles:mensurationTitles[scope],tag:'S3_MS_'+scope.toUpperCase(),
    checkQuestion:checkMensurationQuestion},path.join(output,scope));
}
