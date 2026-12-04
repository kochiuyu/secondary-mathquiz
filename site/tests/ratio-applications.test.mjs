import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generateRatio} from '../src/math/ratios.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {recordedRatioExamples} from '../src/lessons/ratios.mjs';
import {diagram,math} from '../src/renderers/math.mjs';
import {validatePaper} from '../src/papers/paper.mjs';

function lastRow(html){
 const body=html.split('<tbody>')[1].split('</tbody>')[0];
 const row=body.split('<tr>').at(-1);
 return [...row.matchAll(/<td>([^<]*)<\/td>/g)].map(match=>match[1]);
}
function fraction(text){const [n,d='1']=String(text).split('/');return [BigInt(n),BigInt(d)];}

test('400 linked ratios preserve both comparisons, have no common divisor and give visible bilingual working space',()=>{
 const answers=new Set();
 for(let i=0;i<400;i++){
  const q=generateRatio('RP09','links-'+i),m=q.model;
  const [a,b,c]=q.answer.split(':').map(Number);
  assert.equal(a*m.left[1],b*m.left[0]);assert.equal(b*m.right[1],c*m.right[0]);
  for(let d=2;d<=Math.min(a,b,c);d++)assert.ok(a%d||b%d||c%d);
  answers.add(q.answer);assert.equal(markAnswer(q.contract,q.answer).status,'correct');
  assert.equal(markAnswer(q.contract,[a*7,b*7,c*7].join(':')).status,'wrong-form');
  for(const lang of ['en','zh']){
   assert.deepEqual(lastRow(diagram(q,lang)),['','','']);assert.deepEqual(lastRow(diagram(q,lang,true)),[a,b,c].map(String));
   assert.ok(q.solution[lang].includes(q.answer));
  }
 }
 assert.ok(answers.size>70);
});

test('three-term ratio marking accepts classroom punctuation and distinguishes order, equivalent form and invalid entries',()=>{
 const contract={type:'linked-ratio',answer:'8:12:15'};
 for(const input of ['8:12:15',' 8 ∶ 12 ∶ 15 ','８：１２：１５'])assert.equal(markAnswer(contract,input,'zh').status,'correct');
 assert.equal(markAnswer(contract,'16:24:30','en').status,'wrong-form');assert.match(markAnswer(contract,'16:24:30','zh').message,/公因數/);
 for(const input of ['15:12:8','2:3:5','8:12:14'])assert.equal(markAnswer(contract,input).status,'incorrect');
 for(const input of ['8/12/15','0:0:0','8:12','8:12:15:21','8.0:12:15','8:-12:15','8::15','9999999999999:12:15'])assert.equal(markAnswer(contract,input).status,'invalid');
 assert.equal(markAnswer(contract,' '.repeat(2)).status,'empty');
 assert.equal(markAnswer(contract,'1'.repeat(161)).status,'unsupported');
});

test('400 one-unknown proportion problems reconstruct both quantities and their stated difference',()=>{
 const modes=new Set();
 for(let i=0;i<400;i++){
  const q=generateRatio('RP10','differences-'+i),m=q.model;
  const [n,d]=fraction(q.answer),value=m.target==='small'?m.small:m.large;
  assert.equal(n*BigInt(m.large-m.small),d*BigInt(m.extra*value));
  const smaller=m.target==='small'?n:n-d*BigInt(m.extra),larger=smaller+d*BigInt(m.extra);
  assert.equal(smaller*BigInt(m.large),larger*BigInt(m.small));
  assert.equal(markAnswer(q.contract,q.answer).status,'correct');assert.equal(markAnswer(q.contract,String(Number(q.answer)+m.extra)).status,'incorrect');
  for(const lang of ['en','zh'])assert.ok(q.solution[lang].includes('x/'+m.small+' = (x + '+m.extra+')/'+m.large));
  modes.add(m.context+'/'+m.target);
 }
 assert.equal(modes.size,4);
});

test('400 calibrated plans reproduce the unitless scale and the missing length in either direction',()=>{
 const modes=new Set(),scales=new Set();let fractional=false;
 for(let i=0;i<400;i++){
  const q=generateRatio('RP11','plan-'+i),m=q.model,[n,d]=fraction(q.answer);
  const givenHalves=BigInt(2*m.given),reference=BigInt(m.referenceCm),ground=BigInt(m.referenceMetres);
  if(m.mode==='ground')assert.equal(2n*n*reference,givenHalves*d*ground);
  else assert.equal(2n*n*ground,givenHalves*d*reference);
  assert.equal(markAnswer(q.contract,q.answer).status,'correct');
  const denominator=100*m.referenceMetres/m.referenceCm;scales.add(denominator);modes.add(m.mode);fractional||=d>1n;
  const raw=[String(m.given),''];if(m.mode==='plan')raw.reverse();
  const solved=raw.map(s=>s||q.answer);
  for(const lang of ['en','zh']){
   const figure=diagram(q,lang);
   const [,x1,x2]=/data-rp-reference x1="([^"]+)" x2="([^"]+)"/.exec(figure);
   const points=/data-rp-path points="([^"]+)"/.exec(figure)[1].split(' ').map(point=>point.split(',').map(Number));
   const drawnPath=points.slice(1).reduce((length,[x,y],i)=>length+Math.hypot(x-points[i][0],y-points[i][1]),0);
   const expectedRatio=m.mode==='ground'?m.given/m.referenceCm:m.given/m.referenceMetres;
   assert.ok(Math.abs(drawnPath/(Number(x2)-Number(x1))-expectedRatio)<0.0003);
   assert.deepEqual(lastRow(diagram(q,lang)),raw);assert.deepEqual(lastRow(diagram(q,lang,true)),solved);
   assert.ok(q.solution[lang].includes('1:'+denominator));assert.ok(diagram(q,lang).includes('role="img"'));
  }
 }
 assert.equal(modes.size,2);assert.equal(scales.size,7);assert.ok(fractional);
});

test('original eight-question bilingual snapshots reopen and new worked examples count as exposure',()=>{
 for(const lang of ['en','zh']){
  const old=JSON.parse(readFileSync(new URL('../samples/ratios/'+lang+'_Specification.json',import.meta.url),'utf8'));
  assert.equal(validatePaper(old).items.length,8);
  const worker=old.items.find(item=>item.question.id==='RP06').question;
  const display=math(worker.math,worker.id,lang);
  assert.ok(display.includes(lang==='zh'?'<mtext>人</mtext>':'<mtext> workers</mtext>'));
  if(lang==='zh')assert.doesNotMatch(display,/workers/);
 }
 const exposed=recordedRatioExamples(['lesson:RP-L1:v1','lesson:RP-L3:v1','lesson:RP-L4:v1']);
 for(const [id,model] of [
  ['RP09',{kind:'linked-ratios',left:[2,3],right:[4,5]}],
  ['RP10',{kind:'proportion-gap',context:'printer',small:3,large:5,extra:14,target:'small'}],
  ['RP11',{kind:'plan-key',referenceCm:4,referenceMetres:20,mode:'ground',given:2.5}]
 ])assert.ok(exposed.some(x=>x.exposureKey===id+':'+JSON.stringify(model)));
});
