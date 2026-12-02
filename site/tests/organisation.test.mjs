import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generate} from '../src/math/registry.mjs';
import {escape} from '../src/renderers/math.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {dataRowLabel, frequencyDraft, organisationContexts, organisationFamilies, organisationFeedback} from '../src/math/organisation.mjs';
import {organisationLessons, organisationLessonExamples, recordedOrganisationExamples} from '../src/lessons/organisation.mjs';
import {organisationHub, organisationLessonView} from '../src/app/organisation-views.mjs';
import {frequencyEntry, groupingExplorerTable, organisationAnswerText, organisationDiagram, organisationSolution} from '../src/renderers/organisation.mjs';
import {answer, avoidExposedExamples, createSession, evidenceSummary, setReason, validateBackup} from '../src/app/session.mjs';
import {createPaper, questionSnapshotMatches, validatePaper} from '../src/papers/paper.mjs';
import {renderPaper, printableDocument} from '../src/papers/render.mjs';

const ids=organisationFamilies.map(f=>f.id);
const make=(id,i)=>generate(id,'records-'+i);
const serial=cells=>JSON.stringify(cells.map(String));
const fullWidth=n=>String(n).replace(/\d/g,d=>String.fromCharCode(0xff10+Number(d)));

function tally(values,rows){
  const counts=Array(rows.length).fill(0);
  for(const value of values){
    const accepted=rows.flatMap(({lo,hi},i)=>lo<=value&&value<hi?[i]:[]);
    assert.equal(accepted.length,1);
    counts[accepted[0]]++;
  }
  return counts;
}

test('the bilingual data organisation lessons link the three S1 Foundation objectives to eight practice sets',()=>{
  const {records}=JSON.parse(readFileSync(new URL('../curriculum/catalogue.json',import.meta.url)));
  const s1=records.filter(r=>r.id.startsWith('JS-28-')&&r.suggested_route==='S1');
  assert.equal(s1.length,3);
  assert.ok(s1.every(r=>r.official_classification==='foundation'));
  assert.deepEqual(new Set(organisationFamilies.map(f=>f.objective)),new Set(s1.map(r=>r.id)));
  assert.deepEqual(organisationLessons.flatMap(l=>l.families),ids);
  assert.throws(()=>generate('OD01','bad-version',2));
  const studied=organisationLessons.map(l=>'lesson:'+l.id+':v1');
  const examples=recordedOrganisationExamples(studied);
  for(const lang of ['en','zh']){
    for(const lesson of organisationLessons){
      assert.ok(organisationHub(lang).includes(`href="#lesson/${lesson.id}"`));
      const html=organisationLessonView(lesson,lang);
      assert.ok(html.includes(lesson.title[lang])&&html.includes(escape(lesson.reveal[lang]))&&html.includes('organisation-check'));
      assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/);
      for(const q of organisationLessonExamples(lesson)){
        assert.ok(html.includes(escape(q.prompt[lang])));
        assert.ok(examples.some(item=>item.exposureKey===q.exposureKey));
      }
    }
  }
});

test('variables, raw records and missing frequencies follow their contexts across distinct seeds',()=>{
  const discrete=new Set(['bus','pages','points','tokens']),seen=new Set(),contexts=new Set();
  for(let i=0;i<400;i++){
    const q=make('OD01',i);
    seen.add(q.model.scenario);
    assert.equal(q.answer,discrete.has(q.model.scenario)?'discrete':'continuous');
    for(const id of ['OD02','OD03']){
      const question=make(id,i),m=question.model,unique=[...new Set(m.values)].sort((a,b)=>a-b);
      const counts=unique.map(v=>m.values.filter(n=>v===n).length);
      assert.deepEqual(m.rows.map(r=>r.lo),unique);
      assert.equal(counts.reduce((sum,n)=>sum+n),m.values.length);
      contexts.add(m.context);
      if(id==='OD02')assert.deepEqual(question.contract.counts,counts);
      else{
        assert.equal(+question.answer,m.values.length-counts.reduce((n,v,k)=>n+(k===m.missing?0:v),0));
        assert.doesNotMatch(organisationDiagram(question,'en'),/od-values/);
      }
    }
  }
  assert.equal(seen.size,8);assert.equal(contexts.size,4);
});

test('class endpoints, zero frequencies and proposed grouping faults agree with the raw observations',()=>{
  const faults=new Set(),boundaries=new Set(),emptyTypes=new Set();
  for(let i=0;i<400;i++){
    const placed=make('OD04',i),{rows,value,context}=placed.model;
    const matches=rows.flatMap(({lo,hi},n)=>value>=lo&&value<hi?[n]:[]);
    assert.equal(matches.length,1);
    assert.equal(placed.answer,'row-'+matches[0]);
    const meta=organisationContexts[context],row=rows[matches[0]],label=dataRowLabel(meta,row);
    assert.equal(placed.options.find(o=>o.id===placed.answer).label.en,label);
    if(meta.scale===10)assert.ok(label.includes(' ≤ ')&&label.endsWith((row.hi/10).toFixed(1)));
    else assert.equal(label,`${row.lo}–${row.hi-1}`);
    boundaries.add(meta.scale+':'+rows.some(r=>r.lo===value));
    const grouped=make('OD05',i),counts=tally(grouped.model.values,grouped.model.rows);
    assert.deepEqual(grouped.contract.counts,counts);
    if(counts.includes(0))emptyTypes.add(organisationContexts[grouped.model.context].scale);
    const audit=make('OD06',i),m=audit.model,highest=Math.max(...m.values);
    const multiplicity=v=>m.rows.filter(({lo,hi})=>lo<=v&&v<hi).length;
    let fault='valid';
    if(m.values.some(v=>multiplicity(v)>1))fault='overlap';
    else if(!multiplicity(highest))fault='maximum';
    else if(m.values.some(v=>!multiplicity(v)))fault='gap';
    assert.equal(audit.answer,fault);faults.add(fault);
  }
  assert.equal(faults.size,4);assert.equal(boundaries.size,4);assert.equal(emptyTypes.size,2);
});

test('regrouping preserves counts and both tables independently bound the number below a threshold',()=>{
  const decisions=new Set();
  function bounds(rows,counts,cut){
    let least=0,most=0;
    rows.forEach(({lo,hi},i)=>{
      if(hi<=cut)least+=counts[i];
      if(lo<cut)most+=counts[i];
    });
    return [least,most];
  }
  for(let i=0;i<400;i++)for(const id of ['OD07','OD08']){
    const q=make(id,i),{rows,wideRows,values,threshold}=q.model;
    const fine=tally(values,rows),wide=tally(values,wideRows);
    for(const [j,row] of wideRows.entries()){
      assert.deepEqual(row,{lo:rows[2*j].lo,hi:rows[2*j+1].hi});
      assert.equal(wide[j],fine[j*2]+fine[j*2+1]);
    }
    if(id==='OD07')assert.deepEqual(wide,q.contract.counts);
    else{
      const [a,b]=bounds(rows,fine,threshold),[c,d]=bounds(wideRows,wide,threshold);
      const actual=values.filter(v=>v<threshold).length;
      assert.ok(c<=a&&a<=actual&&actual<=b&&b<=d);
      const expected=c===d?'both':a===b?'narrow':'neither';
      assert.equal(q.answer,expected);
      decisions.add(expected+':'+organisationContexts[q.model.context].scale);
    }
  }
  assert.equal(decisions.size,6);
});

test('row entry preserves blanks and zero, recognises whole-number forms and explains misplaced counts',()=>{
  const q=make('OD02',10),counts=q.contract.counts,blank=counts.map(()=>'');
  const result=raw=>markAnswer(q.contract,raw,'zh');
  assert.equal(result('').status,'empty');
  assert.equal(result(JSON.stringify(blank)).status,'empty');
  const partial=blank.slice();partial[1]='0';
  assert.deepEqual(frequencyDraft(JSON.stringify(partial),counts.length),partial);
  assert.equal(result(JSON.stringify(partial)).status,'invalid');
  for(const invalid of ['-1','2.5','1e1','²','+3','1,000','123456','<img>']){
    const cells=counts.map(String);cells[0]=invalid;
    assert.equal(result(JSON.stringify(cells)).status,'invalid',invalid);
  }
  for(const raw of ['{}',JSON.stringify([1]),'{','[null]',JSON.stringify(counts),JSON.stringify(blank.slice(1))]){
    assert.equal(result(raw).status,'invalid');
  }
  assert.equal(result(serial(counts)).status,'correct');
  assert.equal(result(JSON.stringify(counts.map(fullWidth))).status,'correct');
  const altered=counts.slice();altered[0]++;
  assert.equal(result(serial(altered)).status,'incorrect');
  assert.match(organisationFeedback(q,serial(altered)).en,/add to/);
  altered[1]--;
  assert.equal(result(serial(altered)).status,'incorrect');
  assert.match(organisationFeedback(q,serial(altered)).zh,/總頻數相符/);
  assert.match(organisationAnswerText(q,JSON.stringify(partial),'zh'),/—, 0/);
  const choice=make('OD01',1);
  assert.equal(organisationAnswerText(choice,choice.answer,'zh'),choice.options.find(o=>o.id===choice.answer).label.zh);
  const emptyClass={type:'frequency-table',counts:[0,3]};
  assert.equal(markAnswer(emptyClass,'["０","３"]').status,'correct');
  assert.equal(markAnswer(emptyClass,'["","3"]').status,'invalid');
  assert.match(frequencyEntry(q,JSON.stringify(partial),'zh'),/已填頻數小計/);
});

test('each class-width explorer table preserves all records and answers the lesson question accurately',()=>{
  const expected=new Map([[2,[3,5,4,2,2,2]],[3,[6,6,4,2]],[6,[12,6]]]);
  for(const lang of ['en','zh'])for(const [width,counts] of expected){
    const html=groupingExplorerTable(width,lang);
    const cells=[...html.matchAll(/<td>(\d+)<\/td>/g)].map(match=>+match[1]);
    assert.deepEqual(cells,[...counts,18]);
  }
});

test('lesson exposures, table answers, written reasons, backups and matched bilingual papers survive reopening',()=>{
  const studied=organisationLessons.map(l=>'lesson:'+l.id+':v1'),seen=recordedOrganisationExamples(studied);
  const session=avoidExposedExamples(createSession(ids,'data-check','check',ids.length),[],seen);
  for(const [i,q] of session.items.entries()){
    assert.equal(session.responses[i].priorExposure,false);
    assert.ok(!seen.some(v=>v.exposureKey===q.exposureKey)&&questionSnapshotMatches(q));
    assert.equal(answer(session,i,q.answer).status,'correct');
    setReason(session,i,'I checked that each observation was counted once.');
  }
  assert.equal(evidenceSummary(session).independentCorrect,8);
  assert.equal(evidenceSummary(session).manualPending,8);
  const profile={name:'Tables',studied,sessions:[session]};
  assert.deepEqual(validateBackup(JSON.parse(JSON.stringify({schema:1,kind:'secondary-mathquiz-progress',profile}))),profile);
  for(const lang of ['en','zh']){
    const spec=createPaper(ids,'data-sheet',8,lang);
    assert.deepEqual(validatePaper(JSON.parse(JSON.stringify(spec))),spec);
    const student=renderPaper(spec,'abcd12345678'),key=printableDocument(spec,'abcd12345678',true);
    assert.doesNotMatch(student,/class="solution"|data-od-row/);
    assert.doesNotMatch(key,/class="od-blank"|class="od-missing"/);
    assert.equal((student.match(/class="od-missing"/g)||[]).length,1);
    assert.equal((key.match(/class="solution"/g)||[]).length,8);
    const tables=spec.items.map(i=>i.question).filter(q=>q.contract.type==='frequency-table');
    const cells=tables.reduce((n,q)=>n+q.contract.counts.length,0);
    assert.equal((student.match(/class="od-blank"/g)||[]).length,cells);
    for(const q of tables){
      assert.ok(key.includes(q.solution[lang]));
      assert.ok(!student.includes(q.solution[lang]));
      assert.doesNotMatch(organisationSolution(q,lang),/od-raw|od-count/);
    }
  }
});
