import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {families,generate} from '../src/math/registry.mjs';
import {sectorFamilies,sectorFeedback,sectorPolygonData} from '../src/math/sectors.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {sectorLessons,sectorExamples,recordedSectorExamples,sectorTitles} from '../src/lessons/sectors.mjs';
import {sectorHub,sectorLessonView,sectorActivityResult} from '../src/app/sectors-views.mjs';
import {sectorDiagram} from '../src/renderers/sectors.mjs';
import {buildSkillMap,findMapSkills} from '../src/app/skill-map.mjs';
import {createSession,answer,evidenceSummary,avoidExposedExamples} from '../src/app/session.mjs';
import {createPaper,identity,validatePaper} from '../src/papers/paper.mjs';
import {printableDocument,paginate} from '../src/papers/render.mjs';

const records=JSON.parse(readFileSync(new URL('../curriculum/catalogue.json',import.meta.url))).records;
const ids=sectorFamilies.map(f=>f.id);
const samples=(id,count=300)=>Array.from({length:count},(_,i)=>generate(id,'sector-'+i));
const compare=(x,y)=>x>y?'A':x===y?'same':'B';
const right=(q,n)=>assert.equal(markAnswer(q.contract,String(n)).status,'correct',q.id+' '+n);
const wrong=(q,n)=>assert.equal(markAnswer(q.contract,String(n)).status,'incorrect',q.id+' '+n);

test('Unit 16 links the four S2 objectives to all five lessons and keeps enrichment optional',()=>{
  const unit={unit:16,key:'js-16',year:'S2',lessons:sectorLessons,title:sectorTitles.foundation};
  const map=buildSkillMap(records,[unit],families);
  for(const query of ['16','弧長','sectors']){
    const skills=findMapSkills(map,'S2',query);
    assert.deepEqual(skills.map(s=>s.id),[1,2,3,4].map(n=>'JS-16-'+n));
    for(const [i,s] of skills.entries()){
      assert.equal(s.record.suggested_route,'S2');
      assert.deepEqual(s.record.prerequisites.required,['JS-6-1','JS-19-1']);
      assert.equal(s.record.official_classification,i===3?'enrichment':'foundation');
      assert.equal(s.families.length,[3,3,6,4][i]);
      assert.ok([...s.lessons,...s.families].every(e=>e.classification===s.record.official_classification));
    }
  }
  assert.deepEqual(map.skills.get('JS-16-3').lessons,sectorLessons.slice(2,4));
  assert.deepEqual(sectorLessons.flatMap(l=>l.families),ids);
  assert.equal(ids.length,16);
  assert.throws(()=>generate('AS01','x',2),/unavailable/);
  assert.throws(()=>generate('AS01','x'.repeat(81)),/unavailable/);
});
test('Arc lengths and angles agree with equal parts including reflex angles and half turns',()=>{
  const turns=new Set();
  for(const q of samples('AS01')){
    const {n,m,r,a}=q.model;
    assert.equal(a*n,360*m);
    assert.ok(m>0&&m<n);
    right(q,2*r*a/360);
    assert.equal(q.answerUnit.en,'π cm');
    assert.notEqual(markAnswer(q.contract,q.answer+'π').status,'correct');
    assert.equal((sectorDiagram(q,'en').match(/stroke-dasharray="3 3"/g)||[]).length,n-2);
  }
  for(const q of samples('AS02')){
    const {a,k,r}=q.model;
    right(q,k*180/r);
    assert.equal(k*180,r*a);
    turns.add(Math.sign(a-180));
    if(a!==180){
      wrong(q,360-a);
      assert.match(sectorFeedback(q,String(360-a)).en,/other arc/);
    }
    assert.ok(!sectorDiagram(q,'en').includes(a+'°'));
    assert.ok(sectorDiagram(q,'zh',true).includes(a+'°'));
  }
  assert.equal(turns.size,3);
});
test('Arcs depend linearly and areas quadratically on radius, with both directions and ties',()=>{
  for(const id of ['AS03','AS06']){
    const outcomes=new Set();
    for(const q of samples(id)){
      const {a,b,r,r2}=q.model,power=id==='AS03'?1:2;
      assert.equal(r2,2*r);assert.ok(a>b);
      const answer=compare(a,b*2**power);
      right(q,answer);outcomes.add(answer);
    }
    assert.equal(outcomes.size,3);
  }
});
test('Area formula options have distinct numerical values and removed sectors use the complement',()=>{
  for(const q of samples('AS04')){
    const {a,r}=q.model,d=r*2;
    const values={diameter:a*d*d/360,double:a*r*r/180,radius:a*r*r/360,length:a*d/360};
    assert.equal(new Set(Object.values(values)).size,4);
    assert.equal(values[q.answer],a*d*d/1440);
    assert.ok(sectorFeedback(q,'length').zh.includes('平方單位'));
  }
  for(const q of samples('AS05')){
    const {a,gap,r}=q.model;
    assert.ok(a>180&&gap+a===360);
    right(q,r*r-gap*r*r/360);
    wrong(q,gap*r*r/360);
    assert.ok(sectorDiagram(q,'zh').includes('缺口 '+gap+'°'));
    assert.ok(!sectorDiagram(q,'en').includes(a+'°'));
  }
});
test('Reverse calculations give a positive radius, a diameter or the sprinkler reach',()=>{
  for(const id of ['AS07','AS08','AS09'])for(const q of samples(id)){
    const {a,k}=q.model;
    const radius=Number(q.answer)/(id==='AS08'?2:1);
    assert.equal(radius*radius*a,360*k);
    assert.ok(radius>0);
    wrong(q,-Number(q.answer));
    if(id==='AS08')wrong(q,radius);
    if(id==='AS07')wrong(q,k);
    if(id==='AS09')assert.ok(a<360&&q.answerUnit.zh==='m');
    assert.match(sectorDiagram(q,'en'),/= \?/);
    assert.doesNotMatch(sectorDiagram(q,'zh',true),/= \?/);
  }
});
test('Composite figures exclude internal edges, remove a quadrant and subtract squared radii',()=>{
  for(const q of samples('AS10')){
    const {w,r}=q.model;
    const outside=2*(w+2*r)-2*r+22*r/7;
    right(q,outside);wrong(q,outside+2*r);
    assert.ok(sectorFeedback(q,String(outside+2*r)).zh.includes('直徑'));
  }
  for(const q of samples('AS11')){
    const {h,w,r}=q.model;
    assert.ok(w>h&&h>r);
    right(q,(h*w-3.14*r**2/4).toFixed(3));
    wrong(q,h*w-r*r);
  }
  for(const q of samples('AS12')){
    const {inner,r,a}=q.model;
    assert.ok(inner>0&&r>inner&&a<=180);
    right(q,(r-inner)*(r+inner)*a/360);
    wrong(q,(r-inner)**2*a/360);
    assert.equal(q.answerUnit.zh,'π cm²');
  }
});
test('Polygon estimates match the sum of central triangle areas and increase towards π',()=>{
  let previous=0;
  for(const [n,cents] of sectorPolygonData){
    const exact=n*50*Math.sin(2*Math.PI/n);
    assert.equal(Math.round(100*exact),cents);
    assert.ok(exact>previous&&exact<Math.PI*100);
    previous=exact;
  }
  for(const q of samples('AS13')){
    const {n,steps}=q.model;
    assert.equal(q.answer,'arc');
    assert.ok(q.options.find(o=>o.id===q.answer).label.en.includes(' '+(n*2**steps)+' sides'));
    assert.ok(!sectorDiagram(q,'en').includes('After one step'));
    assert.ok(sectorDiagram(q,'en',true).includes('After one step'));
    wrong(q,'line');
  }
  for(const q of samples('AS14')){
    const {area,n,r}=q.model;
    right(q,(area/r**2).toFixed(4));
    assert.ok(Math.abs(n*Math.sin(2*Math.PI/n)/2-Number(q.answer))<.00005);
  }
});
test('The two historical estimates are distinguished from the approximate ratio 22/7',()=>{
  const seen=new Set();
  for(const q of samples('AS15')){
    const {which,d}=q.model;
    seen.add(which);
    const ratio={hui:'3.14',zu:'(355/113)',rough:'(22/7)'}[which];
    assert.equal(q.options.find(o=>o.id===q.answer).label.zh,ratio+' × '+d);
    assert.ok(q.prompt.zh.includes({hui:'徽率',zu:'祖率',rough:'約率'}[which]));
  }
  assert.equal(seen.size,3);
  for(const q of samples('AS16')){
    const d=q.model.d;
    right(q,((355/113-3.14)*d).toFixed(2));
    assert.ok(Math.abs(355/113-Math.PI)<Math.abs(3.14-Math.PI));
    assert.equal(q.answerUnit.en,'mm');
  }
});
test('All bilingual question types have deterministic snapshots, distinct options and exact checks',()=>{
  for(const id of ids)for(const q of samples(id,40)){
    assert.deepEqual(generate(id,q.seed,q.version),q);
    assert.equal(markAnswer(q.contract,q.answer).status,'correct');
    assert.equal(markAnswer(q.contract,'').status,'empty');
    if(q.options){
      for(const lang of ['en','zh'])assert.equal(new Set(q.options.map(o=>o.label[lang])).size,q.options.length);
      for(const o of q.options)assert.equal(markAnswer(q.contract,o.id).status,o.id===q.answer?'correct':'incorrect');
    }else{
      assert.equal(markAnswer(q.contract,'('+q.answer+')').status,'wrong-form');
      assert.equal(markAnswer(q.contract,(Number(q.answer)+.01).toFixed(4)).status,'incorrect');
    }
    for(const lang of ['en','zh']){
      for(const value of [q.prompt,q.solution,q.reasonRubric,q.hint])assert.ok(value[lang].length>5);
      assert.doesNotMatch(sectorDiagram(q,lang)+sectorDiagram(q,lang,true),/undefined|NaN|Infinity/);
    }
  }
});
test('The five bilingual interactives update the turn, radius, fit, boundary and inscribed area',()=>{
  for(const lang of ['en','zh']){
    for(const [i,v,check] of [[1,11,'330°'],[2,12,'48π cm²'],[3,25,'d = 10 cm'],[4,14,'= 100 m'],[4,14,'= 525 m²'],[5,6,'2.5981'],[5,192,'3.141']]){
      const html=sectorActivityResult('AS-L'+i,v,lang);
      assert.ok(html.includes(check),html);
      assert.doesNotMatch(html,/undefined|NaN|Infinity/);
    }
    assert.equal(sectorActivityResult('AS-L2','<bad>',lang),'');
    assert.equal(sectorActivityResult('AS-L5',13,lang),'');
    assert.equal(sectorActivityResult('AS-L0',6,lang),'');
    const hub=sectorHub(lang);
    assert.ok(hub.includes('data-scope="enrichment"'));
    for(const lesson of sectorLessons){
      const html=sectorLessonView(lesson,lang);
      assert.ok(html.includes(lesson.title[lang])&&html.includes('id="as-output"'));
      assert.equal((html.match(/class="lesson-model"/g)||[]).length,lesson.families.length);
      for(const action of ['practice','check','paper'])assert.ok(html.includes('data-action="sectors-'+action+'" data-lesson="'+lesson.id+'"'));
    }
  }
});
test('Independent checks avoid opened examples and leave every written explanation for review',()=>{
  const seen=recordedSectorExamples(sectorLessons.map(l=>'lesson:'+l.id+':v1'));
  assert.deepEqual(seen,sectorLessons.flatMap(sectorExamples));
  const session=createSession(ids.slice(0,12),'sector-check','check',12);
  avoidExposedExamples(session,[],seen);
  for(const [i,q] of session.items.entries()){
    assert.ok(!seen.some(ex=>ex.exposureKey===q.exposureKey));
    answer(session,i,q.answer);
  }
  const summary=evidenceSummary(session);
  assert.equal(summary.independentCorrect,12);assert.equal(summary.manualPending,12);
});
test('Paired papers have six lines, consistent numbers and page breaks, no worked guides in the pupil version',async()=>{
  for(const [scope,offset,n,seed] of [['foundation',0,12,'s2-16-foundation-53'],['enrichment',12,4,'s2-16-enrichment-33']]){
    let prior;
    for(const lang of ['en','zh']){
      const spec=createPaper(ids.slice(offset,offset+n),seed,n,lang);
      spec.title=sectorTitles[scope][lang];
      for(const item of spec.items)item.lines=6;
      assert.deepEqual(validatePaper(structuredClone(spec)),spec);
      if(prior)assert.deepEqual(prior,spec.items);prior=spec.items;
      const hash=await identity(spec),pupil=printableDocument(spec,hash,false),key=printableDocument(spec,hash,true);
      assert.deepEqual(paginate(spec,true),paginate(spec,false));
      assert.equal(paginate(spec).length,n/2);
      assert.equal((pupil.match(/class="paper-work"/g)||[]).length,6*n);
      assert.equal((key.match(/<figure class="as-figure" data-phase="worked"/g)||[]).length,n);
      assert.doesNotMatch(pupil,/<figure class="as-figure" data-phase="worked"|class="solution"/);
      for(const {question:q} of spec.items){
        assert.ok(key.includes(q.reasonRubric[lang])&&!pupil.includes(q.reasonRubric[lang]));
        assert.ok(!sectorLessons.flatMap(sectorExamples).some(e=>e.exposureKey===q.exposureKey));
      }
    }
  }
});
