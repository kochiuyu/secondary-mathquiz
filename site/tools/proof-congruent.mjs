import assert from 'node:assert/strict';
import path from 'node:path';
import {congruentFamilies} from '../src/math/congruent.mjs';
import {congruentPaperTitles} from '../src/lessons/congruent.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

const output=process.argv[2];
if(!output)throw Error('Supply an output directory for the Unit 21 worksheets.');
function checkCongruentQuestion({question:q,lang,key,printed}){
  assert.equal(printed(q.solution[lang]),key,q.id+' worked solution');
  assert.equal(printed(q.reasonRubric[lang]),key,q.id+' marking criteria');
  for(const item of q.options||[])assert.ok(printed(item.label[lang]),q.id+' choice '+item.id);
  if(['construction','investigate'].includes(q.model.kind)){
    assert.equal(printed(lang==='en'?'Starting figure.':'作圖起點。'),!key,q.id+' starter');
    assert.equal(printed(lang==='en'?'Worked construction.':'作圖示例。'),key,q.id+' constructed arcs');
  }
}
for(const scope of ['foundation','non-foundation','enrichment']){
  const ids=congruentFamilies.filter(f=>f.classification===scope).map(f=>f.id);
  await proofWorksheets({ids,seed:scope==='enrichment'?'unit21-enrichment-4':'unit21-review-'+scope,titles:congruentPaperTitles[scope],
    tag:'CONGRUENT_'+scope.toUpperCase(),checkQuestion:checkCongruentQuestion},path.join(output,scope));
}
