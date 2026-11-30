import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {generateInequalityConcept,inequalityConceptFamilies,inequalityConceptExposureKey} from '../src/math/inequality-concepts.mjs';
import {inequalityLessons,recordedInequalityExamples} from '../src/lessons/inequalities.mjs';
import {inequalityHub,inequalityLessonView} from '../src/app/inequality-views.mjs';
import {generate,families} from '../src/math/registry.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {math,optionContent} from '../src/renderers/math.mjs';
import {createSession,answer,setReason,setAnswerDraft,selfReviewReason,avoidExposedExamples,validateBackup} from '../src/app/session.mjs';
import {createPaper,identity,validatePaper} from '../src/papers/paper.mjs';
import {renderPaper,paginate} from '../src/papers/render.mjs';

const liRead=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),'utf8'));
const liSymbolById={lt:'<',le:'≤',gt:'>',ge:'≥'};
test('1,600 deterministic concept models match independent exact membership and order oracles',()=>{
 const kinds=new Set(),relations=new Set(),candidates=new Set(),signs=new Set();
 for(const f of inequalityConceptFamilies)for(let i=0;i<400;i++){
  const q=generate(f.id,'inequality-oracle-'+i),m=q.model;assert.deepEqual(q,generateInequalityConcept(f.id,q.seed));assert.equal(markAnswer(q.contract,q.answer).status,'correct');
  assert.equal(new Set(q.options.map(o=>o.id)).size,q.options.length);assert.equal(new Set(q.options.map(o=>o.label.en)).size,q.options.length);assert.equal(q.options.filter(o=>o.id===q.answer).length,1);
  for(const field of ['prompt','hint','solution','reasonRubric'])for(const lang of ['en','zh']){assert.ok(q[field][lang]);assert.ok(!q[field][lang].includes('\ufffd'));}assert.match(q.prompt.zh,/[\u3400-\u9fff]/);assert.ok(q.manualReason);
  relations.add(m.relation);signs.add(Math.sign(Number(m.boundary.n)));
  if(q.id==='LI01')assert.equal(q.answer,m.relation);
  if(q.id==='LI02'){assert.equal(q.answer,m.relation);for(const o of q.options){assert.equal(o.diagram.relation,liSymbolById[o.id]);assert.deepEqual(o.diagram.boundary,m.boundary);}}
  if(q.id==='LI03'){
   const diff=BigInt(m.candidate.n)*BigInt(m.boundary.d)-BigInt(m.boundary.n)*BigInt(m.candidate.d),relation=m.relation;
   const correct=relation==='lt'?diff<0n:relation==='le'?diff<=0n:relation==='gt'?diff>0n:diff>=0n;assert.equal(q.answer,correct?'yes':'no');candidates.add(m.category);
  }
  if(q.id==='LI04'){
   kinds.add(m.kind);let expected=m.relation;
   if(m.kind==='unknown')expected='unknown';else if(m.kind==='zero-product')expected='equal';else if(m.kind==='zero-divisor')expected='undefined';else if(m.kind==='swap'||(['multiply','divide'].includes(m.kind)&&m.k<0))expected={lt:'gt',gt:'lt',le:'ge',ge:'le'}[m.relation];
   assert.equal(q.answer,expected);
   // Enumerate valid integer premises independently, including equality, and ensure the selected transformed comparison holds.
   const cmp=(a,b,r)=>r==='lt'?a<b:r==='le'?a<=b:r==='gt'?a>b:a>=b;
   if(!['unknown','zero-product','zero-divisor'].includes(m.kind))for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)if(cmp(a,b,m.relation)){
    const [x,y]=m.kind==='add'?[a+m.k,b+m.k]:m.kind==='subtract'?[a-m.k,b-m.k]:m.kind==='multiply'?[a*m.k,b*m.k]:m.kind==='divide'?[a/m.k,b/m.k]:m.kind==='swap'?[b,a]:[a,b];assert.ok(cmp(x,y,q.answer));
    if(m.kind==='chain')for(let c=-3;c<=3;c++)if(cmp(b,c,m.relation))assert.ok(cmp(a,c,q.answer));
   }
  }
 }
 assert.equal(kinds.size,9);assert.equal(relations.size,4);assert.equal(candidates.size,3);assert.deepEqual([...signs].sort(),[-1,0,1]);
 assert.throws(()=>generateInequalityConcept('LI01','seed',2),/version/);assert.throws(()=>generateInequalityConcept('LI05','seed'),/Unknown/);
});
test('number-line options retain exact semantics, open/closed endpoints, noninteger coordinates and native inequality notation',()=>{
 let fraction=false;
 for(let i=0;i<50;i++)for(const o of generate('LI02','graph-'+i).options){
  const html=optionContent(o,'en'),left=['lt','le'].includes(o.id),closed=['le','ge'].includes(o.id);assert.ok(html.includes(`data-direction="${left?'left':'right'}"`));assert.ok(html.includes(`data-included="${closed}"`));assert.ok(html.includes('role="img"'));assert.ok(html.includes(o.label.en));assert.ok(!html.includes('<figure'));
  const b=Number(o.diagram.boundary.n)/Number(o.diagram.boundary.d),x=Number(html.match(/cx="([\d.]+)"/)[1]);const expected=35+(b-(Math.floor(b)-2))*370/(Math.ceil(b)-Math.floor(b)+4);assert.ok(Math.abs(x-expected)<1e-9);fraction ||= o.diagram.boundary.d!=='1';
 }
 assert.ok(fraction);assert.match(math('x ≤ -3/2'),/<mo>≤<\/mo>/);assert.match(math('x ≥ -3/2'),/<mfrac>/);assert.equal(optionContent({label:'<unsafe>'}),'&lt;unsafe&gt;');
});
test('two bilingual lessons expose conceptual examples and conservative semantic freshness survives numeric renaming',()=>{
 for(const lang of ['en','zh']){
  assert.ok(inequalityHub(lang).includes('#lesson/LI-L1'));
  for(const l of inequalityLessons){assert.ok(l.sections.length>=4);assert.ok(l.goals[lang].length>=3);const html=inequalityLessonView(l.id,lang);assert.ok(html.includes('lesson-takeaway'));assert.ok(html.includes('inequalities-lesson-check'));assert.ok(recordedInequalityExamples(['lesson:'+l.id+':v1']).length>l.families.length);}
 }
 const m={relation:'le',boundary:{n:'2',d:'1'},category:'endpoint'};assert.equal(inequalityConceptExposureKey('LI03',m),inequalityConceptExposureKey('LI03',{...m,boundary:{n:'-7',d:'3'}}));
 const all=Array.from({length:400},(_,i)=>generate('LI04','all-'+i));const s=avoidExposedExamples(createSession(['LI04'],'semantic-exhaustion','check',4),[],all);assert.ok(s.responses.every(r=>r.priorExposure));
});
test('choice drafts, review invalidation, backups and paper snapshots preserve exact inequality models',async()=>{
 const s=createSession(inequalityConceptFamilies.map(f=>f.id),'inequality-state','check',4);
 s.items.forEach((q,i)=>{answer(s,i,q.answer);setReason(s,i,'I checked the direction and inclusion.');s.responses[i].solution=true;selfReviewReason(s,i);});
 setAnswerDraft(s,0,'changed');setReason(s,1,'Revised endpoint reason');assert.equal(s.responses[0].manualReview,null);assert.equal(s.responses[1].manualReview,null);
 const backup={kind:'secondary-mathquiz-progress',schema:1,profile:{name:'Inequality learner',sessions:[s],studied:[]}};validateBackup(backup);backup.profile.sessions[0].items[0].answer='forged';assert.throws(()=>validateBackup(backup),/snapshot/);
 for(const lang of ['en','zh']){const p=createPaper(inequalityConceptFamilies.map(f=>f.id),'inequality-paper',8,lang);validatePaper(p);const hash=await identity(p),student=renderPaper(p,hash),key=renderPaper(p,hash,true);assert.equal((student.match(/class="inequality-line"/g)||[]).length,8);assert.ok(!student.includes('class="solution"'));assert.equal((key.match(/class="solution"/g)||[]).length,8);assert.ok(paginate(p).every(page=>!page.items.some(i=>i.question.id==='LI02')||page.items.length===1));const changed=structuredClone(p);changed.items[1].question.options[0].diagram.boundary.n='999';assert.throws(()=>validatePaper(changed),/snapshot/);}
});
test('Unit 14 readiness agrees across ledger, edges and catalogue without changing official states or S3 route',()=>{
 const ledger=liRead('../curriculum/objectives.json'),catalogue=liRead('../curriculum/catalogue.json'),edges=liRead('../curriculum/prerequisites.json').edges;
 assert.equal(ledger.records.length,237);assert.ok(ledger.records.every(r=>r.coverage_state==='planned'));assert.equal(families.filter(f=>!f.development).length,69);
 const required=[['JS-2-1','JS-7-1'],['JS-2-1','JS-2-2','JS-14-1'],['JS-8-1','JS-2-2','JS-14-1','JS-14-2'],['JS-7-1','JS-8-2','JS-14-3']];
 for(let n=1;n<=4;n++){const id='JS-14-'+n,r=ledger.records.find(r=>r.id===id),c=catalogue.records.find(r=>r.id===id);assert.equal(r.official_classification,'foundation');assert.equal(r.suggested_route,'S3');assert.deepEqual(r.prerequisites.required,required[n-1]);assert.deepEqual(c.prerequisites.required,required[n-1]);for(const type of ['required','helpful'])assert.deepEqual(edges.filter(e=>e.to===id&&e.type===type).map(e=>e.from),r.prerequisites[type]);}
});
test('published, portable and isolated bundles preserve concept choices and leave the standalone inequality checker unconnected',()=>{
 const src=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');assert.equal(src,fs.readFileSync(new URL('../Secondary_MathQuiz_Prototype.html',import.meta.url),'utf8'));assert.ok(!src.includes('// src/math/inequalities.mjs'));
 for(const file of ['../index.html','../qa/app.html']){const html=fs.readFileSync(new URL(file,import.meta.url),'utf8'),script=html.match(/<script type="module">([\s\S]*?)<\/script>/)[1],prefix=script.slice(0,script.indexOf('// src/app/app.mjs'));const context=vm.createContext({URL,location:{href:'https://example.invalid/qa/app.html?run=concept-test-123'}});vm.runInContext(prefix+'\nglobalThis.liGenerate=generateInequalityConcept;',context);for(const f of inequalityConceptFamilies){const q=context.liGenerate(f.id,'portable-concepts');assert.deepEqual(JSON.parse(JSON.stringify(q)),generate(f.id,q.seed));}}
});
