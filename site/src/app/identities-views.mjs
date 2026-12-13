import {dataText} from '../math/organisation.mjs';
import {identitiesLessons,identitiesTitles,identitiesExamples} from '../lessons/identities.mjs';
import {identitiesDiagram} from '../renderers/identities.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

const itTopic={route:'identities',year:'S2',unit:12,title:identitiesTitles.foundation,
 intro:dataText('Test an equality, prove it or find a counterexample, then use three identities in both directions.','檢驗等式，證明或舉反例，再正向及逆向運用三條恆等式。'),
 lessons:identitiesLessons,examples:identitiesExamples,stepsTitle:dataText('Follow the algebra','逐步推算'),
 worked:(q,lang)=>identitiesDiagram(q,lang,true)
};
export function identitiesHub(lang,studied=[]){return topicLessonHub(itTopic,lang,studied);}
const itOptions=[
 ['Test Mei’s claim','檢驗小美的說法','x = 0','x = 1','x = −1'],
 ['Compare the four products','比較四個積','(2x − 3)(2x + 3)','(2x + 3)²','(2x − 3)²'],
 ['Change the middle term','改變中間項','+6x','+12x','−12x']
];
export function identitiesActivityResult(id,value,lang){
 const i=identitiesLessons.findIndex(l=>l.id===id),v=Number(value),t=(en,zh)=>lang==='zh'?zh:en;
 if(i<0||!Number.isInteger(v)||v<0||v>2)return '';
 let model,note;
 if(i===0){
  const x=[0,1,-1][v],l=(x+3)**2,r=x*x+9;
  model={kind:1,given:'(x + 3)² = x² + 9',rows:[['x','L','R'],[String(x),String(l),String(r)]]};
  note=t('Left (L) and right (R)','左方 (L) 和右方 (R)')+' · '+(v?`${l} ≠ ${r}`+t(' disproves the claim.','，反例成立。'):t('9 = 9. Try another value.','9 = 9。試另一個值。'));
 }else if(i===1){
  const s=v===2?'−':'+',r=v===1?'+':'−';
  model={kind:5+v,given:itOptions[1][2+v],rows:[['×','2x',s+'3'],['2x','4x²',s+'6x'],[r+'3',r+'6x',v?'9':'−9']]};
  note=['4x² − 9','4x² + 12x + 9','4x² − 12x + 9'][v];
 }else{
  model={kind:12,given:'9x² '+itOptions[2][2+v]+' + 4',rows:[['9x²','±12x','4']]};
  note=[t('6x is only half of 12x. Neither square fits.','6x 只是 12x 的一半。兩式皆不符合。'),'(3x + 2)²','(3x − 2)²'][v];
 }
 return `<div class="as-explore">${identitiesDiagram({model},lang,true)}<p class="as-value">${note}</p></div>`;
}
export function identitiesLessonView(lesson,lang,settings={}){
 const id=lesson.id,[en,zh,...opts]=itOptions[identitiesLessons.indexOf(lesson)],z=lang==='zh';
 const current=Number(settings[id]||0);
 const options=opts.map((o,v)=>`<option value="${v}"${v===current?' selected':''}>${o}</option>`).join('');
 return topicLessonView(itTopic,lesson,lang,`<section class="panel as-activity"><h2><label for="it-select">${z?zh:en}</label></h2>
 <select id="it-select" data-lesson="${id}" aria-controls="it-output">${options}</select>
 <div id="it-output" aria-live="polite">${identitiesActivityResult(id,current,lang)}</div></section>`);
}
