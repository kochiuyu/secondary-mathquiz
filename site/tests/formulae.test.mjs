import test from 'node:test';
import assert from 'node:assert/strict';
import {generate} from '../src/math/registry.mjs';
import {formulaeFamilies} from '../src/math/formulae.mjs';
import {formulaeLessons,formulaeExamples,recordedFormulaeExamples} from '../src/lessons/formulae.mjs';
import {formulaeActivityResult,formulaeHub} from '../src/app/formulae-views.mjs';
import {formulaeDiagram} from '../src/renderers/formulae.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {createPaper,validatePaper} from '../src/papers/paper.mjs';

test('Matched English and Traditional Chinese worksheets avoid all lesson examples',()=>{
 const seen=new Set(formulaeLessons.flatMap(formulaeExamples).map(q=>q.exposureKey));
 for(const [i,l] of formulaeLessons.entries()){
  const papers=['en','zh'].map(lang=>{
   const spec=createPaper(l.families,'s3-13-'+(i+1),4,lang);
   validatePaper(spec);
   return spec.items.map(item=>item.question.exposureKey);
  });
  assert.deepEqual(...papers);
  assert.ok(papers[0].every(key=>!seen.has(key)));
 }
});

test('All three Foundation skills have bilingual examples and working interactive models',()=>{
 assert.deepEqual(formulaeLessons.flatMap(l=>l.families),formulaeFamilies.map(f=>f.id));
 for(const [i,l] of formulaeLessons.entries()){
  assert.deepEqual(formulaeExamples(l),recordedFormulaeExamples(['lesson:'+l.id+':v1']));
  for(const q of formulaeExamples(l)){
   assert.equal(q.classification,'foundation');
   assert.equal(q.objective,'JS-13-'+(1+i));
  }
  for(const lang of ['en','zh']){
   assert.match(formulaeHub(lang),/formulae-paper/);
   const results=[0,1,2].map(v=>formulaeActivityResult(l.id,v,lang));
   assert.equal(new Set(results).size,3);
   assert.match(results[1],i===0?/undefined|沒有定義/:i===1?/32 °F/:/No solution|無解/);
  }
 }
});
const fmNumbers=s=>s.match(/-?\d+(?:\.\d+)?/g).map(Number);
test('Check fraction identities on their domains and keep cancelled exclusions',()=>{
 for(const id of ['FM01','FM02','FM03','FM04'])for(let j=0;j<100;j++){
  const q=generate(id,'fraction'+j),{kind:k,given,result}=q.model;
  const ns=fmNumbers(given),a=ns[k===1?2:k===2?2:1],b=ns[0];
  assert.ok(q.solution.en.includes('−'+a));
  assert.match(q.solution.en,/≠ 0|x = 0/);
  for(const x of [-15,-1,1,4]){
   const y=x+a;
   const original=[null,(b*x+ns[1])/(x*y),b/x+1/y-ns[3]/x,b/y*(y/x),b/y/(x/y)][k];
   const simplified=k===2?(2*x+a)/(x*y):b/x;
   assert.ok(Math.abs(original-simplified)<1e-9);
   assert.equal(result,k===2?'(2x + '+a+') / [x(x + '+a+')]':b+' / x');
  }
  if(k===1)assert.equal(q.answer,String(b));
 }
});
test('Recompute all numerical values and check written and choice marking',()=>{
 for(const f of formulaeFamilies)for(let j=0;j<100;j++){
  const q=generate(f.id,'case'+j),{kind:k,given,result}=q.model;
  assert.deepEqual(q,generate(f.id,'case'+j));
  for(const lang of ['en','zh']){
   assert.ok(formulaeDiagram(q,lang,true).includes('>'+result+'<'));
   for(const prop of ['solution','prompt','hint','reasonRubric'])assert.ok(q[prop][lang].length>3);
   if(q.options){
    assert.equal(new Set(q.options.map(o=>o.label[lang])).size,3);
    for(const o of q.options)assert.equal(markAnswer(q.contract,o.id,lang).status==='correct',o.label[lang]===result);
   }else if(q.contract.type==='manual')assert.equal(markAnswer(q.contract,'1',lang).status,'manual');
   else{
    const [x,y,z]=fmNumbers(k===1?given:q.prompt.en);
    const expected=({1:parseInt(given.slice(1),10),5:x/y,6:x*1.8+32,7:y/x,8:(z-x)/y})[k];
    assert.equal(Number(q.answer),expected);
    assert.equal(markAnswer(q.contract,String(expected),lang).status,'correct');
    assert.notEqual(markAnswer(q.contract,String(expected+1),lang).status,'correct');
   }
  }
 }
});
test('Substitute into each rearranged equation and check exceptional coefficients',()=>{
 for(const id of ['FM09','FM10','FM11','FM12'])for(let j=0;j<100;j++){
  const q=generate(id,'back'+j),{kind:k,given,result}=q.model;
  const [a,b]=fmNumbers(given);
  if(k===9)assert.equal(result,'n = (T − '+b+') / '+a);
  if(k===10)assert.equal(result,'y = 2A / '+a+' − x');
  if(k===11){
   assert.equal(result,'x = (P − '+b+') / ('+a+' + b)');
   assert.ok(q.solution.en.includes('b ≠ −'+a));
  }
  if(k===12){
   assert.equal(result,'t = '+a+' / R − '+b);
   assert.ok(q.solution.en.includes('t ≠ −'+b)&&q.solution.en.includes('R ≠ 0'));
  }
  for(const n of [1,5,12]){
   const recovered=k===9?(a*n+b-b)/a:k===10?2*(a*(4+n)/2)/a-4:k===11?(a*n+3*n+b-b)/(a+3):a/(a/(n+b))-b;
   assert.ok(Math.abs(recovered-n)<1e-9);
  }
 }
});
