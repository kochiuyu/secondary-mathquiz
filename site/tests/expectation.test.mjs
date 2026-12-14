import test from 'node:test';
import assert from 'node:assert/strict';
import {generate} from '../src/math/registry.mjs';
import {expectationFamilies} from '../src/math/expectation.mjs';
import {expectationLessons,expectationExamples,recordedExpectationExamples} from '../src/lessons/expectation.mjs';
import {expectationActivityResult,expectationHub} from '../src/app/expectation-views.mjs';
import {expectationDiagram} from '../src/renderers/expectation.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {createPaper,validatePaper} from '../src/papers/paper.mjs';

test('Matched English and Traditional Chinese worksheets avoid all lesson examples',()=>{
 const seen=new Set(expectationLessons.flatMap(expectationExamples).map(q=>q.exposureKey));
 for(const [i,l] of expectationLessons.entries()){
  const papers=['en','zh'].map(lang=>{
   const spec=createPaper(l.families,'s3-31-'+(i+1),4,lang);
   validatePaper(spec);
   return spec.items.map(item=>item.question.exposureKey);
  });
  assert.deepEqual(...papers);
  assert.ok(papers[0].every(key=>!seen.has(key)));
 }
});

test('Each probability objective has four non-foundation tasks and a bilingual explorer',()=>{
 assert.deepEqual(expectationLessons.flatMap(l=>l.families),expectationFamilies.map(f=>f.id));
 for(const [i,l] of expectationLessons.entries()){
  assert.deepEqual(expectationExamples(l),recordedExpectationExamples(['lesson:'+l.id+':v1']));
  for(const q of expectationExamples(l)){
   assert.equal(q.classification,'non-foundation');
   assert.equal(q.objective,'JS-31-'+(5+i));
  }
  for(const lang of ['en','zh']){
   assert.match(expectationHub(lang),/non-foundation/);
   for(const v of [0,1,2]){
    const html=expectationActivityResult(l.id,v,lang);
    assert.ok(html.includes(' = '+(i===0?2*(v+1):1-v)));
   }
  }
 }
});
test('Enumerate cards independently and verify scores, costs and marking in both languages',()=>{
 const decisions=new Set();
 for(const f of expectationFamilies)for(let n=0;n<150;n++){
  const q=generate(f.id,'cards-'+n);
  assert.deepEqual(q,generate(f.id,'cards-'+n));
  const {kind:k,values:v,cost,rounds}=q.model;
  assert.equal(v.length,4);
  const mean=v.reduce((s,x)=>s+x/4,0),net=v.reduce((s,x)=>s+(x-cost)/4,0);
  if(k===4)assert.ok(!v.includes(mean));
  if(k===8){assert.ok(net<0);decisions.add(Math.max(...v)>cost);}
  for(const lang of ['en','zh']){
   for(const part of ['prompt','hint','solution','reasonRubric'])assert.ok(q[part][lang].length>3);
   if(k===4||k===8){
    assert.equal(markAnswer(q.contract,'1',lang).status,'manual');
    assert.ok(q.solution[lang].includes(String(k===4?mean:net)));
    if(k===8)assert.ok(q.solution[lang].includes(lang==='en'?(v[3]>cost?'Yes,':'No,'):(v[3]>cost?'有可能':'不可能')));
   }else{
    const answer=k===3?4*mean-v[2]:k===5?net:k===7?mean*rounds:mean;
    assert.equal(markAnswer(q.contract,String(answer),lang).status,'correct');
    assert.notEqual(markAnswer(q.contract,String(answer+1),lang).status,'correct');
    if(k===5)assert.ok(answer<0);
   }
   if(k===3){
    assert.match(expectationDiagram(q,lang,false),/>x</);
    assert.doesNotMatch(expectationDiagram(q,lang,true),/>x</);
   }
  }
 }
 assert.equal(decisions.size,2);
});
