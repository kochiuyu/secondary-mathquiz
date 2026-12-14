import assert from 'node:assert/strict';
import path from 'node:path';
import {investigationsFamilies} from '../src/math/investigations.mjs';
import {investigationsLessons,investigationsTitles,investigationsExamples} from '../src/lessons/investigations.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

const output=process.argv[2];
if(!output)throw Error('Supply an output directory for the S2 Unit 32 worksheets.');
const seen=new Set(investigationsLessons.flatMap(investigationsExamples).map(q=>q.exposureKey));
function checkInvestigationsQuestion({question:q,lang,key,printed}){
  assert.ok(!seen.has(q.exposureKey),q.id+' repeats a lesson example');
  assert.equal(printed(q.solution[lang]),key,q.id+' worked answer');
  assert.equal(printed(q.reasonRubric[lang]),key,q.id+' criteria');
  assert.equal(q.contract.type,'manual');
}
for(const [scope,seed] of [['integrated','s2-32-integrated-1']]){
  const ids=investigationsFamilies.filter(f=>f.classification==='integrated-statement').map(f=>f.id);
  await proofWorksheets({ids,seed,titles:investigationsTitles[scope],tag:'S2_INVESTIGATIONS_'+scope.toUpperCase(),
    checkQuestion:checkInvestigationsQuestion},path.join(output,scope));
}
