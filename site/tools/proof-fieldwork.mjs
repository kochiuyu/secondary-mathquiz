import assert from 'node:assert/strict';
import path from 'node:path';
import {fieldworkFamilies} from '../src/math/fieldwork.mjs';
import {fieldworkLessons,fieldworkTitles,fieldworkExamples} from '../src/lessons/fieldwork.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

const output=process.argv[2];
if(!output)throw Error('Supply an output directory for the S3 Unit 32 worksheets.');
const seen=new Set(fieldworkLessons.flatMap(fieldworkExamples).map(q=>q.exposureKey));
function checkFieldworkQuestion({question:q,lang,key,printed}){
  assert.ok(!seen.has(q.exposureKey),q.id+' repeats a lesson example');
  assert.equal(printed(q.solution[lang]),key,q.id+' worked answer');
  assert.equal(printed(q.reasonRubric[lang]),key,q.id+' criteria');
  assert.equal(q.contract.type,'manual');
}
for(const [scope,seed] of [['integrated','s3-32-integrated-1']]){
  const ids=fieldworkFamilies.filter(f=>f.classification==='integrated-statement').map(f=>f.id);
  await proofWorksheets({ids,seed,titles:fieldworkTitles[scope],tag:'S3_FIELDWORK_'+scope.toUpperCase(),
    checkQuestion:checkFieldworkQuestion},path.join(output,scope));
}
