import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generate} from '../src/math/registry.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {measurementFamilies,measurementFeedback} from '../src/math/measurement.mjs';
import {measurementLessons,measurementExamples,recordedMeasurementExamples} from '../src/lessons/measurement.mjs';
import {measurementHub,measurementLessonView} from '../src/app/measurement-views.mjs';
import {meGraduationResult,meStackResult} from '../src/renderers/measurement.mjs';
import {escape} from '../src/renderers/math.mjs';
import {createSession,avoidExposedExamples,answer,setReason,evidenceSummary,validateBackup} from '../src/app/session.mjs';
import {createPaper,identity,questionSnapshotMatches,validatePaper} from '../src/papers/paper.mjs';
import {renderPaper,printableDocument} from '../src/papers/render.mjs';

const ids=measurementFamilies.map(f=>f.id);
const make=(id,i)=>generate(id,'measurement-test-'+i);

// Interpret the presented fraction or decimal independently, then cross-multiply exactly.
function parts(text){
  const s=String(text);
  if(s.includes('/'))return s.split('/').map(BigInt);
  const [units,decimal='']=s.split('.');
  return [BigInt(units+decimal),10n**BigInt(decimal.length)];
}
function expectRatio(text,n,d){
  const [a,b]=parts(text);
  assert.equal(a*BigInt(d),b*BigInt(n));
}

test('Unit 15 maps three Foundation objectives and one optional enrichment objective into both language routes',()=>{
  const {records}=JSON.parse(readFileSync(new URL('../curriculum/catalogue.json',import.meta.url)));
  const unit=records.filter(r=>r.id.startsWith('JS-15-'));
  assert.equal(unit.length,4);assert.ok(unit.every(r=>r.suggested_route==='S1'));
  const classifications=new Map(unit.map(r=>[r.id,r.official_classification]));
  assert.deepEqual(measurementLessons.flatMap(l=>l.families),ids);
  assert.equal(new Set(ids).size,10);
  assert.equal(measurementFamilies.filter(f=>f.classification==='foundation').length,8);
  for(const l of measurementLessons){
    for(const q of measurementExamples(l)){
      assert.equal(q.classification,classifications.get(q.objective));assert.equal(q.classification,l.classification);
      assert.ok(l.families.includes(q.id));assert.ok(questionSnapshotMatches(q));
    }
    for(const lang of ['en','zh']){
      const hub=measurementHub(lang),html=measurementLessonView(l,lang);
      assert.ok(hub.includes(l.title[lang])&&html.includes(l.think[lang])&&html.includes(l.reveal[lang]));
      assert.ok(html.includes(`data-action="measurement-paper" data-lesson="${l.id}"`));
      if(l.classification==='enrichment')assert.match(html,lang==='en'?/optional enrichment/:/選修增潤/);
      for(const q of measurementExamples(l))assert.ok(html.includes(escape(q.solution[lang])));
    }
  }
  assert.deepEqual(recordedMeasurementExamples([]),[]);
  assert.throws(()=>generate('ME01','seed',2));assert.throws(()=>generate('ME01','x'.repeat(81)));
});

test('previous measurement papers keep their original identities and acquire the current unit labels',async()=>{
  const oldIds={en:'b82640c5f55dbf74dda1564c0908c8c22face2686c4486fa893ebad6196552a3',zh:'e276a6fca1c8766c22e788f615c5e69cac460cf721044fb306049f57d5b81b74'};
  const core=measurementFamilies.filter(f=>f.classification==='foundation').map(f=>f.id);
  for(const [lang,digest] of Object.entries(oldIds)){
    const fresh=createPaper(core,'measurement-legacy',8,lang);
    assert.equal(fresh.layout.measurementChoices,'numbered');
    assert.equal((renderPaper(fresh,'current').match(/type="1" class="paper-reading-choices"/g)||[]).length,2);
    const saved=JSON.parse(JSON.stringify(fresh));
    delete saved.layout.measurementChoices;
    assert.equal(await identity(validatePaper(saved)),digest);
    const paper=renderPaper(saved,digest);
    for(const {question:q} of saved.items){
      if(q.answerUnit)assert.ok(paper.includes('____________________ '+q.answerUnit[lang]));
    }
    assert.equal((paper.match(/type="A" class="paper-reading-choices"/g)||[]).length,2);
    const key=renderPaper(saved,digest,true);
    for(const {question:q} of saved.items.filter(i=>i.question.options)){
      const letter=String.fromCharCode(65+q.options.findIndex(o=>o.id===q.answer));
      assert.ok(key.includes((lang==='en'?'Correct option':'正確選項')+': '+letter+'</p>'));
    }
    assert.equal(await identity(saved),digest);
    saved.layout.measurementChoices='unknown';
    assert.throws(()=>validatePaper(saved),/choice labels/);
  }
});

test('every candidate is checked against halfway-up rounding, with both adjacent midpoints exercised',()=>{
  const positions=new Set(),inclusions=new Set();
  for(let i=0;i<500;i++){
    const q=make('ME01',i),{reading,step}=q.model.scale;
    const couldRound=v=>Math.floor((2*v+step)/(2*step))*step===reading;
    const fits=q.options.filter(o=>couldRound(Number(o.id)));
    assert.equal(fits.length,1);assert.equal(fits[0].id,q.answer);
    assert.equal(q.options.length,new Set(q.options.map(o=>o.id)).size);
    for(const o of q.options){
      expectRatio(o.label.en.split(' ')[0],Number(o.id),1000);
      assert.equal(markAnswer(q.contract,o.id).status,couldRound(Number(o.id))?'correct':'incorrect');
    }
    assert.ok(q.options.some(o=>Number(o.id)===reading+step/2));
    inclusions.add(Number(q.answer)===reading-step/2);positions.add(q.options.findIndex(o=>o.id===q.answer));
  }
  assert.equal(inclusions.size,2);assert.equal(positions.size,4);
});

test('simulated actual discrepancies, including zero and a lower tie, and maximum errors use the recorded units',()=>{
  const signs=new Set(),forms=new Set(),units=new Set();let lowerTie=false;
  for(let i=0;i<500;i++){
    const q=make('ME02',i),{actual,scale:{reading,step,unit}}=q.model;
    assert.equal(Math.floor((2*actual+step)/(2*step))*step,reading);
    expectRatio(q.answer,Math.abs(actual-reading),1000);signs.add(Math.sign(actual-reading));
    lowerTie||=2*(reading-actual)===step;
    const bound=make('ME03',i),s=bound.model.scale;
    expectRatio(bound.answer,s.step,2000);assert.equal(bound.answerUnit.en,s.unit);
    forms.add(bound.model.kind);units.add(unit);
    assert.match(measurementFeedback(bound,String(s.step/1000)).en,/full division/);
  }
  assert.equal(forms.size,2);assert.equal(units.size,3);assert.equal(signs.size,3);assert.ok(lowerTie);
});

test('relative error divides half a graduation by the reading, with percentage scaling and exact input',()=>{
  let recurring=false;
  for(let i=0;i<500;i++)for(const id of ['ME04','ME05']){
    const q=make(id,i),s=q.model.scale,k=id==='ME05'?100:1;
    expectRatio(q.answer,s.step*k,2*s.reading);
    const equivalent=`${s.step*k}/${2*s.reading}`;
    assert.equal(markAnswer(q.contract,equivalent).status,'correct');
    if(id==='ME05'){
      assert.equal(markAnswer(q.contract,equivalent+'％','zh').status,'correct');
      assert.equal(markAnswer(q.contract,equivalent+'%%').status,'unsupported');
      assert.equal(markAnswer(q.contract,`${s.step}/${2*s.reading}`).status,'incorrect');
      assert.match(measurementFeedback(q,`${s.step}/${2*s.reading}`).en,/percentage/);
    }else assert.equal(markAnswer(q.contract,equivalent+'%').status,'unsupported');
    recurring||=q.answer.includes('/');
  }
  assert.ok(recurring);
});

test('measurement comparisons use both scale intervals, recovering positive upper and lower limits exactly',()=>{
  const outcomes=new Set(),limits=new Set(),orders=new Set();
  for(let i=0;i<500;i++){
    const comparison=make('ME06',i),{a,b}=comparison.model;
    const difference=a.step*b.reading-b.step*a.reading;
    assert.equal(comparison.answer,difference===0?'equal':difference<0?'a':'b');outcomes.add(comparison.answer);
    orders.add(Math.sign(a.step-b.step));
    const q=make('ME07',i),m=q.model,[p,d]=parts(m.percent);
    const signed=m.upper?1n:-1n;
    expectRatio(q.answer,BigInt(m.scale.reading)*(100n*d+signed*p),100000n*d);
    limits.add(m.upper);
  }
  assert.equal(orders.size,3);assert.equal(outcomes.size,3);assert.equal(limits.size,2);
});

test('rectangle extrema agree with all four corner products, including unequal graduation spacings',()=>{
  const sides=new Set();let unequal=false;
  for(let i=0;i<500;i++){
    const q=make('ME08',i),{length:l,width:w,upper}=q.model;
    const corners=[2*l.reading-l.step,2*l.reading+l.step].flatMap(x=>
      [2*w.reading-w.step,2*w.reading+w.step].map(y=>x*y));
    expectRatio(q.answer,upper?Math.max(...corners):Math.min(...corners),4000000);
    assert.ok(corners.every(n=>n>0));assert.equal(q.answerUnit.en,'cm²');
    assert.ok(q.solution.en.includes('≤ A <'));sides.add(upper);unequal||=l.step!==w.step;
  }
  assert.equal(sides.size,2);assert.ok(unequal);
});

test('batch estimates divide once by the count and open designs admit reasonable and unreasonable measurements',()=>{
  const designs=new Set();
  for(let i=0;i<500;i++){
    const estimate=make('ME09',i),{n,total}=estimate.model;
    expectRatio(estimate.answer,total,n);
    const q=make('ME10',i),m=q.model;
    const plausible=m.reference[0]*m.n<=1000*m.total&&1000*m.total<=m.reference[1]*m.n;
    assert.equal(q.solution.en.includes('within the reference interval'),plausible);
    assert.equal(q.solution.zh.includes('超出參考範圍'),!plausible);
    assert.equal(q.contract.type,'manual');
    assert.equal(markAnswer(q.contract,'Weigh a second batch.').status,'manual');
    assert.equal(markAnswer(q.contract,'').status,'empty');
    designs.add(m.context+':'+plausible);
  }
  assert.equal(designs.size,4);
});

test('ruler and stack explorers show consistent endpoints and shrinking allowances in either language',()=>{
  for(const lang of ['en','zh']){
    for(const [step,range] of [[100,'29.95 ≤ x < 30.05'],[1000,'29.5 ≤ x < 30.5'],[10000,'25 ≤ x < 35']]){
      const html=meGraduationResult(step,lang);
      assert.ok(html.includes(escape(range))&&html.includes('class="me-open"')&&html.includes('class="me-filled"'));
    }
    for(const [n,estimate,error] of [[1,'1 ÷ 1 = 1','0.5 ÷ 1 = 0.5'],[10,'10 ÷ 10 = 1','0.5 ÷ 10 = 0.05'],[50,'48 ÷ 50 = 0.96','0.5 ÷ 50 = 0.01']]){
      const html=meStackResult(n,lang);
      assert.ok(html.includes(estimate));assert.ok(html.includes(error));
    }
  }
  assert.throws(()=>meStackResult(0,'en'));assert.throws(()=>meGraduationResult(0,'zh'));
});

test('checks and backups retain the original input, while bilingual pupil sheets and worked keys match their snapshots',()=>{
  const studied=measurementLessons.map(l=>'lesson:'+l.id+':v1'),seen=recordedMeasurementExamples(studied);
  const s=avoidExposedExamples(createSession(ids,'measurement-check','check',10),[],seen);
  for(const [i,q] of s.items.entries()){
    const manual=q.contract.type==='manual',input=manual?'Measure two counted batches.':q.answer+(q.id==='ME05'?'％':'');
    assert.ok(!seen.some(example=>example.exposureKey===q.exposureKey));
    assert.equal(answer(s,i,input,'zh').status,manual?'manual':'correct');
    assert.equal(s.responses[i].input,input);setReason(s,i,'Use the scale interval and read the units.');
  }
  assert.equal(evidenceSummary(s).automaticTotal,9);assert.equal(evidenceSummary(s).manualSubmitted,1);
  assert.equal(evidenceSummary(s).independentCorrect,9);
  const profile={name:'Measurement',studied,sessions:[s]};
  assert.deepEqual(validateBackup(JSON.parse(JSON.stringify({kind:'secondary-mathquiz-progress',schema:1,profile}))),profile);
  for(const lang of ['en','zh']){
    const spec=createPaper(ids,'area-key',10,lang),student=renderPaper(spec,'f00db0ad1234'),key=printableDocument(spec,'f00db0ad1234',true);
    assert.deepEqual(validatePaper(JSON.parse(JSON.stringify(spec))),spec);
    assert.equal((student.match(/class="me-material"/g)||[]).length,10);assert.equal((key.match(/class="solution"/g)||[]).length,10);
    assert.doesNotMatch(student,/class="me-interval"|class="solution"/);assert.match(key,/class="me-interval"/);
    for(const {question:q} of spec.items){assert.ok(key.includes(escape(q.solution[lang])));assert.ok(!student.includes(escape(q.solution[lang])));}
    spec.items[0].question.model.scale.step*=2;assert.throws(()=>validatePaper(spec),/snapshot/);
  }
});
