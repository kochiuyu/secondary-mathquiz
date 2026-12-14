import {dataText} from '../math/organisation.mjs';
import {changedValues} from '../math/changes.mjs';
import {centralMeasures,centralModeText} from '../math/central-tendency.mjs';
import {changesLessons,changesTitles,changesExamples} from '../lessons/changes.mjs';
import {changesDiagram} from '../renderers/changes.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';
const dcTopic={separateScopes:true,route:'changes',year:'S3',unit:30,title:changesTitles['non-foundation'],
 intro:dataText('Predict how a common change affects the mean, median and mode. Use the sorted row to check the middle.','預測全組數據一起改變對平均數、中位數和眾數的影響。用排序後的一行核對中間值。'),
 lessons:changesLessons,examples:changesExamples,stepsTitle:dataText('Explain the rule','解釋規律'),
 worked:(q,lang)=>changesDiagram(q,lang,true)
};
export function changesHub(lang,studied){return topicLessonHub(dcTopic,lang,studied);}
const dcCases=[
 [['+ 3',1,3],['− 2',1,-2],['+ 0',1,0]],
 [['× 2',2,0],['× ½',0.5,0],['× 100',100,0]],
 [['× (−2)',-2,0],['× 0',0,0],['+ 6',1,6,true]]
];
export function changesActivityResult(id,value,lang){
 const i=changesLessons.findIndex(l=>l.id===id),v=Number(value),z=lang==='zh';
 if(i<0||![0,1,2].includes(v))return '';
 const [,factor,shift,firstOnly=false]=dcCases[i][v];
 const model={values:i===1?[2,8,6,2,4,8]:[2,7,3,2,7,6],factor,shift,firstOnly};
 const old=centralMeasures(model.values),now=centralMeasures(changedValues(model));
 const change=(a,b)=>a+' → '+b;
 const note=firstOnly?(z?'只有第一項加 6，平均數增加 1。':'Only the first value rises by 6. The mean rises by 1.'):
  factor===0?(z?'全部數值合併為 0。':'All values coincide at 0.'):factor<0?(z?'中間兩項的次序反轉。':'The middle pair swaps order.'):(z?'次序和頻數不變。':'Order and frequencies stay the same.');
 return `<div class="as-explore">${changesDiagram({model},lang,true)}<p class="as-value">${z?'平均數':'Mean'}　${change(old.mean,now.mean)}<br>${z?'中位數':'Median'}　${change(old.median,now.median)}<br>${z?'眾數':'Modes'}　${change(centralModeText(old.modes,lang),centralModeText(now.modes,lang))}</p><p>${note}</p></div>`;
}
export function changesLessonView(lesson,lang,settings={}){
 const id=lesson.id,current=Number(settings[id]||0),z=lang==='zh';
 const options=dcCases[changesLessons.indexOf(lesson)].map(([op,,,one],v)=>`<option value="${v}"${v===current?' selected':''}>${one?(z?'只改首項':'First only'):(z?'每項':'Every value')} ${op}</option>`).join('');
 return topicLessonView(dcTopic,lesson,lang,`<section class="panel as-activity"><h2><label for="dc-select">${z?'選擇運算':'Choose a change'}</label></h2>
 <select id="dc-select" data-lesson="${id}" aria-controls="dc-output">${options}</select>
 <div id="dc-output" aria-live="polite">${changesActivityResult(id,current,lang)}</div></section>`);
}
