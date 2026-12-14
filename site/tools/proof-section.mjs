import assert from 'node:assert/strict';
import path from 'node:path';
import {sectionFamilies} from '../src/math/section.mjs';
import {sectionLessons,sectionTitles,sectionExamples} from '../src/lessons/section.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

const output=process.argv[2];
if(!output)throw Error('Supply an output directory for the S3 Unit 26 worksheets.');
const seen=new Set(sectionLessons.flatMap(sectionExamples).map(q=>q.exposureKey));
function checkSectionQuestion({question:q,lang,key,printed}){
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
for(const [scope,seed] of [['foundation','s3-26-foundation-2'],['non-foundation','s3-26-non-foundation-2'],['enrichment','s3-26-enrichment-2']]){
  const ids=sectionFamilies.filter(f=>f.classification===scope).map(f=>f.id);
  await proofWorksheets({ids,seed,titles:sectionTitles[scope],tag:'S3_SD_'+scope.toUpperCase(),
    checkQuestion:checkSectionQuestion},path.join(output,scope));
}
