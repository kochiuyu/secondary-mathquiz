import test from 'node:test';
import assert from 'node:assert/strict';
import {generate} from '../src/math/registry.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {sciDecimalValue,compareSci,splitSciDraft} from '../src/math/scientific-notation.mjs';
import {createSession,answer,validateSession,setAnswerDraft} from '../src/app/session.mjs';
import {createPaper,validatePaper,identity} from '../src/papers/paper.mjs';
import {renderPaper} from '../src/papers/render.mjs';
const contract=(form='scientific',coefficient='4.2',exponent=-3)=>({type:'scientific-notation',version:1,form,coefficient,exponent});
const status=(raw,c=contract())=>markAnswer(c,raw).status;
test('distinguishes exact value, form, unsupported syntax and decimal shift boundaries',()=>{
 for(const s of ['4.2 × 10^-3','４．２０＊１０＾－０３','4.20 * 10^−3'])assert.equal(status(s),'correct',s);
 for(const s of ['42 × 10^-4','0.42*10^-2','0.00420'])assert.equal(status(s),'wrong-form',s);
 for(const s of ['4.2000000000000000000000001 × 10^-3','4.2 × 10^3','0.00421'])assert.equal(status(s),'incorrect',s);
 for(const [s,v] of [['4.2e-3','unsupported'],['4.2*10^','invalid'],['4.2*10^3.0','invalid'],['4.2*10^-99','unsupported'],['','empty']])assert.equal(status(s),v,s);
 const ordinary=contract('ordinary-decimal');
 assert.equal(status('0.0042',ordinary),'correct');assert.equal(status('4.2×10^-3',ordinary),'wrong-form');
 for(const v of ['1','9.999999','1.0000'])assert.equal(status(v+' × 10^0',contract('scientific',v,0)),'correct');
 assert.equal(status('10 × 10^-1',contract('scientific','1',0)),'wrong-form');
 assert.equal(status('4.2 × 10^-3',{...contract(),version:2}),'unsupported');
 assert.match(markAnswer(contract(),'42 × 10^-4','zh').message,/數值相同/);
 assert.deepEqual(splitSciDraft('4.2 × 10^'),['4.2','']);assert.equal(splitSciDraft('4.2e-3'),null);
 assert.equal(sciDecimalValue('1',-24),'0.'+'0'.repeat(23)+'1');assert.equal(compareSci(['4.2',-4],['42',-5]),0);
});
test('exact generated conversions and choices agree with independent scaled integers (1,200 cases)',()=>{
 const scaled=(k,e)=>{const [w,f='']=k.split('.');return BigInt(w+f)*10n**BigInt(e+28-f.length);};
 const ordValue=k=>scaled(k.startsWith('.')?'0'+k:k,0);
 for(const id of ['IX05','IX06','IX07']){
  const modes=new Set();
  for(let i=0;i<400;i++){
   const q=generate(id,'oracle-'+i,1);const n=q.model;
   modes.add(n.mode);assert.equal(markAnswer(q.contract,q.answer).status,'correct');
   if(id==='IX05')assert.equal(ordValue(q.math),scaled(n.coefficient,n.exponent));
   if(id==='IX06')assert.equal(ordValue(q.answer),scaled(n.coefficient,n.exponent));
   if(id==='IX07'){const a=scaled(n.a,n.n),b=scaled(n.b,n.m);assert.equal(q.answer,a>b?'x-longer':a<b?'y-longer':'equal');}
  }
  assert.equal(modes.size,4,id);
 }
});
test('partial draft and scoring stay separate; worksheets localise and keep student keys hidden',async()=>{
 const s=createSession(['IX05'],'sci-partial','practice',4);
 const q=s.items[0];
 setAnswerDraft(s,0,'4.2 × 10^');assert.equal(answer(s,0,s.responses[0].input).status,'invalid');
 assert.equal(s.responses[0].attempts.length,0);
 assert.equal(validateSession(JSON.parse(JSON.stringify(s))).responses[0].input,'4.2 × 10^');
 assert.equal(answer(s,0,q.answer).status,'correct');assert.equal(s.responses[0].manualReview,null);
 for(const lang of ['en','zh']){
  const p=createPaper(['IX05','IX06','IX07'],'sci-paper',6,lang);
  assert.deepEqual(validatePaper(JSON.parse(JSON.stringify(p))),p);const hash=await identity(p);
  assert.ok(!renderPaper(p,hash).includes('class="solution"'));
  const key=renderPaper(p,hash,true);
  assert.ok(key.includes(p.items[0].question.answer));assert.match(key,/<msup>/);
 }
});

test('splits supported full-width drafts without changing the raw answer or its status',()=>{
 for(const coefficient of ['4.2','４．２'])for(const sign of ['×','*','＊'])
  for(const base of ['10','１０','1０','１0'])for(const caret of ['^','＾'])
   for(const exponent of ['-3','−３','－３']){
    const raw=coefficient+sign+base+caret+exponent;
    assert.deepEqual(splitSciDraft(raw),[coefficient,exponent],raw);
    for(const lang of ['en','zh'])assert.equal(markAnswer(contract(),raw,lang).status,'correct',raw);
   }
 assert.deepEqual(splitSciDraft('４．２＊１０＾－'),['４．２','－']);
 assert.deepEqual(splitSciDraft('４．２＊１０＾'),['４．２','']);
 assert.equal(splitSciDraft('４．２E－３'),null);
 assert.match(markAnswer(contract(),'４．２＊１０＾－','en').message,/integer exponent/);
 assert.match(markAnswer(contract(),'４．２＊１０＾－','zh').message,/整數指數/);
 const s=createSession(['IX05'],'sci-width','practice',4),raw='４．２０＊１０＾－０３';
 setAnswerDraft(s,0,raw);
 const restored=validateSession(JSON.parse(JSON.stringify(s)));
 assert.equal(restored.responses[0].input,raw);
 assert.deepEqual(splitSciDraft(restored.responses[0].input),['４．２０','－０３']);
 assert.equal(restored.responses[0].attempts.length,0);
});
