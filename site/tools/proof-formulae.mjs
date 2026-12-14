import assert from 'node:assert/strict';
import path from 'node:path';
import {formulaeFamilies} from '../src/math/formulae.mjs';
import {formulaeLessons,formulaeTitles,formulaeExamples} from '../src/lessons/formulae.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

const output=process.argv[2];
if(!output)throw Error('Supply an output directory for the S3 Unit 13 worksheets.');
const seen=new Set(formulaeLessons.flatMap(formulaeExamples).map(q=>q.exposureKey));
function checkFormulaeQuestion({question:q,lang,key,printed}){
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
for(const [i,lesson] of formulaeLessons.entries()){
  const ids=lesson.families,seed='s3-13-'+(i+1);
  await proofWorksheets({ids,seed,titles:lesson.title,tag:'S3_FM_LESSON'+(i+1),
    checkQuestion:checkFormulaeQuestion},path.join(output,'lesson'+(i+1)));
}
