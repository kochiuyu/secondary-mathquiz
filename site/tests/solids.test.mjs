import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generate,families} from '../src/math/registry.mjs';
import {solidFamilies,solidPlatonic,solidRegularMeshes} from '../src/math/solids.mjs';
import {solidLessons,solidExamples,recordedSolidExamples,solidPaperTitles} from '../src/lessons/solids.mjs';
import {buildSkillMap,findMapSkills} from '../src/app/skill-map.mjs';
import {createSession,answer,evidenceSummary} from '../src/app/session.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {createPaper,identity,validatePaper} from '../src/papers/paper.mjs';
import {printableDocument} from '../src/papers/render.mjs';
import {solidDiagram,solidRegularFigure} from '../src/renderers/solids.mjs';

const catalogue=JSON.parse(readFileSync(new URL('../curriculum/catalogue.json',import.meta.url))).records;
const route=JSON.parse(readFileSync(new URL('../curriculum/routes.json',import.meta.url))).first_teaching.S2;
const testQuestions=(id,n=180)=>Array.from({length:n},(_,i)=>generate(id,'solid-check-'+i));
test('the first five S2 skills link to their own lessons, families and classifications',()=>{
  const unit={unit:17,key:'js-17',year:'S2',title:{en:'3-D figures',zh:'立體圖形'},lessons:solidLessons};
  const model=buildSkillMap(catalogue,[unit],families),ids=[...model.skills.keys()];
  assert.deepEqual(ids,route.slice(0,5));
  assert.deepEqual(findMapSkills(model,'S2','第１７單元').map(s=>s.id),ids);
  for(const [i,lesson] of solidLessons.entries()){
    const node=model.skills.get(ids[i]);
    assert.deepEqual(node.lessons,[lesson]);
    assert.deepEqual(node.families.map(f=>f.id),lesson.families);
    assert.ok(node.families.every(f=>f.classification===node.record.official_classification));
    assert.deepEqual(recordedSolidExamples(['lesson:'+lesson.id+':v1']),solidExamples(lesson));
    assert.equal(node.manualOnly,i===2);
  }
});

test('classifications and cuts follow the base, alignment, direction and location of the plane',()=>{
  const expectedKinds=[8,4,6,5];
  for(const [i,id] of ['SF01','SF02','SF03','SF04'].entries()){
    const variants=new Set();
    for(const q of testQuestions(id)){
      const m=q.model;
      const expected=id==='SF01'?(m.oblique?'oblique':m.square?'regular':'right'):
        id==='SF02'?m.shape:id==='SF03'?(['cylinder','prism'].includes(m.shape)?'equal':'smaller'):
        ({'sphere-centre':'circle','sphere-offset':'circle','cube-corner':'triangle','axial-cone':'triangle','axial-cylinder':'rectangle'})[m.cut];
      assert.equal(q.answer,expected);
      assert.equal(markAnswer(q.contract,expected).status,'correct');
      assert.equal(markAnswer(q.contract,q.options.find(o=>o.id!==expected).id).status,'incorrect');
      assert.equal(q.options.filter(o=>o.id===expected).length,1);
      variants.add(JSON.stringify(m));
    }
    assert.equal(variants.size,expectedKinds[i]);
  }
});

// Project individual occupied cubes onto independent sets of unit-square cells.
function projectCubes(plan) {
  const views={top:new Set(),front:new Set(),right:new Set()};
  plan.forEach((row,y)=>row.forEach((height,x)=>{
    for(let z=1;z<=height;z++){
      views.top.add([x,y].join());views.front.add([x,z].join());views.right.add([y,z].join());
    }
  }));
  return views;
}
test('both orthographic tasks use occupied squares and sightlines in the stated order',()=>{
  const directions=new Set(),plans=new Set();
  for(const q of testQuestions('SF07')){
    const m=q.model,projections=projectCubes(m.plan)[m.side],length=m.side==='front'?3:2;
    const heights=Array.from({length},(_,i)=>[1,2,3].filter(z=>projections.has([i,z].join())).length);
    assert.equal(q.answer,heights.join(', '));assert.equal(new Set(q.options.map(o=>o.id)).size,4);
    directions.add(m.side);
  }
  for(const q of testQuestions('SF08')){
    const matches=q.options.filter(o=>{
      const digits=[...o.id].map(Number),p=projectCubes([digits.slice(0,3),digits.slice(3)]),v=q.model.views;
      return v.top.every((row,y)=>row.every((h,x)=>p.top.has([x,y].join())===Boolean(h)))&&
        ['front','right'].every(side=>v[side].every((h,i)=>[1,2,3].every(z=>p[side].has([i,z].join())===(z<=h))));
    });
    assert.deepEqual(matches.map(o=>o.id),[q.answer]);
    assert.equal(new Set(q.options.map(o=>o.id)).size,4);
    plans.add(q.answer);
  }
  assert.equal(directions.size,2);assert.equal(plans.size,8);
});

test('every Platonic count agrees with double-counting and Euler, and vertex angle bounds give exactly five pairs',()=>{
  for(const p of solidPlatonic){
    const {vertices,faces}=solidRegularMeshes[p.name.en],edges=new Map(),lengths=[];
    assert.equal(vertices.length,p.V);assert.equal(faces.length,p.F);
    const shadedFaces=[...solidRegularFigure(p,'en').matchAll(/<path d="([^"]+)" fill="[^"]+" stroke="none"/g)];
    assert.ok(shadedFaces.length>=2,'Show more than one face of '+p.name.en);
    if(p.V===4){
      assert.equal(shadedFaces.length,3,'Draw the tetrahedron from its vertex side');
      for(const [,path] of shadedFaces){
        const [ax,ay,bx,by,cx,cy]=path.match(/[\d.-]+/g).map(Number);
        const area=Math.abs((bx-ax)*(cy-ay)-(by-ay)*(cx-ax))/2;
        assert.ok(area>400,'Each displayed triangle must have visible width at printed scale');
      }
    }
    for(const face of faces){
      assert.equal(face.length,p.sides);
      face.forEach((i,k)=>{
        const j=face[(k+1)%face.length],key=[Math.min(i,j),Math.max(i,j)].join();
        edges.set(key,(edges.get(key)||0)+1);
        lengths.push(Math.hypot(...vertices[i].map((v,n)=>v-vertices[j][n])));
      });
    }
    assert.equal(edges.size,p.E);assert.ok([...edges.values()].every(n=>n===2));
    assert.ok(vertices.every((_,i)=>faces.filter(f=>f.includes(i)).length===p.atVertex));
    assert.ok(Math.max(...lengths)-Math.min(...lengths)<1e-9);
    assert.equal(p.F*p.sides,2*p.E);assert.equal(p.V*p.atVertex,2*p.E);assert.equal(p.V-p.E+p.F,2);
  }
  const seen=new Set();
  for(const q of testQuestions('SF09')){
    const {V,E,F,missing}=q.model;
    const counts={V:2+E-F,E:V+F-2,F:2-V+E};
    assert.equal(q.answer,String(counts[missing]));seen.add(q.model.name+missing);
  }
  assert.equal(seen.size,15);
  const pairs=new Set();
  for(const q of testQuestions('SF10')){
    const sides=q.model.sides,angle=(sides-2)*180/sides;
    assert.equal(q.model.angle,angle);
    const counts=Array.from({length:8},(_,i)=>i+3).filter(n=>n*angle<360);
    assert.equal(q.answer,counts.join(',')||'none');
    counts.forEach(n=>pairs.add(sides+','+n));
  }
  assert.deepEqual(pairs,new Set(solidPlatonic.map(p=>p.sides+','+p.atVertex)));
  assert.throws(()=>generate('SF09','seed',2),/unavailable/);
});
test('pupil sketch pages have usable space, the four worked sketches have geometry and submitted sketches await review',async()=>{
  const shapes=new Set();
  for(const id of ['SF05','SF06'])for(const q of testQuestions(id,30)){
    shapes.add(q.model.shape);
    for(const lang of ['en','zh']){
      assert.equal(solidDiagram(q,lang),'');
      assert.match(solidDiagram(q,lang,true),/class="solid-hidden"/);
      assert.match(solidDiagram(q,lang,true),/class="solid-mark"/);
    }
  }
  assert.deepEqual(shapes,new Set(['prism','pyramid','cone','cylinder']));
  const session=createSession(['SF05'],'sketch','check',1);
  answer(session,0,'I dashed the hidden edges and marked the height.');
  const summary=evidenceSummary(session);
  assert.equal(summary.manualSubmitted,1);assert.equal(summary.automaticTotal,0);
  for(const classification of ['foundation','enrichment'])for(const lang of ['en','zh']){
    const ids=solidFamilies.filter(f=>f.classification===classification).map(f=>f.id),paper=createPaper(ids,'solids-paper',ids.length,lang);
    paper.title=solidPaperTitles[classification][lang];
    assert.deepEqual(validatePaper(structuredClone(paper)),paper);
    const hash=await identity(paper),pupil=printableDocument(paper,hash,false),key=printableDocument(paper,hash,true);
    for(const item of paper.items){
      const q=item.question;assert.ok(pupil.includes(q.prompt[lang]));assert.ok(key.includes(q.solution[lang]));assert.ok(!pupil.includes(q.solution[lang]));
    }
    assert.equal((pupil.match(/<div class="polygon-drawing-space">/g)||[]).length,classification==='foundation'?2:0);
    assert.ok(!key.includes('<div class="polygon-drawing-space">'));
  }
});
