import {dataText} from '../math/organisation.mjs';
import {expectationLessons,expectationTitles,expectationExamples} from '../lessons/expectation.mjs';
import {expectationDiagram} from '../renderers/expectation.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

const evTopic={separateScopes:true,route:'expectation',year:'S3',unit:31,title:expectationTitles['non-foundation'],
 intro:dataText('From equally likely cards to a fair price. Compare a single draw with the long-run average.','由等可能的抽卡結果找出公平費用，比較單次結果與長期平均值。'),
 lessons:expectationLessons,examples:expectationExamples,stepsTitle:dataText('Weight the outcomes','按概率加權'),
 worked:(q,lang)=>expectationDiagram(q,lang,true)
};
export function expectationHub(lang,studied=[]){return topicLessonHub(evTopic,lang,studied);}
const evOptions=[
 ['How many cards score 8?','有多少張卡得 8 分？',['1','1'],['2','2'],['3','3']],
 ['Choose a cost per draw','選擇每次費用',['1','1'],['2','2'],['3','3']]
];
export function expectationActivityResult(id,value,lang){
 const i=expectationLessons.findIndex(l=>l.id===id),v=Number(value),z=lang==='zh';
 if(i<0||!Number.isInteger(v)||v<0||v>2)return '';
 const count=i===0?v+1:1,values=[0,1,2,3].map(j=>j<count?8:0),mean=2*count;
 const note=i===0?(z?'獎分期望值':'Expected prize')+' → 8 × '+count+'/4 = '+mean:
 (z?'淨得分期望值':'Expected net change')+' → 2 − '+(v+1)+' = '+(1-v)+' · '+(z?['平均獲利','公平','平均虧損']:['Gain on average','Fair','Loss on average'])[v];
 return `<div class="as-explore">${expectationDiagram({model:{values}},lang,true)}<p class="as-value">${note}</p></div>`;
}
export function expectationLessonView(lesson,lang,settings={}){
 const id=lesson.id,[en,zh,...opts]=evOptions[expectationLessons.indexOf(lesson)],z=lang==='zh';
 const current=Number(settings[id]||0);
 const options=opts.map((o,v)=>`<option value="${v}"${v===current?' selected':''}>${o[z?1:0]}</option>`).join('');
 return topicLessonView(evTopic,lesson,lang,`<section class="panel as-activity"><h2><label for="ev-select">${z?zh:en}</label></h2>
 <select id="ev-select" data-lesson="${id}" aria-controls="ev-output">${options}</select>
 <div id="ev-output" aria-live="polite">${expectationActivityResult(id,current,lang)}</div></section>`);
}
