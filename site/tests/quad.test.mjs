import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {families,generate} from '../src/math/registry.mjs';
import {quadFamilies,quadFeedback} from '../src/math/quad.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {quadLessons,quadExamples,quadTitles} from '../src/lessons/quad.mjs';
import {quadLessonView,quadActivityResult} from '../src/app/quad-views.mjs';
import {quadDiagram} from '../src/renderers/quad.mjs';
import {buildSkillMap,findMapSkills} from '../src/app/skill-map.mjs';
import {createPaper,validatePaper} from '../src/papers/paper.mjs';
import {printableDocument,paginate} from '../src/papers/render.mjs';

const ids=quadFamilies.map(f=>f.id);
const sample=(k,i=0)=>generate(ids[k-1],'trial-'+i);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' ≠ '+b);
const point=s=>s.split(',').map(Number);
const polygons=s=>[...s.matchAll(/<polygon points="([^"]+)"/g)].map(([,p])=>p.split(' ').map(point));
const lines=s=>[...s.matchAll(/<path d="M([^L]+)L([^"]+)"/g)].map(([,a,b])=>[point(a),point(b)]);
const length=([x,y],[u,v])=>Math.hypot(x-u,y-v);
const dot=([x,y],[u,v],[s,t],[a,b])=>(u-x)*(a-s)+(v-y)*(b-t);
test('All six S2 skills retain their classifications and lesson links',()=>{
 const records=JSON.parse(readFileSync(new URL('../curriculum/catalogue.json',import.meta.url))).records;
 const map=buildSkillMap(records,[{unit:23,key:'js-23',year:'S2',lessons:quadLessons,title:quadTitles.foundation}],families);
 for(const query of ['23','四邊形','Quadrilaterals']){
  const skills=findMapSkills(map,'S2',query);
  assert.deepEqual(skills.map(s=>s.id),[1,2,3,4,5,6].map(n=>'JS-23-'+n));
  assert.deepEqual(skills.map(s=>s.families.length),[3,3,4,3,3,4]);
  for(const s of skills)assert.ok([...s.lessons,...s.families].every(e=>e.classification===s.record.official_classification));
 }
 assert.deepEqual(quadLessons.flatMap(l=>l.families),ids);
});
test('Replay questions with bilingual explanations and separate manual evidence',()=>{
 for(let k=1;k<=20;k++)for(let i=0;i<100;i++){
  const q=sample(k,i);
  assert.deepEqual(q,sample(k,i));
  assert.ok(q.manualReason);
  for(const lang of ['zh','en']){
   for(const v of [q.prompt,q.hint,q.solution,q.reasonRubric])assert.ok(v[lang].length>4&&!v[lang].includes('undefined'));
   assert.match(quadDiagram(q,lang),/role="img" aria-label="[^"]+"/);
  }
  if(k>=7&&k<=13||k>=19){
   assert.equal(q.contract.type,'manual');
   assert.equal(markAnswer(q.contract,'AB = CD').status,'manual');
   assert.equal(q.marks,3);
  }else{
   assert.equal(markAnswer(q.contract,q.answer).status,'correct');
   assert.equal(markAnswer(q.contract,q.options?q.options.find(o=>o.id!==q.answer).id:String(Number(q.answer)+1)).status,'incorrect');
  }
 }
 assert.throws(()=>generate('QD01','a',2),/unavailable/);
});
test('Numerical answers follow angle sums, bisection, midpoints and equal intercepts',()=>{
 for(let i=0;i<120;i++)for(const k of [1,2,3,4,5,14,15,16]){
  const q=sample(k,i),{a,b,x}=q.model;
  const result={1:b,2:(360-2*x)/2,3:b+b,4:2*a/2,5:x/2,14:2*a/2,15:a+a,16:b};
  near(Number(q.answer),result[k]);
 }
 const q=sample(16);
 assert.match(quadFeedback(q,q.model.a).en,/DEF/);
});
test('Correct choices remain attached to their labels after shuffling',()=>{
 for(let i=0;i<50;i++)for(const [k,label] of [[6,'Equal and perpendicular'],[17,'Always congruent'],[18,'Equal adjacent side lengths']]){
  const q=sample(k,i);
  assert.equal(q.options.find(o=>o.label.en===label).id,q.answer);
  assert.equal(new Set(q.options.map(o=>o.label.zh)).size,3);
 }
});
test('Measure opposite sides, diagonal ratios, vertex angles and perpendicularity from SVG coordinates',()=>{
 for(let i=0;i<70;i++)for(let k=1;k<=13;k++){
  const q=sample(k,i),[[A,B,C,D]]=polygons(quadDiagram(q,'en'));
  near(length(A,B),length(C,D));near(length(A,D),length(B,C));
  for(const j of [0,1])near(A[j]+C[j],B[j]+D[j]);
  if([3,9,12].includes(k))near(length(A,C)/length(B,D),q.model.b/q.model.a);
  if([5,6,12,13].includes(k)){near(dot(A,C,B,D),0);near(length(A,B),length(A,D));}
  if([4,6,11,13].includes(k)){near(length(A,C),length(B,D));near(dot(A,B,A,D),0);}
  if(q.model.x)near(dot(A,B,A,D)/length(A,B)/length(A,D),Math.cos(q.model.x*Math.PI/180));
 }
});
test('Midpoint extension builds a parallelogram and intercepts preserve the specified ratio',()=>{
 const svg=quadDiagram({model:{kind:14,show:1}},'en');
 const [[A,B,C]]=polygons(svg),[[D,E],[,F]]=lines(svg);
 near(length(A,D),length(D,B));near(length(A,E),length(E,C));
 near(length(D,E),length(E,F));near(length(D,F),length(B,C));near(length(C,F),length(B,D));
 for(let i=0;i<100;i++){
  const q=sample(16,i),ls=lines(quadDiagram(q,'en'));
  near(length(...ls[3])/length(...ls[4]),q.model.a/q.model.b);
  near(ls[1][0][1]*2,ls[0][0][1]+ls[2][0][1]);
 }
});
test('The hinged example preserves side lengths and the brace gives two congruent halves',()=>{
 for(let i=0;i<50;i++){
  const [p,r]=polygons(quadDiagram(sample(19,i),'en'));
  for(let j=0;j<4;j++)near(length(p[j],p[(j+1)%4]),length(r[j],r[(j+1)%4]));
  assert.ok(length(p[0],p[2])<length(r[0],r[2]));
  const [u,v]=polygons(quadDiagram(sample(20,i),'zh'));
  for(let j=0;j<4;j++)for(let h=j+1;h<4;h++)near(length(u[j],u[h]),length(v[j],v[h]));
 }
});
test('All six investigations respond in both languages and retain their settings',()=>{
 for(const l of quadLessons)for(const lang of ['en','zh']){
  const html=quadLessonView(l,lang);
  const values=[...html.matchAll(/<option value="([^"]+)"/g)].map(m=>m[1]);
  assert.ok(values.length>=3);
  assert.equal(new Set(values.map(v=>quadActivityResult(l.id,v,lang))).size,values.length);
  assert.ok(quadLessonView(l,lang,{[l.id]:'1'}).includes('value="1" selected'));
  assert.equal(quadActivityResult(l.id,-1,lang),'');
 }
});
test('Three independent print sets avoid lesson examples and preserve saved questions',()=>{
 const seen=new Set(quadLessons.flatMap(quadExamples).map(q=>q.exposureKey));
 for(const [scope,n,marks,suffix] of [['foundation',6,12,2],['non-foundation',10,27,2],['enrichment',4,10,1]])for(const lang of ['en','zh']){
  const p=createPaper(quadFamilies.filter(f=>f.classification===scope).map(f=>f.id),'s2-23-'+scope+'-'+suffix,n,lang);
  assert.deepEqual(validatePaper(JSON.parse(JSON.stringify(p))).items,p.items);
  assert.equal(p.items.reduce((s,item)=>s+item.marks,0),marks);
  assert.equal(paginate(p).length,n/2);
  for(const item of p.items)assert.ok(!seen.has(item.question.exposureKey));
  for(const key of [false,true]){
   const html=printableDocument(p,'test',key);
   assert.equal((html.match(/class="solution"/g)||[]).length,key?n:0);
  }
 }
});
