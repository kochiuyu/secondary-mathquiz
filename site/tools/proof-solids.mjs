import assert from 'node:assert/strict';
import path from 'node:path';
import {solidFamilies} from '../src/math/solids.mjs';
import {solidPaperTitles} from '../src/lessons/solids.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

const directory=process.argv[2];
if(!directory)throw Error('Supply an output directory for the Unit 17 worksheets.');

function checkSolidQuestion({question:q,lang,key,printed}){
  assert.equal(printed(q.solution[lang]),key,q.id+' worked reasoning');
  assert.equal(printed(q.reasonRubric[lang]),key,q.id+' marking guidance');
  for(const option of q.options||[])assert.ok(printed(option.label[lang]),q.id+' printed option '+option.id);
  if(q.contract.type==='manual'){
    assert.equal(printed(lang==='en'?'Drawing space':'繪圖區'),!key,q.id+' sketch area');
    assert.equal(printed(lang==='en'?'One possible sketch':'一個可行的畫法'),key,q.id+' worked drawing');
  }
  if(q.id==='SF07')assert.ok(printed(lang==='en'?'Height plan (cubes per stack)':'堆疊圖（每格的層數）'),'Supplied height plan');
  if(q.id==='SF08')for(const text of (lang==='en'?['Top view','Front view','Right view']:['俯視圖','前視圖','右視圖']))assert.ok(printed(text),'Three supplied views');
}

for(const [scope,seed] of [['foundation','s2-geometry-69'],['enrichment','s2-views-17']]){
  const ids=solidFamilies.filter(f=>f.classification===scope).map(f=>f.id);
  await proofWorksheets({ids,seed,titles:solidPaperTitles[scope],tag:'SOLIDS_'+scope.toUpperCase(),checkQuestion:checkSolidQuestion},path.join(directory,scope));
}
