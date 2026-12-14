import {dataText} from '../math/organisation.mjs';
import {centresLessons,centresTitles,centresExamples} from '../lessons/centres.mjs';
import {centresDiagram} from '../renderers/centres.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

const tcTopic={separateScopes:true,route:'centres',year:'S3',unit:24,title:centresTitles.foundation,
 intro:dataText('Compare distances to sides and vertices. Switch the construction to find each of the four centres.','比較到邊和到頂點的距離，切換作圖方式找出四個心。'),
 lessons:centresLessons,examples:centresExamples,stepsTitle:dataText('Build the argument','逐步推論'),
 worked:(q,lang)=>centresDiagram(q,lang,true)
};
export function centresHub(lang,studied=[]){return topicLessonHub(tcTopic,lang,studied);}
const tcOptions=[
 ['What is equally distant?','與甚麼等距？',['Two sides','兩邊'],['Two endpoints','兩端點']],
 ['Choose a circle','選擇圓',['Incircle','內切圓'],['Circumcircle','外接圓'],['Outside centre','圓心在外']],
 ['Compare the lines','比較各線',['Medians','中線'],['Acute','銳角'],['Right','直角'],['Obtuse','鈍角']]
];
export function centresActivityResult(id,value,lang){
 const i=centresLessons.findIndex(l=>l.id===id),v=Number(value),t=(en,zh)=>lang==='zh'?zh:en;
 if(i<0||!Number.isInteger(v)||v<0||v>=tcOptions[i].length-2)return '';
 const [kind,shape,note]=[
  [[1,'acute',t('PD = PE. Both distances meet the sides at right angles.','PD = PE。兩段距離均沿垂線量度。')],[3,'acute',t('PB = PC. M is the midpoint and PM ⟂ BC.','PB = PC。M 是中點，PM ⟂ BC。')]],
  [[5,'acute',t('The three red radii touch the sides at right angles.','三條紅色半徑分別與三邊垂直。')],[6,'acute',t('OA = OB = OC. All three vertices lie on the circle.','OA = OB = OC。三個頂點都在圓上。')],[6,'obtuse',t('OA = OB = OC even though O is outside.','雖然 O 在外面，仍有 OA = OB = OC。')]],
  [[9,'acute',t('G lies on all three medians. Look for the midpoints.','G 在三條中線上。找出各邊中點。')],[10,'acute',t('H is inside. Trace the three perpendiculars.','H 在內部。找出三條垂線。')],[10,'right',t('B = H. The legs are two of the altitudes.','B = H。兩條直角邊就是其中兩條高線。')],[10,'obtuse',t('H is outside. Follow the dashed extensions.','H 在外部。沿虛線查看延長線。')]]
 ][i][v];
 return `<div class="as-explore">${centresDiagram({model:{kind,shape}},lang,true)}<p class="as-value">${note}</p></div>`;
}
export function centresLessonView(lesson,lang,settings={}){
 const id=lesson.id,[en,zh,...opts]=tcOptions[centresLessons.indexOf(lesson)],z=lang==='zh';
 const current=Number(settings[id]||0);
 const options=opts.map((o,v)=>`<option value="${v}"${v===current?' selected':''}>${o[z?1:0]}</option>`).join('');
 return topicLessonView(tcTopic,lesson,lang,`<section class="panel as-activity"><h2><label for="tc-select">${z?zh:en}</label></h2>
 <select id="tc-select" data-lesson="${id}" aria-controls="tc-output">${options}</select>
 <div id="tc-output" aria-live="polite">${centresActivityResult(id,current,lang)}</div></section>`);
}
