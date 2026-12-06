import {dataText} from '../math/organisation.mjs';
import {solidSketchSteps,solidViews,solidPlatonic} from '../math/solids.mjs';
import {solidLessons,solidExamples} from '../lessons/solids.mjs';
import {solidDiagram,solidVertexTable,solidRegularFigure} from '../renderers/solids.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

const solidTopic={
  route:'solids',unit:17,year:'S2',title:dataText('3-D figures','立體圖形'),
  intro:dataText('Compare solids, predict their sections and sketch them on paper. The optional lessons use three views and investigate regular polyhedra.','比較立體，預測截面，並在紙上畫出立體。選修課節進一步探討三視圖和正多面體。'),
  stepsTitle:dataText('Build the idea','逐步探索'),lessons:solidLessons,examples:solidExamples,
  worked:(q,lang)=>['sketch','read-view','euler'].includes(q.model.kind)?solidDiagram(q,lang,true):''
};

const solidCuts=[
  ['prism',true,'Leaning prism','斜角柱'],['cylinder',true,'Leaning circular cylinder','斜圓柱'],
  ['pyramid',false,'Right pyramid','直立角錐'],['cone',false,'Right circular cone','直立圓錐'],
  ['sphere',false,'Sphere through the centre','通過球心'],['sphere',false,'Sphere above the centre','在球心上方']
];
export function solidSectionResult(index,lang) {
  const entry=solidCuts[index];
  if(!entry)return '';
  const [shape,oblique]=entry,zh=lang==='zh';
  const model=shape==='sphere'?{kind:'cut',shape,cut:index===4?'sphere-centre':'sphere-offset'}:{kind:'parallel',shape,oblique};
  const captions=[
    dataText('The two rectangles have the same shape and size. Their centres shift sideways.','兩個長方形的形狀和大小相同，中心向側面移動了。'),
    dataText('Both circles have the base radius. Tilting the cylinder shifts their centres.','兩個圓形的半徑都等於底面半徑。圓柱傾斜使它們的圓心移位。'),
    dataText('The upper rectangle is closer to the apex. Its sides are shorter.','上方的長方形較接近頂點，邊長較短。'),
    dataText('The higher circle is closer to the apex and has a smaller radius.','上方的圓形較接近頂點，半徑較短。'),
    dataText('A plane through the centre gives a circle with the full radius of the sphere.','通過球心的截面是圓形，半徑等於球的半徑。'),
    dataText('The section is still circular. Moving the cut away from the centre has reduced its radius.','截面仍是圓形。切面離開球心後，截面的半徑變小了。')
  ];
  return solidDiagram({model},zh?'zh':'en')+`<p>${captions[index][lang]}</p>`;
}

function solidActivity(lesson,lang,cutIndex) {
  const zh=lang==='zh';
  if(lesson.id==='SF-L1'){
    const panel=(oblique,label)=>`<div><h3>${label}</h3>${solidDiagram({model:{kind:'classify',shape:'pyramid',square:true,oblique}},lang)}</div>`;
    return `<section class="panel"><h2>${zh?'同一正方形底面，移動頂點':'Same square base, different apex'}</h2><div class="solid-pair">${panel(false,zh?'頂點在中心正上方':'Apex above the centre')}${panel(true,zh?'頂點移向一旁':'Apex moved sideways')}</div><p>${zh?'在第二幅圖中，由頂點連到底面中心的線段仍然垂直於底面嗎？':'In the second drawing, is the line from the apex to the base centre still perpendicular to the base?'}</p></section>`;
  }
  if(lesson.id==='SF-L2'){
    return `<section class="panel"><h2>${zh?'比較截面':'Compare the sections'}</h2><label for="solid-cut">${zh?'選擇立體和切割位置':'Choose a solid and cut'}</label>
      <select id="solid-cut">${solidCuts.map((row,i)=>`<option value="${i}" ${i===cutIndex?'selected':''}>${row[zh?3:2]}</option>`).join('')}</select>
      <div id="solid-cut-result" aria-live="polite">${solidSectionResult(cutIndex,lang)}</div></section>`;
  }
  if(lesson.id==='SF-L3'){
    const shapes=[['prism','Right prism','直立角柱'],['pyramid','Right pyramid','直立角錐'],['cylinder','Right circular cylinder','直立圓柱'],['cone','Right circular cone','直立圓錐']];
    return `<section class="panel"><h2>${zh?'先畫，再比較':'Sketch first, then compare'}</h2><p>${zh?'選一個立體，先在紙上繪畫，然後打開相應的例圖，檢查虛線和垂直標記。':'Choose a solid and sketch it on paper. Open its example to check the hidden lines and perpendicular mark.'}</p>
      ${shapes.map(([shape,en,cn])=>`<details><summary>${zh?cn:en}</summary>${solidDiagram({model:{kind:'sketch',shape}},lang,true)}<p>${solidSketchSteps[shape][lang]}</p></details>`).join('')}</section>`;
  }
  if(lesson.id==='SF-L4'){
    const plan=[[1,0,2],[2,3,1]],views=solidViews(plan);
    return `<section class="panel"><h2>${zh?'從三個方向看同一組積木':'View one building from three directions'}</h2>${solidDiagram({model:{kind:'read-view',plan,side:'front'}},lang)}
      <details><summary>${zh?'畫好預測後，查看三視圖':'Sketch your predictions, then reveal the views'}</summary>${solidDiagram({model:{kind:'match-plan',views}},lang)}</details></section>`;
  }
  return `<section class="panel"><h2>${zh?'把頂角與立體配對':'Match each corner to a solid'}</h2><p>${zh?'哪些正多面體以等邊三角形作面？試用每個頂點的面數把它們區分。':'Which solids have equilateral triangular faces? Use the number of faces at a vertex to tell them apart.'}</p>${solidDiagram({model:{kind:'vertex',sides:5}},lang)}${solidVertexTable(lang)}<details><summary>${zh?'比較五種立體的形狀':'Compare the five solids'}</summary><div class="solid-gallery">${solidPlatonic.map(p=>solidRegularFigure(p,lang)).join('')}</div></details></section>`;
}
export function solidHub(lang,studied=[]) {
  return topicLessonHub(solidTopic,lang,studied)+`<p><button class="secondary" type="button" data-action="solids-enrichment-paper">${lang==='zh'?'製作選修增潤練習紙':'Make an optional enrichment worksheet'}</button></p>`;
}
export function solidLessonView(lesson,lang,cutIndex=0) {
  return topicLessonView(solidTopic,lesson,lang,solidActivity(lesson,lang,cutIndex));
}
