import assert from 'node:assert/strict';
import path from 'node:path';
import {pythagorasFamilies} from '../src/math/pythagoras.mjs';
import {pythagorasPaperTitles} from '../src/lessons/pythagoras.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

const output=process.argv[2];
if(!output)throw Error('Supply an output directory for the Unit 25 worksheets.');
function checkPythagorasQuestion({question:q,lang,key,printed}){
  assert.equal(printed(q.solution[lang]),key,q.id+' worked answer');
  assert.equal(printed(q.reasonRubric[lang]),key,q.id+' teacher guidance');
  for(const option of q.options||[])assert.ok(printed(option.label[lang]),q.id+' choice '+option.id);
  if(q.options){
    const letter=String.fromCharCode(65+q.options.findIndex(o=>o.id===q.answer));
    assert.equal(printed((lang==='en'?'Correct option: ':'正確選項: ')+letter),key,q.id+' correct letter');
  }
  if(q.model.kind==='proof')assert.ok(printed(lang==='en'?'Four hypotenuses enclose':'左圖的四條斜邊'),'area proof figures');
  if(q.model.kind==='truss')assert.ok(printed(lang==='en'?'Dashed AD':'虛線 AD'),'shared height');
  if(q.model.kind==='consecutive')assert.ok(printed(lang==='en'?'From side 4 to side 5':'由邊長 4 增至 5'),'growing square');
}
for(const [scope,seed] of [['foundation','unit25-foundation-1711'],['enrichment','unit25-enrichment-3']]){
  const ids=pythagorasFamilies.filter(f=>f.classification===scope).map(f=>f.id);
  await proofWorksheets({ids,seed,titles:pythagorasPaperTitles[scope],tag:'PYTHAGORAS_'+scope.toUpperCase(),
    checkQuestion:checkPythagorasQuestion},path.join(output,scope));
}
