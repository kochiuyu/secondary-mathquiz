import test from 'node:test';
import assert from 'node:assert/strict';
import {generate} from '../src/math/registry.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {trigonometryFamilies} from '../src/math/trigonometry.mjs';
import {trigonometryLessons,trigonometryExamples,recordedTrigonometryExamples} from '../src/lessons/trigonometry.mjs';
import {trigonometryDiagram} from '../src/renderers/trigonometry.mjs';
import {trigonometryActivityResult} from '../src/app/trigonometry-views.mjs';

test('S3 trigonometry links all five Foundation objectives in both languages',()=>{
 assert.deepEqual(trigonometryLessons.flatMap(l=>l.families),trigonometryFamilies.map(f=>f.id));
 for(const [i,l] of trigonometryLessons.entries()){
  assert.equal(l.classification,'foundation');
  assert.deepEqual(recordedTrigonometryExamples(['lesson:'+l.id+':v1']),trigonometryExamples(l));
  assert.ok(trigonometryExamples(l).every(q=>q.objective==='JS-27-'+(i+1)));
  for(const lang of ['en','zh'])for(let j=0;j<(i===4?4:3);j++){
   const html=trigonometryActivityResult(l.id,j,lang);
   assert.match(html,/aria-label/);
   assert.doesNotMatch(html,/NaN|Infinity|undefined/);
  }
 }
});

test('Ratios reduce exactly and accept equivalent fractions',()=>{
 for(let n of [1,2,3,4,6,7,8])for(let i=0;i<100;i++){
  const item=generate('TG0'+n,'example'+i),{u,v,w,p,q,c}=item.model;
  if(n<5)assert.equal(u*u+v*v,w*w);
  else assert.equal(p*p+q*q,c*c);
  const [a,b]=({1:[u,w],2:[v,w],3:[v,u],4:[u,v],6:[p,q],7:[Math.sqrt(c*c-p*p),c],8:[q,p]})[n];
  assert.equal(markAnswer(item.contract,2*a+'/'+(2*b)).status,'correct');
  assert.equal(markAnswer(item.contract,b+'/'+a).status,'incorrect');
 }
});

test('Special triangle choices and compass bearings have exactly one valid answer',()=>{
 const degrees=Math.PI/180;
 function compass(s){
  if(/^\d{3}°$/.test(s))return parseInt(s,10);
  const [,ns,d,ew]=s.match(/^([NS])(\d+)°([EW])$/);
  return Math.round((Math.atan2((ew==='E'?1:-1)*Math.sin(d*degrees),(ns==='N'?1:-1)*Math.cos(d*degrees))/degrees+360)%360);
 }
 function value(s){
  const [factor,ratio]=s.split(' × '),[top,bottom=1]=ratio.split('/');
  return factor*(top.startsWith('√')?Math.sqrt(+top.slice(1)):+top)/bottom;
 }
 for(const f of trigonometryFamilies.filter(f=>f.contract==='choice'))for(let i=0;i<100;i++){
  const q=generate(f.id,'choice'+i),{kind,expr,source}=q.model;
  const matches=q.options.filter(o=>{
   const s=o.label.en;
   if(kind===5)return s==='sin, tan';
   if(kind>=20)return compass(source)===compass(s);
   let expected=parseInt(expr,10);
   for(const [,fn,d] of expr.matchAll(/(sin|cos|tan) (\d+)°/g))expected*=Math[fn](d*degrees);
   return Math.abs(value(s)-expected)<1e-10;
  });
  assert.equal(matches.length,1);
  for(const o of q.options)assert.equal(markAnswer(q.contract,o.id).status,matches.includes(o)?'correct':'incorrect');
 }
});

test('Plane and sight-line calculations round once in degree mode',()=>{
 for(const n of [13,14,15,16,17,18,19,22])for(let i=0;i<100;i++){
  const q=generate('TG'+n,'applied'+i),{a,b,d}=q.model,r=d*Math.PI/180;
  const h=a*Math.sin(r)/Math.cos(r);
  const expected=({13:a*Math.cos(Math.PI/2-r),14:h,15:a*h+a*h/2,16:Math.atan2(a,b)*180/Math.PI,17:Math.atan2(a,b)*180/Math.PI,18:1.5+h,19:a*a/h,22:a*Math.cos(Math.PI/2-r)})[n];
  const tenth=Math.round(10*expected)/10;
  assert.equal(markAnswer(q.contract,tenth.toFixed(1)).status,'correct');
  assert.equal(markAnswer(q.contract,(tenth+.1).toFixed(1)).status,'incorrect');
 }
});

test('All trigonometry questions include a diagram, bilingual explanation and marking criteria',()=>{
 for(const f of trigonometryFamilies)for(let i=0;i<40;i++){
  const q=generate(f.id,'figure'+i);
  for(const lang of ['en','zh']){
   for(const field of ['prompt','solution','hint','reasonRubric'])assert.ok(q[field][lang]);
   for(const worked of [false,true])assert.doesNotMatch(trigonometryDiagram(q,lang,worked),/undefined|NaN|Infinity/);
  }
 }
});
