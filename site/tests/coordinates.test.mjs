import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generate} from '../src/math/registry.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {coordinateFamilies, coordinateFeedback} from '../src/math/coordinates.mjs';
import {coordinateLessons, coordinateLessonExamples, recordedCoordinateExamples, coordinateMirrorExample, coordinateMirrors, coordinateUnitTitle} from '../src/lessons/coordinates.mjs';
import {coordinateHub, coordinateLessonView} from '../src/app/coordinate-views.mjs';
import {coordinatePlotControl, coordinateDiagram} from '../src/renderers/coordinates.mjs';
import {answer, createSession, avoidExposedExamples, evidenceSummary, setReason, validateBackup} from '../src/app/session.mjs';
import {createPaper, validatePaper, questionSnapshotMatches, identity, localizedPaperTitle} from '../src/papers/paper.mjs';
import {renderPaper, printableDocument} from '../src/papers/render.mjs';

const ids=coordinateFamilies.map(f=>f.id);
const records=JSON.parse(readFileSync(new URL('../curriculum/catalogue.json',import.meta.url))).records;
const make=(id,n)=>generate(id,'coordinates-test-'+n);
const getPoint=q=>q.contract.point;

test('only the four S1 Unit 26 objectives enter the coordinate hub, lessons and practice',()=>{
  const s1=records.filter(r=>r.id.startsWith('JS-26-')&&r.suggested_route==='S1');
  assert.equal(s1.length,4);
  assert.deepEqual(new Set(coordinateFamilies.map(f=>f.objective)),new Set(s1.map(r=>r.id)));
  assert.ok(coordinateFamilies.every(f=>f.classification==='foundation' && s1.find(r=>r.id===f.objective).official_classification===f.classification));
  assert.deepEqual(coordinateLessons.flatMap(l=>l.families).sort(),ids);
  assert.equal(ids.length,11);
  assert.equal(coordinateLessons.length,6);
  assert.throws(()=>generate('RC01','test',2),/unavailable/);
  for(const lang of ['en','zh']){
    for(const l of coordinateLessons){
      assert.ok(coordinateHub(lang).includes(`href="#lesson/${l.id}"`));
      const view=coordinateLessonView(l,lang);
      assert.ok(view.includes(l.title[lang])&&view.includes(l.reveal[lang])&&view.includes('coordinates-paper'));
      assert.doesNotMatch(view,/undefined|NaN|\[object Object\]/);
      const examples=coordinateLessonExamples(l);
      if(['RC-L4','RC-L5','RC-L6'].includes(l.id))assert.deepEqual(examples.filter(q=>q.id===l.families[0]).map(q=>q.model.inverse),[false,true]);
    }
  }
});

test('ordered pairs preserve order and parse exact common English and Chinese input',()=>{
  const c={type:'ordered-pair',point:[-2,3]};
  for(const value of ['(-2, 3)','−2,3','（－２，３）','(-4/2, 3.00)','(-2.0,+3)','-2,6/2'])assert.equal(markAnswer(c,value,'zh').status,'correct',value);
  for(const value of ['(3,-2)','(-2,-3)','(2,3)'])assert.equal(markAnswer(c,value).status,'incorrect',value);
  for(const value of ['(-2,3','-2,3)','[-2,3]','(-2,3,0)','-2','(,3)','-2;3','(-2,3²)','(-2,₃)','(-2,3/0)','(x,3)','(-2,,3)']){
    const result=markAnswer(c,value,'zh');
    assert.equal(result.status,'invalid',value);
    assert.match(result.message,/逗號/);
  }
  assert.equal(markAnswer(c,'').status,'empty');
});

test('scaled points, lengths and polygon areas agree with independent grid and shoelace checks',()=>{
  const places=new Set(),ticks=new Set(),shapes=new Set(),axes=new Set(),distances=new Set(),fractional=new Set();
  for(let i=0;i<500;i++){
    for(const id of ['RC01','RC02']){
      const q=make(id,i),[x,y]=getPoint(q),tick=q.diagram.tick;
      assert.deepEqual([x,y],q.diagram.point);
      assert.ok([x/tick,y/tick].every(n=>Number.isInteger(n)&&Math.abs(n)<=5));
      assert.equal(markAnswer(q.contract,`(${x},${y})`).status,'correct');
      if(x!==y)assert.match(coordinateFeedback(q,`(${y},${x})`).en,/reverse order/);
      places.add(`${Math.sign(x)},${Math.sign(y)}`);ticks.add(tick);
      const html=coordinateDiagram(q.diagram,'en');
      assert.equal(html.includes('data-rc-label="P"'),id==='RC01');
      if(id==='RC01')assert.match(html,/From the origin,/);
    }
    const length=make('RC03',i),[a,b]=length.model.points;
    assert.ok((a[0]===b[0])!==(a[1]===b[1]));
    assert.equal(Number(length.answer),Math.hypot(b[0]-a[0],b[1]-a[1]));
    const j=length.model.vertical?1:0;
    axes.add(j);distances.add(Math.sign(a[j]*b[j]));
    assert.match(coordinateFeedback(length,'-'+length.answer).en,/positive/);
    for(const id of ['RC04','RC05']){
      const q=make(id,i),pts=q.model.points;
      const twice=pts.reduce((v,[x,y],j)=>{const [u,w]=pts[(j+1)%pts.length];return v+x*w-u*y;},0);
      assert.equal(Number(q.answer),Math.abs(twice)/2);
      assert.ok(pts.flat().every(v=>Number.isInteger(v)&&Math.abs(v)<=5));
      assert.equal(q.answerUnit.zh,'平方單位');
      shapes.add(q.model.shape);fractional.add(Number.isInteger(+q.answer));
      if(q.model.shape==='triangle')assert.match(coordinateFeedback(q,String(2*Number(q.answer))).zh,/長方形/);
    }
  }
  assert.equal(places.size,9);assert.equal(ticks.size,2);assert.equal(shapes.size,4);
  assert.equal(axes.size,2);assert.equal(distances.size,3);assert.equal(fractional.size,2);
});

test('both directions of all three transformations agree with independent geometric checks',()=>{
  const mirrors=new Set(),turns=new Set(),directions=new Set(),fixed=new Set(),reflections=new Set();
  for(let i=0;i<500;i++){
    for(const id of ['RC06','RC07','RC08']){
      const q=make(id,i),m=q.model,[x,y]=m.original,[u,v]=m.image;
      assert.deepEqual(getPoint(q),m.inverse?m.original:m.image);
      assert.equal(markAnswer(q.contract,q.answer).status,'correct');
      assert.ok([...m.original,...m.image].every(n=>Number.isInteger(n)&&Math.abs(n)<=5));
      directions.add(id+':'+m.inverse);
      if(id==='RC06')assert.deepEqual([u-x,v-y],m.delta);
      if(id==='RC07'){
        const {axis,k}=m.mirror, horizontal=axis==='y';
        assert.equal(horizontal?x:y,horizontal?u:v);
        assert.equal(horizontal?(y+v)/2:(x+u)/2,k);
        mirrors.add(axis);reflections.add(Math.sign(k));fixed.add(x===u&&y===v);
      }
      if(id==='RC08'){
        const angle=m.turns*Math.PI/2;
        assert.ok(Math.abs(u-(x*Math.cos(angle)-y*Math.sin(angle)))<1e-9);
        assert.ok(Math.abs(v-(x*Math.sin(angle)+y*Math.cos(angle)))<1e-9);
        assert.equal(x*x+y*y,u*u+v*v);turns.add(m.turns);
      }
      const student=coordinateDiagram(q.diagram,'en'), key=coordinateDiagram(q.diagram,'zh',true);
      assert.equal((student.match(/data-rc-label=/g)||[]).length,1);
      assert.ok(student.includes(`data-rc-label="${m.inverse?'P′':'P'}"`));
      assert.equal((key.match(/data-rc-label=/g)||[]).length,x===u&&y===v?1:2);
    }
  }
  assert.equal(directions.size,6);assert.equal(mirrors.size,2);assert.equal(reflections.size,3);assert.equal(fixed.size,2);
  assert.deepEqual([...turns].sort((a,b)=>a-b),[-5,-4,-3,-2,-1,1,2,3,4,5]);
});

test('a plotted answer, lesson exposure, manual reasons and bilingual papers survive reopening',()=>{
  const studied=coordinateLessons.map(l=>'lesson:'+l.id+':v1'),exposed=recordedCoordinateExamples(studied);
  const session=avoidExposedExamples(createSession(ids,'coordinate-check','check',ids.length),[],exposed);
  for(const [i,q] of session.items.entries()){
    assert.equal(session.responses[i].priorExposure,false);
    assert.ok(!exposed.some(v=>v.exposureKey===q.exposureKey));
    assert.ok(questionSnapshotMatches(q));
    if(q.id==='RC02'){
      assert.match(coordinatePlotControl(q,'','en'),/data-rc-selection visibility="hidden"/);
      assert.match(coordinatePlotControl(q,q.answer,'zh'),/已標示 P/);
      assert.doesNotMatch(coordinatePlotControl(q,'"><img src=x>','en'),/<img/);
    }
    assert.equal(answer(session,i,q.answer).status,'correct');
    setReason(session,i,'I counted grid intervals.');
  }
  const summary=evidenceSummary(session);assert.equal(summary.independentCorrect,11);assert.equal(summary.manualPending,11);
  const backup={schema:1,kind:'secondary-mathquiz-progress',profile:{name:'Grid',studied,sessions:[session]}};
  assert.deepEqual(validateBackup(JSON.parse(JSON.stringify(backup))),backup.profile);
  for(const lang of ['en','zh']){
    const spec=createPaper(ids,'coordinate-sheet',ids.length,lang);
    assert.deepEqual(validatePaper(JSON.parse(JSON.stringify(spec))),spec);
    const student=renderPaper(spec,'1234567890abcdef'),key=renderPaper(spec,'1234567890abcdef',true);
    assert.equal((student.match(/data-phase="question"/g)||[]).length,11);
    assert.equal((key.match(/data-phase="worked"/g)||[]).length,11);
    assert.equal((key.match(/class="solution"/g)||[]).length,11);
    for(const {question:q} of spec.items){assert.ok(key.includes(q.solution[lang]));assert.ok(!student.includes(q.solution[lang]));}
    assert.doesNotMatch(student,/class="solution"|rc-plot-buttons|data-rc-selection/);
    assert.match(printableDocument(spec,'1234567890abcdef',true),/coordinate-plane/);
  }
});

const labelNames = html => [...html.matchAll(/data-rc-label="([^"]+)"/g)].map(m=>m[1]);
const distance = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]);

test('missing endpoints keep one coordinate fixed and distinguish a distance from a direction',()=>{
  const scales=new Set(), directions=new Set(), signs=new Set();
  for(let i=0;i<500;i++){
    const q=make('RC09',i),{a,b,tick,vertical}=q.model,axis=vertical?1:0;
    const difference=b[axis]-a[axis],direction=vertical?(difference>0?'above':'below'):(difference>0?'to the right of':'to the left of');
    assert.equal(b[1-axis],a[1-axis]);
    assert.ok([...a,...b].every(n=>Number.isInteger(n/tick) && Math.abs(n/tick)<=4));
    assert.equal(distance(a,b),q.model.distance);
    assert.ok(Math.abs(difference/tick)>=2);
    assert.ok(q.prompt.en.includes(q.model.distance+' ') && q.prompt.en.includes(direction+' A'));
    assert.deepEqual(q.contract.point,b);
    assert.equal(markAnswer(q.contract,q.answer).status,'correct');
    const opposite=a.map((n,j)=>2*n-b[j]);
    assert.equal(markAnswer(q.contract,opposite.join(',')).status,'incorrect');
    assert.match(coordinateFeedback(q,opposite.join(',')).en,/other side/);
    assert.deepEqual(labelNames(coordinateDiagram(q.diagram)),['A']);
    assert.deepEqual(labelNames(coordinateDiagram(q.diagram,'zh',true)),['A','B']);
    scales.add(tick);directions.add(direction);signs.add(Math.sign(a[axis]*b[axis]));
  }
  assert.deepEqual([...scales].sort(),[0.5,1,2]);assert.equal(directions.size,4);assert.equal(signs.size,3);
  const q=generate('RC09','coordinates-26-187:8');
  assert.equal(q.diagram.tick,0.5);assert.deepEqual(q.contract.point,[2,-1.5]);
  for(const lang of ['en','zh']){
    const html=coordinatePlotControl(q,q.answer,lang);
    assert.ok(html.includes('value="(2, -1.5)"') && html.includes(lang==='zh'?'已標示 B':'B plotted at'));
    assert.match(coordinatePlotControl(q,'(1.25, 0)',lang),/data-rc-selection visibility="hidden"/);
  }
});

test('the enclosing rectangle partitions exactly into the sloping garden and three right triangles',()=>{
  const area=(a,b,c)=>Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2;
  const orientations=new Set(),fractions=new Set();
  for(let i=0;i<500;i++){
    const q=make('RC10',i),[a,b,c]=q.model.points,[k,l,m]=q.model.corners;
    for(const [p,r] of [[a,b],[b,c],[c,a]])assert.ok(p[0]!==r[0] && p[1]!==r[1]);
    assert.ok([...q.model.points,...q.model.corners].flat().every(n=>Math.abs(n)<=4));
    const box=distance(a,k)*distance(a,m);
    const pieces=[[a,k,b],[b,l,c],[c,m,a]].map(([p,v,r])=>{
      const dot=(p[0]-v[0])*(r[0]-v[0])+(p[1]-v[1])*(r[1]-v[1]);
      assert.ok(dot===0);
      return area(p,v,r);
    });
    assert.equal(Number(q.answer),area(a,b,c));assert.equal(Number(q.answer)+pieces.reduce((x,y)=>x+y),box);
    assert.equal(markAnswer(q.contract,String(area(a,b,c))).status,'correct');
    assert.match(coordinateFeedback(q,String(box)).en,/enclosing rectangle/);
    assert.match(q.solution.zh,/AKB.*BLC.*CMA/);
    assert.deepEqual(labelNames(coordinateDiagram(q.diagram)),['A','B','C']);
    assert.deepEqual(labelNames(coordinateDiagram(q.diagram,'zh',true)),['A','B','C','K','L','M']);
    orientations.add([Math.sign(l[0]-a[0]),Math.sign(l[1]-a[1]),k[0]===a[0]].join());fractions.add(Number(q.answer)%1);
  }
  assert.equal(orientations.size,8);assert.equal(fractions.size,2);
});

test('a reference pair determines the same translation for B in either question direction',()=>{
  const variants=new Set();
  for(let i=0;i<500;i++){
    const q=make('RC11',i),m=q.model;
    const delta=m.referenceImage.map((n,j)=>n-m.reference[j]);
    assert.deepEqual(m.image.map((n,j)=>n-m.original[j]),delta);
    const given=m.inverse?m.image:m.original;
    const expected=given.map((n,j)=>n+(m.inverse?-1:1)*delta[j]);
    assert.deepEqual(q.contract.point,expected);
    assert.equal(markAnswer(q.contract,expected.join(',')).status,'correct');
    assert.match(coordinateFeedback(q,given.map((n,j)=>2*n-expected[j]).join(',')).zh,/方向相反/);
    assert.equal(new Set([m.reference,m.referenceImage,m.original,m.image].map(p=>p.join())).size,4);
    assert.ok([m.reference,m.referenceImage,m.original,m.image].flat().every(n=>Math.abs(n)<=4));
    const pupil=coordinateDiagram(q.diagram),key=coordinateDiagram(q.diagram,'zh',true);
    assert.deepEqual(labelNames(pupil),['A','A′',m.inverse?'B′':'B']);assert.deepEqual(labelNames(key),['A','A′','B','B′']);
    assert.equal((pupil.match(/class="rc-arrow"/g)||[]).length,1);assert.equal((key.match(/class="rc-arrow"/g)||[]).length,2);
    variants.add([m.inverse,delta[0]===0?'vertical':delta[1]===0?'horizontal':'diagonal'].join());
  }
  assert.equal(variants.size,6);
});

test('saved eight-family worksheets keep their identities and old visits only expose original examples',async()=>{
  const hashes={en:'7f87172481295b93c11fd3a0250e240a025538d21695ba98c769a19b3e759955',zh:'91c98d739c924d81a54d649191de8570ec7bd3ed7ce39a7978d639c3ae81c5af'};
  for(const lang of ['en','zh']){
    const paper=createPaper(ids.slice(0,8),'coordinate-sheet',8,lang);
    assert.equal(await identity(validatePaper(paper)),hashes[lang]);
  }
  for(const lesson of coordinateLessons){
    const visit='lesson:'+lesson.id+':v';
    const old=recordedCoordinateExamples([visit+'1']),current=recordedCoordinateExamples([visit+(lesson.studyVersion||1)]);
    assert.ok(old.every(q=>!['RC09','RC10','RC11'].includes(q.id)));
    for(const q of old)assert.ok(current.some(v=>v.exposureKey===q.exposureKey));
    for(const q of coordinateLessonExamples(lesson))assert.ok(current.some(v=>v.exposureKey===q.exposureKey));
  }
  const mirrorKeys=recordedCoordinateExamples(['lesson:RC-L5:v2']).map(q=>q.exposureKey);
  for(const k of coordinateMirrors){
    const q=coordinateMirrorExample(k),[x,y]=q.diagram.image;
    assert.equal((x+q.diagram.original[0])/2,k);assert.equal(y,1);
    assert.ok(mirrorKeys.includes(q.exposureKey));
  }
  assert.throws(()=>coordinateMirrorExample(3),/mirror line/);
});

test('bilingual coordinate paper titles follow the lesson and preserve teacher edits',()=>{
  const titles=[coordinateUnitTitle,...coordinateLessons.map(l=>l.title)];
  for(const {families:subset,title} of [...coordinateLessons,{families:ids,title:coordinateUnitTitle}]){
    const p=createPaper(subset,'lesson-paper',subset.length,'en');p.title=title.en;
    assert.equal(localizedPaperTitle(p,'zh','RC',titles),title.zh);
    assert.deepEqual(p.items.map(i=>i.question.id),subset);
    p.title='Class 1A';assert.equal(localizedPaperTitle(p,'zh','RC',titles),'Class 1A');
  }
});
