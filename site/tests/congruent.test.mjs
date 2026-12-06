import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {families,generate} from '../src/math/registry.mjs';
import {congruentFamilies} from '../src/math/congruent.mjs';
import {congruentLessons,congruentExamples,recordedCongruentExamples,congruentPaperTitles} from '../src/lessons/congruent.mjs';
import {cgConstructionFigure} from '../src/renderers/triangle-constructions.mjs';
import {cgAmbiguity,congruentDiagram} from '../src/renderers/congruent.mjs';
import {cgMethodPanel,cgOverlay,congruentHub} from '../src/app/congruent-views.mjs';
import {buildSkillMap} from '../src/app/skill-map.mjs';
import {createSession,answer,evidenceSummary} from '../src/app/session.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {createPaper,validatePaper,identity} from '../src/papers/paper.mjs';
import {printableDocument} from '../src/papers/render.mjs';

const catalogue=JSON.parse(readFileSync(new URL('../curriculum/catalogue.json',import.meta.url))).records;
const samples=(id,n=120)=>Array.from({length:n},(_,i)=>generate(id,'unit21-test-'+i));
const near=(a,b,eps=.03)=>Math.abs(a-b)<=eps;
const length=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
function labelledDots(svg){
  return Object.fromEntries([...svg.matchAll(/<circle cx="([\d.-]+)" cy="([\d.-]+)"[^>]*\/><text[^>]*>([^<]+)<\/text>/g)]
    .map(([,x,y,label])=>[label,[+x,+y]]));
}
function segments(svg,colour){
  return [...svg.matchAll(/<path d="M([\d.-]+) ([\d.-]+) L([\d.-]+) ([\d.-]+)" stroke="([^"]+)"/g)]
    .filter(m=>!colour||m[5]===colour).map(([,a,b,c,d])=>[[+a,+b],[+c,+d]]);
}

test('the seven Unit 21 skills have their official scope, matching lessons and reproducible question sets',()=>{
  const unit={unit:21,key:'js-21',year:'S2',title:{en:'Congruent triangles',zh:'全等三角形'},lessons:congruentLessons};
  const map=buildSkillMap(catalogue,[unit],families);
  assert.equal(map.skills.size,7);
  for(const [i,l] of congruentLessons.entries()){
    const skill=map.skills.get('JS-21-'+(i+1));
    assert.deepEqual(skill.lessons,[l]);assert.deepEqual(skill.families.map(f=>f.id),l.families);
    assert.equal(l.classification,skill.record.official_classification);
    assert.ok(skill.families.every(f=>f.classification===l.classification));
    assert.deepEqual(congruentExamples(l),recordedCongruentExamples(['lesson:'+l.id+':v1']));
    assert.ok(congruentExamples(l).every(q=>q.prompt.en&&q.prompt.zh&&q.solution.en&&q.solution.zh));
  }
  for(const lang of ['en','zh']){
    const hub=congruentHub(lang,[]);
    assert.match(hub,/href="#year\/S2"/);
    for(const scope of ['non-foundation','enrichment'])assert.ok(hub.includes('data-action="congruent-paper" data-scope="'+scope+'"'));
  }
  assert.throws(()=>generate('CG01','seed',2),/unavailable/);
  assert.doesNotMatch(cgOverlay(0,'en'),/boundaries coincide/);assert.match(cgOverlay(100,'en'),/boundaries coincide/);
});

test('matched vertices and corresponding measurements retain their order through every rotation of the labels',()=>{
  const orders=new Set(),measures=new Set();
  for(const q of samples('CG01')){
    const letters=q.model.match;
    assert.deepEqual([...letters].sort(),['P','Q','R']);assert.equal(q.answer,letters);
    assert.equal(new Set(q.options.map(o=>o.id)).size,6);
    assert.ok(congruentDiagram(q,'en').includes(letters[0]+letters[1]+', '+letters[1]+letters[2]+', '+letters[2]+letters[0]));
    const labels=[...congruentDiagram(q,'en').matchAll(/<text x="([\d.-]+)" y="([\d.-]+)"[^>]*>([A-Z])<\/text>/g)].map(m=>[+m[1],+m[2]]);
    assert.equal(labels.length,6);
    assert.ok(labels.slice(0,3).every(p=>labels.slice(3).every(v=>length(p,v)>20)),'Keep labels on different triangles visibly apart.');
    assert.equal(markAnswer(q.contract,letters).status,'correct');orders.add(letters);
  }
  for(const q of samples('CG02')){
    const side=q.model.part==='side',value=Number(q.prompt.en.match(side?/AC = (\d+) cm/:/∠ABC = (\d+)°/)[1]);
    assert.equal(Number(q.answer),value);assert.equal(markAnswer(q.contract,String(value+1)).status,'incorrect');
    measures.add(q.model.part);
  }
  assert.equal(orders.size,6);assert.equal(measures.size,2);
});

test('all five congruence arguments and both insufficiency counterexamples are exercised',()=>{
  const tests=new Set(),proofs=new Set();
  for(const q of samples('CG03')){
    const rule=q.model.rule,actual=['AAA','SSA'].includes(rule)?'insufficient':rule;
    assert.equal(q.answer,actual);assert.equal(markAnswer(q.contract,actual).status,'correct');tests.add(rule);
  }
  for(const q of samples('CG04')){
    proofs.add(q.model.rule);assert.ok(q.solution.en.includes('by '+q.model.rule)&&q.solution.en.includes('△ABD ≅ △CBD'));
    assert.equal(q.contract.type,'manual');
  }
  assert.deepEqual(proofs,new Set(['SSS','SAS','ASA','AAS','RHS']));assert.deepEqual(tests,new Set([...proofs,'AAA','SSA']));
  // The annotated SSA counterexample uses the same AB, BC and angle A for two distinct ray intersections.
  const h=8*Math.sin(Math.PI/6),foot=8*Math.cos(Math.PI/6),halfChord=Math.sqrt(25-h*h);
  const answers=[foot-halfChord,foot+halfChord];assert.ok(answers[0]>0&&answers[1]>answers[0]);
  for(const ac of answers)assert.ok(near(8**2+ac**2-2*8*ac*Math.cos(Math.PI/6),5**2,1e-9));
  const lines=segments(cgAmbiguity('en'),'#316161');
  assert.equal(lines.length,2);assert.ok(near(length(...lines[0]),length(...lines[1])));
  assert.ok(Math.abs(lines[0][1][0]-lines[1][1][0])>50);
  const aaa=congruentDiagram({model:{kind:'condition',rule:'AAA'}},'en');
  const [big,small]=[...aaa.matchAll(/<polygon points="([^"]+)"/g)].map(m=>m[1].split(' ').map(p=>p.split(',').map(Number)));
  const ratios=big.map((p,i)=>length(small[i],small[(i+1)%3])/length(p,big[(i+1)%3]));
  assert.ok(ratios.every(r=>near(r,ratios[0],.001))&&ratios[0]<.9,'The AAA triangles share angles but differ in size.');
});

test('isosceles angle sums, exterior angles, perimeter and both proof directions agree with independent givens',()=>{
  const cases=new Set();
  for(const q of samples('CG05')){
    const ext=q.model.external,given=Number(q.prompt.en.match(/(\d+)°/)[1]),ans=Number(q.answer);
    cases.add(ext);
    assert.equal(ext?2*(180-given)+ans:given+2*ans,180);
  }
  for(const q of samples('CG07')){
    const [perimeter,base]=[...q.prompt.en.matchAll(/(\d+) cm/g)].map(m=>+m[1]),side=+q.answer;
    assert.equal(2*side+base,perimeter);assert.ok(base<2*side&&side>0);
  }
  assert.equal(cases.size,2);
  for(const [id,rule] of [['CG06','SAS'],['CG08','ASA']])for(const q of samples(id,8)){
    assert.match(q.solution.en,new RegExp(rule));assert.doesNotMatch(q.solution.en,/midpoint/);
    assert.equal(markAnswer(q.contract,'See my proof.').status,'manual');
  }
});

test('the compass diagrams preserve the actual bisector, perpendicular, parallel and square geometry',()=>{
  const figure=(m,d=null)=>cgConstructionFigure(m,d,'en',true);
  const b=labelledDots(figure('median'));
  assert.ok(near(length(b.A,b.M),length(b.B,b.M)));assert.ok(near(b.X[0],b.Y[0])&&near(b.A[1],b.B[1]));
  for(const point of [b.X,b.Y])assert.ok(near(length(point,b.A),length(point,b.B)));
  const a=labelledDots(figure('bisect'));assert.ok(near(length(a.O,a.E),length(a.O,a.F))&&near(length(a.T,a.E),length(a.T,a.F)));
  for(const method of ['onLine','offLine','parallel']){
    const p=labelledDots(figure(method));assert.ok(near(length(p.P,p.E),length(p.P,p.F)));
    assert.ok(near(length(p.X,p.E),length(p.X,p.F)));assert.ok(near(p.P[0],p.X[0])&&near(p.E[1],p.F[1]));
    if(method==='parallel')assert.ok(segments(figure(method),'#146456').some(([v,w])=>near(v[1],p.P[1])&&near(w[1],p.P[1])&&Math.abs(w[0]-v[0])>90));
  }
  const s=labelledDots(figure('square')),ref=length(s.A,s.B);
  for(const [v,w] of [[s.B,s.C],[s.C,s.D],[s.D,s.A]])assert.ok(near(length(v,w),ref));
  assert.ok(near(s.A[0],s.D[0])&&near(s.A[1],s.B[1]));
  for(const [method,angles] of [['special',[30,45,60,90]],['explore',[15,75,105,135]]])for(const angle of angles){
    const svg=figure(method,angle),o=labelledDots(svg).O;
    assert.ok(segments(svg,'#146456').some(([p,q])=>length(p,o)<.02&&length(p,q)>90&&near(Math.atan2(p[1]-q[1],q[0]-p[0])*180/Math.PI,angle)));
  }
  for(const method of ['median','bisect','onLine','offLine','parallel','square','30','45','60','90']){
    const html=cgMethodPanel(method,'zh');assert.ok(html.includes('作圖起點')&&html.includes('作圖示例'));
    assert.doesNotMatch(html.split('<details>')[0],/A[\d.]+ [\d.]+ 0 0 0/);
  }
});

function outlineCongruent(a,b){
  // Match all pairwise distances for each cyclic start, in either direction.
  for(let start=0;start<b.length;start++)for(const dir of [-1,1]){
    const other=i=>b[(start+dir*i+b.length)%b.length];
    if(a.every((p,i)=>a.every((q,j)=>near(length(p,q),length(other(i),other(j))))))return true;
  }
  return false;
}
test('the plotted rigid copy is unique, curved figures and equal-perimeter rectangles use the right measurements',()=>{
  const seen=new Set();
  for(const q of samples('CG15')){
    const shapes=[...congruentDiagram(q,'en').matchAll(/<polygon points="([^"]+)"/g)].map(m=>m[1].split(' ').map(p=>p.split(',').map(Number)));
    const valid=['R','S','T'].filter((_,i)=>outlineCongruent(shapes[0],shapes[i+1]));
    assert.deepEqual(valid,[q.answer]);seen.add(q.model.order+q.model.reflect);
  }
  assert.equal(seen.size,12);
  const forms=new Set();
  for(const q of samples('CG16')){
    const m=q.model;assert.equal(q.answer,m.r===m.other?'yes':'no');forms.add(m.form+m.same);
    if(m.form==='rectangle'){
      const sides=[...q.prompt.en.matchAll(/(\d+) cm/g)].map(match=>+match[1]);
      assert.equal(sides[0]+sides[1],sides[2]+sides[3]);
    }
  }
  assert.equal(forms.size,4);
});

test('enrichment halvings agree with repeated construction and manual proofs and drawings remain ungraded',()=>{
  const starts=new Set(),angles=new Set();
  for(const q of samples('CG17')){
    let angle=q.model.start;for(let i=0;i<q.model.n;i++)angle/=2;
    assert.equal(Number(q.answer),angle);assert.equal(markAnswer(q.contract,String(angle)).status,'correct');starts.add(q.model.start);
  }
  assert.deepEqual(starts,new Set([120,360]));
  for(const q of samples('CG18'))angles.add(q.model.degrees);
  assert.deepEqual(angles,new Set([15,75,105,135]));
  for(const id of ['CG04','CG06','CG08','CG09','CG10','CG11','CG12','CG13','CG14','CG18']){
    const s=createSession([id],'record','check',1);answer(s,0,'See page 3.');
    assert.equal(evidenceSummary(s).manualSubmitted,1);assert.equal(evidenceSummary(s).automaticTotal,0);
  }
});

test('both editions of each curriculum group reconstruct the same questions, preserving pupils’ drawing space and hiding worked keys',async()=>{
  for(const scope of Object.keys(congruentPaperTitles)){
    const ids=congruentFamilies.filter(f=>f.classification===scope).map(f=>f.id);
    let models;
    for(const lang of ['en','zh']){
      const p=createPaper(ids,'unit21-proof-test',ids.length,lang);p.title=congruentPaperTitles[scope][lang];
      assert.deepEqual(validatePaper(structuredClone(p)),p);
      const questions=p.items.map(i=>i.question);if(models)assert.deepEqual(questions,models);models=questions;
      const fingerprint=await identity(p),pupil=printableDocument(p,fingerprint,false),key=printableDocument(p,fingerprint,true);
      for(const q of questions){assert.ok(key.includes(q.solution[lang]));assert.ok(!pupil.includes(q.solution[lang]));}
      const expected=scope==='non-foundation'?6:scope==='enrichment'?1:0;
      assert.equal((pupil.match(/class="cg-diagram cg-workspace"/g)||[]).length,expected);
      assert.doesNotMatch(key,/class="cg-diagram cg-workspace"/);
    }
  }
});
