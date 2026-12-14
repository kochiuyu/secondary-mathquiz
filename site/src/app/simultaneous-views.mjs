import {dataText} from '../math/organisation.mjs';
import {simultaneousLessons,simultaneousTitles,simultaneousExamples} from '../lessons/simultaneous.mjs';
import {simultaneousDiagram} from '../renderers/simultaneous.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

const seTopic={route:'simultaneous',year:'S2',unit:9,title:simultaneousTitles.foundation,
 intro:dataText('Plot solutions, find a common point and use two equations to check a real bill.','繪畫直線，找出公共點，再用兩條方程核對帳單。'),
 lessons:simultaneousLessons,examples:simultaneousExamples,stepsTitle:dataText('Follow the algebra','逐步推算'),
 worked:(q,lang)=>simultaneousDiagram(q,lang,true)
};
export function simultaneousHub(lang,studied=[]){return topicLessonHub(seTopic,lang,studied);}
const seOptions=[
 ['Change the equation','更改方程','x + y = 3','x = 2','y = 2'],
 ['Move the second line','移動第二條直線','x + y = 2','x + y = 4','x + y = 6'],
 ['Eliminate x','消去 x','3x + 2y = 12','2x + 2y = 11','2x + 2y = 10'],
 ['Change the basket','更改購物籃','2x + 3y','x + 3y','2x + y'],
 ['Change the receipt','更改收據','$31','$32','$34']
];
export function simultaneousActivityResult(id,value,lang){
 const i=simultaneousLessons.findIndex(l=>l.id===id),v=Number(value),t=(en,zh)=>lang==='zh'?zh:en;
 if(i<0||!Number.isInteger(v)||v<0||v>2)return '';
 let model,note;
 const item=seOptions[i][2+v];
 if(i===0){
  model={given:[item],lines:[[[1,1,3]],[[1,0,2]],[[0,1,2]]][v],points:[[2,v?2:1]]};
  note=[t('(2, 1) works. (2, 2) does not.','(2, 1) 符合，(2, 2) 不符合。'),t('Vertical. Only y varies.','鉛垂線。只有 y 改變。'),t('Horizontal. Only x varies.','水平線。只有 x 改變。')][v];
 }else if(i===1){
  const n=v+1;
  model={given:['y = x',item],lines:[[1,-1,0],[1,1,2*n]],points:[[n,n]]};
  note=`(${n}, ${n}) · ${n} + ${n} = ${2*n}`;
 }else if(i===2){
  model={given:['x + y = 5',item],work:['− (2x + 2y = 10)',['x = 2','0 = 1','0 = 0'][v]]};
  note=[t('One solution (2, 3)','唯一解 (2, 3)'),t('No solutions','沒有解'),t('Infinitely many solutions','無限多個解')][v];
 }else if(i===3){
  model={given:['x = $5     y = $3',item],work:[['2 × 5 + 3 × 3','5 + 3 × 3','2 × 5 + 3'][v]]};
  note=t('Cost','總額')+' $'+[19,14,13][v];
 }else{
  const n=[31,32,34][v];
  model={given:['x + y = 5','8x + 5y = '+n],work:['3x = '+(n-25)]};
  note=[t('2 adult, 3 child','成人票 2 張，兒童票 3 張'),t('7/3 adult tickets is impossible.','成人票不可能有 7/3 張。'),t('3 adult, 2 child','成人票 3 張，兒童票 2 張')][v];
 }
 return `<div class="as-explore">${simultaneousDiagram({model},lang,true)}<p class="as-value">${note}</p></div>`;
}
export function simultaneousLessonView(lesson,lang,settings={}){
 const id=lesson.id,[en,zh,...opts]=seOptions[simultaneousLessons.indexOf(lesson)],z=lang==='zh';
 const current=Number(settings[id]||0);
 const options=opts.map((o,v)=>`<option value="${v}"${v===current?' selected':''}>${o}</option>`).join('');
 return topicLessonView(seTopic,lesson,lang,`<section class="panel as-activity"><h2><label for="se-select">${z?zh:en}</label></h2>
 <select id="se-select" data-lesson="${id}" aria-controls="se-output">${options}</select>
 <div id="se-output" aria-live="polite">${simultaneousActivityResult(id,current,lang)}</div></section>`);
}
