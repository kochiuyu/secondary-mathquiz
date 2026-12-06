import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generateCurriculum,validateSigned} from '../src/math/signed.mjs';
import {directedExposureKey} from '../src/math/signed-applications.mjs';
import {signedLessons,lessonExamples,recordedLessonExamples} from '../src/lessons/signed.mjs';
import {answer,createSession,evidenceSummary,setReason,validateSession} from '../src/app/session.mjs';
import {validatePaper,identity} from '../src/papers/paper.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {diagram} from '../src/renderers/math.mjs';
import {numberLineModel,signedNumberLine} from '../src/renderers/number-line.mjs';

function ratio(s){
 const [a,b='1']=String(s).split('/');
 return [Number(a),Number(b)];
}
function quarters(s){
 const [a,b]=ratio(s),scaled=4*a/b;
 assert.ok(Number.isInteger(scaled));return scaled;
}
test('1,200 placement, nested arithmetic and lift tasks agree with separate scale, rational and floor-count models',()=>{
 const ticks=new Set(),forms=new Set(),asks=new Set(),signs=new Set(),seen=new Set();
 for(let i=0;i<400;i++){
  for(const id of ['SN07','SN08','SN09']){
   const q=generateCurriculum(id,'review-'+i),m=q.model;
   assert.deepEqual(q,generateCurriculum(id,'review-'+i));assert.equal(markAnswer(q.contract,q.answer).status,'correct');
   assert.ok(q.prompt.en&&q.prompt.zh&&q.solution.en&&q.solution.zh);
   if(id==='SN07'){
    const positions=q.options.map((_,i)=>(i-4)/m.denominator);
    const idx=positions.indexOf(m.offset/m.denominator);
    assert.ok(idx>=0);assert.equal(q.answer,String.fromCharCode(65+idx));
    assert.equal(markAnswer(q.contract,String.fromCharCode(65+(idx+1)%9)).status,'incorrect');
    ticks.add(m.denominator+':'+idx);
    for(const lang of ['en','zh']){
     assert.doesNotMatch(diagram(q,lang),/data-sn-mark/);
     assert.match(diagram(q,lang,true),new RegExp('data-sn-mark="'+q.answer+'"'));
    }
   }else if(id==='SN08'){
    const a=quarters(m.a),c=quarters(m.c),d=quarters(m.d),b=m.b;
    const [top,bottom]=ratio(q.answer);assert.ok(c<0&&b!==0&&bottom>0);
    const [num,den]=m.form==='subtract-product'?[a-b*(c+d),4]:[a+c-d,4*b];
    assert.equal(top*den===bottom*num,true);
    assert.equal(markAnswer(q.contract,String(top+bottom)+'/'+bottom).status,'incorrect');
    assert.match(q.math,/\[.*\(.*[+−].*\).*\]/);forms.add(m.form);
    if(q.math.includes('.'))seen.add('decimal');if(q.math.includes('/'))seen.add('fraction');
    signs.add(Math.sign(top));
   }else{
    let floor=m.initial;
    for(const move of [m.first,m.second])for(let k=0;k<Math.abs(move);k++)floor+=Math.sign(move);
    const change=floor-m.initial,inverse=floor-m.second-m.first;
    assert.equal(Number(q.answer),{final:floor,change,initial:inverse}[m.asked]);
    assert.equal(q.manualReason,true);assert.ok(q.reasonRubric.en&&q.reasonRubric.zh);
    asks.add(m.asked);if(change===0)seen.add('returns');if(floor===0)seen.add('ground');
    if(m.initial*floor<0)seen.add('crosses-ground');
   }
  }
 }
 assert.equal(ticks.size,27);assert.deepEqual(forms,new Set(['subtract-product','divide-sum']));
 assert.deepEqual(signs,new Set([-1,0,1]));assert.deepEqual(asks,new Set(['change','initial','final']));
 assert.deepEqual(seen,new Set(['returns','crosses-ground','ground','decimal','fraction']));
});

test('a movement worksheet hides the unknown endpoint tick but retains its scale and worked value',()=>{
 const q=generateCurriculum('SN03','movement-proof');
 // A nonzero endpoint that is itself a tick, rather than between two ticks.
 q.diagram.values=['1'];q.diagram.bounds=[1,4];q.diagram.movement={start:1,delta:3};
 const m=numberLineModel(q),label=`<text x="${m.position(4)}" y="98">4</text>`;
 assert.ok(m.ticks.includes(4));assert.ok(!signedNumberLine(q,'en').includes(label));
 assert.ok(signedNumberLine(q,'en',true).includes(label));
 assert.match(signedNumberLine(q,'zh',true),/從 1 移至 4/);
});

test('alternate representations and questions about the same studied lift trip share exposure',()=>{
 const a={kind:'nested-directed',form:'subtract-product',a:'1/2',b:2,c:'-3/4',d:'1'};
 assert.equal(directedExposureKey('SN08',a),directedExposureKey('SN08',{...a,a:'0.5',c:'-0.75'}));
 const m={kind:'lift',initial:-1,first:4,second:-1,asked:'initial'};
 const seen=new Set(recordedLessonExamples(['lesson:SN-L4:v1']).map(x=>x.exposureKey));
 for(const asked of ['initial','change','final'])assert.ok(seen.has(directedExposureKey('SN09',{...m,asked})));
 for(const q of lessonExamples(signedLessons.at(-1)))assert.ok(seen.has(q.exposureKey));
 const bad=generateCurriculum('SN07','off-the-line');bad.model.offset=9;assert.throws(()=>validateSigned(bad),/position/);
});

test('retained six-question papers reopen, and a saved point and lift explanation survive the new route',async()=>{
 for(const lang of ['en','zh']){
  const old=JSON.parse(readFileSync(new URL('../samples/signed/'+lang+'_Specification.json',import.meta.url),'utf8'));
  const hash=await identity(old);validatePaper(old);assert.equal(await identity(old),hash);
  for(const {question:q} of old.items)assert.deepEqual(generateCurriculum(q.id,q.seed,q.version),q);
 }
 const session=createSession(['SN07','SN08','SN09'],'directed-methods','check',3);
 for(const [i,q] of session.items.entries()){
  if(q.manualReason)setReason(session,i,'Two moves\nI checked the starting floor');
  assert.equal(answer(session,i,q.answer).status,'correct');
 }
 assert.deepEqual(validateSession(structuredClone(session)),session);
 assert.equal(evidenceSummary(session).correct,3);assert.equal(evidenceSummary(session).manualPending,1);
});
