import {dataText} from '../math/organisation.mjs';
import {sectionLessons,sectionTitles,sectionExamples} from '../lessons/section.mjs';
import {sectionDiagram} from '../renderers/section.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

const sdTopic={separateScopes:true,route:'section',year:'S3',unit:26,title:dataText('Rectangular coordinates','直角坐標系'),
 intro:dataText('Use distances, midpoints and slopes to prove geometric results. Explore division ratios.','運用距離、中點及斜率證明幾何結果，並探究內分與外分。'),
 lessons:sectionLessons,examples:sectionExamples,stepsTitle:dataText('Follow the changes','追蹤坐標變化'),
 worked:(q,lang)=>sectionDiagram(q,lang,true)
};
export function sectionHub(lang,studied){return topicLessonHub(sdTopic,lang,studied);}
const sdOptions=[
 ['Choose a journey','選擇路程',['East and north','向東及向北'],['West and south','向西及向南'],['A longer route','較長路程']],
 ['Choose an endpoint','選擇端點',['B(5, 5)','B(5, 5)'],['B(−1, 3)','B(−1, 3)'],['B(2, 0)','B(2, 0)']],
 ['Choose a direction','選擇方向',['Rising','上升'],['Horizontal','水平'],['Vertical','鉛垂']],
 ['Compare with slope 2','與斜率 2 比較',['Parallel','平行'],['Perpendicular','垂直'],['Neither','兩者皆非']],
 ['Choose a proof','選擇證明',['Right angle','直角'],['Common midpoint','共同中點'],['Different midpoints','不同中點']],
 ['Internal AP : PB','內分比 AP : PB',['1 : 2','1 : 2'],['1 : 1','1 : 1'],['2 : 1','2 : 1']],
 ['External AP : PB','外分比 AP : PB',['2 : 1','2 : 1'],['1 : 2','1 : 2'],['3 : 2','3 : 2']]
];
export function sectionActivityResult(id,value,lang){
 const index=sectionLessons.findIndex(l=>l.id===id),v=Number(value);
 const i=[0,1,4,5,6,2,3][index];
 if(index<0||![0,1,2].includes(v))return '';
 if(i>=4){
  const z=lang==='zh',A={a:0,b:0},model=i===4?{...A,kind:13,x:[2,3,0][v],y:[4,0,3][v]}:i===5?{...A,kind:13,x:[2,4,2][v],y:[4,-2,-4][v]}:
   v===0?{...A,kind:17,x:2,y:2,c:-2,d:2}:{...A,kind:18,x:2,y:2,c:6,d:v===1?3:5,r:4,s:1};
  const note=i===4?['m = 4/2 = 2','m = 0/3 = 0',z?'3/0 沒有定義':'3/0 is undefined'][v]:
   i===5?['m = 2','m = −1/2, 2 × (−1/2) = −1','m = −2, 2 × (−2) = −4'][v]:
   ['m(AB) × m(AC) = 1 × (−1) = −1','M(AC) = M(BD) = (3, 1.5)','M(AC) = (3, 2.5) ≠ M(BD) = (3, 1.5)'][v];
  const points='A(0, 0), B('+model.x+', '+model.y+')'+(i===6?', C('+model.c+', '+model.d+')'+(v?', D(4, 1)':''):'');
  return `<div class="as-explore">${sectionDiagram({model},lang,true)}<p class="as-value">${points}<br>${note}</p></div>`;
 }
 const a=-3,b=-1,[x,y]=i===0?[[0,3],[-6,-5],[2,11]][v]:i===1?[[5,5],[-1,3],[2,0]][v]:[3,2];
 const [m,n]=i<2?[1,1]:i===2?[[1,2],[1,1],[2,1]][v]:[[2,1],[1,2],[3,2]][v];
 const d=i===3?m-n:m+n,p=a+m*(x-a)/d,q=b+m*(y-b)/d;
 const model={kind:[1,3,5,9][i],a,b,x,y,p,q,m,n};
 const formula=i===0?'AB = √[('+ (x-a)+')² + ('+(y-b)+')²] = '+Math.round(Math.hypot(x-a,y-b)):
  i===1?'M = ('+p+', '+q+')':'t = '+m+'/('+d+'), P = (−3 + 6t, −1 + 3t) = ('+p+', '+q+')';
 return `<div class="as-explore">${sectionDiagram({model},lang,true)}<p class="as-value">A(−3, −1), B(${x}, ${y})<br>${formula}</p></div>`;
}
export function sectionLessonView(lesson,lang,settings={}){
 const id=lesson.id,[en,zh,...opts]=sdOptions[sectionLessons.indexOf(lesson)],z=lang==='zh';
 const current=Number(settings[id]||0);
 const options=opts.map((o,v)=>`<option value="${v}"${v===current?' selected':''}>${o[z?1:0]}</option>`).join('');
 return topicLessonView(sdTopic,lesson,lang,`<section class="panel as-activity"><h2><label for="sd-select">${z?zh:en}</label></h2>
 <select id="sd-select" data-lesson="${id}" aria-controls="sd-output">${options}</select>
 <div id="sd-output" aria-live="polite">${sectionActivityResult(id,current,lang)}</div></section>`);
}
