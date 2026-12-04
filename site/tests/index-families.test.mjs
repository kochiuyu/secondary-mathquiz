import test from 'node:test';
import assert from 'node:assert/strict';
import {generate,families} from '../src/math/registry.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {indexMath} from '../src/renderers/index-math.mjs';
import {createPaper,validatePaper,identity} from '../src/papers/paper.mjs';
import {renderPaper} from '../src/papers/render.mjs';
import {createSession,answer,setReason,selfReviewReason,evidenceSummary,validateBackup} from "../src/app/session.mjs";
const ids=['IX01','IX02','IX03','IX04'];
const caseCounts=[5,4,7,4];
test('800 index checkpoints regenerate and mark against independent arithmetic',()=>{
 for(const [j,id] of ids.entries()){
  const modes=new Set();
  for(let i=0;i<200;i++){
   const q=generate(id,'unit-10:'+i,1),{mode,base,exponent}=q.model; modes.add(mode);
   assert.deepEqual(q,generate(id,'unit-10:'+i,1));assert.ok(q.manualReason&&q.reasonRubric.zh);
   assert.equal(markAnswer(q.contract,q.answer).status,'correct',JSON.stringify(q));
   if(id==='IX01'){
    const [n,m]=q.model.exponents;
    assert.equal(q.options.find(({id})=>id===q.answer).label.en,{
     'same-base-product':'a^'+(n+m),'same-base-quotient':'a^'+n,'power-of-power':'a^'+(n*m),'same-index-product':'(a × b)^'+n,'same-index-quotient':'(a ÷ b)^'+n,
    }[mode]);assert.equal(new Set(q.options.map(o=>o.label.en)).size,3);
   }
   if(id==='IX02')assert.equal(Number(q.answer),mode.startsWith('bracket')?Math.pow(-base,exponent):-Math.pow(base,exponent));
   if(id==='IX03'&&base===0)assert.equal(q.answer,exponent>0?'zero':'undefined');
   if(id==='IX03'&&base!==0)assert.equal(q.answer,exponent===0?'1':(base<0&&exponent%2?'-':'')+'1/'+Math.pow(Math.abs(base),-exponent));
   if(id==='IX04'){
    const [n,m]=q.model.exponents;
    assert.deepEqual(Object.values(q.contract.powers),{'reciprocal-cancel':[-n,m],'power-of-quotient':[-n,n],'coefficient-quotient':[-n,m],'zero-index':[-m,0]}[mode]);
    const {n:c,d}=q.contract.coefficient;
    assert.equal(Number(c)/Number(d),mode==='coefficient-quotient'?Number(q.math.match(/^\((\d+)/)[1])/2:1);
    assert.equal(markAnswer(q.contract,q.math,'zh').status,'wrong-form');
    assert.equal(markAnswer(q.contract,'a/0','zh').status,'invalid');
   }
  }
  assert.equal(modes.size,caseCounts[j]);assert.throws(()=>generate(id,'unit',2),/unavailable/);
 }
 assert.equal(families.filter(f=>!f.development).length,156);
});
test('indices render as superscripts without evaluating or corrupting learner notation',()=>{
 const grouped=indexMath('(-2)^-3');assert.match(grouped,/<msup><mrow><mo>\(<\/mo>/);
 assert.match(grouped,/<mo>−<\/mo><mn>3<\/mn>/);
 assert.match(indexMath('-2^2'),/<mo>−<\/mo><msup><mn>2<\/mn>/);
 assert.equal(indexMath('a²'),'<span class="index-literal">a²</span>');
 assert.match(indexMath('<script>'),/&lt;script&gt;/);
});
test('Unit 10 exact entry preserves originals, separates reasons and validates paper/backup snapshots',async()=>{
 const s=createSession(['IX04'],'index-backup','check',4),q=s.items[0];
 assert.equal(answer(s,0,'a/0').status,'invalid');assert.equal(s.responses[0].attempts.length,0);
 assert.equal(answer(s,0,q.math,'zh').status,'wrong-form');
 assert.equal(answer(s,0,q.answer,'zh').status,'correct');
 assert.equal(evidenceSummary(s).independentCorrect,0);
 setReason(s,0,'Nonzero bases allow reciprocal powers.');
 s.responses[0].solution=true;selfReviewReason(s,0);assert.equal(evidenceSummary(s).selfReviewed,1);
 const backup={kind:'secondary-mathquiz-progress',schema:1,profile:{name:'Index learner',sessions:[s],studied:[]}};
 assert.equal(validateBackup(JSON.parse(JSON.stringify(backup))).sessions[0].responses[0].attempts[0].input,q.math);
 const bad=structuredClone(backup);bad.profile.sessions[0].items[0].contract.version=2;assert.throws(()=>validateBackup(bad),/snapshot/);
 for(const lang of ['en','zh']){
  const paper=createPaper(ids,'index-paper',8,lang);validatePaper(JSON.parse(JSON.stringify(paper)));
  const hash=await identity(paper),sheet=renderPaper(paper,hash),key=renderPaper(paper,hash,true);
  assert.match(sheet,/<msup>/);assert.match(key,/<msup>/);
  assert.ok(!sheet.includes(lang==='zh'?'評閱指引':'Review guidance'));
  assert.ok(key.includes(lang==='zh'?'人手評閱':'Automatic credit checks'));
  assert.notEqual(key,sheet);
  const tampered=structuredClone(paper);tampered.items.find(({question})=>question.id==='IX04').question.contract.domain='real';
  assert.throws(()=>validatePaper(tampered));
 }
});
