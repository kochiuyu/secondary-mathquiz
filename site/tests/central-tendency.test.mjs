import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generate} from '../src/math/registry.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {centralFamilies,centralMeasures,centralFeedback,centralAnswerText} from '../src/math/central-tendency.mjs';
import {centralLessons,centralLessonExamples,recordedCentralExamples} from '../src/lessons/central-tendency.mjs';
import {centralHub,centralLessonView} from '../src/app/central-views.mjs';
import {centralComparison,centralDiagram} from '../src/renderers/central-tendency.mjs';
import {escape} from '../src/renderers/math.mjs';
import {answer,avoidExposedExamples,createSession,evidenceSummary,setReason,validateBackup} from '../src/app/session.mjs';
import {questionSnapshotMatches,createPaper,validatePaper} from '../src/papers/paper.mjs';
import {renderPaper,printableDocument} from '../src/papers/render.mjs';

const ids=centralFamilies.map(f=>f.id);
const make=(id,i)=>generate(id,'central-test-'+i);
const sum=values=>values.reduce((a,b)=>a+b,0);

function ratioParts(text){
  if(text.includes('/'))return text.split('/').map(Number);
  const places=text.split('.')[1]?.length||0;
  return [Number(text.replace('.','')),10**places];
}

function middlePair(data){
  const sorted=data.slice().sort((a,b)=>a-b),n=data.length;
  return [sorted[Math.floor((n-1)/2)],sorted[Math.floor(n/2)]];
}

function fullWidth(text){
  return String(text).replace(/\d/g,d=>String.fromCharCode(0xff10+Number(d)));
}

test('Unit 30 lessons cover exactly the three S1 objectives and retain their own worked examples',()=>{
  const {records}=JSON.parse(readFileSync(new URL('../curriculum/catalogue.json',import.meta.url)));
  const mapped=records.filter(r=>r.id.startsWith('JS-30-')&&r.suggested_route==='S1');
  assert.deepEqual(mapped.map(r=>r.id),['JS-30-1','JS-30-2','JS-30-4']);
  assert.ok(mapped.every(r=>r.official_classification==='foundation'));
  assert.deepEqual(new Set(centralFamilies.map(f=>f.objective)),new Set(mapped.map(r=>r.id)));
  assert.deepEqual(centralLessons.flatMap(l=>l.families),ids);
  assert.throws(()=>generate('CT01','v2',2),/unavailable/);
  for(const lang of ['en','zh']){
    for(const lesson of centralLessons){
      const html=centralLessonView(lesson,lang);
      assert.ok(centralHub(lang).includes(`href="#lesson/${lesson.id}"`));
      assert.ok(html.includes(escape(lesson.reveal[lang]))&&html.includes(escape(lesson.title[lang])));
      assert.ok(html.includes(`data-action="central-tendency-check" data-lesson="${lesson.id}"`));
      assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/);
      for(const q of centralLessonExamples(lesson))assert.ok(html.includes(escape(q.prompt[lang])));
    }
  }
  assert.ok(centralLessonExamples(centralLessons[2]).some(q=>q.contract.modes?.length===2));
  assert.ok(centralLessonExamples(centralLessons[2]).some(q=>q.contract.modes?.length===0));
});

test('means and reconstructed observations agree exactly with sums across signed and fractional examples',()=>{
  let negative=false,zero=false,nonTerminating=false;
  for(let i=0;i<500;i++){
    const mean=make('CT01',i),v=mean.model.values,[p,d]=ratioParts(mean.answer);
    assert.equal(p*v.length,d*sum(v));
    assert.equal(markAnswer(mean.contract,`${sum(v)}/${v.length}`).status,'correct');
    assert.equal(markAnswer(mean.contract,`(${sum(v)})/${v.length}`).status,'wrong-form');
    if(sum(v)!==Number(mean.answer))assert.match(centralFeedback(mean,String(sum(v))).en,/total/);
    negative||=v.some(x=>x<0);zero||=v.includes(0);nonTerminating||=mean.answer.includes('/');
    const missing=make('CT02',i),entries=missing.model.values,[n,h]=ratioParts(missing.model.givenMean);
    assert.equal(entries.filter(x=>x===null).length,1);
    assert.equal(h*(sum(entries.filter(x=>x!==null))+Number(missing.answer)),n*entries.length);
    assert.match(centralDiagram(missing,'en'),/class="ct-missing"/);
    assert.doesNotMatch(centralDiagram(missing,'en',true),/class="ct-missing"/);
  }
  assert.ok(negative&&zero&&nonTerminating);
});

test('raw and exact-value frequency medians match independently ordered positions for odd and even data',()=>{
  const cases=new Set(),spans=new Set();
  for(let i=0;i<500;i++)for(const id of ['CT03','CT04']){
    const q=make(id,i),m=q.model;
    const values=id==='CT03'?m.values:m.rows.flatMap(r=>Array(r.count).fill(r.value));
    const pair=middlePair(values),[p,d]=ratioParts(q.answer);
    assert.equal(2*p,d*sum(pair));
    cases.add(id+':'+(values.length%2));
    if(values.length%2===0)spans.add(id+':'+(pair[0]===pair[1]));
    if(id==='CT03'){
      assert.notDeepEqual(values,values.slice().sort((a,b)=>a-b));
      const worked=centralDiagram(q,'zh',true);
      assert.equal((worked.match(/class="ct-middle"/g)||[]).length,values.length%2?1:2);
    }else{
      assert.ok(m.rows.every(r=>Number.isInteger(r.value)&&r.count>0&&!('lo' in r)));
      assert.match(centralDiagram(q,'zh',true),/排列位置/);
      assert.doesNotMatch(centralDiagram(q,'zh'),/排列位置/);
    }
  }
  assert.equal(cases.size,4);assert.equal(spans.size,4);
});

test('mode lists distinguish frequency, ties, missing answers, a mode of zero and explicit no-mode responses',()=>{
  const multiplicity=new Set();let zeroMode=false;
  for(let i=0;i<500;i++){
    const q=make('CT05',i),v=q.model.values,unique=[...new Set(v)].sort((a,b)=>a-b);
    const counts=unique.map(x=>v.filter(n=>n===x).length);
    const max=Math.max(...counts),expected=max===1?[]:unique.filter((_,j)=>counts[j]===max);
    assert.deepEqual(q.contract.modes,expected);
    multiplicity.add(expected.length);zeroMode||=expected.includes(0);
    const entered=expected.slice().reverse().map(n=>fullWidth(n)).join('、')||'沒有眾數';
    assert.equal(markAnswer(q.contract,entered,'zh').status,'correct');
    if(expected.length>1)assert.match(centralFeedback(q,String(expected[0])).zh,/並列最高/);
  }
  assert.deepEqual([...multiplicity].sort(),[0,1,2,3]);assert.ok(zeroMode);
  const none={type:'mode-list',modes:[]},two={type:'mode-list',modes:[0,3]};
  for(const raw of ['None','no mode','∅','無','沒有眾數'])assert.equal(markAnswer(none,raw).status,'correct');
  assert.equal(markAnswer(none,'0').status,'incorrect');
  assert.equal(markAnswer(two,'０．０、３').status,'correct');
  assert.equal(markAnswer(none,'').status,'empty');
  assert.equal(markAnswer(two,'０，０','zh').message,'每個眾數只須列出一次。');
  for(const raw of ['2²','3e0','2+1','3,,0','0,none','1.2','<input>']){
    assert.equal(markAnswer(two,raw,'zh').status,'invalid');
  }
  assert.deepEqual(centralMeasures([8]).modes,[]);
  assert.deepEqual(centralMeasures([8,8,8]).modes,[8]);
});

test('the modal interval and the stated decision use the appropriate level of detail in every scenario',()=>{
  const goals=new Set(),winnerPositions=new Set();
  for(let i=0;i<500;i++){
    const q=make('CT06',i),{rows,reported}=q.model;
    const largest=Math.max(...rows.map(r=>r.count));
    assert.equal(rows.filter(r=>r.count===largest).length,1);
    assert.equal(rows[reported].count,largest);winnerPositions.add(reported);
    assert.ok(q.prompt.en.includes(`${rows[reported].lo}–${rows[reported].hi}`));
    assert.equal(q.answer,'interval');assert.equal(new Set(q.options.map(o=>o.id)).size,4);
    const goal=make('CT07',i),v=goal.model.values;
    const answer=goal.prompt.en.includes('share')?'mean':goal.prompt.en.includes('middle')?'median':'mode';
    assert.equal(goal.answer,answer);goals.add(answer);
    if(answer==='mean')assert.notEqual(sum(v)/v.length,sum(middlePair(v))/2);
    if(answer==='mode')assert.notEqual(centralMeasures(v).modes[0],sum(middlePair(v))/2);
  }
  assert.equal(goals.size,3);assert.equal(winnerPositions.size,4);
});

test('reported survey claims can be checked from the raw records or row frequencies alone',()=>{
  const cases=new Set();
  for(let i=0;i<500;i++){
    const q=make('CT08',i),m=q.model,claim=q.prompt.en;
    let truth,kind;
    if(m.kind==='raw'&&m.caption.en.includes('waiting')){
      kind='delay';
      const v=m.values,mean=sum(v)/v.length,median=sum(middlePair(v))/2;
      if(claim.includes('at least half'))truth=v.filter(x=>x>=mean).length*2>=v.length;
      else truth=claim.includes(`middle wait is ${median} minutes`)&&claim.includes(`mean is ${mean} minutes`);
    }else if(m.kind==='raw'){
      kind='ties';
      const v=m.values,median=sum(middlePair(v))/2;
      truth=claim.includes('exactly half')?2*v.filter(x=>x<median).length===v.length:2*v.filter(x=>x<=median).length>=v.length;
    }else{
      kind=m.kind;
      const freqs=m.rows.map(r=>r.count).sort((a,b)=>b-a);
      truth=/leads.*one/.test(claim)?freqs[0]-freqs[1]===1:2*freqs[0]>sum(freqs);
    }
    assert.equal(q.answer,truth?'supported':'unsupported');
    cases.add(kind+':'+truth);
  }
  assert.equal(cases.size,8);
});

test('replacing a single waiting time changes the exact measures shown in both languages',()=>{
  for(const lang of ['en','zh'])for(const [wait,mean,median,modes] of [[37,'10','4','4'],[7,'4','4','4'],[1,'2.8','3','4'],[3,'3.2','3',lang==='zh'?'3、4':'3, 4']]){
    const html=centralComparison(wait,lang);
    for(const [stat,value] of Object.entries({mean,median,modes})){
      assert.ok(html.includes(`data-ct-stat="revised-${stat}">${value}</td>`));
      assert.ok(html.includes(`data-ct-stat="original-${stat}">4</td>`));
    }
  }
  assert.throws(()=>centralComparison(10,'en'),/Unknown/);
});

test('fresh checks, explicit no-mode drafts, separate reasoning, backups and bilingual pupil/key papers survive reopening',()=>{
  const studied=centralLessons.map(l=>'lesson:'+l.id+':v1'),examples=recordedCentralExamples(studied);
  const session=avoidExposedExamples(createSession(ids,'fresh-average','check',8),[],examples);
  for(const [i,q] of session.items.entries()){
    assert.equal(session.responses[i].priorExposure,false);
    assert.ok(questionSnapshotMatches(q)&&!examples.some(x=>x.exposureKey===q.exposureKey));
    if(q.contract.type==='mode-list'){
      assert.equal(answer(session,i,'3、3','zh').status,'invalid');
      assert.equal(session.responses[i].attempts.length,0);
      assert.equal(centralAnswerText(q,'∅','zh'),'沒有眾數');
    }
    assert.equal(answer(session,i,q.answer,'zh').status,'correct');
    setReason(session,i,'I checked the ordered values and their frequencies.');
  }
  assert.equal(evidenceSummary(session).independentCorrect,8);assert.equal(evidenceSummary(session).manualPending,8);
  const profile={name:'Averages',studied,sessions:[session]};
  assert.deepEqual(validateBackup(JSON.parse(JSON.stringify({schema:1,kind:'secondary-mathquiz-progress',profile}))),profile);
  for(const lang of ['en','zh']){
    const spec=createPaper(ids,'printed-averages',8,lang);
    assert.deepEqual(validatePaper(JSON.parse(JSON.stringify(spec))),spec);
    const student=renderPaper(spec,'abcd12345678'),key=printableDocument(spec,'abcd12345678',true);
    assert.equal((student.match(/class="ct-material"/g)||[]).length,8);
    assert.equal((student.match(/class="ct-missing"/g)||[]).length,1);
    assert.doesNotMatch(student,/class="solution"|class="ct-middle"|data-action="no-mode"/);
    assert.equal((key.match(/class="solution"/g)||[]).length,8);
    assert.doesNotMatch(key,/class="ct-missing"/);
    for(const {question:q} of spec.items){
      assert.ok(key.includes(escape(q.solution[lang])));
      assert.ok(!student.includes(escape(q.solution[lang])));
    }
  }
});
