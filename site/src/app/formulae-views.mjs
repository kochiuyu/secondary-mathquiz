import {dataText} from '../math/organisation.mjs';
import {formulaeLessons,formulaeTitles,formulaeExamples} from '../lessons/formulae.mjs';
import {formulaeDiagram} from '../renderers/formulae.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

const fmTopic={separateScopes:true,route:'formulae',year:'S3',unit:13,title:formulaeTitles.foundation,
 intro:dataText('Simplify a fraction, substitute measurements and rearrange a formula.','化簡分式，代入量度數據，並變換公式的主項。'),
 lessons:formulaeLessons,examples:formulaeExamples,stepsTitle:dataText('Follow the operations','逐步運算'),
 worked:(q,lang)=>formulaeDiagram(q,lang,true)
};
export function formulaeHub(lang,studied=[]){return topicLessonHub(fmTopic,lang,studied);}
const fmOptions=[
 ['Test a value of x','選擇 x 的值',['−3','−3'],['0','0'],['2','2']],
 ['Select a temperature','選擇溫度',['−20 °C','−20 °C'],['0 °C','0 °C'],['25 °C','25 °C']],
 ['Choose p and q','選擇 p 和 q',['2, 3','2, 3'],['2, −2','2, −2'],['2, −5','2, −5']]
];
export function formulaeActivityResult(id,value,lang){
 const i=formulaeLessons.findIndex(l=>l.id===id),v=Number(value),z=lang==='zh';
 if(i<0||!Number.isInteger(v)||v<0||v>2)return '';
 const invalid=z?'原分母為零，沒有定義':'Original denominator zero, undefined';
 const [given,result,note]=[
  ['(2x + 6) / [x(x + 3)]','x = '+[-3,0,2][v],v===2?'10 / 10 = 1':invalid],
  ['F = 9C / 5 + 32','C = '+[-20,0,25][v],[-4,32,77][v]+' °F'],
  ['15 = px + qx','15 = '+[5,0,-3][v]+'x',['x = 3',z?'無解':'No solution','x = −5'][v]]
 ][i];
 return `<div class="as-explore">${formulaeDiagram({model:{given,result}},lang,true)}<p class="as-value">${result} → ${note}</p></div>`;
}
export function formulaeLessonView(lesson,lang,settings={}){
 const id=lesson.id,[en,zh,...opts]=fmOptions[formulaeLessons.indexOf(lesson)],z=lang==='zh';
 const current=Number(settings[id]||0);
 const options=opts.map((o,v)=>`<option value="${v}"${v===current?' selected':''}>${o[z?1:0]}</option>`).join('');
 return topicLessonView(fmTopic,lesson,lang,`<section class="panel as-activity"><h2><label for="fm-select">${z?zh:en}</label></h2>
 <select id="fm-select" data-lesson="${id}" aria-controls="fm-output">${options}</select>
 <div id="fm-output" aria-live="polite">${formulaeActivityResult(id,current,lang)}</div></section>`);
}
