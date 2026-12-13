import {dataText} from '../math/organisation.mjs';
import {similarLessons,similarTitles,similarExamples} from '../lessons/similar.mjs';
import {similarDiagram} from '../renderers/similar.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

const stTopic={separateScopes:true,route:'similar',year:'S2',unit:22,title:similarTitles.foundation,
 intro:dataText('Match vertices, prove similarity and measure a tower. Test the limits of the triangle rules on other shapes. Lesson 5 is optional enrichment.','配對頂點，證明相似，再量度塔高。看看三角形的判別條件能否用於其他圖形。第五課為選修增潤。'),
 lessons:similarLessons,examples:similarExamples,stepsTitle:dataText('How to reason from the diagram','怎樣從圖形推理'),
 worked:(q,lang)=>similarDiagram(q,lang,true)
};
export function similarHub(lang,studied=[]){return topicLessonHub(stTopic,lang,studied);}
const stControls=[
 [[2,0.5,1,1.5,3],'Scale a flag','按比例改變旗幟大小','Scale factor','比例因子'],
 [[50,35,60,80,90],'Hold two sides fixed','固定兩條邊','Included angle at B and Q in degrees','B 和 Q 處的夾角（度）'],
 [[6,4,8,10,12],'Move the parallel segment','移動平行線段','AD in cm when AB = 16 cm','AB = 16 cm 時的 AD（cm）'],
 [[60,45,75,90],'Tilt a rhombus','改變菱形的角度','Interior angle in degrees','內角（度）'],
 [[1,0,2,3,4],'Predict the next stage','預測下一階段','Stage number','階段編號']
];
export function similarActivityResult(id,value,lang){
 const i=similarLessons.findIndex(l=>l.id===id),v=Number(value),t=(en,zh)=>lang==='zh'?zh:en;
 if(!stControls[i]?.[0].includes(v))return '';
 let model,result,note;
 if(i===0){
  model={kind:1,factor:v};
  result=`AB = 8 cm, PQ = ${8*v} cm · BC = 6 cm, QR = ${6*v} cm`;
  note=t('The copy is reflected. Which setting makes the two triangles congruent?','副本經過反射。選哪個數值可使兩三角形全等？');
 }else if(i===1){
  model={kind:6,x:v};
  result=`∠B = ∠Q = ${v}° · PQ/AB = 8/4 = QR/BC = 6/3`;
  note=t('The angle changes in both triangles. Why is the scale factor still 2?','兩三角形的夾角一起改變。為甚麼比例因子仍是 2？');
 }else if(i===2){
  model={kind:9,a:v,b:16};
  result=`DE/12 = ${v}/16 · DE = ${.75*v} cm`;
  note=t('DE stays parallel to BC, which is 12 cm long. Predict DE when D is the midpoint.','DE 保持與長 12 cm 的 BC 平行。若 D 為中點，預測 DE 的長度。');
 }else if(i===3){
  model={kind:11,x:v};
  result=`${v}° + ${180-v}° = 180°`;
  note=v===90?t('All angles now match the square. The rhombus is a square too.','所有角均與正方形配對。這菱形也是正方形。'):t('The sides are still equal, but the angles differ from those of a square.','各邊仍等長，但角度與正方形不同。');
 }else{
  model={kind:14,n:v};
  result=t('Smallest triangles','最小三角形數目')+' = '+3**v+' · '+t('Side','邊長')+' = '+16/2**v+' cm';
  note=t('Start with a 16 cm side. Compare consecutive stages. What triples and what halves?','原來的邊長為 16 cm。比較相鄰階段。甚麼變成三倍？甚麼減半？');
 }
 return `<div class="as-explore">${similarDiagram({model},lang,true)}<div><p class="as-value">${result}</p><p>${note}</p></div></div>`;
}
export function similarLessonView(lesson,lang,settings={}){
 const id=lesson.id,[values,en,zh,label,cn]=stControls[similarLessons.indexOf(lesson)];
 const current=values.find(v=>String(v)===settings[id])??values[0];
 const options=values.map(v=>`<option value="${v}"${v===current?' selected':''}>${v}</option>`).join('');
 const activity=`<section class="panel as-activity"><h2>${lang==='zh'?zh:en}</h2>
 <label for="st-select">${lang==='zh'?cn:label}</label><select id="st-select" data-lesson="${id}" aria-controls="st-output">${options}</select>
 <div id="st-output" aria-live="polite">${similarActivityResult(id,current,lang)}</div></section>`;
 return topicLessonView(stTopic,lesson,lang,activity);
}
