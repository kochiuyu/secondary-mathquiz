import {dataText} from '../math/organisation.mjs';
import {sectorPolygonData} from '../math/sectors.mjs';
import {sectorLessons,sectorTitles,sectorExamples} from '../lessons/sectors.mjs';
import {sectorDiagram} from '../renderers/sectors.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

const asTopic={separateScopes:true,route:'sectors',year:'S2',unit:16,title:sectorTitles.foundation,
  intro:dataText('Measure a turn, follow its arc and shade its sector. Work backwards from areas and solve problems with curved boundaries. The optional fifth lesson explores how Liu Hui estimated π.',
    '量度圓心角，沿着弧走，再把扇形塗色。由面積反求長度，處理有曲邊的圖形。第五課是選修增潤，探究劉徽怎樣估計 π。'),
  lessons:sectorLessons,examples:sectorExamples,stepsTitle:dataText('From the picture to the calculation','由圖形到算式'),
  worked:(q,lang)=>['parts','angle','formula','remainder','radius','diameter','reach','bed','dissect'].includes(q.model.kind)?sectorDiagram(q,lang,true):''
};
export function sectorHub(lang,studied=[]){
  return topicLessonHub(asTopic,lang,studied);
}
const asControls={
  'AS-L1':{values:[4,1,2,3,5,6,7,8,9,10,11],title:dataText('Move around the clock face','沿鐘面轉動'),label:dataText('How many of the 12 divisions does the hand pass through?','指針轉過 12 等份中的多少份？')},
  'AS-L2':{values:[6,3,9,12,15,18],title:dataText('Keep the same 120° turn','保持 120° 不變'),label:dataText('Radius in cm','半徑（cm）')},
  'AS-L3':{values:[49,16,25,36,64,81,100],title:dataText('Which mats fit a 10 cm square box?','哪些杯墊能放進邊長 10 cm 的正方形盒？'),label:dataText('Choose k for a whole disc of area kπ cm².','若圓形杯墊的面積為 kπ cm²，選擇 k。')},
  'AS-L4':{values:[14,7,21,28],title:dataText('A curved end for a flower bed','給花圃加上半圓'),label:dataText('Width in metres, keeping the rectangle 32 m long. Use 22/7 for π.','長方形長 32 m，選擇闊度（m）。取 π 為 22/7。')},
  'AS-L5':{values:sectorPolygonData.map(([n])=>n),title:dataText('Where do the gaps go?','空隙有甚麼變化？'),label:dataText('Sides of the inscribed regular polygon','圓內接正多邊形的邊數')}
};

export function sectorActivityResult(id,value,lang){
  const v=Number(value);
  if(!Object.hasOwn(asControls,id)||!asControls[id].values.includes(v))return '';
  const t=(en,zh)=>lang==='zh'?zh:en;
  let model,calcs,note;
  if(id==='AS-L1'){
    model={kind:'turn',a:30*v,n:12,r:6};
    calcs=[`θ = (${v}/12) × 360° = ${30*v}°`,`ℓ = (${v}/12) × 12π = ${v===1?'':v}π cm`];
    note=t('The hand is 6 cm long. Compare 4 divisions with 8. What doubles?','指針長 6 cm。比較 4 格和 8 格的情況，哪些數值加倍？');
  }else if(id==='AS-L2'){
    model={kind:'area',a:120,r:v};
    calcs=[`ℓ = (1/3) × ${2*v}π = ${2*v/3}π cm`,`A = (1/3) × ${v}²π = ${v*v/3}π cm²`];
    note=t('Compare radii 6 and 12. Does the area grow at the same rate as the arc length?','比較半徑 6 cm 和 12 cm 的情況。面積和弧長增長的倍數相同嗎？');
  }else if(id==='AS-L3'){
    const r=Math.sqrt(v);
    model={kind:'inverse',k:v};
    calcs=[`r = √${v} = ${r} cm`,`d = 2 × ${r} = ${2*r} cm`];
    note=2*r===10?t('An exact fit. The rim touches all four sides.','剛好放得下，圓周與四邊相切。'):
      2*r>10?t('The diameter is too long. Try a smaller disc.','直徑太長了。試試較小的杯墊。'):t('It fits with room to spare. Try the next size.','放得下，還有空間。試試下一個尺寸。');
  }else if(id==='AS-L4'){
    const r=v/2;
    model={kind:'bed',r,w:32};
    calcs=[t('Perimeter','周界')+` ≈ 64 + ${v} + ${v*11/7} = ${64+v+v*11/7} m`,
      t('Area','面積')+` ≈ ${32*v} + ${11*r*r/7} = ${32*v+11*r*r/7} m²`];
    note=t(`The shared diameter is inside. The arc adds π × ${r} m. The semicircle adds π × ${r}² ÷ 2 m².`,
      `共用的直徑在內部。弧長為 π × ${r} m，半圓面積為 π × ${r}² ÷ 2 m²。`);
  }else{
    const cents=sectorPolygonData.find(([n])=>n===v)[1],area=cents/100;
    model={kind:'polygon',n:v,r:10,area};
    calcs=['π'+` ≈ ${area} ÷ 100 = ${cents/10000}`];
    note=t('The radius stays at 10 cm. The polygon areas are rounded to 0.01 cm². Compare 6, 12 and 24 sides, then look at 192. Can you still see every gap?','半徑固定為 10 cm。多邊形面積取至最接近的 0.01 cm²。比較 6、12 和 24 條邊，再看看 192 條邊。你還看得見每個空隙嗎？');
  }
  return `<div class="as-explore">${sectorDiagram({model},lang,true)}<div>${calcs.map(c=>'<p class="as-value">'+c+'</p>').join('')}<p>${note}</p></div></div>`;
}
export function sectorLessonView(lesson,lang,settings={}){
  const id=lesson.id,control=asControls[id],current=control.values.find(v=>String(v)===settings[id])??control.values[0];
  const choices=control.values.map(v=>`<option value="${v}"${v===current?' selected':''}>${v}</option>`).join('');
  const activity=`<section class="panel as-activity"><h2>${control.title[lang]}</h2>
    <label for="as-select">${control.label[lang]}</label><select id="as-select" data-lesson="${id}" aria-controls="as-output">${choices}</select>
    <div id="as-output" aria-live="polite">${sectorActivityResult(id,current,lang)}</div></section>`;
  return topicLessonView(asTopic,lesson,lang,activity);
}
