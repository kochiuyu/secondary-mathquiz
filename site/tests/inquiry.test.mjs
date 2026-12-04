import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {families,generate} from '../src/math/registry.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {inquiryFamilies,iqTableBoard,iqWallPlans} from '../src/math/inquiry.mjs';
import {inquiryLessons,inquiryExamples,recordedInquiryExamples} from '../src/lessons/inquiry.mjs';
import {inquiryHub,inquiryLessonView,linkedInquiryActivity} from '../src/app/inquiry-views.mjs';
import {inquiryDiagram,inquiryWorked,inquiryExploreResult,iqPeriodResult} from '../src/renderers/inquiry.mjs';
import {escape} from '../src/renderers/math.mjs';
import {markingGuide} from '../src/renderers/review.mjs';
import {createSession,avoidExposedExamples,answer,setReason,selfReviewReason,evidenceSummary,validateBackup} from '../src/app/session.mjs';
import {createPaper,validatePaper,identity,questionSnapshotMatches} from '../src/papers/paper.mjs';
import {renderPaper,printableDocument} from '../src/papers/render.mjs';

const ids=inquiryFamilies.map(f=>f.id),sample=(id,i)=>generate(id,'investigate-'+i);
const jsonFile=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'));
const tableRows=html=>[...html.matchAll(/<tr><th scope="row">([^<]+)<\/th>((?:<td>[^<]*<\/td>)+)<\/tr>/g)]
  .map(m=>[m[1],...[...m[2].matchAll(/<td>([^<]*)<\/td>/g)].map(c=>c[1])]);

test('S1 drafts cover the 54 numbered route entries and the one cross-year statement under its official classification',()=>{
  const {records}=jsonFile('../curriculum/objectives.json'),routes=jsonFile('../curriculum/routes.json').first_teaching;
  const shared=records.find(r=>r.id==='JS-UNIT32-STATEMENT');
  assert.equal(shared.official_reference,null);assert.equal(shared.record_type,'integrated-statement');
  assert.equal(shared.official_classification,'integrated-statement');assert.equal(shared.suggested_route,'S1-S3');
  for(const year of ['S1','S2','S3'])assert.ok(routes[year].includes(shared.id));
  const numbered=routes.S1.filter(id=>records.find(r=>r.id===id).official_reference);
  assert.equal(numbered.length,54);assert.equal(routes.S1.length,55);
  assert.deepEqual(routes.S1.filter(id=>!families.some(f=>!f.development&&f.objective===id)),[]);
  assert.ok(records.every(r=>r.coverage_state==='planned'));assert.equal(records.length,237);
  assert.equal(new Set(families.filter(f=>!f.development).map(f=>f.topic)).size,18);
  assert.ok(inquiryFamilies.every(f=>f.objective===shared.id&&f.classification===shared.official_classification&&f.contract==='manual'));
  assert.deepEqual(inquiryLessons.flatMap(l=>l.families).sort(),ids);assert.equal(new Set(ids).size,9);
});

test('three bilingual investigations connect to earlier maths, with accessible models and a fresh case in every lesson',()=>{
  for(const lang of ['en','zh']){
    const hub=inquiryHub(lang);
    for(const lesson of inquiryLessons){
      assert.equal(lesson.classification,'integrated-statement');
      assert.ok(hub.includes(lesson.title[lang]));
      const html=inquiryLessonView(lesson,lang);
      assert.ok(html.includes(`href="#${lesson.connection}"`)&&linkedInquiryActivity(lesson.connection,lang).includes(`href="#lesson/${lesson.id}"`));
      assert.ok(html.includes(escape(lesson.reveal[lang]))&&html.includes(`data-action="inquiry-paper" data-lesson="${lesson.id}"`));
      for(const q of inquiryExamples(lesson)){
        assert.ok(questionSnapshotMatches(q));assert.ok(html.includes(escape(q.prompt[lang]))&&html.includes(escape(q.solution[lang])));
        assert.ok(html.includes(escape(q.rule[lang])));assert.equal(markAnswer(q.contract,'').status,'empty');
        assert.equal(markAnswer(q.contract,'A different conjecture',lang).status,'manual');
      }
    }
  }
  assert.deepEqual(recordedInquiryExamples([]),[]);assert.equal(linkedInquiryActivity('angles','en'),'');
  assert.throws(()=>generate('IQ01','q',2));assert.throws(()=>generate('IQ04','x'.repeat(81)));
});

function countBoundary(rows,cols){
  const edges=new Map();
  const add=edge=>edges.set(edge,(edges.get(edge)||0)+1);
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    add(`h-${r}-${c}`);add(`h-${r+1}-${c}`);add(`v-${r}-${c}`);add(`v-${r}-${c+1}`);
  }
  return [...edges.values()].filter(n=>n===1).length;
}

test('every worked seating case counts unshared segments, and the transfer tests a different total of tables',()=>{
  const capacities=new Set(),rowSizes=new Set(),layouts=new Set();
  for(let i=0;i<500;i++)for(const id of ids.slice(0,2)){
    const q=sample(id,i),m=q.model,student=inquiryDiagram(q,'en'),cases=tableRows(inquiryWorked(q,'en'));
    assert.ok(student.includes('data-iq-table="record"')&&!student.includes('data-iq-table="worked"'));
    const counts=[];
    for(const [label,edges,seats] of cases){
      const [,r,c]=label.match(/^(\d+) rows? of (\d+)$/);
      counts.push(+r*+c);
      const boundary=countBoundary(+r,+c);
      assert.equal(+edges,boundary);assert.equal(+seats,boundary*m.k);
      if(+r>1)assert.ok(q.solution.en.includes(seats));
    }
    capacities.add(m.k);
    if(id==='IQ01'){rowSizes.add(m.n);assert.equal(counts.at(-1),m.n);assert.ok(q.solution.zh.includes(cases.at(-1)[2]));}
    else{
      layouts.add(`${m.rows}:${m.cols}`);assert.equal(counts[0],counts[1]);assert.equal(counts[2],counts[3]);assert.notEqual(counts[0],counts[2]);
      assert.ok(+cases[0][2]>+cases[1][2]);assert.ok(student.includes(`data-rows="${m.rows}" data-cols="${m.cols}"`));
    }
  }
  assert.equal(capacities.size,3);assert.equal(rowSizes.size,8);assert.equal(layouts.size,10);
});

test('garden records enumerate all allowed rectangles once, including odd semiperimeters and square areas',()=>{
  const fences=new Set(),areas=new Set();let square=false;
  for(let i=0;i<500;i++)for(const id of ids.slice(2,4)){
    const q=sample(id,i),m=q.model,fence=id==='IQ03',given=fence?2*m.half:m.area;
    const expected=[];
    for(let w=1;w<=given;w++)for(let l=w;l<=given;l++){
      if((fence?2*(w+l):w*l)===given)expected.push([w,l,fence?w*l:2*(w+l)]);
    }
    const rows=tableRows(inquiryWorked(q,'en')).map(row=>row.map(Number));assert.deepEqual(rows,expected);
    assert.deepEqual(tableRows(inquiryWorked(q,'zh')).map(row=>row.map(Number)),expected);
    const values=expected.map(row=>row[2]),best=fence?Math.max(...values):Math.min(...values);
    assert.equal(expected.at(-1)[2],best);assert.ok(q.solution.en.includes(`${best} m`));
    assert.match(inquiryDiagram(q,'en'),/________/);
    if(fence)fences.add(given);else{areas.add(given);square||=expected.some(([w,l])=>w===l);assert.notEqual(values[0],best);}
  }
  assert.equal(fences.size,8);assert.equal(areas.size,11);assert.ok(square);
});

test('both desk recommendations and revised rankings follow the supplied five observations in every case',()=>{
  const thirdValues=new Set();
  const stats=values=>[values.reduce((s,x)=>s+x)/values.length,values.toSorted((a,b)=>a-b)[Math.floor(values.length/2)]];
  for(let i=0;i<500;i++)for(const id of ids.slice(4,6)){
    const q=sample(id,i),m=q.model,rows=tableRows(inquiryWorked(q,'en'));
    const [a,b]=[stats(m.a),stats(m.b)];
    assert.deepEqual(rows[0].slice(1).map(Number),a);assert.deepEqual(rows[1].slice(1).map(Number),b);
    assert.ok(a[0]>b[0]&&a[1]<b[1]);assert.equal(m.a.length,5);assert.equal(m.b.length,5);
    const student=inquiryDiagram(q,'zh');
    assert.ok(student.includes(m.a.join(', '))&&student.includes(m.b.join(', ')));
    if(id==='IQ06'){
      const change=val=>m.a.map((x,j)=>j===2?val:x);
      const revised=stats(change(m.correction));assert.deepEqual(rows[2].slice(1).map(Number),revised);
      assert.ok(revised[0]<b[0]);assert.equal(revised[1],a[1]);
      const tie=Number(rows[3][0].match(/\d+/)[0]);
      assert.deepEqual(rows[3].slice(1).map(Number),stats(change(tie)));
      assert.equal(stats(change(tie))[0],b[0]);assert.ok(stats(change(tie-1))[0]<b[0]&&stats(change(tie+1))[0]>b[0]);
      assert.notEqual(tie,m.a[2]);assert.notEqual(tie,m.correction);thirdValues.add(tie);
    }else assert.equal(rows.length,2);
  }
  assert.ok(thirdValues.size>7);
});

test('pupil-controlled cases preserve the table count, fence or four unchanged waits',()=>{
  for(const lang of ['en','zh']){
    for(const r of [1,2,3]){
      const html=inquiryExploreResult('IQ-L1',String(r),lang);assert.ok(html.includes(`data-rows="${r}" data-cols="${12/r}"`));
      assert.ok(html.includes(`${countBoundary(r,12/r)} `));
    }
    for(let w=1;w<=5;w++){const html=inquiryExploreResult('IQ-L2',w,lang);assert.ok(html.includes(`data-cols="${10-w}"`));assert.ok(html.includes(`${w*(10-w)} `));}
    for(const [v,mean] of [[6,5],[12,6.2],[26,9]])assert.deepEqual(tableRows(inquiryExploreResult('IQ-L3',v,lang))[0].slice(1).map(Number),[mean,5]);
  }
  assert.throws(()=>inquiryExploreResult('IQ-L1','11','en'));assert.throws(()=>inquiryExploreResult('unknown',1,'zh'));
});

test('investigation notes remain human evidence through independent checks, self-review, backup and paper round trips',async()=>{
  const studied=inquiryLessons.map(l=>'lesson:'+l.id+':v1'),seen=recordedInquiryExamples(studied);
  const s=avoidExposedExamples(createSession(ids,'inquiry-session','check',ids.length),[],seen);
  for(const [i,q] of s.items.entries()){
    assert.ok(!seen.some(e=>e.exposureKey===q.exposureKey));
    assert.equal(answer(s,i,'My revised conjecture').status,'manual');setReason(s,i,'Case one\nCase two');
  }
  assert.deepEqual(evidenceSummary(s),{correct:0,attempted:9,independentCorrect:0,assisted:0,manualPending:9,selfReviewed:0,automaticTotal:0,manualSubmitted:9});
  s.responses[0].solution=true;selfReviewReason(s,0);assert.equal(evidenceSummary(s).selfReviewed,1);
  setReason(s,0,'Changed the counterexample');assert.equal(s.responses[0].manualReview,null);
  const profile={name:'Investigation',studied,sessions:[s]};assert.deepEqual(validateBackup(JSON.parse(JSON.stringify({kind:'secondary-mathquiz-progress',schema:1,profile}))),profile);
  for(const lang of ['en','zh']){
    const p=createPaper(ids,'inquiry-paper',ids.length,lang),digest=await identity(p);
    assert.deepEqual(validatePaper(structuredClone(p)),p);
    const pupil=renderPaper(p,digest),key=printableDocument(p,digest,true);
    assert.equal((pupil.match(/class="paper-work"/g)||[]).length,54);
    assert.doesNotMatch(pupil,/data-iq-table="worked"|class="solution"/);assert.doesNotMatch(key,/data-iq-table="record"/);
    assert.ok(pupil.includes(digest.slice(0,12))&&key.includes(digest.slice(0,12)));
    for(const {question:q} of p.items){
      assert.ok(key.includes(escape(q.solution[lang]))&&key.includes(escape(q.reasonRubric[lang])));
      assert.ok(!pupil.includes(escape(q.solution[lang])));assert.ok(q.rule[lang]&&q.reasonRubric[lang]);
      const defaultCriteria=lang==='en'?'Award one mark each':'以下五項各佔 1 分';
      assert.ok(key.includes(defaultCriteria));assert.ok(!markingGuide({question:q,marks:3},lang).includes(defaultCriteria));
    }
    p.items[0].question.model.k++;assert.throws(()=>validatePaper(p),/snapshot/);
  }
});

test('new table placements gain, preserve or lose seats under independently traced boundaries',()=>{
  const observed=new Set(),labels=new Set();
  function boundary(board,extra){
    const edges=new Map();
    for(const [row,line] of board.entries())for(const [col,v] of line.entries()){
      if(v!=='T'&&v!==extra)continue;
      for(const edge of [`h/${row}/${col}`,`h/${row+1}/${col}`,`v/${row}/${col}`,`v/${row}/${col+1}`])edges.set(edge,(edges.get(edge)||0)+1);
    }
    return [...edges.values()].filter(n=>n===1).length;
  }
  for(let i=0;i<250;i++){
    const q=sample('IQ07',i),m=q.model,board=iqTableBoard(m),cells=board.flat(),before=boundary(board,null);
    assert.equal(cells.filter(x=>x==='T').length,m.width+2);
    assert.deepEqual(cells.filter(x=>/[PQR]/.test(x)).sort(),['P','Q','R']);
    assert.ok(q.solution.en.includes(String(before*m.k)));
    const expected=['P','Q','R'].map(position=>{
      const after=boundary(board,position),change=(after-before)*m.k;
      const shared=(4+before-after)/2;
      return [position,String(shared),String(after*m.k),change>0?'+'+change:String(change)];
    });
    assert.deepEqual(expected.map(row=>Number(row[1])).sort(),[1,2,3]);
    for(const lang of ['en','zh']){
      assert.deepEqual(tableRows(inquiryWorked(q,lang)),expected);
      assert.equal((inquiryDiagram(q,lang).match(/class="iq-cell-table"/g)||[]).length,m.width+2);
      assert.equal((inquiryDiagram(q,lang).match(/class="iq-cell-position"/g)||[]).length,3);
      assert.doesNotMatch(inquiryDiagram(q,lang),/data-iq-table="worked"/);
      assert.ok(q.solution[lang].includes('4 − 2j'));
    }
    observed.add(m.width+':'+m.k+':'+m.flipped);labels.add(m.labels);
  }
  assert.equal(observed.size,18);assert.equal(labels.size,6);
});

test('three fenced sides and a wall limit give every positive integer design, all ties and both directions of the wall comparison',()=>{
  const outcomes=new Set();let tied=false;
  function enumerate(fence,wall){
    const plans=[];
    for(let d=1;d<=fence;d++)for(let a=1;a<=wall;a++)if(2*d+a===fence)plans.push({depth:d,along:a,area:a*d});
    return plans;
  }
  for(let i=0;i<400;i++){
    const q=sample('IQ08',i),{fence,wall}=q.model,small=enumerate(fence,wall),more=enumerate(fence,wall+2);
    assert.deepEqual(iqWallPlans(fence,wall),small);assert.deepEqual(iqWallPlans(fence,wall+2),more);
    const best=plans=>plans.filter(p=>p.area===Math.max(...plans.map(x=>x.area)));
    const [original,expanded]=[best(small),best(more)];
    outcomes.add(expanded[0].area>original[0].area);tied||=expanded.length>1;
    for(const lang of ['en','zh']){
      const rows=tableRows(inquiryWorked(q,lang));
      assert.deepEqual(rows,more.map(p=>[String(p.depth),String(p.along),String(p.area),p.along<=wall?(lang==='en'?'Yes':'是'):(lang==='en'?'No':'否')]));
      for(const plan of [...original,...expanded])assert.ok(q.solution[lang].includes(plan.depth+' × '+plan.along));
      assert.match(inquiryDiagram(q,lang),/class="iq-grid iq-wall"/);
      assert.ok(tableRows(inquiryDiagram(q,lang)).every(row=>row.every(cell=>cell==='________')));
    }
  }
  assert.equal(outcomes.size,2);assert.ok(tied);
  assert.deepEqual(enumerate(14,9).filter(p=>p.area===24).map(p=>[p.depth,p.along]),[[3,8],[4,6]]);
});

test('queue recommendations reverse when the same observations are compared within each arrival period',()=>{
  const faster=new Set();
  const mean=arr=>arr.reduce((a,b)=>a+b,0)/arr.length;
  for(let i=0;i<300;i++){
    const q=sample('IQ09',i),{a,b}=q.model;
    const stats=[a,b].map(d=>[mean(d.quiet),mean(d.busy),mean([...d.quiet,...d.busy])]);
    const quiet=stats[0][0]<stats[1][0],busy=stats[0][1]<stats[1][1],combined=stats[0][2]<stats[1][2];
    assert.equal(busy,quiet);assert.equal(combined,!quiet);faster.add(quiet);
    for(const d of [a,b])assert.equal(d.quiet.length+d.busy.length,6);
    assert.equal((quiet?a:b).busy.length,4);assert.equal((quiet?b:a).busy.length,2);
    for(const lang of ['en','zh']){
      assert.deepEqual(tableRows(inquiryWorked(q,lang)).map(r=>r.slice(1).map(Number)),stats);
      const pupil=inquiryDiagram(q,lang);
      for(const d of [a,b])for(const times of [d.quiet,d.busy])assert.ok(pupil.includes(times.join(', ')));
      assert.doesNotMatch(pupil,/data-iq-table="worked"/);
      assert.match(q.solution[lang],lang==='en'?/same number/:/相同數目/);
    }
  }
  assert.equal(faster.size,2);
  for(const lang of ['en','zh'])for(const [period,expected] of [['all',[[6,8],[6,7]]],['quiet',[[2,4],[4,5]]],['busy',[[4,10],[2,11]]]]){
    assert.deepEqual(tableRows(iqPeriodResult(period,lang)).map(r=>r.slice(1).map(Number)),expected);
  }
  assert.throws(()=>iqPeriodResult('toString','en'),/Unknown/);
});

test('six-task saved papers retain their identity and older study records exclude newly authored examples',async()=>{
 const legacy={en:'596840ca0865c63b52502f2d4426089f2a8a69d1398d5d125ce8b20e9c9b822a',zh:'35eb7c9bea3ed430d8909619fa8c2e0f185ca98c2c490338d3ebe0f18f45153b'};
 for(const lang of ['en','zh'])assert.equal(await identity(validatePaper(createPaper(ids.slice(0,6),'legacy-inquiry-review',6,lang))),legacy[lang]);
 for(const lesson of inquiryLessons){
  const v1='lesson:'+lesson.id+':v1',v2='lesson:'+lesson.id+':v2';
  assert.deepEqual(recordedInquiryExamples([v1]).map(q=>q.id),lesson.families.slice(0,2));
  assert.deepEqual(recordedInquiryExamples([v1,v2]).map(q=>q.id),lesson.families);
 }
});
