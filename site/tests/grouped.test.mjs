import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {families,generate} from '../src/math/registry.mjs';
import {groupedFamilies,groupedFeedback,groupedSummary} from '../src/math/grouped.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {centralLessons} from '../src/lessons/central-tendency.mjs';
import {groupedLessons,groupedExamples,recordedGroupedExamples,groupedTitles} from '../src/lessons/grouped.mjs';
import {groupedHub,groupedLessonView,gmActivityResult} from '../src/app/grouped-views.mjs';
import {groupedDiagram} from '../src/renderers/grouped.mjs';
import {buildSkillMap,findMapSkills} from '../src/app/skill-map.mjs';
import {createSession,answer,evidenceSummary,avoidExposedExamples} from '../src/app/session.mjs';
import {createPaper,identity,validatePaper} from '../src/papers/paper.mjs';
import {printableDocument,paginate} from '../src/papers/render.mjs';

const records=JSON.parse(readFileSync(new URL('../curriculum/catalogue.json',import.meta.url))).records;
const ids=groupedFamilies.map(f=>f.id);
const samples=(id,count=250)=>Array.from({length:count},(_,i)=>generate(id,'grouped-'+i));
const sum=list=>list.reduce((a,b)=>a+b,0);
const direction=(x,y)=>x<y?'higher':x>y?'lower':'same';

test('Unit 30 shares a catalogue number but never replaces another year’s skills or lessons',()=>{
  const unit={unit:30,key:'js-30',year:'S1',lessons:centralLessons,title:{en:'Measures of central tendency',zh:'集中趨勢的度量'}};
  const s2={...unit,year:'S2',lessons:groupedLessons,title:groupedTitles.foundation};
  for(const units of [[unit,s2],[s2,unit]]){
    const map=buildSkillMap(records,units,families);
    assert.equal(map.skills.size,6);
    for(const [year,ns] of [['S1',[1,2,4]],['S2',[3,6,7]],['S3',[]]]){
      const skills=findMapSkills(map,year,'30');
      assert.deepEqual(skills.map(s=>s.id),ns.map(n=>'JS-30-'+n));
      for(const skill of skills){
        assert.equal(skill.record.suggested_route,year);
        assert.ok(skill.lessons.length>0);
        assert.ok(skill.lessons.every(l=>l.id.startsWith(year==='S1'?'CT':'GM')));
        assert.ok(skill.families.every(f=>f.classification===skill.record.official_classification));
      }
    }
    assert.deepEqual(map.skills.get('JS-30-3').lessons,groupedLessons.slice(0,2));
    assert.ok(map.skills.get('JS-30-2').after.includes('JS-30-3'));
    assert.ok(map.skills.get('JS-30-6').after.includes('JS-30-7'));
    assert.equal(findMapSkills(map,'S2','加權平均數').length,3);
    assert.equal(findMapSkills(map,'S2','集中趨勢的度量').length,3);
  }
  assert.deepEqual(groupedLessons.flatMap(l=>l.families),ids);
  assert.throws(()=>generate('GM01','x',2),/unavailable/);
  assert.throws(()=>generate('GM01','x'.repeat(81)),/unavailable/);
});
test('Midpoint estimates also count zero-frequency classes, and modes include every tie',()=>{
  const forms=new Set();
  for(const q of samples('GM01')){
    const {counts,start,width}=q.model;
    const expanded=counts.flatMap((f,i)=>Array(f).fill(2*start+width*(2*i+1)));
    assert.equal(markAnswer(q.contract,sum(expanded)+'/'+(2*expanded.length)).status,'correct');
    assert.equal(Number(q.answer),sum(expanded)/(2*expanded.length));
    if(counts.includes(0))forms.add('zero');
    if(width%2)forms.add('half');
  }
  for(const q of samples('GM02')){
    const {counts}=q.model,high=Math.max(...counts);
    const winners=counts.flatMap((n,i)=>n===high?[i]:[]);
    forms.add(winners.length);
    assert.deepEqual(q.answer.split('-').map(Number),winners);
    const option=q.options.find(o=>o.id===q.answer);
    for(const i of winners){
      const lo=q.model.start+i*q.model.width;
      assert.ok(option.label.en.includes(`${lo} ≤ t < ${lo+q.model.width}`));
    }
  }
  assert.equal(forms.size,4);
});
test('Identical grouped counts allow four different outcomes for the underlying mean and median',()=>{
  const cases=new Set();
  for(const q of samples('GM03')){
    const {first,second,start,width,counts}=q.model;
    for(const list of [first,second]){
      assert.deepEqual(list,[...list].sort((a,b)=>a-b));
      assert.deepEqual(counts,counts.map((_,i)=>list.filter(t=>Math.floor((t-start)/width)===i).length));
    }
    const median=first[2]!==second[2],mean=sum(first)!==sum(second);
    assert.equal(q.answer,mean?(median?'both':'mean'):(median?'median':'neither'));
    cases.add(q.answer);
  }
  assert.equal(cases.size,4);
});
test('Read the median at half the frequency on the actual polygon, including a boundary point',()=>{
  for(const id of ['GM04','GM05'])for(const q of samples(id,90)){
    const m=q.model,estimate=Number(q.answer),n=sum(m.counts);
    const t=(estimate-m.start)/m.width;
    const count=sum(m.counts.map((f,i)=>f*Math.min(1,Math.max(0,t-i))));
    assert.equal(count,n/2);
    assert.equal(Number.isInteger(t),id==='GM05');
    const pupil=groupedDiagram(q,'en'),teacher=groupedDiagram(q,'en',true);
    assert.doesNotMatch(pupil,/gm-guide|<figcaption>/);
    const points=pupil.match(/points="([^"]+)"/)[1].split(' ').map(p=>p.split(',').map(Number));
    assert.deepEqual(points,m.counts.map((_,i)=>[42+i*65,181-150*sum(m.counts.slice(0,i))/n]).concat([[302,31]]));
    const guide=teacher.match(/class="gm-guide".*?d="M42 (.*?)H(.*?)V181"/);
    assert.equal(+guide[1],106);
    assert.equal(+guide[2],42+t*65);
    assert.ok(teacher.includes('estimated median '+q.answer));
    assert.equal(groupedDiagram(q,'zh',true).match(/points="([^"]+)"/)[1],pupil.match(/points="([^"]+)"/)[1]);
  }
});
test('Missing final frequencies are uniquely determined by the given median estimates',()=>{
  for(const q of samples('GM06',80)){
    const m=q.model;
    assert.equal(m.counts.at(-1),null);
    const target=Number(q.prompt.en.match(/of (\d+) minutes/)[1]);
    const possible=[];
    for(let j=0;j<=40;j++){
      const counts=[...m.counts.slice(0,3),j];
      if(groupedSummary({...m,counts}).median===target)possible.push(j);
    }
    assert.deepEqual(possible,[Number(q.answer)]);
    assert.ok(groupedDiagram(q,'zh').includes('<td>?</td>'));
    assert.ok(!groupedDiagram(q,'zh',true).includes('<td>?</td>'));
  }
});

test('Positive weights and combined means agree with repeating the individual entries',()=>{
  const directions=new Set(),groups=new Set();
  for(const q of samples('GM07')){
    const {marks:[x,y],weights:[a,b]}=q.model;
    const label=q.options.find(o=>o.id===q.answer).label.en;
    assert.equal(label,`(${a} × ${x} + ${b} × ${y}) ÷ ${a+b}`);
    assert.notEqual(x,y);assert.notEqual(a,b);
    assert.ok(groupedFeedback(q,'swap').en.includes('divisor'));
  }
  for(const q of samples('GM08')){
    const {marks,weights,next}=q.model;
    const expand=ws=>marks.flatMap((m,i)=>Array(ws[i]).fill(m));
    const v=expand(weights),w=expand(next);
    assert.equal(q.answer,direction(sum(v)*w.length,sum(w)*v.length));
    directions.add(q.answer);
  }
  for(const q of samples('GM09')){
    const {means,sizes}=q.model;
    const list=means.flatMap((v,i)=>Array(sizes[i]).fill(v));
    const [a,b]=means.map(v=>Math.abs(v*list.length-sum(list)));
    assert.equal(q.answer,a===b?'equal':a<b?'A':'B');
    groups.add(q.answer);
  }
  assert.equal(directions.size,3);assert.equal(groups.size,3);
});
test('Percentage and passenger means keep the correct denominators, and a minimum really qualifies',()=>{
  for(const q of samples('GM10')){
    const {weights,marks}=q.model;
    assert.equal(sum(weights),100);
    const total=sum(marks.map((v,i)=>v*weights[i]));
    assert.equal(markAnswer(q.contract,total+'/100').status,'correct');
    assert.equal(markAnswer(q.contract,String(total)).status,'incorrect');
  }
  for(const q of samples('GM11')){
    const {means,sizes}=q.model;
    const waits=means.flatMap((v,i)=>Array(sizes[i]).fill(v));
    assert.equal(Number(q.answer),sum(waits)/waits.length);
    assert.equal(markAnswer(q.contract,String(sum(means)/2)).status,'incorrect');
    assert.ok(groupedFeedback(q,String(sum(means)/2)).zh.includes('每位乘客'));
  }
  const cases=new Set();
  for(const q of samples('GM12')){
    const {target,written,weights:[a,b]}=q.model;
    const first=Array.from({length:101},(_,i)=>i).find(n=>(written*a+n*b)/(a+b)>=target);
    assert.equal(first,Number(q.answer));
    assert.equal(markAnswer(q.contract,String(first-1)).status,'incorrect');
    assert.equal(markAnswer(q.contract,String(first+1)).status,'incorrect');
    cases.add((written*a+first*b)/(a+b)===target);
  }
  assert.equal(cases.size,2);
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
      assert.equal(markAnswer(q.contract,(Number(q.answer)+.01).toFixed(2)).status,'incorrect');
    }
    for(const lang of ['en','zh']){
      for(const value of [q.prompt,q.solution,q.reasonRubric,q.hint])assert.ok(value[lang].length>5);
      assert.doesNotMatch(groupedDiagram(q,lang)+groupedDiagram(q,lang,true),/undefined|NaN|Infinity/);
    }
  }
});
test('Explorers keep the same waits, show a boundary reading, compare equivalent ratios and test the threshold',()=>{
  for(const lang of ['en','zh']){
    for(const [w,mean,median] of [[3,6.6,7.5],[4,6.4,8],[6,6.6,7]]){
      const meanPage=gmActivityResult('GM-L1',w,lang),medianPage=gmActivityResult('GM-L2',w,lang);
      assert.ok(meanPage.includes('62 ÷ 10 = 6.2')&&meanPage.includes('÷ 10 = '+mean));
      assert.ok(medianPage.includes('(6 + 8) ÷ 2 = 7')&&medianPage.includes('× '+w+' = '+median));
    }
    for(const [ratio,value] of [['1:1',72],['1:3',78],['2:6',78],['3:1',66]]){
      assert.ok(gmActivityResult('GM-L3',ratio,lang).includes(' = '+value));
    }
    assert.ok(gmActivityResult('GM-L4',79,lang).includes('74.6 &lt; 75'));
    assert.ok(gmActivityResult('GM-L4',80,lang).includes('75.2 ≥ 75'));
    assert.equal(gmActivityResult('GM-L4','<bad>',lang),'');
    const hub=groupedHub(lang);
    for(const scope of ['weighted','grouped'])assert.ok(hub.includes('data-scope="'+scope+'"'));
    for(const l of groupedLessons){
      const html=groupedLessonView(l,lang);
      assert.ok(html.includes(l.title[lang])&&html.includes('id="gm-output"'));
      assert.equal((html.match(/class="lesson-model"/g)||[]).length,3);
      for(const action of ['practice','check','paper'])assert.ok(html.includes('data-action="grouped-'+action+'" data-lesson="'+l.id+'"'));
    }
  }
});
test('Independent checks avoid opened examples and leave every written explanation for review',()=>{
  const seen=recordedGroupedExamples(groupedLessons.map(l=>'lesson:'+l.id+':v1'));
  assert.deepEqual(seen,groupedLessons.flatMap(groupedExamples));
  const session=createSession(ids,'grouped-check','check',12);
  avoidExposedExamples(session,[],seen);
  for(const [i,q] of session.items.entries()){
    assert.ok(!seen.some(ex=>ex.exposureKey===q.exposureKey));
    answer(session,i,q.answer);
  }
  const summary=evidenceSummary(session);
  assert.equal(summary.independentCorrect,12);assert.equal(summary.manualPending,12);
});
test('Paired papers have six lines, consistent numbers and page breaks, no worked guides in the pupil version',async()=>{
  for(const [scope,offset,seed] of [['grouped',0,'s2-30-grouped-73'],['weighted',6,'s2-30-weighted-89']]){
    let prior;
    for(const lang of ['en','zh']){
      const spec=createPaper(ids.slice(offset,offset+6),seed,6,lang);
      spec.title=groupedTitles[scope][lang];
      for(const item of spec.items)item.lines=6;
      assert.deepEqual(validatePaper(structuredClone(spec)),spec);
      if(prior)assert.deepEqual(prior,spec.items);prior=spec.items;
      const hash=await identity(spec),pupil=printableDocument(spec,hash,false),key=printableDocument(spec,hash,true);
      assert.deepEqual(paginate(spec,true),paginate(spec,false));
      assert.equal(paginate(spec).length,3);
      assert.equal((pupil.match(/class="paper-work"/g)||[]).length,36);
      assert.equal((key.match(/class="gm-guide"/g)||[]).length,scope==='grouped'?2:0);
      assert.doesNotMatch(pupil,/class="gm-guide"|data-stage="worked"|class="solution"/);
      for(const {question:q} of spec.items){
        assert.ok(key.includes(q.reasonRubric[lang])&&!pupil.includes(q.reasonRubric[lang]));
        assert.ok(!groupedLessons.flatMap(groupedExamples).some(e=>e.exposureKey===q.exposureKey));
      }
    }
  }
});
