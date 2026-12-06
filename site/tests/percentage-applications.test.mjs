import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generatePercentage,percentageFeedback} from '../src/math/percentages.mjs';
import {mark} from '../src/math/exact.mjs';
import {diagram} from '../src/renderers/math.mjs';
import {validatePaper} from '../src/papers/paper.mjs';

function checkFraction(question,numerator,denominator=1n){
 const [n,d='1']=question.answer.split('/');
 assert.equal(BigInt(n)*denominator,numerator*BigInt(d));
 assert.equal(mark(question.contract,question.answer).status,'correct');
 assert.notEqual(mark(question.contract,question.answer+'%').status,'correct');
 assert.ok(question.manualReason);
}

function tableValues(html){
 return [...html.matchAll(/<tr><th scope="row">.*?<td>([^<]*)<\/td><\/tr>/g)].map(match=>match[1]);
}

test('400 two-way changes use the starting membership for each direction',()=>{
 const signs=new Set();
 let fractional=false;
 for(let seed=0;seed<400;seed++){
  const q=generatePercentage('PC09','return-'+seed);
  const {original,current}=q.model;
  const change=BigInt(original-current)*100n;
  checkFraction(q,change,BigInt(current));
  assert.ok(Number.isInteger(current)&&current>0);
  signs.add(Math.sign(original-current));
  fractional||=change%BigInt(current)!==0n;
  assert.equal(percentageFeedback(q,q.answer),null);
  if(change!==0n){
   const error=percentageFeedback(q,change+'/'+original);
   assert.match(error.en,/current membership/);
   assert.match(error.zh,/現有人數/);
  }
  for(const lang of ['en','zh'])assert.ok(q.solution[lang].includes(q.answer+'%'));
 }
 assert.deepEqual([...signs].sort(),[-1,0,1]);assert.ok(fractional);
});

test('400 pairs of shop signs cover six Chinese labels, either cheaper shop, ties and exact cents',()=>{
 const signs={70:'七折',75:'七五折',80:'八折',85:'八五折',90:'九折',95:'九五折'};
 const seen=new Set(),outcomes=new Set();
 let fractional=false;
 for(let seed=0;seed<400;seed++){
  const q=generatePercentage('PC10','offer-'+seed);
  const {marked,paidA,offB}=q.model;
  const a=marked*paidA,b=marked*(100-offB);
  checkFraction(q,BigInt(Math.abs(a-b)),100n);
  seen.add(signs[paidA]);outcomes.add(Math.sign(a-b));fractional||=Math.abs(a-b)%100!==0;
  for(const lang of ['en','zh']){
   const pupil=diagram(q,lang),key=diagram(q,lang,true);
   assert.ok(pupil.includes('<span lang="zh-Hant">'+signs[paidA]+'</span>'));
   assert.ok(pupil.includes('<span lang="en">'+offB+'% off</span>'));
   assert.deepEqual(tableValues(pupil),['','']);
   assert.deepEqual(tableValues(key),[a,b].map(cents=>(cents/100).toFixed(2)));
   const decision=lang==='en'?(a===b?'same price':a<b?'Shop A is cheaper':'Shop B is cheaper'):(a===b?'售價相同':a<b?'甲店較便宜':'乙店較便宜');
   assert.ok(q.solution[lang].includes(decision));
  }
 }
 assert.equal(seen.size,6);assert.deepEqual([...outcomes].sort(),[-1,0,1]);assert.ok(fractional);
});

test('400 growth and depreciation models recover every period independently in both directions',()=>{
 const directions=new Set(),rates=new Set();
 for(let seed=0;seed<400;seed++){
  const q=generatePercentage('PC11','period-'+seed),m=q.model;
  const factor=BigInt(100+m.rate),power=BigInt(m.periods);
  const original=m.target==='start'?BigInt(m.given)*100n**power/factor**power:BigInt(m.given);
  const final=original*factor**power/100n**power;
  assert.equal(m.target==='start'?final:original,BigInt(m.given));
  checkFraction(q,m.target==='start'?original:final);
  directions.add([m.context,m.periods,m.target].join('/'));rates.add(m.rate);
  assert.equal(m.context==='archive',m.rate>0);
  const expected=Array.from({length:m.periods+1},(_,i)=>String(original*factor**BigInt(i)/100n**BigInt(i)));
  for(const lang of ['en','zh']){
   const blanks=expected.map((v,i)=>i===(m.target==='start'?m.periods:0)?v:'');
   assert.deepEqual(tableValues(diagram(q,lang)),blanks);
   assert.deepEqual(tableValues(diagram(q,lang,true)),expected);
   assert.ok(q.solution[lang].includes((m.target==='start'?[...expected].reverse():expected).join(' → ')));
  }
 }
 assert.equal(directions.size,8);assert.equal(rates.size,8);
});

test('saved eight-question papers retain their original wording and accept the corrected defaults for new papers',()=>{
 for(const lang of ['en','zh']){
  const saved=JSON.parse(readFileSync(new URL('../samples/percentages/'+lang+'_Specification.json',import.meta.url),'utf8'));
  assert.equal(validatePaper(saved).items.length,8);
 }
 for(const id of ['PC02','PC07']){
  const old=generatePercentage(id,'retained',1),fresh=generatePercentage(id,'retained');
  assert.equal(old.version,1);assert.equal(fresh.version,2);
  assert.deepEqual(old.model,fresh.model);assert.equal(old.answer,fresh.answer);
  if(id==='PC02'){
   assert.match(old.prompt.en,/depreciation/);assert.doesNotMatch(fresh.prompt.en,/depreciation/);
  }else{
   assert.match(old.hint.en,/only for equal/);assert.match(fresh.hint.en,/Equal rates/);assert.match(fresh.hint.zh,/百分率相同/);
  }
 }
});
