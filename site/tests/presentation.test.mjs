import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generate} from '../src/math/registry.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {pdChartNames,presentationFamilies,presentationFeedback} from '../src/math/presentation.mjs';
import {presentationExamples,presentationLessons,recordedPresentationExamples} from '../src/lessons/presentation.mjs';
import {presentationHub,presentationLessonView} from '../src/app/presentation-views.mjs';
import {pdExploreResult,presentationDiagram,presentationWorked} from '../src/renderers/presentation.mjs';
import {escape} from '../src/renderers/math.mjs';
import {createSession,avoidExposedExamples,answer,setReason,evidenceSummary,validateBackup} from '../src/app/session.mjs';
import {createPaper,identity,validatePaper,questionSnapshotMatches} from '../src/papers/paper.mjs';
import {renderPaper,printableDocument} from '../src/papers/render.mjs';

const ids=presentationFamilies.map(f=>f.id);
const sample=(id,n)=>generate(id,'chart-test-'+n);
const attrs=(html,tag,cls)=>[...html.matchAll(new RegExp(`<${tag} class="${cls}" ([^>]+)>`,'g'))]
  .map(m=>Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map(a=>[a[1],a[2]])));

test('five bilingual chart lessons map exactly the five S1 Foundation objectives and use authentic examples',()=>{
  const {records}=JSON.parse(readFileSync(new URL('../curriculum/catalogue.json',import.meta.url)));
  const s1=records.filter(r=>r.unit===29&&r.stage==='js'&&r.suggested_route==='S1');
  assert.ok(s1.every(r=>r.official_classification==='foundation'));
  assert.deepEqual(new Set(presentationFamilies.map(f=>f.objective)),new Set(s1.map(r=>r.id)));
  assert.deepEqual(presentationLessons.flatMap(l=>l.families).sort(),ids);
  assert.equal(new Set(ids).size,13);assert.equal(presentationLessons.length,5);
  for(const l of presentationLessons)for(const lang of ['en','zh']){
    const html=presentationLessonView(l,lang);
    assert.ok(presentationHub(lang).includes(l.title[lang]));
    assert.ok(html.includes(escape(l.reveal[lang]))&&html.includes(`data-action="presentation-paper" data-lesson="${l.id}"`));
    for(const q of presentationExamples(l)){
      assert.equal(q.classification,'foundation');assert.ok(questionSnapshotMatches(q));
      assert.ok(html.includes(escape(q.solution[lang]))&&html.includes(escape(q.prompt[lang])));
    }
  }
  assert.deepEqual(recordedPresentationExamples([]),[]);
  assert.throws(()=>generate('PD01','seed',2));assert.throws(()=>generate('PD02','x'.repeat(81)));
});

test('stem rows reconstruct every original observation, empty stems and duplicates; rank answers follow the printed key',()=>{
  let empty=false,zero=false;const ranks=new Set();
  for(let i=0;i<500;i++)for(const id of ['PD01','PD02']){
    const q=sample(id,i),sorted=q.model.values.slice().sort((a,b)=>a-b);
    const html=id==='PD01'?presentationWorked(q,'en'):presentationDiagram(q,'en');
    const rows=[...html.matchAll(/<tr><th scope="row">(\d+)<\/th><td>([\d　]*)<\/td><\/tr>/g)].map(m=>[+m[1],m[2].trim()?m[2].trim().split(/\s+/u).map(Number):[]]);
    const recovered=rows.flatMap(([stem,leaves])=>leaves.map(leaf=>10*stem+leaf));
    assert.deepEqual(recovered,sorted);assert.match(html,/2 \| 4 represents 24 minutes/);
    assert.equal(rows.length,1+Math.floor(sorted.at(-1)/10)-Math.floor(sorted[0]/10));
    assert.ok(new Set(recovered).size<recovered.length);
    empty||=rows.some(([,v])=>!v.length);zero||=rows.some(([,v])=>v.includes(0));
    if(id==='PD02'){assert.equal(+q.answer,recovered[q.model.rank-1]);ranks.add(q.model.rank);}
    else{assert.match(presentationDiagram(q,'zh'),/data-chart="stem-frame"/);assert.equal(q.contract.type,'manual');}
  }
  assert.ok(empty&&zero);assert.equal(ranks.size,5);
});

test('histogram rectangles occupy contiguous class spans and independently decode to the grouped frequencies',()=>{
  let zero=false;const variants=new Set();
  for(let i=0;i<500;i++)for(const id of ['PD03','PD04']){
    const q=sample(id,i),m=q.model;
    const html=id==='PD03'?presentationWorked(q,'en'):presentationDiagram(q,'en');
    const bars=attrs(html,'rect','pd-bar');assert.equal(bars.length,4);
    const decoded=bars.map(b=>Math.round(Number(b.height)*5*m.step/119));
    assert.deepEqual(decoded,m.counts);assert.ok(bars.every(b=>Math.abs(+b.height + +b.y-151)<1e-8));
    bars.slice(1).forEach((b,j)=>assert.equal(+b.x,+bars[j].x + +bars[j].width));
    assert.equal(new Set(bars.map(b=>b.width)).size,1);
    zero||=decoded.includes(0);
    if(id==='PD04'){
      const expected=m.modal?m.start+m.width*decoded.indexOf(Math.max(...decoded)):decoded.slice(m.index,m.index+2).reduce((a,b)=>a+b,0);
      assert.equal(+q.answer,expected);variants.add(m.modal);
    }else{
      assert.doesNotMatch(presentationDiagram(q,'zh'),/class="pd-bar"/);
      assert.match(presentationDiagram(q,'zh'),/data-chart="blank"/);
    }
  }
  assert.ok(zero);assert.equal(variants.size,2);
});

test('the rainfall bars and temperature points use independent parallel scales and yield the cross-series answers',()=>{
  const warmMonths=new Set(),differences=new Set();
  for(let i=0;i<500;i++)for(const id of ['PD05','PD06']){
    const q=sample(id,i),m=q.model,html=presentationDiagram(q,'zh');
    const rain=attrs(html,'rect','pd-bar').map(b=>Math.round((151-b.y)*5*m.rainStep/119));
    const temp=attrs(html,'circle','pd-point').map(p=>Math.round(m.base+(151-p.cy)*5*m.tempStep/119));
    assert.deepEqual(rain,m.rain);assert.deepEqual(temp,m.temp);
    const warm=temp.indexOf(Math.max(...temp)),wet=rain.indexOf(Math.max(...rain)),dry=rain.indexOf(Math.min(...rain));
    assert.equal(new Set(temp).size,4);assert.equal(new Set(rain).size,4);
    if(id==='PD05'){assert.equal(+q.answer,rain[warm]);warmMonths.add(warm);}
    else{assert.equal(+q.answer,Math.abs(temp[wet]-temp[dry]));differences.add(q.answer);}
    assert.match(html,/帶圓點的折線讀右軸/);assert.match(html,/讀取圖中數據/);
  }
  assert.equal(warmMonths.size,4);assert.ok(differences.size>=4);
});

test('all five chart choices match a distinct reader purpose; votes and sectors preserve counts and sum to a whole',()=>{
  const coverage=new Set(),positions=new Set();
  for(let i=0;i<500;i++){
    const q=sample('PD07',i),m=q.model,ans=q.answer;
    assert.equal(q.options.length,5);assert.equal(new Set(q.options.map(o=>o.id)).size,5);
    for(const o of q.options)assert.equal(markAnswer(q.contract,o.id).status,o.id===ans?'correct':'incorrect');
    assert.match(presentationWorked(q,'en'),new RegExp(`data-chart="${ans}"`));
    if(m.kind==='votes')assert.equal(ans,q.prompt.en.includes('whole')?'pie':'bar');
    else assert.equal(ans,{stem:'stem',hist:'hist',trend:'line'}[m.kind]);
    coverage.add(ans);positions.add(q.options.findIndex(o=>o.id===ans));
    const task=sample('PD08',i),votes=task.model.counts,total=votes.reduce((a,b)=>a+b,0);
    const chart=presentationWorked(task,'zh'),sectors=attrs(chart,'path','pd-sector');
    assert.equal(sectors.length,3);assert.deepEqual(votes.map(n=>100*n/total).sort((a,b)=>a-b),[20,30,50]);
    for(const v of votes){assert.ok(chart.includes(`>${100*v/total}%</text>`));assert.ok(task.solution.en.includes(String(360*v/total)));}
    assert.ok(presentationDiagram(task,'en').includes('data-chart="blank"'));
  }
  assert.deepEqual(coverage,new Set(Object.keys(pdChartNames)));assert.equal(positions.size,5);
});

test('headline judgements use the underlying counts and the worked pictograms restore equal symbol areas',()=>{
  const cases=new Set(),factors=new Set();
  for(let i=0;i<500;i++){
    const q=sample('PD09',i),m=q.model,[a,b]=m.counts;
    const trueClaim=m.claim==='difference'?b-a===m.reported:b===2*a;
    assert.equal(q.answer,trueClaim?'yes':'no');cases.add([m.claim,m.baseline>0,trueClaim].join());
    const bars=attrs(presentationDiagram(q,'en'),'rect','pd-bar');
    assert.ok(Math.abs(+bars[1].height / +bars[0].height-(b-m.baseline)/(a-m.baseline))<1e-8);
    const task=sample('PD10',i),model=task.model;
    const original=attrs(presentationDiagram(task,'en'),'circle','pd-symbol'),symbols=attrs(presentationWorked(task,'en'),'circle','pd-symbol');
    assert.equal(original.length,2);assert.equal(Math.pow(original[1].r/original[0].r,2),model.factor**2);
    const levels=[...new Set(symbols.map(s=>s.cy))];
    assert.deepEqual(levels.map(y=>symbols.filter(s=>s.cy===y).length*model.unit),model.counts);
    assert.equal(new Set(symbols.map(s=>s.r)).size,1);factors.add(model.factor);
  }
  assert.equal(cases.size,8);assert.equal(factors.size,2);
});

test('feedback identifies leaf digits, class heights and a reading from the other weather axis',()=>{
  const wrong=new Set();
  for(let i=0;i<35;i++)for(const id of ['PD02','PD04','PD05','PD06']){
    const q=sample(id,i),m=q.model;
    if(id==='PD04'&&!m.modal)continue;
    const v=id==='PD02'?Number(q.answer)%10:id==='PD04'?Math.max(...m.counts):id==='PD05'?Math.max(...m.temp):Math.max(...m.rain)-Math.min(...m.rain);
    if(Number(q.answer)===v)continue;
    const input=String(v)+'/1';
    assert.equal(markAnswer(q.contract,input).status,'incorrect');
    const msg=presentationFeedback(q,input);assert.notEqual(msg.en,q.hint.en);assert.notEqual(msg.zh,q.hint.zh);wrong.add(id);
    assert.deepEqual(presentationFeedback(q,'abc'),q.hint);
  }
  assert.equal(wrong.size,4);
});

test('switching the chart or baseline keeps the same data in both languages',()=>{
  for(const lang of ['en','zh']){
    assert.match(pdExploreResult('votes','pie',lang),/>50%<\/text>/);
    assert.match(pdExploreResult('votes','bar',lang),/data-chart="bar"/);
    for(const value of ['0','40']){
      const html=pdExploreResult('baseline',value,lang),bars=attrs(html,'rect','pd-bar');
      assert.match(html,/>45<\/text>/);assert.match(html,/>50<\/text>/);
      assert.ok(Math.abs(bars[1].height/bars[0].height-(50-Number(value))/(45-Number(value)))<1e-8);
    }
  }
  assert.throws(()=>pdExploreResult('baseline','45','en'));
});

test('checks, backups and bilingual pupil/key papers preserve the same versioned charts and five manual responses',()=>{
  const studied=presentationLessons.map(l=>'lesson:'+l.id+':v1'),seen=recordedPresentationExamples(studied);
  const s=avoidExposedExamples(createSession(ids,'chart-session','check',ids.length),[],seen);
  for(const [i,q] of s.items.entries()){
    const manual=q.contract.type==='manual',entry=manual?'Diagram on paper':q.answer;
    assert.ok(!seen.some(e=>e.exposureKey===q.exposureKey));
    assert.equal(answer(s,i,entry,'zh').status,manual?'manual':'correct');setReason(s,i,'Read the scale and the unit.');
  }
  const stats=evidenceSummary(s);assert.equal(stats.automaticTotal,8);assert.equal(stats.independentCorrect,8);assert.equal(stats.manualSubmitted,5);
  const profile={name:'Charts',studied,sessions:[s]};assert.deepEqual(validateBackup(JSON.parse(JSON.stringify({kind:'secondary-mathquiz-progress',schema:1,profile}))),profile);
  for(const lang of ['en','zh']){
    const p=createPaper(ids,'chart-paper',ids.length,lang),pupil=renderPaper(p,'abcd1234'),key=printableDocument(p,'abcd1234',true);
    assert.deepEqual(validatePaper(JSON.parse(JSON.stringify(p))),p);
    assert.equal((pupil.match(/data-chart="blank"/g)||[]).length,4);assert.match(pupil,/data-chart="stem-frame"/);
    assert.doesNotMatch(pupil,/data-chart="icons"|class="solution"/);
    for(const html of [pupil,key])assert.equal((html.match(/<ol type="A" class="paper-reading-choices">/g)||[]).length,3);
    assert.doesNotMatch(key,/<(?:svg|table) class="[^"]+" data-chart="(?:blank|stem-frame)"/);assert.match(key,/data-chart="icons"/);
    for(const {question:q} of p.items){assert.ok(key.includes(escape(q.solution[lang])));assert.ok(!pupil.includes(escape(q.solution[lang])));}
    p.items[0].question.model.values[0]++;assert.throws(()=>validatePaper(p),/snapshot/);
  }
});

test('raw waits tally into four adjacent bars, with all boundaries, repeats and empty classes retained',()=>{
  const widths=new Set(),emptyClasses=new Set();
  for(let i=0;i<350;i++){
    const q=sample('PD11',i),{start,width,values,counts}=q.model;
    const actual=Array.from({length:4},(_,j)=>values.filter(v=>v>=start+j*width&&v<start+(j+1)*width).length);
    widths.add(width);counts.forEach((n,j)=>{if(!n)emptyClasses.add(j);});
    assert.equal(actual.reduce((a,b)=>a+b,0),values.length);assert.deepEqual(actual,counts);
    assert.ok(values.some(v=>v>start&&(v-start)%width===0));assert.ok(new Set(values).size<values.length);
    for(const lang of ['en','zh']){
      const pupil=presentationDiagram(q,lang),key=presentationDiagram(q,lang,true);
      assert.deepEqual([...pupil.matchAll(/<li>(\d+)<\/li>/g)].map(m=>Number(m[1])),values);
      assert.match(pupil,/data-chart="blank"/);assert.doesNotMatch(pupil,/<table|class="pd-bar"/);
      const bars=attrs(key,'rect','pd-bar');
      assert.equal(bars.length,4);
      bars.forEach((bar,j)=>{
        assert.ok(Math.abs(Number(bar.height)*5/119-actual[j])<1e-9);
        if(j)assert.equal(Number(bar.x),Number(bars[j-1].x)+Number(bars[j-1].width));
        assert.ok(key.includes(escape(`${start+j*width} ≤ t < ${start+(j+1)*width}`)));
      });
    }
    assert.equal(markAnswer(q.contract,'Drawn on paper').status,'manual');
  }
  assert.equal(widths.size,3);assert.equal(emptyClasses.size,4);
});

test('the meeting point reads midway between ticks on each independent scale and has one correct pair',()=>{
  const months=new Set(),positions=new Set(),heights=new Set();
  for(let i=0;i<350;i++){
    const q=sample('PD12',i),m=q.model;
    months.add(m.month);positions.add(q.options.findIndex(o=>o.id===q.answer));
    const html=presentationDiagram(q,'en'),bars=attrs(html,'rect','pd-bar'),points=attrs(html,'circle','pd-point');
    const level=(151-Number(points[m.month].cy))*5/119;
    assert.ok(Math.abs(level*2-Math.round(level*2))<1e-8);assert.equal(Math.round(level*2)%2,1);heights.add(Math.round(level*2));
    assert.equal(Number(points[m.month].cx),Number(bars[m.month].x)+Number(bars[m.month].width)/2);
    assert.equal(Number(points[m.month].cy),Number(bars[m.month].y));
    assert.equal(points.filter((point,j)=>Math.abs(Number(point.cy)-Number(bars[j].y))<1e-8).length,1);
    const rain=Math.round(level*m.rainStep),temperature=Math.round(m.base+level*m.tempStep);
    assert.equal(rain,m.rain[m.month]);assert.equal(temperature,m.temp[m.month]);assert.notEqual(rain,temperature);
    const correct=q.options.filter(o=>o.label.en===`${rain} mm of rain, ${temperature} °C`);
    assert.equal(correct.length,1);assert.equal(markAnswer(q.contract,correct[0].id).status,'correct');
    assert.equal(new Set(q.options.map(o=>o.label.zh)).size,4);
    for(const o of q.options.filter(o=>o.id!==correct[0].id))assert.notDeepEqual(presentationFeedback(q,o.id),q.hint);
  }
  assert.equal(months.size,4);assert.equal(positions.size,4);assert.equal(heights.size,3);
  for(const [choice,axis,x,word] of [['rain','left',45,'15 mm'],['temperature','right',315,'22 °C']]){
    const html=pdExploreResult('weather',choice,'en'),guide=attrs(html,'path','pd-reading-guide')[0];
    assert.equal(guide['data-axis'],axis);assert.ok(guide.d.endsWith('H'+x));assert.ok(html.includes(word));
    assert.match(pdExploreResult('weather',choice,'zh'),/class="pd-reading"/);
  }
});

test('survey pie sectors use selections and the worked bars use respondents, including valid one-choice posters',()=>{
  const cases=new Set(),clubs=new Set(),percentages=new Set();
  for(let i=0;i<350;i++){
    const q=sample('PD13',i),m=q.model,total=m.counts.reduce((a,b)=>a+b,0);
    cases.add(m.picks);clubs.add(m.index);percentages.add(Number(q.answer));
    assert.equal(total,m.pupils*m.picks);assert.ok(m.counts.every(n=>n<=m.pupils));
    assert.equal(Number(q.answer),100*m.counts[m.index]/m.pupils);
    assert.equal(markAnswer(q.contract,q.answer).status,'correct');
    const sector=String(100*m.counts[m.index]/total);
    assert.equal(markAnswer(q.contract,sector).status,m.picks===1?'correct':'incorrect');
    if(m.picks===2)assert.notDeepEqual(presentationFeedback(q,sector),q.hint);
    for(const lang of ['en','zh']){
      const pupil=presentationDiagram(q,lang),key=presentationWorked(q,lang);
      assert.match(pupil,/data-chart="survey-pie"/);assert.doesNotMatch(pupil,/data-chart="survey-bars"/);
      assert.equal(attrs(pupil,'path','pd-sector').length,3);
      const labels=[...pupil.matchAll(/>(\d+)%<\/text>/g)].map(m=>Number(m[1]));
      assert.deepEqual(labels,m.counts.map(n=>100*n/total));assert.equal(labels.reduce((a,b)=>a+b),100);
      const bars=attrs(key,'rect','pd-bar');
      assert.deepEqual(bars.map(b=>Math.round(Number(b.height)*100/119)),m.counts.map(n=>100*n/m.pupils));
    }
  }
  assert.equal(cases.size,2);assert.equal(clubs.size,3);assert.ok(percentages.has(100));
});

test('existing chart papers retain their identities and lessons record only examples actually shown',async()=>{
  const previous=ids.slice(0,10);
  for(const [lang,expected] of [['en','63380892eacfcb90070f45f843170dc30314aba6df07d651115ac2a960ecc575'],['zh','4183b7e078c47c611c1e03ee25de070ff46fff15393a750a873641c651bd7d1c']]){
    const original=createPaper(previous,'legacy-presentation-review',10,lang);
    assert.equal(await identity(validatePaper(original)),expected);
  }
  for(const l of presentationLessons){
    const marker='lesson:'+l.id+':v',old=recordedPresentationExamples([marker+'1']),current=recordedPresentationExamples([marker+(l.studyVersion||1)]);
    assert.deepEqual(old.map(q=>q.id),l.families.slice(0,2));
    assert.deepEqual(current.map(q=>q.id),l.families);assert.deepEqual(current.slice(0,2),old);
    assert.deepEqual(recordedPresentationExamples([marker+'1',marker+(l.studyVersion||1)]),current);
  }
  assert.throws(()=>createPaper(ids,'too-many',14,'en'));assert.throws(()=>createSession(ids,'too-many','check',14));
});
