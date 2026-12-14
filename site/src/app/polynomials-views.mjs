import {dataText} from '../math/organisation.mjs';
import {polynomialsLessons,polynomialsTitles,polynomialsExamples} from '../lessons/polynomials.mjs';
import {polynomialsDiagram} from '../renderers/polynomials.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

const plTopic={route:'polynomials',year:'S2',unit:11,title:polynomialsTitles.foundation,
 intro:dataText('Keep signs with their terms, build products in a table and work backwards to find factors.','保留每項的符號，用表格展開，再逆向找出因式。'),
 lessons:polynomialsLessons,examples:polynomialsExamples,stepsTitle:dataText('Follow the terms','逐項追蹤'),
 worked:(q,lang)=>polynomialsDiagram(q,lang,true)
};
export function polynomialsHub(lang,studied=[]){return topicLessonHub(plTopic,lang,studied);}
const plOptions=[
 ['Rearrange the same three terms','重新排列三項',['Original','原式'],['Ascending','升冪'],['Descending','降冪']],
 ['Change the second bracket','改變第二個括號',['x + 3','x + 3'],['x − 3','x − 3'],['x + y','x + y']],
 ['Which rows give 2x² + 7x + 3?','哪兩行相乘得 2x² + 7x + 3？',['(2x + 3)(x + 1)','(2x + 3)(x + 1)'],['(2x + 1)(x + 3)','(2x + 1)(x + 3)'],['(2x − 1)(x − 3)','(2x − 1)(x − 3)']]
];
export function polynomialsActivityResult(id,value,lang){
 const i=polynomialsLessons.findIndex(l=>l.id===id),v=Number(value),t=(en,zh)=>lang==='zh'?zh:en;
 if(i<0||!Number.isInteger(v)||v<0||v>2)return '';
 let model,note;
 if(i===0){
  const rows=[['−2x','+4','+x³'],['4','−2x','+x³'],['x³','−2x','+4']];
  model={kind:4,given:'−2x + 4 + x³',rows:[rows[v]]};
  note=t('Powers of x','x 的冪次')+' · '+['1, 0, 3','0, 1, 3','3, 1, 0'][v];
 }else if(i===1){
  model={kind:7,given:'(x + 2)('+plOptions[1][v+2][0]+')',rows:[
   ['×','x',['3','−3','y'][v]],['x','x²',['3x','−3x','xy'][v]],['2','2x',['6','−6','2y'][v]]
  ]};
  note=['x² + 5x + 6','x² − x − 6','x² + xy + 2x + 2y'][v];
 }else{
  model={kind:12,given:plOptions[2][v+2][0],rows:[['2x',['+3','+1','−1'][v]],['x',['+1','+3','−3'][v]]]};
  note=['2x + 3x = 5x','6x + x = 7x','−6x − x = −7x'][v]+' · '+(v===1?t('Match','符合'):t('Try again','再試一次'));
 }
 return `<div class="as-explore">${polynomialsDiagram({model},lang,true)}<p class="as-value">${note}</p></div>`;
}
export function polynomialsLessonView(lesson,lang,settings={}){
 const id=lesson.id,[en,zh,...opts]=plOptions[polynomialsLessons.indexOf(lesson)],z=lang==='zh';
 const current=Number(settings[id]||0);
 const options=opts.map((o,v)=>`<option value="${v}"${v===current?' selected':''}>${o[z?1:0]}</option>`).join('');
 return topicLessonView(plTopic,lesson,lang,`<section class="panel as-activity"><h2><label for="pl-select">${z?zh:en}</label></h2>
 <select id="pl-select" data-lesson="${id}" aria-controls="pl-output">${options}</select>
 <div id="pl-output" aria-live="polite">${polynomialsActivityResult(id,current,lang)}</div></section>`);
}
