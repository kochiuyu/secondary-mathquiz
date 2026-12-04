import test from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {generateExpression,expressionFamilies,sequenceValue} from '../src/math/expressions.mjs';
import {generate} from '../src/math/registry.mjs';
import {mark,scalar,equivalent} from '../src/math/exact.mjs';
import {expressionLessons,expressionLessonExamples,recordedExpressionExamples,expressionPaperTitle,expressionUnitTitle} from '../src/lessons/expressions.mjs';
import {expressionHub,expressionLessonView} from '../src/app/expression-views.mjs';
import {createSession,answer,evidenceSummary,selfReviewReason,setAnswerDraft,setReason,validateSession,avoidExposedExamples} from '../src/app/session.mjs';
import {math,optionLabel,escape,diagram} from '../src/renderers/math.mjs';
import {createPaper,validatePaper,identity} from '../src/papers/paper.mjs';
import {renderPaper} from '../src/papers/render.mjs';

test('six expression families: 1,800 generated cases with exact independent rules, distinct options and explicit manual states',()=>{
 const rules=new Set(),indices=new Set(),shapes=new Set(),modes=new Set();
 for(const f of expressionFamilies.slice(0,6))for(let i=0;i<300;i++){
  const q=generateExpression(f.id,'expression-review-'+i),m=q.model;assert.deepEqual(q,generate(q.id,q.seed,q.version));assert.equal(q.version,f.id==='EX05'?2:1);
  assert.equal(mark(q.contract,q.answer).status,f.contract==='manual'?'manual':'correct');
  if(q.id==='EX01'){
   const expected=m.mode==='scale-sum'?`${m.a}x+${m.a*m.b}`:m.mode==='less-than'?`${m.a}x-${m.b}`:`${m.b}-${m.a}x`;
   assert.ok(equivalent(q.answer,expected));assert.equal(q.contract.form,undefined);modes.add(m.mode);
   const wrong=m.mode==='scale-sum'?`${m.a}x+${m.b}`:m.mode==='less-than'?`${m.b}-${m.a}x`:`${m.a}x-${m.b}`;assert.equal(mark(q.contract,wrong).status,'incorrect');
  }
  if(q.id==='EX02'){
   assert.equal(q.options.filter(o=>o.id===q.answer).length,1);for(const lang of ['en','zh'])assert.equal(new Set(q.options.map(o=>optionLabel(o,lang))).size,3);
   if(m.mode==='grouped'){assert.ok(!equivalent(`${m.a}*(x+${m.b})`,`${m.a}x+${m.b}`));assert.ok(!equivalent(`${m.a}*(x+${m.b})`,`${m.a}*(x-${m.b})`));}
   assert.equal(mark(q.contract,q.options.find(o=>o.id!==q.answer).id).status,'incorrect');
  }
  if(q.id==='EX03'){shapes.add(m.shape);assert.equal(q.contract.type,'manual');assert.ok(q.reasonRubric.en.includes('Manual'));assert.equal(q.answer,m.shape==='triangle'?'b*h/2':'b*h');assert.equal(mark(q.contract,'any unverified proposal').status,'manual');}
  if(q.id==='EX04'){
   const value=n=>m.rule==='odd'?2*n-1:m.rule==='even'?2*n:m.rule==='square'?n*n:n*(n+1)/2;
   assert.deepEqual(m.terms,[0,1,2,3].map(k=>value(m.start+k)));assert.equal(Number(q.answer),value(m.start+4));assert.equal(q.nonUnique,true);assert.equal(mark(q.contract,'999').status,'manual');
  }
  if(q.id==='EX05'){
   const n=m.n,value=m.rule==='odd'?2*n-1:m.rule==='even'?2*n:m.rule==='square'?n*n:n*(n+1)/2;assert.equal(Number(q.answer),value);rules.add(m.rule);indices.add(n);
   assert.equal(mark(q.contract,String(value+1)).status,'incorrect');
  }
  if(q.id==='EX06'){assert.equal(Number(q.answer),(m.rule==='affine'?m.a*m.input:m.input*m.input)+m.b);assert.equal(mark(q.contract,String(Number(q.answer)+1)).status,'incorrect');}
  for(const field of ['prompt','hint','solution'])for(const lang of ['en','zh'])assert.ok(q[field][lang].trim());
 }
 assert.equal(rules.size,4);assert.equal(indices.size,12);assert.equal(shapes.size,2);assert.equal(modes.size,3);
 assert.throws(()=>generateExpression('EX01','bad',2),/unavailable/);assert.throws(()=>sequenceValue('square',0));
});
test('a finite sequence prefix has another consistent continuation; automatic/manual contracts remain different',()=>{
 const q=generate('EX04','nonunique');const offset=q.model.start;
 const base=n=>sequenceValue(q.model.rule,offset+n-1),alternate=n=>base(n)+(n-1)*(n-2)*(n-3)*(n-4)/24;
 assert.deepEqual([1,2,3,4].map(alternate),q.model.terms);assert.equal(alternate(5),Number(q.answer)+1);
 assert.equal(mark(q.contract,String(alternate(5))).status,'manual');
 const exact=generate('EX05','specified-rule');assert.equal(mark(exact.contract,String(Number(exact.answer)+1)).status,'incorrect');
});
test('manual responses are excluded from automatic score and fresh correctness; edits invalidate review and snapshots remain valid',()=>{
 const s=createSession(['EX01','EX02','EX03','EX04','EX05','EX06'],'manual-accounting','check',6);
 s.items.forEach((q,i)=>{answer(s,i,q.answer);if(q.manualReason)setReason(s,i,'My formula or rule fits the quantities and all givens.');});
 let report=evidenceSummary(s);assert.equal(report.automaticTotal,4);assert.equal(report.correct,4);assert.equal(report.independentCorrect,4);assert.equal(report.manualSubmitted,2);assert.equal(report.manualPending,2);
 s.responses[2].solution=true;selfReviewReason(s,2);assert.equal(evidenceSummary(s).selfReviewed,1);
 setAnswerDraft(s,2,'a different formula');assert.equal(s.responses[2].manualReview,null);assert.throws(()=>selfReviewReason(s,2),/current answer/);
 answer(s,2,'a different formula');selfReviewReason(s,2);setReason(s,2,'Changed explanation');assert.equal(s.responses[2].manualReview,null);assert.equal(evidenceSummary(s).independentCorrect,4);validateSession(s);
 assert.throws(()=>setAnswerDraft(s,2,'x'.repeat(201)),/200/);
 const only=createSession(['EX03','EX04'],'manual-only','check',2);only.items.forEach((q,i)=>answer(only,i,q.answer));assert.equal(evidenceSummary(only).automaticTotal,0);assert.equal(evidenceSummary(only).correct,0);
});
test('expression lesson exposure includes static/generated models and all three bilingual lesson paths',()=>{
 const studied=expressionLessons.map(l=>'lesson:'+l.id+':v1'),exposed=recordedExpressionExamples(studied),keys=new Set(exposed.map(q=>q.exposureKey));
 assert.equal(expressionLessons.length,3);assert.ok(keys.has('EX03:'+JSON.stringify({kind:'area-formula',shape:'triangle'})));
 for(const lang of ['en','zh'])for(const l of expressionLessons){const html=expressionLessonView(l.id,lang);assert.ok(html.includes(l.title[lang]));assert.ok(html.includes(l.takeaway[lang]));assert.equal((html.match(/class="lesson-model"/g)||[]).length,expressionLessonExamples(l).length);assert.match(html,/expression-lesson-check/);assert.ok(expressionHub(lang).includes('#lesson/'+l.id));}
 const s=createSession(['EX03'],'formulas-seen','check',1);avoidExposedExamples(s,[],exposed);assert.equal(s.responses[0].priorExposure,true);validateSession(s);
});
test('MathML letters, square/subscript semantics, bilingual options and non-answer diagrams render safely',()=>{
 assert.match(math('aₙ = n²'),/<msub>/);assert.match(math('aₙ = n²'),/<msup>/);assert.match(math('bh'),/<mi>b<\/mi><mi>h<\/mi>/);assert.match(math('x^2'),/<msup>/);
 assert.ok(!math('<script>').includes('<script>'));assert.equal(optionLabel({label:'legacy'},'zh'),'legacy');
 for(const id of ['EX03','EX04','EX05','EX06'])for(const lang of ['en','zh']){const q=generate(id,'diagram-check'),html=diagram(q,lang);assert.ok(html.length>20);assert.ok(!/NaN|Infinity/.test(html));if(id==='EX04')assert.ok(!html.includes(q.answer+'</text>'));}
});
test('expression papers retain all nine versioned models, translated choices and manual rubrics; no unique correctness claim for proposals',async()=>{
 for(const lang of ['en','zh']){
  const p=createPaper(expressionFamilies.map(f=>f.id),'expressions-paper',expressionFamilies.length,lang);p.items.forEach(i=>i.lines=6);validatePaper(p);const hash=await identity(p);assert.equal(hash,await identity(structuredClone(p)));
  const student=renderPaper(p,hash),key=renderPaper(p,hash,true);assert.equal((student.match(/paper-question/g)||[]).length,9);assert.equal((key.match(/paper-question/g)||[]).length,9);
  for(const html of [student,key]){
   const lists=[...html.matchAll(/<ol type="A" class="expression-paper-choices">(.+?)<\/ol>/g)];
   assert.deepEqual(lists.map(m=>(m[1].match(/<li>/g)||[]).length),p.items.filter(i=>i.question.options).map(i=>i.question.options.length));
  }
  assert.ok(!student.includes('[object Object]'));assert.ok(key.includes(lang==='zh'?'全題 3 分需人工評閱':'All 3 marks require manual review'));assert.ok(!key.includes('180° straight-line'));
  for(const item of p.items){assert.ok(key.includes(escape(item.question.solution[lang])));if(item.question.options)for(const option of item.question.options)assert.ok(student.includes(escape(optionLabel(option,lang))));}
  const bad=structuredClone(p);bad.items[3].question.nonUnique=false;assert.throws(()=>validatePaper(bad),/snapshot/);
 }
});

test('fraction bars and squares group operands correctly in all six bilingual readings',()=>{
 const seen=new Set(),positions=new Set();
 const meanings={
  shared:(a,b,k)=>(a+b)/k,last:(a,b,k)=>a+b/k,divisor:(a,b,k)=>a/(b+k),
  'whole-square':(a,b)=>(a+b)**2,'two-squares':(a,b)=>a*a+b*b,twice:(a,b)=>2*(a+b)
 };
 for(let i=0;i<400;i++){
  const q=generate('EX07','reading-'+i),{reading,k}=q.model;
  seen.add(reading);positions.add(q.options.findIndex(o=>o.id===reading));
  const signatures=q.options.map(o=>[[2,3],[7,1],[4,5]].map(([a,b])=>meanings[o.id](a,b,k)).join(','));
  assert.equal(new Set(signatures).size,3);
  const expected=k?{shared:`(a + b)/${k}`,last:`a + b/${k}`,divisor:`a/(b + ${k})`}[reading]:
   {'whole-square':'(a + b)²','two-squares':'a² + b²',twice:'2(a + b)'}[reading];
  assert.equal(q.math,expected);
  const markup=math(q.math,q.id);
  assert.equal(markup.includes('<mfrac>'),!!k);
  if(reading==='shared')assert.match(markup,/<mfrac><mrow><mi>a<\/mi><mo>\+<\/mo><mi>b<\/mi><\/mrow>/);
  if(reading==='last')assert.match(markup,/<mi>a<\/mi><mo>\+<\/mo><mfrac><mi>b<\/mi>/);
  if(reading==='divisor')assert.match(markup,/<mfrac><mi>a<\/mi><mrow><mi>b<\/mi>/);
  if(reading==='whole-square')assert.match(markup,/<msup><mrow><mo>\(<\/mo>/);
  if(reading==='two-squares')assert.equal((markup.match(/<msup>/g)||[]).length,2);
  for(const lang of ['en','zh'])assert.equal(new Set(q.options.map(o=>o.label[lang])).size,3);
  for(const option of q.options)assert.equal(mark(q.contract,option.id).status,option.id===reading?'correct':'incorrect');
 }
 assert.equal(seen.size,6);assert.equal(positions.size,3);
});

test('bead diagrams count every filled column and both ends and accept equivalent rules',()=>{
 const configurations=new Set();
 for(let i=0;i<400;i++){
  const q=generate('EX08','beads-'+i),{perColumn,perEnd}=q.model;
  configurations.add(perColumn+':'+perEnd);
  for(const lang of ['en','zh']){
   const html=diagram(q,lang);
   for(const [,index,group] of html.matchAll(/<g data-columns="(\d+)">(.+?)<\/g>/g)){
    const size=Number(index),filled=(group.match(/fill="#243f49"/g)||[]).length,open=(group.match(/fill="white"/g)||[]).length;
    assert.equal(filled,size*perColumn);assert.equal(open,2*perEnd);
    assert.equal(scalar(q.answer.replace('x','*'+size)).toString(),String(filled+open));
   }
   assert.equal((html.match(/data-columns=/g)||[]).length,3);
   assert.ok(q.solution[lang].includes(perColumn+'x + '+2*perEnd));
  }
  assert.equal(mark(q.contract,perEnd+'+x*'+perColumn+'+'+perEnd).status,'correct');
  assert.equal(mark(q.contract,perColumn+'x+'+perEnd).status,'incorrect');
  assert.equal(mark(q.contract,String(3*perColumn+2*perEnd)).status,'incorrect');
 }
 assert.equal(configurations.size,12);
});

test('the two square rules distinguish integral positions, positive fractional sides, zero and negative inputs',()=>{
 const cases=new Set(),answers=new Set();
 for(let i=0;i<400;i++){
  const q=generate('EX09','square-settings-'+i),h=q.model.halves;
  const expected=h<=0?'neither':h%2?'area':'both',value=h%2?(h*h)+'/4':String((h/2)**2);
  cases.add(h<0?'negative':h===0?'zero':expected);
  assert.equal(q.answer,expected);
  const label=q.options.find(o=>o.id===expected).label;
  if(h>0)for(const lang of ['en','zh']){
   assert.ok(q.solution[lang].includes(value));assert.ok(label[lang].includes(value));
  }
  for(const lang of ['en','zh'])assert.equal(new Set(q.options.map(o=>o.label[lang])).size,q.options.length);
  for(const o of q.options)assert.equal(mark(q.contract,o.id).status,o.id===expected?'correct':'incorrect');
  if(h<0)answers.add(q.exposureKey);
 }
 assert.equal(cases.size,4);assert.equal(answers.size,1);
});

test('the revised general terms show substitution and worked displays, and saved version-one papers still validate',async()=>{
 const observed=new Set();
 for(let i=0;i<400;i++){
  const q=generate('EX05','substitution-'+i),{rule,n}=q.model;
  const original=generate('EX05',q.seed,1);
  assert.equal(original.version,1);assert.deepEqual(original.model,q.model);
  assert.equal(original.answer,q.answer);assert.equal(original.exposureKey,q.exposureKey);
  const answer={square:n*n,triangular:n*(n+1)/2,odd:2*n-1,even:2*n}[rule];
  const sub=String(n).split('').map(d=>'₀₁₂₃₄₅₆₇₈₉'[Number(d)]).join('');
  for(const lang of ['en','zh']){
   assert.ok(q.prompt[lang].includes('a'+sub));assert.ok(q.solution[lang].includes(' = '+answer));
   assert.match(diagram(q,lang),/<td>\?<\/td>/);assert.ok(diagram(q,lang,true).includes('<td>'+answer+'</td>'));
  }
  if(rule==='triangular')assert.match(math(q.math,q.id),/<mfrac><mrow><mi>n/);
  observed.add(rule+':'+n);
 }
 assert.equal(observed.size,48);
 for(const id of ['EX04','EX06']){
  const q=generate(id,'worked-display');
  for(const lang of ['en','zh']){
   const worked=diagram(q,lang,true);assert.ok(worked.includes('>'+q.answer+'<'));
   assert.ok(diagram(q,lang).includes('>?<'));
   if(id==='EX04')assert.ok(worked.includes(lang==='en'?'One possible':'其中一個可能'));
  }
 }
 for(const lang of ['en','zh']){
  const filename=new URL('../samples/expressions/'+lang+'_Specification.json',import.meta.url);
  const paper=JSON.parse(readFileSync(filename,'utf8'));validatePaper(paper);
  const old=paper.items.find(i=>i.question.id==='EX05').question;
  assert.deepEqual(old,generate('EX05',old.seed,1));
  const record=JSON.parse(readFileSync(new URL('../samples/expressions/generation.json',import.meta.url),'utf8'));
  assert.equal(await identity(paper),record.results.find(row=>row.lang===lang).specification_sha256);
 }
 assert.throws(()=>generate('EX05','future',3),/unavailable/);
});

test('lesson revision preserves earlier exposure and translates default paper titles while preserving custom titles',()=>{
 for(const [i,lesson] of expressionLessons.entries()){
  const exercise=['EX07','EX08','EX09'][i];
  const previous=recordedExpressionExamples(['lesson:'+lesson.id+':v1']);
  const current=recordedExpressionExamples(['lesson:'+lesson.id+':v2']);
  const keys=new Set(current.map(q=>q.exposureKey));
  assert.ok(previous.every(q=>keys.has(q.exposureKey)));assert.ok(!previous.some(q=>q.id===exercise));
  assert.ok(current.some(q=>q.id===exercise));
  const paper=createPaper(lesson.families,'lesson-title',lesson.families.length,'en');
  paper.title=lesson.title.en;assert.equal(expressionPaperTitle(paper,'zh'),lesson.title.zh);
  paper.title='My revision sheet';assert.equal(expressionPaperTitle(paper,'zh'),'My revision sheet');
 }
 const all=createPaper(expressionFamilies.map(f=>f.id),'unit-title',9,'zh');all.title=expressionUnitTitle.zh;
 assert.equal(expressionPaperTitle(all,'en'),expressionUnitTitle.en);
});
