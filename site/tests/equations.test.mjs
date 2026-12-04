import test from 'node:test';
import assert from 'node:assert/strict';
import {Q,scalar,mark,parse} from '../src/math/exact.mjs';
import {equationFamilies,generateEquation} from '../src/math/equations.mjs';
import {generate} from '../src/math/registry.mjs';
import {equationLessons,equationLessonExamples,recordedEquationExamples} from '../src/lessons/equations.mjs';
import {equationHub,equationLessonView} from '../src/app/equation-views.mjs';
import {createSession,answer,evidenceSummary,setReason,selfReviewReason,validateSession,avoidExposedExamples} from '../src/app/session.mjs';
import {createPaper,identity,validatePaper} from '../src/papers/paper.mjs';
import {renderPaper} from '../src/papers/render.mjs';
import {math,diagram,optionLabel} from '../src/renderers/math.mjs';
const nq=n=>new Q(n),minus=(a,b)=>a.add(b.neg());
function equationRoot(text){const sides=text.split('=');assert.equal(sides.length,2);const [l,r]=sides.map(parse),coefficient=minus(l[1],r[1]);assert.notEqual(coefficient.n,0n);return minus(r[0],l[0]).div(coefficient);}
test('original six equation families retain 1,800 reproducible version-one questions and distinct choices',()=>{
 const trueFalse=new Set(),fractions=new Set(),signs=new Set();
 for(const f of equationFamilies.slice(0,6))for(let i=0;i<300;i++){
  const q=generateEquation(f.id,'equation-review-'+i,1),m=q.model;assert.deepEqual(q,generate(q.id,q.seed,q.version));assert.equal(mark(q.contract,q.answer).status,'correct');assert.equal(q.version,1);assert.ok(q.prompt.en&&/[\u3400-\u9fff]/.test(q.prompt.zh));
  if(q.id==='EQ01'){const left=nq(m.a).mul(scalar(m.candidate)).add(nq(m.b));assert.equal(q.answer,left.eq(scalar(m.c))?'yes':'no');trueFalse.add(q.answer);assert.notEqual(m.a,0);}
  if(q.id==='EQ02'){const root=minus(scalar(m.c),nq(m.b)).div(nq(m.a));assert.ok(root.eq(scalar(q.answer)));fractions.add(String(root.d));signs.add(Math.sign(m.a));assert.ok(equationRoot(q.math).eq(root));assert.equal(mark(q.contract,root.add(nq(1)).toString()).status,'incorrect');}
  if(q.id==='EQ03'){const original=nq(m.c).div(nq(m.a)).add(nq(m.b));const roots=q.options.map(o=>[o.id,equationRoot(optionLabel(o))]);assert.equal(roots.filter(([,r])=>r.eq(original)).length,1);assert.ok(roots.find(([id])=>id===q.answer)[1].eq(original));assert.ok(q.manualReason);}
  if(q.id==='EQ04'){assert.notEqual(m.a,m.d);const root=minus(scalar(m.e),nq(m.a*m.b+m.c)).div(nq(m.a-m.d));assert.ok(root.eq(scalar(q.answer)));const left=nq(m.a).mul(root.add(nq(m.b))).add(nq(m.c)),right=nq(m.d).mul(root).add(scalar(m.e));assert.ok(left.eq(right));assert.ok(equationRoot(q.math).eq(root));}
  if(q.id==='EQ05'){const root=minus(scalar(m.total),nq(m.fixed)).div(nq(m.rate));assert.equal(root.d,1n);assert.ok(root.n>=2n);assert.equal(q.options.filter(o=>equationRoot(optionLabel(o)).eq(root)).length,1);assert.ok(equationRoot(optionLabel(q.options.find(o=>o.id===q.answer))).eq(root));}
  if(q.id==='EQ06'){const root=minus(scalar(m.total),nq(m.fixed)).div(nq(m.rate));assert.ok(root.eq(scalar(q.answer)));assert.equal(root.mul(nq(2)).d,1n);assert.ok(root.n>0n);assert.ok(q.manualReason);assert.equal(q.answerUnit.en,'hours');}
  assert.ok(q.exposureKey.startsWith(q.id+':'));assert.doesNotMatch(JSON.stringify(q),/NaN|Infinity/);
 }
 assert.deepEqual([...trueFalse].sort(),['no','yes']);assert.deepEqual([...signs].sort(),[-1,1]);assert.ok(fractions.has('2')&&fractions.has('3')&&fractions.has('4'));
});

test('both original sides contain x and the new displayed equation has exactly its stated solution',()=>{
 for(let i=0;i<400;i++){
  const q=generate('EQ04','eq-review-'+i),{a,b,c,d,e}=q.model,root=scalar(q.answer);
  assert.equal(q.version,2);assert.ok(d!==0&&a!==0&&a!==d&&b!==0);
  assert.ok(equationRoot(q.math).eq(root));
  assert.ok(nq(a).mul(root.add(nq(b))).add(nq(c)).eq(nq(d).mul(root).add(scalar(e))));
  assert.ok(q.math.split('=').every(side=>side.includes('x')));
  assert.doesNotMatch(q.math,/\+ \(−|\+ -|0x/);
  assert.deepEqual(generate(q.id,q.seed,q.version),q);
 }
});

test('constant denominators, book transfers and perimeters give independently verified answers in 1,200 variants',()=>{
 const signs=new Set(),denominators=new Set(),perimeterWidths=new Set();
 for(let i=0;i<400;i++){
  const seed='eq-application-'+i;
  const q=generate('EQ07',seed),{a,b,s,t}=q.model,root=scalar(q.answer);
  assert.equal(q.id,'EQ07');assert.ok(a!==b&&a>1&&b>1);
  assert.ok(equationRoot(q.math).eq(root));
  assert.ok(root.add(nq(s)).div(nq(a)).eq(root.add(nq(t)).div(nq(b))));
  assert.equal(mark(q.contract,q.answer).status,'correct');assert.equal(mark(q.contract,root.add(nq(1)).toString()).status,'incorrect');
  assert.equal((math(q.math,q.id).match(/<mfrac><mrow>/g)||[]).length,2);
  signs.add(Math.sign(Number(root.n)));denominators.add(String(root.d));
  const book=generate('EQ08',seed),{lower,moved}=book.model;
  const original=equationRoot(book.answer);
  assert.equal(Number(original.n),lower+2*moved);assert.equal(original.d,1n);
  assert.equal(Number(original.n)-moved,lower+moved);
  for(const input of [book.answer,lower+' + '+moved+' = x - '+moved,String(original)])assert.equal(mark(book.contract,input).status,'manual');
  const rect=generate('EQ09',seed),{extra,perimeter}=rect.model;
  const width=nq(perimeter).div(nq(4)).add(new Q(-extra,2)),length=width.add(nq(extra));
  assert.ok(width.n>0n&&extra>0&&length.eq(scalar(rect.answer)));
  assert.ok(width.add(length).mul(nq(2)).eq(nq(perimeter)));perimeterWidths.add(String(width.d));
  assert.equal(mark(rect.contract,width.toString()).status,'incorrect');assert.equal(mark(rect.contract,rect.answer).status,'correct');
  for(const task of [q,book,rect]){
   assert.deepEqual(generate(task.id,task.seed,task.version),task);
   assert.ok(task.prompt.en&&task.solution.en&&/[\u3400-\u9fff]/u.test(task.prompt.zh)&&/[\u3400-\u9fff]/u.test(task.solution.zh));
   assert.doesNotMatch(JSON.stringify(task),/undefined|Infinity|NaN/);
  }
 }
 assert.ok(signs.has(-1)&&signs.has(1)&&denominators.size>=3);assert.deepEqual([...perimeterWidths].sort(),['1','2']);
});

test('Unit 8 worksheets show transfer and rectangle answers only in worked copies in both languages',async()=>{
 const ids=equationFamilies.map(f=>f.id);
 for(const lang of ['en','zh']){
  const p=createPaper(ids,'equations-review-47',ids.length,lang);validatePaper(p);
  const hash=await identity(p),student=renderPaper(p,hash,false),key=renderPaper(p,hash,true);
  for(const html of [student,key]){
   assert.equal((html.match(/class="paper-question"/g)||[]).length,9);
   assert.equal((html.match(/class="paper-reading-choices"/g)||[]).length,3);
   assert.equal((html.match(/<mfrac><mrow>/g)||[]).length,2);
   assert.ok(html.includes(hash.slice(0,12)));assert.doesNotMatch(html,/undefined|NaN/);
  }
  const book=p.items[7].question,rect=p.items[8].question;
  assert.equal((diagram(book,lang).match(/<td>\?<\/td>/g)||[]).length,2);
  assert.ok(diagram(book,lang,true).includes('x − 4 = 19'));
  assert.ok(diagram(rect,lang).includes('? cm'));assert.ok(diagram(rect,lang,true).includes(rect.answer+' cm'));
  assert.ok(key.includes(book.reasonRubric[lang]));assert.ok(!student.includes(book.solution[lang]));
 }
});

test('archived equation papers keep their fingerprints and mixed lesson history retains both revisions',async()=>{
 const {readFileSync}=await import('node:fs');
 const digests={en:'0c15627c5f7da0f7752e47dc6cbac4a751b6c1d9cf196a6fae2e4324fcfaccf2',zh:'4f3a1b0af3b780087bc47a90873d9bb02762142fc237ca44635255c1580af965'};
 for(const [lang,hash] of Object.entries(digests)){
  const paper=JSON.parse(readFileSync(new URL('../samples/equations/'+lang+'_Specification.json',import.meta.url),'utf8'));
  validatePaper(paper);assert.equal(await identity(paper),hash);assert.ok(paper.items.every(item=>item.question.version===1));
 }
 for(const lesson of equationLessons){
  const keys=['lesson:'+lesson.id+':v1','lesson:'+lesson.id+':v2'];
  const mixed=recordedEquationExamples(keys).map(q=>q.exposureKey);
  for(const key of keys)assert.ok(recordedEquationExamples([key]).every(q=>mixed.includes(q.exposureKey)));
  assert.equal(new Set(mixed).size,mixed.length);
 }
});

test('equation version/input guards and scalar contracts do not accept equation strings as computed reasoning',()=>{
 assert.throws(()=>generateEquation('EQ99','x'));assert.throws(()=>generateEquation('EQ02','x',2));assert.throws(()=>generateEquation('EQ02','x'.repeat(81)));
 const q=generateEquation('EQ02','scalar');assert.equal(mark(q.contract,'3x+1=7').status,'unsupported');assert.notEqual(mark(q.contract,'alert(1)').status,'correct');
});
test('three bilingual equation lessons record generated and authored examples before fresh checks',()=>{
 assert.equal(equationLessons.length,3);
 for(const l of equationLessons){assert.ok(l.sections.length>=3);assert.equal(equationLessonExamples(l).length,l.families.length);const old=recordedEquationExamples(['lesson:'+l.id+':v1']);assert.equal(old.length,4);const exposure=recordedEquationExamples(['lesson:'+l.id+':v2']);for(const q of equationLessonExamples(l))assert.ok(exposure.some(x=>x.exposureKey===q.exposureKey));for(const lang of ['en','zh']){assert.equal(l.goals[lang].length,3);assert.ok(l.readinessAnswer[lang]);const html=equationLessonView(l.id,lang);assert.match(html,/lesson-roadmap/);assert.match(html,/equation-lesson-check/);assert.match(html,/lesson-takeaway/);assert.doesNotMatch(html,/undefined|NaN/);}}
 assert.match(equationHub('en'),/exactly one solution/);assert.match(equationHub('zh'),/恰有一個解/);
 const session=createSession(['EQ01','EQ02'],'equation-fresh','check',4);const seen=[...session.items];avoidExposedExamples(session,[],seen);assert.ok(session.items.every(q=>!seen.some(x=>x.exposureKey===q.exposureKey)));
});
test('equation selections and final values keep written reasons separate; edits invalidate self review',()=>{
 const s=createSession(equationFamilies.map(f=>f.id),'equation-evidence','check',9);
 s.items.forEach((q,i)=>{answer(s,i,q.answer);if(q.manualReason){setReason(s,i,'I substitute into the original equation and interpret the units.');s.responses[i].solution=true;selfReviewReason(s,i);}});
 const summary=evidenceSummary(s);assert.equal(summary.correct,8);assert.equal(summary.selfReviewed,6);assert.equal(summary.automaticTotal,8);validateSession(s);
 setReason(s,2,'A revised explanation');assert.equal(s.responses[2].manualReview,null);assert.equal(evidenceSummary(s).selfReviewed,5);
 const clone=structuredClone(s);clone.items[3].model.e='1000';assert.throws(()=>validateSession(clone));
});
test('equation diagrams preserve givens without pre-revealing answer judgements and paper choices retain identities',async()=>{
 const affine=generateEquation('EQ02','inverse-guidance');assert.doesNotMatch(diagram(affine,'en'),/Subtract .*both sides|divide both sides|Then divide/);assert.match(diagram(affine,'en'),/left side starts with x/);
 const check=generateEquation('EQ01','diagrams');const html=diagram(check,'en');assert.match(html,/Original left side after substitution/);assert.match(html,/do not pre-judge equality/);assert.doesNotMatch(html,/undefined|NaN/);
 const spec=createPaper(equationFamilies.map(f=>f.id),'equation-paper',9,'zh');const hash=await identity(spec);validatePaper(spec);const student=renderPaper(spec,hash,false),key=renderPaper(spec,hash,true);
 assert.equal((student.match(/class="paper-question"/g)||[]).length,9);assert.match(key,/人工/);assert.match(student,/費用資料/);assert.doesNotMatch(key,/undefined|NaN|\[object Object\]/);assert.notEqual(await identity({...spec,lang:'en'}),hash);
 const tampered=structuredClone(spec);tampered.items[1].question.answer='999';assert.throws(()=>validatePaper(tampered));
});
