import test from 'node:test';
import assert from 'node:assert/strict';
import {generateIdentities,identitiesFamilies} from '../src/math/identities.mjs';
import {identitiesLessons,identitiesExamples,recordedIdentitiesExamples} from '../src/lessons/identities.mjs';
import {identitiesDiagram} from '../src/renderers/identities.mjs';
import {identitiesActivityResult} from '../src/app/identities-views.mjs';
import {generate} from '../src/math/registry.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {createPaper,validatePaper} from '../src/papers/paper.mjs';
import {paginate} from '../src/papers/render.mjs';

function casesFor(kinds,verify){
 for(const k of kinds)for(let i=0;i<100;i++){
  const q=generateIdentities(identitiesFamilies[k-1].id,'trial-'+i);
  assert.equal(q.model.kind,k);
  verify(q,q.model.given,k,q.model.given.match(/\d+/g).map(Number));
 }
}
test('Three Foundation objectives and twelve recorded examples share the registry',()=>{
 assert.equal(identitiesLessons.length,3);
 const seen=recordedIdentitiesExamples(identitiesLessons.map(l=>'lesson:'+l.id+':v1'));
 assert.deepEqual(seen,identitiesLessons.flatMap(identitiesExamples));
 assert.equal(seen.length,12);
 for(const [i,q] of seen.entries()){
  assert.equal(q.objective,'JS-12-'+(1+Math.floor(i/4)));
  assert.equal(q.classification,'foundation');
  assert.deepEqual(generate(q.id,q.seed),q);
  for(const l of ['en','zh'])for(const key of ['prompt','solution','reasonRubric','hint'])assert.ok(q[key][l]);
 }
 assert.throws(()=>generateIdentities('IT01','trial',2));
});
test('Agreement at zero and counterexamples at one are distinguished from proof',()=>{
 const answers=new Set();
 casesFor([1],(q,s,k,nums)=>{
  const [b]=nums,m=nums.length===3?nums[1]:0;
  assert.equal(nums.at(-1),b*b);
  assert.equal(q.answer,m===2*b?'all':'some');
  answers.add(q.answer);
  for(const [x,l,r] of q.model.rows.slice(1)) {
   assert.equal(+l,(+x+b)**2);
   assert.equal(+r,x*x+m*x+b*b);
  }
  for(const o of q.options)assert.equal(markAnswer(q.contract,o.id).status,o.id===q.answer?'correct':'incorrect');
 });
 assert.equal(answers.size,2);
 for(const lang of ['en','zh']){
  assert.match(identitiesActivityResult('IT-L1',0,lang),/9 = 9/);
  assert.match(identitiesActivityResult('IT-L1',1,lang),/16 ≠ 10/);
 }
});
test('Linear proof and both coefficient comparisons hold symbolically',()=>{
 casesFor([2,3,4],(q,s,k,n)=>{
  if(k===2){
   const [a,b,c,d,e]=n;
   assert.equal(a,d);assert.equal(a*b-c,s.includes('≡ '+d+'x −')?-e:e);
  }else if(k===3){
   const [b,ab,a]=n;assert.equal(+q.answer,a);assert.equal(a*b,ab);
   assert.equal(markAnswer(q.contract,String(a+1)).status,'incorrect');
  }else{
   const [b,a,c]=n;
   assert.equal(q.answer,'A = '+a+', B = '+(c-a*b));
  }
 });
});
test('Signed product grids give both cross products and exact expanded answers',()=>{
 casesFor([5,6,7],(q,s,k,[a,b])=>{
  const u=k===7?-b:b,v=k===6?b:-b;
  const signed=n=>n<0?'−'+(-n):'+'+n;
  const [,first,second]=q.model.rows;
  assert.equal(first[2],signed(a*u)+'x');
  assert.equal(second[1],signed(a*v)+'x');
  const answer=a*a+'x^2+'+a*(u+v)+'x+'+u*v;
  assert.equal(markAnswer(q.contract,answer).status,'correct');
  assert.equal(markAnswer(q.contract,s).status,'wrong-form');
  assert.equal(markAnswer(q.contract,answer+'+1').status,'incorrect');
  assert.equal(markAnswer(q.contract,'2y').status,'unsupported');
 });
});
test('Both reciprocal signs and the nonzero domain survive translation',()=>{
 const signs=new Set();
 casesFor([8],(q,s,k,[b])=>{
  const sign=s.includes('−')?'−':'+';
  signs.add(sign);
  assert.equal(q.answer,'x² '+sign+' '+2*b+' + '+b*b+'/x²');
  for(const lang of ['en','zh'])assert.ok(q.solution[lang].includes('x ≠ 0'));
 });
 assert.equal(signs.size,2);
});
test('Factorisations recover all coefficients, including the negative middle term',()=>{
 casesFor([9,10,11],(q,s,k,n)=>{
  const [a,b]=q.answer.match(/\d+/g).map(Number);
  assert.equal(a*a,n[0]);assert.equal(b*b,n.at(-1));
  if(k===9)assert.equal(q.answer,'('+a+'x − '+b+')('+a+'x + '+b+')');
  else{
   assert.equal(n[1],2*a*b);
   assert.equal(s.includes('−'),q.answer.includes('−'));
   assert.equal(q.answer,'('+a+'x '+(k===10?'+':'−')+' '+b+')²');
  }
 });
});
test('Square choices include non-examples and manual responses stay ungraded',()=>{
 const seen=new Set();
 casesFor([2,4,8,9,10,11,12],(q,s,k,n)=>{
  if(k!==12){
   assert.equal(markAnswer(q.contract,'unverified').status,'manual');
   assert.equal(markAnswer(q.contract,'').status,'empty');
   return;
  }
  const [u,m,v]=n;
  const expected=m*m!==4*u*v?'neither':s.includes('−')?'minus':'plus';
  assert.equal(q.answer,expected);seen.add(expected);
  assert.equal(q.options.filter(o=>markAnswer(q.contract,o.id).status==='correct').length,1);
 });
 assert.equal(seen.size,3);
});
test('Explorers and worked products render separately from pupil grids',()=>{
 for(const lang of ['en','zh'])for(const l of identitiesLessons){
  for(const q of identitiesExamples(l)){
   const pupil=identitiesDiagram(q,lang),worked=identitiesDiagram(q,lang,true);
   assert.doesNotMatch(pupil,/#ffebbf/);
   assert.ok(worked.length>pupil.length);
   if([5,6,7,9,10,11].includes(q.model.kind))assert.equal(worked.split('#ffebbf').length,3);
  }
  for(const v of [0,1,2])assert.match(identitiesActivityResult(l.id,v,lang),/aria-label/);
 }
});
test('Fresh 30-mark paired sheets begin with a one-value counterexample',()=>{
 const seen=new Set(identitiesLessons.flatMap(identitiesExamples).map(q=>q.exposureKey));
 for(const lang of ['en','zh']){
  const spec=createPaper(identitiesFamilies.map(f=>f.id),'s2-12-foundation-1',12,lang);
  validatePaper(spec);
  assert.equal(spec.items[0].question.answer,'some');
  assert.equal(spec.items.reduce((n,x)=>n+x.marks,0),30);
  assert.ok(spec.items.every(x=>!seen.has(x.question.exposureKey)));
  for(const key of [false,true])assert.equal(paginate(spec,key).length,6);
 }
});
