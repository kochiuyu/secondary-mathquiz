import {dataText} from '../math/organisation.mjs';
import {trigonometryLessons,trigonometryTitles,trigonometryExamples} from '../lessons/trigonometry.mjs';
import {trigonometryDiagram} from '../renderers/trigonometry.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

import {topicLessonActions} from './lesson-actions.mjs';
import {tgDegrees,tgThree} from '../math/trigonometry.mjs';
const tgTopic={separateScopes:true,route:'trigonometry',year:'S3',unit:27,title:dataText('Trigonometry','三角學'),
 intro:dataText('Use right triangles to find heights, distances and directions.','運用直角三角形求高度、距離與方位。'),
 lessons:trigonometryLessons,examples:trigonometryExamples,stepsTitle:dataText('Build the model','建立模型'),
 coreActions:lang=>['foundation','applications'].map(scope=>'<h3>'+trigonometryTitles[scope][lang]+'</h3>'+topicLessonActions('trigonometry',lang,null,scope==='foundation'?undefined:scope)).join(''),
 worked:(q,lang)=>trigonometryDiagram(q,lang,true)
};
export function trigonometryHub(lang,studied=[]){return topicLessonHub(tgTopic,lang,studied);}
const tgOptions=[
 ['Look from a different corner','轉換觀察角度',['A','A'],['B','B'],['Double the sides','各邊加倍']],
 ['Increase the angle','增大角度',['30°','30°'],['45°','45°'],['60°','60°']],
 ['Choose an exact angle','選擇特殊角',['30°','30°'],['45°','45°'],['60°','60°']],
 ['Find the altitude','求高',['Base 12 cm','底長 12 cm'],['Base 24 cm','底長 24 cm'],['Base 36 cm','底長 36 cm']],
 ['Turn from north','由北轉向',['N10°E','N10°E'],['S30°E','S30°E'],['S30°W','S30°W'],['N30°W','N30°W']]
];
export function trigonometryActivityResult(id,value,lang){
 const i=trigonometryLessons.findIndex(l=>l.id===id),v=Number(value);
 if(i<0||!Number.isInteger(v)||v<0||v>=tgOptions[i].length-2)return '';
 const k=v===2?2:1,d=30+15*v,a=6*(1+v),bearing=[10,150,210,330][v];
 const model=[{kind:1,u:3*k,v:4*k,w:5*k,fromB:v===1},{kind:5,d},{kind:9,angle:d},{kind:14,a,d:45},{kind:20,bearing,source:tgOptions[4][v+2][0]}][i];
 const note=[
  v===1?'sin B = 4/5 · cos B = 3/5 · tan B = 4/3':'sin A = '+3*k+'/'+5*k+' · cos A = '+4*k+'/'+5*k+' · tan A = '+3*k+'/'+4*k,
  [Math.sin,Math.cos,Math.tan].map((fn,j)=>['sin','cos','tan'][j]+' '+d+'° ≈ '+fn(tgDegrees(d)).toFixed(3)).join(' · '),
  ['sin 30° = 1/2 · cos 30° = √3/2 · tan 30° = √3/3','sin 45° = cos 45° = √2/2 · tan 45° = 1','sin 60° = √3/2 · cos 60° = 1/2 · tan 60° = √3'][v],
  'h = ('+2*a+' ÷ 2) × tan 45° = '+a+' cm',
  tgOptions[4][v+2][0]+' → '+tgThree(bearing)
 ][i];
 return '<div class="as-explore">'+trigonometryDiagram({model},lang,true)+'<p class="as-value">'+note+'</p></div>';
}
export function trigonometryLessonView(lesson,lang,settings={}){
 const id=lesson.id,[en,zh,...opts]=tgOptions[trigonometryLessons.indexOf(lesson)],z=lang==='zh';
 const current=Number(settings[id]||0);
 const options=opts.map((o,v)=>`<option value="${v}"${v===current?' selected':''}>${o[z?1:0]}</option>`).join('');
 return topicLessonView(tgTopic,lesson,lang,`<section class="panel as-activity"><h2><label for="tg-select">${z?zh:en}</label></h2>
 <select id="tg-select" data-lesson="${id}" aria-controls="tg-output">${options}</select>
 <div id="tg-output" aria-live="polite">${trigonometryActivityResult(id,current,lang)}</div></section>`);
}
