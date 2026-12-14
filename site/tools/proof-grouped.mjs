import assert from 'node:assert/strict';
import path from 'node:path';
import {groupedFamilies} from '../src/math/grouped.mjs';
import {groupedTitles,groupedLessons,groupedExamples} from '../src/lessons/grouped.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

const output=process.argv[2];
if(!output)throw Error('Supply an output directory for the S2 Unit 30 worksheets.');
const seen=new Set(groupedLessons.flatMap(groupedExamples).map(q=>q.exposureKey));
function checkGroupedQuestion({question:q,lang,key,printed}){
  const z=lang==='zh';
  assert.ok(!seen.has(q.exposureKey),q.id+' repeats a lesson example');
  assert.equal(printed(q.solution[lang]),key,q.id+' worked answer');
  assert.equal(printed(q.reasonRubric[lang]),key,q.id+' criteria');
  for(const o of q.options||[])assert.ok(printed(o.label[lang]),q.id+' choice '+o.id);
  if(q.options){
    const letter=String.fromCharCode(65+q.options.findIndex(o=>o.id===q.answer));
    assert.equal(printed((z?'正確選項: ':'Correct option: ')+letter),key,q.id+' letter');
  }
  if(q.model.counts){
    q.model.counts.forEach((_,i)=>{
      const left=q.model.start+q.model.width*i;
      assert.ok(printed(`${left} ≤ t < ${left+q.model.width}`),q.id+' interval '+i);
    });
  }
  if(['GM04','GM05'].includes(q.id)){
    assert.ok(printed(z?'輪候時間 t（分鐘）':'Waiting time t (minutes)'),q.id+' graph axis');
    assert.equal(printed(z?'總頻數的一半 10 →':'Half the total 10 →'),key,q.id+' median guide');
  }
  if(q.id==='GM10')for(const w of q.model.weights)assert.ok(printed(w+'%'),'report percentage');
  if(['GM06','GM12'].includes(q.id)&&!key)assert.ok(printed('?'),q.id+' missing value');
}
for(const [scope,offset,seed] of [['grouped',0,'s2-30-grouped-73'],['weighted',6,'s2-30-weighted-89']]){
  const ids=groupedFamilies.slice(offset,offset+6).map(f=>f.id);
  await proofWorksheets({ids,seed,titles:groupedTitles[scope],tag:'S2_CENTRE_'+scope.toUpperCase(),
    checkQuestion:checkGroupedQuestion},path.join(output,scope));
}
