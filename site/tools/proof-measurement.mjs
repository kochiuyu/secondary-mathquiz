import assert from 'node:assert/strict';
import path from 'node:path';
import {measurementFamilies,meFormat,meRange,meUnits} from '../src/math/measurement.mjs';
import {measurementFoundationTitle,measurementLessons} from '../src/lessons/measurement.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

const directory=process.argv[2];
if(!directory)throw Error('Supply the Unit 15 proof output directory.');

function checkMeasurement({question:q,lang,key,page,compact,printed}){
  const zh=lang==='zh',m=q.model;
  assert.equal(printed(q.solution[lang]),key,q.id+' worked solution');
  assert.equal(printed(q.reasonRubric[lang]),key,q.id+' marking guidance');
  if(q.answerUnit&&!key){
    assert.ok(printed('____________________ '+q.answerUnit[lang]),q.id+' unit beside the answer line');
  }
  if(q.options){
    const rows=page.split('\n').map(compact);
    for(const [index,option] of q.options.entries()){
      const label=(index+1)+'.'+option.label[lang];
      assert.ok(rows.includes(compact(label)),q.id+' one printed row per choice');
    }
    const index=q.options.findIndex(option=>option.id===q.answer);
    assert.equal(printed((zh?'正確選項':'Correct option')+': '+(index+1)+' · '+q.options[index].label[lang]),key,q.id+' numbered key');
    assert.equal(printed(zh?'選項編號':'Choice number'),!key,q.id+' choice number field');
  }
  if(q.id==='ME01')assert.equal(printed(meRange(m.scale)),key,'Worked ruler interval');
  if(q.id==='ME03'&&m.kind==='limits')assert.ok(printed(meRange(m.scale)),'Supplied measurement limits');
  if(q.id==='ME08'){
    assert.ok(printed(zh?'長方形板（示意圖）':'Rectangular panel (sketch)'),'Labelled rectangle');
    assert.equal(printed(meRange(m.length,'L')),key,'Worked length interval');
    assert.equal(printed(meRange(m.width,'W')),key,'Worked width interval');
  }
  if(q.id==='ME09')assert.ok(printed(zh?'說明整批量度對每件物件分攤的捨入誤差有甚麼影響。':'Explain how measuring the whole batch affects the rounding allowance for one item.'),'Explicit batch reasoning task');
  if(q.id==='ME10'){
    const unit=meUnits[m.context==='card'?'mm':'g'][lang];
    assert.ok(printed(m.reference.map(v=>meFormat(v)).join('–')+' '+unit),'Independent reference range');
    assert.equal(printed(zh?'結論及覆核方法':'Conclusion and repeat check'),!key,'Written investigation');
  }
}

for(const [route,seed,titles] of [
  ['foundation','measurement-core-38',measurementFoundationTitle],
  ['enrichment','measurement-batch-15',measurementLessons.find(lesson=>lesson.classification==='enrichment').paperTitle]
]){
  const ids=measurementFamilies.filter(f=>f.classification===route).map(f=>f.id);
  await proofWorksheets({ids,seed,titles,tag:'MEASUREMENT_'+route.toUpperCase(),checkQuestion:checkMeasurement},path.join(directory,route));
}
