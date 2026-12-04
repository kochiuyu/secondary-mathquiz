import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {angleFamilies,generateAngle,angleExposureKey} from '../src/math/angles.mjs';
import {geometryScene,geometryTriangle,geometryTransform} from '../src/math/angle-geometry.mjs';
import {generate} from '../src/math/registry.mjs';
import {mark} from '../src/math/exact.mjs';
import {angleLessons,angleLessonExamples,recordedAngleExamples} from '../src/lessons/angles.mjs';
import {angleHub,angleLessonView} from '../src/app/angle-views.mjs';
import {diagram} from '../src/renderers/math.mjs';
import {createSession,answer,evidenceSummary,setReason,selfReviewReason,setAnswerDraft,avoidExposedExamples,validateSession} from '../src/app/session.mjs';
import {createPaper,identity,validatePaper} from '../src/papers/paper.mjs';
import {renderPaper} from '../src/papers/render.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
function vectorAngle(p,v,q){const a=[p[0]-v[0],p[1]-v[1]],b=[q[0]-v[0],q[1]-v[1]];return Math.acos(Math.max(-1,Math.min(1,(a[0]*b[0]+a[1]*b[1])/(Math.hypot(...a)*Math.hypot(...b)))))*180/Math.PI;}
test('six geometry families: 1,800 deterministic cases with independent angle and parallel conditions',()=>{
 const modes=new Set(),pairs=new Set(),tests=new Set(),triangles=new Set();
 for(const f of angleFamilies.slice(0,6))for(let i=0;i<300;i++){
  const q=generateAngle(f.id,'angle-review-'+i),m=q.model;assert.deepEqual(q,generate(q.id,q.seed,q.version));assert.equal(mark(q.contract,q.answer).status,q.id==='GE06'?'manual':'correct');assert.equal(q.version,1);assert.ok(/[\u3400-\u9fff]/.test(q.prompt.zh));
  if(q.id==='GE01'){modes.add(m.mode);const n=m.mode==='vertical'?m.a:m.mode==='point'?360-m.a-m.b:m.mode==='complementary'?90-m.a:180-m.a;assert.equal(q.answer,String(n));assert.ok(n>0&&n<360);}
  if(q.id==='GE02'){pairs.add(m.pair);assert.notEqual(m.phiA,m.phiB);if(m.pair==='corresponding')assert.equal(m.p,m.q);if(m.pair==='alternate')assert.ok((m.p===2&&m.q===0)||(m.p===3&&m.q===1));if(m.pair==='same')assert.ok((m.p===2&&m.q===1)||(m.p===3&&m.q===0));assert.equal(m.parallelGiven,false);}
  if(q.id==='GE03'){assert.equal(m.phiA,m.phiB);assert.equal(m.parallelGiven,true);const known=m.p%2?90+m.phiA:90-m.phiA,target=m.q%2?90+m.phiB:90-m.phiB;assert.equal(q.answer,String(target));if(['corresponding','alternate'].includes(m.pair))assert.equal(known,target);else assert.equal(known+target,180);}
  if(q.id==='GE04'){const a=m.p%2?90+m.phiA:90-m.phiA,b=m.q%2?90+(m.vertical?m.phiA:m.phiB):90-(m.vertical?m.phiA:m.phiB);const expected=m.vertical?'insufficient':(m.pair==='same'?a+b===180:a===b)?'yes':'no';assert.equal(q.answer,expected);tests.add(expected);assert.equal(m.parallelGiven,false);}
  if(q.id==='GE05'){assert.equal(m.A+m.B+m.C,180);assert.ok(Math.min(m.A,m.B,m.C)>=20);triangles.add(Math.max(m.A,m.B,m.C)>90?'obtuse':'non-obtuse');assert.equal(q.answer,String(m.target==='interior'?m.C:m.A+m.B));}
  if(q.id==='GE06'){assert.equal(q.contract.type,'manual');assert.equal(mark(q.contract,'180').status,'manual');assert.ok(q.manualReason);assert.match(q.reasonRubric.en,/entire proof/);}
 }
 assert.equal(modes.size,5);assert.equal(pairs.size,3);assert.deepEqual([...tests].sort(),['insufficient','no','yes']);assert.equal(triangles.size,2);
});
test('ray geometry, triangle coordinates, rotation/reflection and premise marks agree with labelled angles',()=>{
 for(const f of angleFamilies.slice(0,6))for(let i=0;i<80;i++){
  const q=generateAngle(f.id,'geometry-vectors-'+i),m=q.model,s=geometryScene(m);assert.equal(s.parallel.length,['GE03','GE06'].includes(q.id)?2:0);
  if(['GE02','GE03','GE04'].includes(q.id)){
   const p=s.arcs.find(a=>a.label==='P'),qArc=s.arcs.find(a=>a.label==='Q');near(p.end-p.start,m.p%2?90+m.phiA:90-m.phiA);const phi=m.vertical?m.phiA:m.phiB;near(qArc.end-qArc.start,m.q%2?90+phi:90-phi);
   if(q.id==='GE02'){const textSides=[...q.prompt.en.matchAll(/on the (right|left) of directed t/g)].map(x=>x[1]);assert.equal(textSides.length,2);const t=geometryTransform([0,1],m.rotation,m.reflected);[p,qArc].forEach((a,j)=>{const mid=(a.start+a.end)/2*Math.PI/180,v=geometryTransform([Math.cos(mid),Math.sin(mid)],m.rotation,m.reflected);assert.equal(textSides[j],t[0]*v[1]-t[1]*v[0]<0?'right':'left');});}
  }
  for(const arc of s.arcs){assert.ok(arc.end>arc.start&&arc.end-arc.start<360);if(/^\d+°$/.test(arc.label))near(arc.end-arc.start,parseFloat(arc.label));}
  if(q.id==='GE01'&&m.mode==='point')near(s.arcs.reduce((n,a)=>n+a.end-a.start,0),360);
  if(['GE05','GE06'].includes(q.id)){
   const t=geometryTriangle(m.B,m.C),p=Object.fromEntries(Object.entries(t).map(([name,v])=>[name,geometryTransform(v,m.rotation,m.reflected)]));near(vectorAngle(p.B,p.A,p.C),m.A);near(vectorAngle(p.A,p.B,p.C),m.B);near(vectorAngle(p.A,p.C,p.B),m.C);
   if(q.id==='GE06'){near(s.arcs.find(a=>a.label==='p').end-s.arcs.find(a=>a.label==='p').start,m.B);near(s.arcs.find(a=>a.label==='q').end-s.arcs.find(a=>a.label==='q').start,m.C);near(s.arcs.find(a=>a.label==='E').end-s.arcs.find(a=>a.label==='E').start,m.A+m.B);}
  }
  const svg=diagram(q,'en');assert.doesNotMatch(svg,/NaN|undefined|Infinity/);assert.match(svg,/viewBox="0 0 480 340"/);for(const hit of svg.matchAll(/<text x="([\d.-]+)" y="([\d.-]+)"/g)){assert.ok(+hit[1]>=35&&+hit[1]<=445);assert.ok(+hit[2]>=35&&+hit[2]<=310);}
 }
});
test('appearance-only changes and general-proof redraws never count as fresh questions',()=>{
 for(const id of ['GE01','GE02','GE03','GE04','GE05']){const q=generateAngle(id,'appearance');assert.equal(q.exposureKey,angleExposureKey(id,{...q.model,rotation:(q.model.rotation+90)%360,reflected:!q.model.reflected}));}
 const pair=generateAngle('GE02','positions');assert.equal(pair.exposureKey,angleExposureKey(pair.id,{...pair.model,phiA:pair.model.phiA+1,phiB:pair.model.phiB+2}));
 const proofs=Array.from({length:30},(_,i)=>generateAngle('GE06','proof-shape-'+i));assert.equal(new Set(proofs.map(q=>q.exposureKey)).size,1);
 const session=createSession(['GE06'],'proof-exposure','check',1);avoidExposedExamples(session,[],recordedAngleExamples(['lesson:GE-L3:v1']));assert.equal(session.responses[0].priorExposure,true);
});
test('all three bilingual angle lessons retain fixed/generated exposure, full explanations and separate checks',()=>{
 assert.equal(angleLessons.length,3);
 for(const l of angleLessons){assert.equal(l.sections.length,3);assert.equal(angleLessonExamples(l).length,3);const recorded=recordedAngleExamples(['lesson:'+l.id+':v2']);assert.ok(recorded.length>=5);for(const q of angleLessonExamples(l))assert.ok(recorded.some(x=>x.exposureKey===q.exposureKey));for(const lang of ['en','zh']){assert.equal(l.goals[lang].length,3);assert.ok(l.readinessAnswer[lang]);const html=angleLessonView(l.id,lang);assert.match(html,/lesson-roadmap/);assert.match(html,/angle-lesson-check/);assert.match(html,/angle-geometry/);assert.doesNotMatch(html,/NaN|undefined/);}}
 assert.match(angleHub('en'),/wholly manual proof/);assert.match(angleHub('zh'),/全題人工評閱/);
});
test('geometry answer scores exclude the proof and preserve separate manual reasoning under edits',()=>{
 const s=createSession(angleFamilies.slice(0,6).map(f=>f.id),'angle-evidence','check',6);s.items.forEach((q,i)=>{answer(s,i,q.answer);if(q.manualReason){setReason(s,i,'I state the given premise and justify the angle relation.');s.responses[i].solution=true;selfReviewReason(s,i);}});
 const summary=evidenceSummary(s);assert.equal(summary.correct,5);assert.equal(summary.automaticTotal,5);assert.equal(summary.manualSubmitted,1);assert.equal(summary.selfReviewed,5);validateSession(s);
 setAnswerDraft(s,5,'A changed proof outline');assert.equal(s.responses[5].manualReview,null);assert.throws(()=>selfReviewReason(s,5));const bad=structuredClone(s);bad.items[3].model.phiB+=1;assert.throws(()=>validateSession(bad));
});
test('geometry versions and paper snapshots keep proof marks manual and student/key identities reproducible',async()=>{
 assert.throws(()=>generateAngle('GE99','x'));assert.throws(()=>generateAngle('GE01','x',2));assert.throws(()=>generateAngle('GE01','x'.repeat(81)));
 const spec=createPaper(angleFamilies.slice(0,6).map(f=>f.id),'angle-paper',6,'zh'),hash=await identity(spec);validatePaper(spec);const student=renderPaper(spec,hash,false),key=renderPaper(spec,hash,true);assert.equal((student.match(/class="paper-question"/g)||[]).length,6);assert.match(student,/angle-geometry/);assert.match(key,/人工評閱/);assert.doesNotMatch(student,/NaN|undefined|\[object Object\]/);assert.notEqual(hash,await identity({...spec,lang:'en'}));const bad=structuredClone(spec);bad.items[5].question.contract={type:'number',answer:'180'};assert.throws(()=>validatePaper(bad));
});

test('straight-angle deductions use the two stated half-turns and ignore a redraw',()=>{
 const modes=new Set();
 for(let i=0;i<400;i++){
  const q=generate('GE07','deduce-'+i),m=q.model,scene=geometryScene(m);
  const angle=Object.fromEntries(scene.arcs.map(s=>[s.label,s.end-s.start]));
  near(angle.p+angle.r,180);near(angle.r+angle.q,180);near(angle.q+angle.s,180);
  const expected=m.mode==='opposite'?'shared':'halves';
  assert.equal(q.answer,expected);
  assert.equal(mark(q.contract,expected).status,'correct');
  for(const o of q.options.filter(o=>o.id!==expected))assert.equal(mark(q.contract,o.id).status,'incorrect');
  modes.add(m.mode);
  assert.equal(q.exposureKey,angleExposureKey('GE07',{...m,tilt:m.tilt+4,rotation:120,reflected:!m.reflected}));
  assert.equal(new Set(q.options.map(o=>o.id)).size,4);
  assert.ok(q.manualReason&&q.reasonRubric.zh&&q.prompt.en);
 }
 assert.deepEqual([...modes].sort(),['opposite','turn']);
});
test('angle at a bend agrees with both actual transversals and the two parts of the constructed angle',()=>{
 const sizes=new Set();
 for(let i=0;i<400;i++){
  const q=generate('GE08','bend-'+i),m=q.model;
  const pupil=geometryScene(m),key=geometryScene(m,true);
  const [AP,BP]=pupil.segments.filter(s=>s.to[0]===0&&s.to[1]===0);
  const transform=p=>geometryTransform(p,m.rotation,m.reflected);
  const A=transform(AP.from),B=transform(BP.from),P=transform(AP.to);
  const ray=key.segments.find(s=>s.dashed);
  const R=transform(ray.to),U=transform([AP.from[0]+60,AP.from[1]]),V=transform([BP.from[0]+60,BP.from[1]]);
  near(vectorAngle(U,A,P),m.a);near(vectorAngle(P,B,V),m.b);
  near(vectorAngle(A,P,R),m.a);near(vectorAngle(R,P,B),m.b);
  const exact=vectorAngle(A,P,B);near(+q.answer,exact);
  assert.equal(mark(q.contract,String(Math.abs(m.a-m.b))).status,'incorrect');
  assert.equal(mark(q.contract,String(Math.round(exact))).status,'correct');
  assert.ok(q.manualReason);assert.equal(key.parallel.length,3);assert.equal(pupil.parallel.length,2);
  assert.ok(!pupil.segments.some(s=>s.dashed));
  sizes.add(+q.answer<90?'acute':+q.answer===90?'right':'obtuse');
  for(const lang of ['en','zh']){assert.match(diagram(q,lang,true),/stroke-dasharray/);assert.doesNotMatch(diagram(q,lang),/stroke-dasharray/);}
 }
 assert.equal(sizes.size,3);
});
test('triangle classification uses all three interior angles and works at the 89, 90 and 91 degree boundaries',()=>{
 const boundaries=new Set(),positions=new Set();
 for(let i=0;i<400;i++){
  const q=generate('GE09','reverse-triangle-'+i),m=q.model,t=geometryTriangle(m.B,m.C);
  const outer=Math.round(vectorAngle(t.A,t.C,t.D));
  const A=Math.round(vectorAngle(t.B,t.A,t.C)),B=outer-A,C=180-outer;
  assert.deepEqual([A,B,C],[m.A,m.B,m.C]);assert.equal(A+B+C,180);assert.ok(Math.min(A,B,C)>0);
  const largest=Math.max(A,B,C),type=largest<90?'acute':largest===90?'right':'obtuse';
  assert.equal(q.answer,type);assert.equal(mark(q.contract,type).status,'correct');
  for(const o of q.options.filter(o=>o.id!==type))assert.equal(mark(q.contract,o.id).status,'incorrect');
  assert.deepEqual(geometryScene(m).arcs.map(a=>a.label),[A+'°',outer+'°']);
  for(const arc of geometryScene(m,true).arcs)near(parseFloat(arc.label),arc.end-arc.start);
  if([89,90,91].includes(largest)){boundaries.add(largest);positions.add([A,B,C].indexOf(largest));}
  assert.ok(q.solution.zh.includes(B+'°')&&q.solution.en.includes(C+'°')&&q.manualReason);
 }
 assert.equal(boundaries.size,3);assert.equal(positions.size,3);
});
test('revised study records flag taught angle models without adding new material to earlier visits',()=>{
 for(const lesson of angleLessons){
  const first=recordedAngleExamples(['lesson:'+lesson.id+':v1']);
  const revised=recordedAngleExamples(['lesson:'+lesson.id+':v2']);
  for(const old of first)assert.ok(revised.some(q=>q.exposureKey===old.exposureKey));
  assert.ok(!first.some(q=>q.id===lesson.families[2]));
  assert.deepEqual(recordedAngleExamples(['lesson:'+lesson.id+':v1','lesson:'+lesson.id+':v2']),revised);
  assert.ok(revised.some(q=>q.id===lesson.families[2]));
  for(const lang of ['en','zh'])assert.match(angleLessonView(lesson.id,lang),/data-action="angle-lesson-paper"/);
 }
 const ids=angleFamilies.map(f=>f.id),s=createSession(ids,'angles-unit-19','check',ids.length);
 for(const [i,q] of s.items.entries())answer(s,i,q.answer);
 assert.equal(evidenceSummary(s).correct,8);assert.equal(evidenceSummary(s).automaticTotal,8);assert.equal(evidenceSummary(s).manualSubmitted,1);
 validateSession(s);
 for(const lang of ['en','zh']){
  const spec=createPaper(ids,'angles-review-19',ids.length,lang);validatePaper(spec);
  assert.deepEqual(spec.items.map(i=>i.question.id),ids);
  assert.ok(renderPaper(spec,'review',false).includes(lang==='en'?'explain your choice':'也須寫出理由'));
  assert.match(renderPaper(spec,'review',false),/data-angle-model="parallel-bend" data-angle-phase="pupil"/);
  assert.match(renderPaper(spec,'review',true),/data-angle-model="parallel-bend" data-angle-phase="worked"/);
 }
});
test('both original six-question geometry specifications keep their paper identities',async()=>{
 const hashes={en:'4d6c744ce6fa0f7602949a719a8f04ecc2f53a846a480c139ffbf8a30d56b327',zh:'4e7749745ac7cf48e92176f046d18d7ee71061256317ccd77d12d1a377a75290'};
 for(const [lang,expected] of Object.entries(hashes)){
  const spec=JSON.parse(readFileSync(new URL('../samples/angles/'+lang+'_Specification.json',import.meta.url),'utf8'));
  validatePaper(spec);assert.equal(await identity(spec),expected);
 }
});
