import test from 'node:test';
import assert from 'node:assert/strict';
import {generate} from '../src/math/registry.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {frequencyFamilies,fcPoints,fcSmoothReading,fcSlope} from '../src/math/frequency.mjs';
import {frequencyLessons,frequencyExamples,recordedFrequencyExamples} from '../src/lessons/frequency.mjs';
import {frequencyDiagram} from '../src/renderers/frequency.mjs';
import {frequencyActivityResult} from '../src/app/frequency-views.mjs';
import {createPaper} from '../src/papers/paper.mjs';
import {paginate} from '../src/papers/render.mjs';

test('Unit 29 keeps S3 constructions and interpretations separate from the S1 lessons',()=>{
 assert.deepEqual(frequencyLessons.flatMap(l=>l.families),frequencyFamilies.map(f=>f.id));
 for(const [i,l] of frequencyLessons.entries()){
  assert.equal(l.classification,'foundation');
  assert.deepEqual(recordedFrequencyExamples(['lesson:'+l.id+':v1']),frequencyExamples(l));
  assert.ok(frequencyExamples(l).every(q=>q.objective==='JS-29-'+(i<2?4:5)));
  for(const lang of ['en','zh'])for(let j=0;j<[2,3,4,4][i];j++){
   const html=frequencyActivityResult(l.id,j,lang);
   assert.match(html,/aria-label/);
   assert.doesNotMatch(html,/NaN|Infinity|undefined/);
  }
 }
});

test('Raw data, class marks, upper boundaries, conversions and automatic answers agree',()=>{
 for(const family of frequencyFamilies)for(let i=0;i<100;i++){
  const q=generate(family.id,'trial-'+i),m=q.model,{base,f,kind:n,j,raw}=m;
  if(raw)assert.deepEqual(f,f.map((_,k)=>raw.filter(h=>Math.floor((h-base)/10)===k).length));
  if(n!==4){
   const cf=fcPoints(m,true),p=fcPoints(m,false);
   assert.deepEqual(cf[0],[base,0]);
   assert.deepEqual(cf.at(-1),[base+50,20]);
   assert.deepEqual(p[0],[base-5,0]);
   assert.deepEqual(p.at(-1),[base+55,0]);
   for(let k=0;k<5;k++){
    assert.deepEqual(p[k+1],[base+5+10*k,f[k]]);
    assert.equal(cf[k+1][1]-cf[k][1],f[k]);
   }
  }
  if(family.contract==='manual'){
   assert.equal(markAnswer(q.contract,'drawing').status,'manual');
   continue;
  }
  let expected=n===4?base+10*j+5:n===12?5*f.slice(0,j).reduce((a,b)=>a+b):f[j];
  if(n>=13){
   let y=5*(n-12),x=base;
   for(const count of f){
    if(y<=count){x+=10*y/count;break;}
    x+=10;y-=count;
   }
   expected=Number(x.toFixed(1));
  }
  assert.equal(markAnswer(q.contract,String(expected)).status,'correct');
  assert.equal(markAnswer(q.contract,String(expected+1)).status,'incorrect');
 }
});

test('The displayed cubic cumulative curve is nondecreasing and the guides meet it',()=>{
 for(let i=0;i<100;i++){
  const m=generate('FC16','curve-'+i).model,pts=fcPoints(m,true);
  const level=x=>{
   const k=Math.min(4,Math.floor((x-m.base)/10)),u=(x-pts[k][0])/10;
   const a=pts[k][1],b=pts[k+1][1],l=fcSlope(pts,k),r=fcSlope(pts,k+1);
   return a+l*u+(3*(b-a)-2*l-r)*u*u+(2*(a-b)+l+r)*u*u*u;
  };
  let last=0;
  for(let j=0;j<=500;j++){
   const y=level(m.base+j/10);
   assert.ok(y>=last-1e-9&&y<=20+1e-9);last=y;
  }
  for(const y of [0,5,10,15,16,20])assert.ok(Math.abs(level(fcSmoothReading(m,y))-y)<1e-7);
 }
});

test('Pupils get a blank grid for each construction and only the source graph for conversions',()=>{
 for(const f of frequencyFamilies){
  const q=generate(f.id,'classroom');
  for(const lang of ['en','zh']){
   for(const key of [false,true]){
    const svg=frequencyDiagram(q,lang,key);
    assert.doesNotMatch(svg,/undefined|NaN|Infinity/);
    if(q.model.kind<=8&&q.contract.type==='manual'){
     const count=(svg.match(/<circle/g)||[]).length;
     assert.equal(count,([7,8].includes(q.model.kind)?q.model.kind===7?7:6:0)+(key?q.model.cumulative?6:7:0));
    }
   }
  }
 }
});

test('Both A4 editions keep each large plotting grid with its own question',()=>{
 for(const lang of ['en','zh'])for(const start of [0,8]){
  const ids=frequencyFamilies.slice(start,start+8).map(f=>f.id);
  const spec=createPaper(ids,'pages',8,lang);
  for(const key of [false,true])assert.deepEqual(paginate(spec,key).map(p=>p.items[0].question.id),ids);
 }
});
