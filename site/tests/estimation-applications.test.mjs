import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generateEstimation,estimationSignificant,estimationCoreFamilies} from '../src/math/estimation.mjs';
import {mark} from '../src/math/exact.mjs';
import {diagram} from '../src/renderers/math.mjs';
import {createPaper,validatePaper,identity} from '../src/papers/paper.mjs';
import {renderPaper} from '../src/papers/render.mjs';

test('500 plan lengths round directly to the printed precision and compare both distances',()=>{
 const outcomes=new Set();
 function report(n,figures){
  // Plan values lie between 1 m and 99 m, in ten-thousandths of a metre.
  const step=(n<100000?100000:1000000)/10**figures;
  const base=n-n%step;
  const rounded=n-base<base+step-n?base:base+step;
  const places=figures-(rounded<100000?1:2);
  return {value:(rounded/10000).toFixed(places),gap:Math.abs(rounded-n)/10000};
 }
 for(let i=0;i<500;i++){
  const q=generateEstimation('AP09','plan-'+i),{n,figures}=q.model;
  const fine=report(n,figures),coarse=report(n,figures-1);
  assert.equal(q.answer,fine.value);
  assert.equal(mark(q.contract,fine.value).status,'correct');
  assert.equal(mark(q.contract,fine.value+'0').status,'wrong-form');
  assert.ok(q.prompt.en.includes(coarse.value+' m')&&q.prompt.zh.includes(coarse.value+' 米'));
  for(const gap of [fine.gap,coarse.gap])assert.ok(q.solution.en.includes(gap+' m')&&q.solution.zh.includes(gap+' 米'));
  assert.ok(fine.gap<=coarse.gap);
  assert.equal(q.solution.en.includes('equally close'),fine.gap===coarse.gap);
  outcomes.add(fine.gap===coarse.gap?'equal':'closer');
  if(q.answer==='10.0')outcomes.add('carry');
  if(fine.gap===0)outcomes.add('exact');
 }
 assert.deepEqual(outcomes,new Set(['closer','equal','carry','exact']));
 assert.equal(estimationSignificant(1,5,3).answer,'0.0000100');
});

test('500 receipts distinguish a sufficient or insufficient budget and an inconclusive estimate',()=>{
 const seen=new Set();
 for(let i=0;i<500;i++){
  const q=generateEstimation('AP10','receipt-'+i),{prices,budget}=q.model;
  const lower=prices.reduce((s,n)=>s+(n-n%100)/100,0);
  const upper=lower+prices.filter(n=>n%100!==0).length;
  const cents=prices[0]+prices[1],answer=budget>=upper?'within':budget<lower?'over':'undecided';
  assert.equal(q.answer,answer);
  for(const option of q.options)assert.equal(mark(q.contract,option.id).status,option.id===answer?'correct':'incorrect');
  assert.equal(q.options.length,3);seen.add(answer);
  if(lower===upper&&budget===upper)seen.add('whole');
  if(lower<upper&&budget===upper)seen.add('just-enough');
  if(answer==='undecided'){
   seen.add(cents===100*budget?'exact-budget':cents<100*budget?'buy':'over-after-adding');
   assert.ok(q.solution.en.includes('HK$'+(cents/100).toFixed(2))&&q.solution.zh.includes((cents/100).toFixed(2)+' 港元'));
  }
  for(const lang of ['en','zh']){
   const blank=diagram(q,lang),worked=diagram(q,lang,true);
   for(const price of prices)assert.ok(blank.includes((price/100).toFixed(2)));
   assert.match(blank,/<tfoot>.*<td><\/td><td><\/td><td><\/td>/);
   assert.ok(worked.includes('<td>'+(cents/100).toFixed(2)+'</td><td>'+lower+'</td><td>'+upper+'</td>'));
  }
 }
 assert.deepEqual(seen,new Set(['within','over','undecided','whole','just-enough','buy','exact-budget','over-after-adding']));
});

test('new tally and decimal-place prompts preserve the original wording in saved questions',()=>{
 const found=new Set();
 for(let i=0;i<60;i++){
  const tally=generateEstimation('AP01','clarity-'+i);
  if(tally.model.report==='count'){
   assert.ok(!tally.prompt.en.includes('exact tally')&&!tally.prompt.zh.includes('準確點算結果'));
   assert.match(generateEstimation('AP01',tally.seed,1).prompt.en,/exact tally/);found.add('count');
  }
  const q=generateEstimation('AP02','clarity-'+i),old=generateEstimation(q.id,q.seed,1);
  assert.equal(q.version,2);assert.equal(old.version,1);assert.equal(q.answer,old.answer);
  if(q.model.dp===1){assert.match(q.prompt.en,/1 decimal place\./);assert.match(old.prompt.en,/1 decimal places/);found.add('singular');}
  if(q.model.dp===0){assert.match(q.prompt.en,/whole number/);assert.match(q.prompt.zh,/整數/);found.add('whole');}
  if(Number(q.math)===Number(q.answer)){assert.ok(q.solution.en.includes(' = '));found.add('same');}
 }
 assert.deepEqual(found,new Set(['count','singular','whole','same']));
});

test('historical bilingual estimation papers reopen and the new core and optional papers stay separate',async()=>{
 for(const lang of ['en','zh']){
  const old=JSON.parse(readFileSync(new URL('../samples/estimation/'+lang+'_Specification.json',import.meta.url),'utf8'));
  assert.equal(validatePaper(old).items.length,8);
  const ids=estimationCoreFamilies.map(f=>f.id);
  const core=createPaper(ids,'estimation-review-1',ids.length,lang),key=renderPaper(core,await identity(core),true);
  assert.deepEqual(validatePaper(core).items.map(i=>i.question.id),['AP01','AP02','AP03','AP04','AP05','AP06','AP07','AP09','AP10']);
  assert.ok(key.includes('48.0')&&key.includes('53.81'));
  const opt=createPaper(['AP08'],'estimation-investigation',1,lang);
  assert.equal(validatePaper(opt).items[0].question.contract.type,'manual');
  assert.ok(renderPaper(opt,await identity(opt),true).includes(lang==='en'?'All 4 marks require manual review':'全題 4 分需人工評閱'));
 }
});
