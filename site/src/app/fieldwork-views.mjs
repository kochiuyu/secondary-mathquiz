import {fieldworkCase} from '../math/fieldwork.mjs';
import {dataText} from '../math/organisation.mjs';
import {fieldworkLessons,fieldworkTitles,fieldworkExamples} from '../lessons/fieldwork.mjs';
import {fieldworkDiagram} from '../renderers/fieldwork.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

const fwTopic={route:'fieldwork',year:'S3',unit:32,title:fieldworkTitles.integrated,
 intro:dataText('Make a prediction, keep a record and defend or revise your claim. Your teacher reviews the whole investigation.','先預測，記錄過程，再論證或修正猜想。教師會評閱整份研究記錄。'),
 lessons:fieldworkLessons,examples:fieldworkExamples,stepsTitle:dataText('Plan the investigation','規劃探究過程'),
 worked:(q,lang)=>fieldworkDiagram(q,lang,true)
};
export function fieldworkHub(lang,studied=[]){return topicLessonHub(fwTopic,lang,studied);}
const fwOptions=[
 ['Garden perimeter (m)','花園周界（米）','16','24','32'],
 ['Intercept of y = 2x + b','y = 2x + b 的縱截距','4','7','10'],
 ['Mean prize','平均獎分','6','9','12']
];
export function fieldworkActivityResult(id,value,lang){
 const i=fieldworkLessons.findIndex(l=>l.id===id),v=Number(value),z=lang==='zh';
 if(i<0||!Number.isInteger(v)||v<0||v>2)return '';
 const n=[4+2*v,4+3*v,6+3*v][i],{model}=fieldworkCase([1,4,6][i],n);
 const note=[
  (z?'兩邊長為 n − k 和 n + k，n = ':'Sides n − k and n + k, n = ')+n+(z?'。面積':'. Area')+' = '+n*n+' − k²',
  (z?'中點':'Midpoint')+' (u, v) → v = 2u + '+n/2,
  (z?'四張卡中 j 張各得 p 分':'j of four cards pay p each')+' → jp = '+4*n
 ][i];
 return `<div class="as-explore">${fieldworkDiagram({model},lang,true)}<p class="as-value">${note}</p></div>`;
}
export function fieldworkLessonView(lesson,lang,settings={}){
 const id=lesson.id,[en,zh,...opts]=fwOptions[fieldworkLessons.indexOf(lesson)],z=lang==='zh';
 const current=Number(settings[id]||0);
 const options=opts.map((o,v)=>`<option value="${v}"${v===current?' selected':''}>${o}</option>`).join('');
 return topicLessonView(fwTopic,lesson,lang,`<section class="panel as-activity"><h2><label for="fw-select">${z?zh:en}</label></h2>
 <select id="fw-select" data-lesson="${id}" aria-controls="fw-output">${options}</select>
 <div id="fw-output" aria-live="polite">${fieldworkActivityResult(id,current,lang)}</div>
 <a href="#${lesson.link}">${z?'重溫':'Revisit'} · ${lesson.linkTitle[lang]}</a></section>`);
}
