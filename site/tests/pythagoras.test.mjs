import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generate,families} from '../src/math/registry.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {pythagorasFamilies,pyTriple} from '../src/math/pythagoras.mjs';
import {pythagorasLessons,pythagorasExamples,recordedPythagorasExamples,pythagorasPaperTitles} from '../src/lessons/pythagoras.mjs';
import {pyDissection,pythagorasDiagram,pyTriangle} from '../src/renderers/pythagoras.mjs';
import {pythagorasHub,pyActivityResult,pythagorasLessonView} from '../src/app/pythagoras-views.mjs';
import {buildSkillMap} from '../src/app/skill-map.mjs';
import {createSession,answer,evidenceSummary,avoidExposedExamples} from '../src/app/session.mjs';
import {createPaper,identity,validatePaper} from '../src/papers/paper.mjs';
import {printableDocument} from '../src/papers/render.mjs';

const catalogue=JSON.parse(readFileSync(new URL('../curriculum/catalogue.json',import.meta.url))).records;
const sample=(id,n=160)=>Array.from({length:n},(_,i)=>generate(id,'py-test-'+i));
const close=(x,y,eps=.00001)=>assert.ok(Math.abs(x-y)<eps,`${x} differs from ${y}`);
const distance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
const polygons=svg=>[...svg.matchAll(/<polygon points="([^"]+)"/g)].map(m=>m[1].split(' ').map(p=>p.split(',').map(Number)));
function squareArea(points){
  assert.equal(points.length,4);
  const side=distance(points[0],points[1]);
  for(let i=0;i<4;i++){
    close(distance(points[i],points[(i+1)%4]),side,.003);
    close(distance(points[i],points[(i+2)%4]),side*Math.SQRT2,.004);
  }
  return side*side;
}
test('Unit 25 honours the four S2 objectives, prerequisites, language routes and optional scope',()=>{
  const unit={unit:25,key:'js-25',year:'S2',title:{en:'Pythagoras’ theorem',zh:'畢氏定理'},lessons:pythagorasLessons};
  const map=buildSkillMap(catalogue,[unit],families);
  assert.equal(map.skills.size,4);
  assert.deepEqual(pythagorasLessons.flatMap(l=>l.families),pythagorasFamilies.map(f=>f.id));
  assert.equal(pythagorasFamilies.filter(f=>f.classification==='foundation').length,9);
  for(const [i,l] of pythagorasLessons.entries()){
    const skill=map.skills.get('JS-25-'+(i+1));
    assert.deepEqual(skill.before,['JS-1-2','JS-19-5']);
    assert.deepEqual(skill.lessons,[l]);
    assert.equal(l.classification,skill.record.official_classification);
    assert.ok(skill.families.every(f=>f.classification===l.classification));
    assert.deepEqual(pythagorasExamples(l),recordedPythagorasExamples(['lesson:'+l.id+':v1']));
    for(const lang of ['en','zh']){
      const hub=pythagorasHub(lang),html=pythagorasLessonView(l,lang);
      assert.ok(hub.includes('href="#year/S2"')&&hub.includes('data-scope="enrichment"'));
      assert.ok(html.includes(l.title[lang])&&html.includes('id="py-output"'));
      for(const action of ['practice','check','paper'])assert.ok(html.includes('data-action="pythagoras-'+action+'" data-lesson="'+l.id+'"'));
      assert.doesNotMatch(html,/NaN|undefined|Infinity/);
    }
  }
  assert.throws(()=>generate('PY01','x',2),/unavailable/);
  assert.throws(()=>generate('PY01','x'.repeat(81)),/unavailable/);
  assert.equal(pyActivityResult('PY-L1',100,'en'),'');
});
test('the side opposite the right angle stays correct through every rotation, label order and option shuffle',()=>{
  const variants=new Set();
  for(const q of sample('PY01',500)){
    const {turn,vertices}=q.model,[a,b,c]=vertices;
    variants.add(turn+vertices);
    const [[A,B,C]]=polygons(pythagorasDiagram(q,'en'));
    close(distance(A,B)**2+distance(B,C)**2,distance(A,C)**2);
    assert.ok(q.prompt.en.includes('∠'+b+' = 90°'));
    assert.equal(q.answer,a+c);
    assert.equal(q.options.find(o=>o.id===q.answer).label.en,`${a}${b}² + ${b}${c}² = ${a}${c}²`);
    assert.equal(new Set(q.options.map(o=>o.id)).size,4);
    for(const o of q.options)assert.equal(markAnswer(q.contract,o.id).status,o.id===q.answer?'correct':'incorrect');
  }
  assert.equal(variants.size,48);
});
test('the three outward squares have proportional areas and the unknown can be on any of the three sides',()=>{
  const seen=new Set();
  for(const q of sample('PY02')){
    const {missing,areas}=q.model;
    const actual=polygons(pythagorasDiagram(q,'en')).map(squareArea);
    seen.add(missing);
    close(actual[2],actual[0]+actual[1],.5);
    close(actual[0]/actual[1],areas[0]/areas[1],.0001);
    assert.equal(+q.answer,areas[missing]);assert.equal(areas[2],areas[0]+areas[1]);
    assert.equal(q.answerUnit.en,'cm²');assert.equal(q.answerUnit.zh,'cm²');
  }
  assert.deepEqual(seen,new Set([0,1,2]));
});
test('rearrangement uses equal outer squares, square gaps and four half-rectangles of equal area for every leg setting',()=>{
  for(let a=2;a<=7;a++){
    const [outer,centre,other,first,second]=polygons(pyDissection('abc','en',true,a,5)).map(squareArea);
    close(outer,other);close(centre,first+second,.4);
    close(outer-centre,4*(142/(a+5))**2*a*5/2,.4);
    assert.ok(pyActivityResult('PY-L1',a,'zh').includes(`${a*a} + 25 = ${a*a+25}`));
  }
  for(const q of sample('PY03')){
    const [a,b,c]=q.model.letters;
    for(const lang of ['en','zh']){
      assert.ok(q.solution[lang].includes(`${a}² + ${b}² = ${c}²`));
      assert.ok(q.solution[lang].includes('180° − 90° = 90°'));
    }
  }
});
test('converse problems are real triangles with the correct angle, exact comparison and no premature right-angle marks',()=>{
  const answers=new Set();
  for(const id of ['PY04','PY05','PY09']){
    for(const q of sample(id,280)){
      const m=q.model,{a,b}=m,c=id==='PY09'?m.d/100:m.c;
      assert.ok(a+b>c&&c>b&&b>a);
      const [A,B,C]=pyTriangle(a,b,c);
      close(distance(A,B)/distance(A,C),a/c);close(distance(B,C)/distance(A,C),b/c);
      const right=(100*a)**2+(100*b)**2===Math.round(c*100)**2;
      assert.equal(q.answer,id==='PY04'?(right?m.vertices[1]:'none'):id==='PY05'?(right?'exact':'miss'):(right?'yes':'no'));
      if(id==='PY05')assert.equal(a*a+b*b,Math.round(c)**2);
      if(id==='PY04'){
        const lengths=Object.fromEntries([...q.prompt.en.matchAll(/([ABC]{2}) = (\d+) cm/g)].map(([,side,n])=>[side,+n]));
        const [u,v,w]=m.vertices,key=(i,j)=>[i,j].sort().join('');
        assert.deepEqual([lengths[key(u,v)],lengths[key(v,w)],lengths[key(u,w)]],[a,b,c]);
      }
      for(const lang of ['en','zh']){
        assert.ok(!pythagorasDiagram(q,lang).includes('py-right'));
        assert.equal(pythagorasDiagram(q,lang,true).includes('py-right'),right);
      }
      answers.add(q.answer);
    }
  }
  assert.deepEqual(answers,new Set(['A','B','C','none','miss','exact','yes','no']));
});
test('application answers agree with independent distances and retain length units',()=>{
  for(const id of ['PY06','PY07','PY08'])for(const q of sample(id)){
    const m=q.model,x=Number(q.answer);
    assert.ok(Number.isSafeInteger(x)&&x>0);
    if(id==='PY06'){
      const [metres,cm]=[...q.prompt.en.matchAll(/(\d+) (?:cm|m) /g)].map(match=>Number(match[1]));
      close(metres+cm/100-Math.hypot(metres,cm/100),x);
    }else if(id==='PY07'){
      close(Math.hypot(x,m.a),m.c);assert.ok(x<m.c);
    }else{
      assert.equal(m.ab**2-m.bd**2,x**2-m.dc**2);
      assert.ok(x>m.dc&&m.ab>m.bd);
      const figure=pythagorasDiagram(q,'zh');
      assert.equal((figure.match(/stroke="none" fill=/g)||[]).length,2,'Triangle fills must leave the dashed height visible.');
      assert.equal((figure.match(/stroke-dasharray/g)||[]).length,1);
      const [[A,B,D],[A1,D1,C]]=polygons(figure);
      assert.deepEqual(A,A1);assert.deepEqual(D,D1);
      close(distance(A,B)/distance(A,C),m.ab/x,.0001);
      close(distance(B,D)/distance(D,C),m.bd/m.dc,.0001);
    }
    assert.equal(q.answerUnit.zh,id==='PY06'?'m':'cm');
    assert.equal(markAnswer(q.contract,'-'+q.answer).status,'incorrect');
    assert.equal(markAnswer(q.contract,q.answer).status,'correct');
  }
});
test('scaled, generated and consecutive triples are positive integral solutions',()=>{
  const odds=new Set();
  for(const q of sample('PY10')){
    const {a,b,c,k}=q.model;
    assert.equal(k*b,+q.answer);assert.equal((k*a)**2+(+q.answer)**2,(k*c)**2);
  }
  for(const q of sample('PY11')){
    const {m,n}=q.model;
    assert.ok(m>n&&n>0);
    assert.equal(m*m+n*n,+q.answer);
    assert.equal((m*m-n*n)**2+(2*m*n)**2,(+q.answer)**2);
  }
  for(let m=2;m<=24;m++)for(let n=1;n<m;n++){
    const [a,b,c]=pyTriple(m,n);
    assert.ok([a,b,c].every(x=>Number.isInteger(x)&&x>0));
    assert.equal(a*a+b*b,c*c);
  }
  for(const q of sample('PY12')){
    const a=q.model.a;odds.add(a);
    let b=1;while(b*b+a*a>(b+1)**2)b++;
    assert.equal(a*a+b*b,(b+1)**2);
    for(const lang of ['en','zh'])assert.ok(q.solution[lang].includes(`(${a}, ${b}, ${b+1})`));
  }
  assert.deepEqual(odds,new Set([7,9,11,13,15,17]));
});
test('only objective responses get automatic credit and viewed examples are avoided',()=>{
  const ids=pythagorasFamilies.map(f=>f.id),s=createSession(ids,'py-answers','check',12);
  const seen=pythagorasLessons.flatMap(pythagorasExamples);
  avoidExposedExamples(s,[],seen);
  for(const [i,q] of s.items.entries()){
    assert.ok(!seen.some(old=>old.exposureKey===q.exposureKey));
    answer(s,i,q.answer||'Written reasoning on my paper');
    assert.equal(s.responses[i].attempts[0].status,['PY03','PY12'].includes(q.id)?'manual':'correct');
  }
  const summary=evidenceSummary(s);
  assert.equal(summary.manualSubmitted,2);assert.equal(summary.automaticTotal,10);
});
test('the two A4 editions reconstruct identical questions, with separate teacher guidance and no answers on pupil sheets',async()=>{
  for(const [scope,title] of Object.entries(pythagorasPaperTitles)){
    const ids=pythagorasFamilies.filter(f=>f.classification===scope).map(f=>f.id);
    let prior;
    for(const lang of ['en','zh']){
      const spec=createPaper(ids,'py-print',ids.length,lang);
      spec.title=title[lang];
      assert.deepEqual(validatePaper(structuredClone(spec)),spec);
      if(prior)assert.deepEqual(spec.items,prior);prior=spec.items;
      const hash=await identity(spec),pupil=printableDocument(spec,hash,false),key=printableDocument(spec,hash,true);
      for(const {question:q} of spec.items){
        assert.ok(key.includes(q.solution[lang])&&key.includes(q.reasonRubric[lang]));
        assert.ok(!pupil.includes(q.solution[lang])&&!pupil.includes(q.reasonRubric[lang]));
      }
      assert.equal((key.match(/class="solution"/g)||[]).length,ids.length);
      assert.equal((pupil.match(/class="paper-work"/g)||[]).length,spec.items.reduce((n,it)=>n+it.lines,0));
      assert.doesNotMatch(pupil,/NaN|undefined|Infinity/);
    }
  }
});
