import test from 'node:test';
import assert from 'node:assert/strict';
import {generatePolynomials,polynomialsFamilies,polynomialsFeedback} from '../src/math/polynomials.mjs';
import {polynomialsLessons,polynomialsExamples,recordedPolynomialsExamples} from '../src/lessons/polynomials.mjs';
import {polynomialsDiagram} from '../src/renderers/polynomials.mjs';
import {polynomialsActivityResult} from '../src/app/polynomials-views.mjs';
import {generate} from '../src/math/registry.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {createPaper,validatePaper} from '../src/papers/paper.mjs';
import {paginate} from '../src/papers/render.mjs';

function casesFor(kinds,verify){
 for(const k of kinds)for(let i=0;i<100;i++){
  const q=generatePolynomials(polynomialsFamilies[k-1].id,'trial-'+i);
  assert.equal(q.model.kind,k);
  verify(q,q.model.given,k);
 }
}
// Evaluate only the generated quadratic notation. No app parser or execution of input.
function value(s,x,y){
 const tokens=s.replaceAll('−','-').replaceAll('x²','xx').replaceAll('y²','yy').replaceAll(' ','');
 let i=0;
 function sum(){
  let result=0;
  while(i<tokens.length&&tokens[i]!==')'){
   let term=1;
   if(tokens[i]==='-'||tokens[i]==='+')term=tokens[i++]==='-'?-1:1;
   const start=i;
   while(i<tokens.length&&!'+-)'.includes(tokens[i])){
    if(tokens[i]==='('){
     i++;term*=sum();assert.equal(tokens[i++],')');
    }else if(tokens[i]==='x'||tokens[i]==='y'){
     term*=tokens[i++]==='x'?x:y;
    }else{
     const n=tokens.slice(i).match(/^\d+/)?.[0];
     assert.ok(n);i+=n.length;term*=Number(n);
    }
   }
   assert.ok(i>start);result+=term;
  }
  return result;
 }
 const answer=sum();assert.equal(i,tokens.length);return answer;
}
function equivalentGrid(left,right){
 // Each variable has degree at most two, so three distinct values per variable suffice.
 for(const x of [-2,0,3])for(const y of [-3,0,1]){
  if(value(left,x,y)!==value(right,x,y))return false;
 }
 return true;
}
test('Three Foundation objectives map to twelve recorded bilingual examples',()=>{
 assert.equal(polynomialsLessons.length,3);
 const seen=recordedPolynomialsExamples(polynomialsLessons.map(l=>'lesson:'+l.id+':v1'));
 assert.deepEqual(seen,polynomialsLessons.flatMap(polynomialsExamples));
 assert.equal(seen.length,12);
 for(const [i,q] of seen.entries()){
  assert.equal(q.objective,'JS-11-'+(1+Math.floor(i/4)));
  assert.equal(q.classification,'foundation');
  assert.deepEqual(generate(q.id,q.seed),q);
  for(const l of ['en','zh'])for(const key of ['prompt','solution','reasonRubric','hint'])assert.ok(q[key][l]);
 }
 assert.throws(()=>generatePolynomials('PL01','trial',2));
});
test('Coefficient sign, implicit exponent one and total degree',()=>{
 casesFor([1,2],(q,s,k)=>{
  const [p,r]=s.match(/[xy][²³⁴]?/gu).map(m=>Number(m.slice(1).normalize('NFKC')||1));
  const expected=k===1?-Number(s.match(/− (\d+)x/)[1]):p+r;
  assert.equal(markAnswer(q.contract,String(expected)).status,'correct');
  assert.equal(markAnswer(q.contract,String(-expected)).status,'incorrect');
  if(k===1)assert.match(polynomialsFeedback(q,-expected).en,/sign/);
 });
});
test('Like terms and ascending or descending order preserve signed terms',()=>{
 const orders=new Set();
 casesFor([3,4],(q,s,k)=>{
  if(k===3){
   const matches=q.options.filter(o=>/yx²/.test(o.label.en));
   assert.deepEqual(matches.map(o=>o.id),[q.answer]);
  }else{
   const up=q.prompt.en.includes('ascending');
   orders.add(up);
   assert.equal(q.answer.endsWith('x²'),up);
   assert.ok(equivalentGrid(s,q.answer));
  }
 });
 assert.equal(orders.size,2);
});
test('Two-variable addition, subtraction and mixed operations agree on a determining grid',()=>{
 casesFor([5,6,8],(q,s)=>{
  assert.ok(equivalentGrid(s,q.answer),s);
  assert.equal(markAnswer(q.contract,'unverified').status,'manual');
 });
});
test('Expansion accepts powers and equivalent order but rejects the original brackets',()=>{
 casesFor([7],(q,s)=>{
  assert.ok(equivalentGrid(s,q.answer));
  assert.equal(markAnswer(q.contract,q.answer).status,'correct');
  assert.equal(markAnswer(q.contract,q.answer.replace('x²','x^2')).status,'correct');
  assert.equal(markAnswer(q.contract,s).status,'wrong-form');
  assert.equal(markAnswer(q.contract,q.answer+'+1').status,'incorrect');
  const [,r,t]=q.model.rows;
  assert.equal(markAnswer(q.contract,[t[2],t[1],r[2],r[1]].join('+')).status,'correct');
 });
});
test('Common factors, grouping and cross products rebuild every original expression',()=>{
 casesFor([9,10,11],(q,s,k)=>{
  assert.ok(equivalentGrid(s,q.answer),s);
  assert.equal(markAnswer(q.contract,q.answer).status,'manual');
  assert.equal(q.answer.split('(').length,k===9?2:3);
  assert.ok(q.solution.en.includes(q.answer)&&q.solution.zh.includes(q.answer));
 });
});
test('Exactly one non-monic choice matches all coefficients',()=>{
 casesFor([12],(q,s)=>{
  assert.deepEqual(q.options.filter(o=>equivalentGrid(s,o.label.en)).map(o=>o.id),[q.answer]);
  for(const o of q.options)assert.equal(o.label.en,o.label.zh);
 });
});
test('Pupil diagrams withhold products and all explorer settings render',()=>{
 for(const lang of ['en','zh']){
  for(const l of polynomialsLessons){
   for(const q of polynomialsExamples(l)){
    const pupil=polynomialsDiagram(q,lang),worked=polynomialsDiagram(q,lang,true);
    assert.doesNotMatch(pupil,/<path/);
    assert.ok(worked.length>pupil.length);
    if(q.model.kind>=11)assert.match(worked,/<path/);
   }
   for(const v of [0,1,2])assert.match(polynomialsActivityResult(l.id,v,lang),/aria-label/);
  }
 }
});
test('Paired 31-mark worksheets have six pages and exclude lesson examples',()=>{
 const seen=new Set(polynomialsLessons.flatMap(polynomialsExamples).map(q=>q.exposureKey));
 for(const lang of ['en','zh']){
  const spec=createPaper(polynomialsFamilies.map(f=>f.id),'s2-11-foundation-1',12,lang);
  validatePaper(spec);
  assert.equal(spec.items.reduce((n,x)=>n+x.marks,0),31);
  assert.ok(spec.items.every(x=>!seen.has(x.question.exposureKey)));
  for(const key of [false,true])assert.equal(paginate(spec,key).length,6);
 }
});
