import assert from 'node:assert/strict';
import path from 'node:path';
import {sectorFamilies} from '../src/math/sectors.mjs';
import {sectorLessons,sectorTitles,sectorExamples} from '../src/lessons/sectors.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

const output=process.argv[2];
if(!output)throw Error('Supply an output directory for the S2 Unit 16 worksheets.');
const seen=new Set(sectorLessons.flatMap(sectorExamples).map(q=>q.exposureKey));
function checkSectorQuestion({question:q,lang,key,printed}){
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
  if(q.id==='AS02')assert.equal(printed('θ = ?'),!key,'Unknown turn');
  if(q.id==='AS05')assert.ok(printed((z?'缺口 ':'Gap ')+m.gap+'°'),'Cut-out label');
  if(q.id==='AS08')assert.equal(printed('d = ?'),!key,'Diameter label');
  if(q.id==='AS10')assert.ok(printed(m.w+' m')&&printed(2*m.r+' m'),'Bed dimensions');
  if(q.id==='AS12')assert.ok(printed('R = '+m.r+' cm')&&printed('r = '+m.inner+' cm'),'Both radii');
  if(q.id==='AS13')assert.equal(printed(z?'第一次加倍後':'After one step'),key,'Refinement guide');
  if(q.id==='AS14')assert.ok(printed('A ≈ '+m.area+' cm²'),'Polygon approximation');
}
for(const [scope,seed] of [['foundation','s2-16-foundation-53'],['enrichment','s2-16-enrichment-33']]){
  const ids=sectorFamilies.filter(f=>f.classification===scope).map(f=>f.id);
  await proofWorksheets({ids,seed,titles:sectorTitles[scope],tag:'S2_SECTORS_'+scope.toUpperCase(),
    checkQuestion:checkSectorQuestion},path.join(output,scope));
}
