import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {families,generate} from '../src/math/registry.mjs';
import {similarFamilies,similarFeedback} from '../src/math/similar.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {similarLessons,similarExamples,similarTitles} from '../src/lessons/similar.mjs';
import {similarLessonView,similarActivityResult} from '../src/app/similar-views.mjs';
import {similarDiagram} from '../src/renderers/similar.mjs';
import {buildSkillMap,findMapSkills} from '../src/app/skill-map.mjs';
import {createPaper,validatePaper} from '../src/papers/paper.mjs';
import {printableDocument,paginate} from '../src/papers/render.mjs';

const ids=similarFamilies.map(f=>f.id);
const sample=(index,i=0)=>generate(ids[index-1],'trial-'+i);
const sides=s=>[...s.matchAll(/<polygon points="([^"]+)"/g)].map(([,points])=>{
 const p=points.split(' ').map(pair=>pair.split(',').map(Number));
 return p.map(([x,y],i)=>Math.hypot(x-p[(i+1)%p.length][0],y-p[(i+1)%p.length][1]));
});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' ≠ '+b);
test('S2 similarity skills connect to the required objectives and optional investigation',()=>{
 const records=JSON.parse(readFileSync(new URL('../curriculum/catalogue.json',import.meta.url))).records;
 const map=buildSkillMap(records,[{unit:22,key:'js-22',year:'S2',lessons:similarLessons,title:similarTitles.foundation}],families);
 for(const query of ['22','相似三角形','Similar triangles']){
  const skills=findMapSkills(map,'S2',query);
  assert.deepEqual(skills.map(s=>s.id),[1,2,3,4].map(n=>'JS-22-'+n));
  assert.deepEqual(skills.map(s=>s.families.length),[3,6,3,4]);
  for(const s of skills)assert.ok([...s.lessons,...s.families].every(e=>e.classification===s.record.official_classification));
 }
 assert.deepEqual(similarLessons.flatMap(l=>l.families),ids);
});
test('Seeded questions replay deterministically with explanations and accessible diagrams',()=>{
 for(let k=1;k<=16;k++)for(let i=0;i<80;i++){
  const q=sample(k,i);
  assert.deepEqual(q,sample(k,i));
  assert.ok(q.manualReason);
  for(const lang of ['zh','en']){
   for(const v of [q.prompt,q.hint,q.solution,q.reasonRubric])assert.ok(v[lang].length>5&&!v[lang].includes('undefined'));
   assert.match(similarDiagram(q,lang),/role="img" aria-label="[^"]+"/);
  }
  assert.equal(markAnswer(q.contract,q.answer).status,'correct');
  assert.equal(markAnswer(q.contract,q.options?q.options.find(o=>o.id!==q.answer).id:String(Number(q.answer)+1)).status,'incorrect');
 }
 assert.throws(()=>generate('ST01','a',2),/unavailable/);
});
test('Independent ratio, angle and iteration calculations agree with the keys',()=>{
 for(let i=0;i<160;i++)for(const k of [1,2,3,8,9,10,14,15,16]){
  const q=sample(k,i),{a,b,x,y,n,side}=q.model;
  const result={1:3*a*(4*b)/(4*a),2:3*b*(4*a)/(4*b),3:180-(x+y),8:4*b*.75,
   9:3*a*(1+(b-a)/a),10:Math.hypot(4*b,3*b),14:[0,9,27,81][n],15:side/[0,4,8,16][n],16:[0,64,512,4096][n]};
  near(Number(q.answer),result[k]);
 }
});
test('Proof choices distinguish included angles, AA, full proportionality and quadrilateral exceptions',()=>{
 for(let i=0;i<80;i++)for(const [k,label] of [[4,'AA'],[5,'Three proportional sides'],[6,'Two proportional sides and equal included angles'],[7,'Insufficient evidence'],[11,'Angles differ'],[12,'Side ratios differ'],[13,'Keep three half-scale corners']]){
  const q=sample(k,i);
  assert.equal(q.options.find(o=>o.label.en===label).id,q.answer);
  assert.equal(new Set(q.options.map(o=>o.label.zh)).size,3);
 }
});
test('The triangle drawings are similar except for the two possible SSA shapes',()=>{
 for(let i=0;i<60;i++)for(let k=1;k<=9;k++){
  const q=sample(k,i),[first,second]=sides(similarDiagram(q,'en'));
  near(first[0]/second[0],first[1]/second[1]);
  if(k===7){
   assert.ok(Math.abs(first[2]/second[2]-first[0]/second[0])>.2);
   for(const [a,b,c] of [first,second])near((a*a+c*c-b*b)/(2*a*c),Math.sqrt(3)/2);
  }else near(first[0]/second[0],first[2]/second[2]);
  if(k===9)near(first[0]/second[0],q.model.b/q.model.a);
 }
});
test('Quadrilateral counterexamples isolate one failed condition',()=>{
 for(let i=0;i<30;i++){
  const [square,rhombus]=sides(similarDiagram(sample(11,i),'en'));
  rhombus.forEach((s,j)=>near(s/square[j],72/66));
  const [,rectangle]=sides(similarDiagram(sample(12,i),'zh'));
  near(rectangle[0]/rectangle[1],2);
 }
});
test('Count actual filled components at each iteration',()=>{
 for(let k=13;k<=16;k++)for(let n=0;n<=3;n++){
  const svg=similarDiagram({model:{kind:k,n}},'zh');
  assert.equal(svg.match(/M/g).length,(k===16?8:3)**n);
 }
});
test('All five activities retain selection and change the figure',()=>{
 for(const l of similarLessons)for(const lang of ['en','zh']){
  const html=similarLessonView(l,lang);
  const values=[...html.matchAll(/<option value="([^"]+)"/g)].map(m=>m[1]);
  assert.ok(values.length>=4);
  assert.equal(new Set(values.map(v=>similarActivityResult(l.id,v,lang))).size,values.length);
  assert.ok(similarLessonView(l,lang,{[l.id]:values[1]}).includes('value="'+values[1]+'" selected'));
  assert.equal(similarActivityResult(l.id,-1,lang),'');
 }
 const q=sample(9);
 assert.match(similarFeedback(q,3*(q.model.b-q.model.a)).en,/extra piece/);
});
test('Both sets avoid lesson examples, preserve paper snapshots and hide pupil solutions',()=>{
 const seen=new Set(similarLessons.flatMap(similarExamples).map(q=>q.exposureKey));
 for(const [scope,seed] of [['foundation','s2-22-foundation-53'],['enrichment','s2-22-enrichment-9']])for(const lang of ['en','zh']){
  const p=createPaper(similarFamilies.filter(f=>f.classification===scope).map(f=>f.id),seed,scope==='foundation'?12:4,lang);
  assert.deepEqual(validatePaper(JSON.parse(JSON.stringify(p))).items,p.items);
  assert.equal(paginate(p).length,p.items.length/2);
  for(const item of p.items)assert.ok(!seen.has(item.question.exposureKey));
  for(const key of [false,true]){
   const html=printableDocument(p,'test',key);
   assert.equal((html.match(/class="solution"/g)||[]).length,key?p.items.length:0);
  }
 }
});
