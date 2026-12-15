import {dataText} from '../math/organisation.mjs';
import {mensurationLessons,mensurationTitles,mensurationExamples} from '../lessons/mensuration.mjs';
import {mensurationDiagram} from '../renderers/mensuration.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

import {topicLessonActions} from './lesson-actions.mjs';
import {msVolume} from '../math/mensuration.mjs';
const msTopic={separateScopes:true,route:'mensuration',year:'S3',unit:18,title:dataText('Mensuration','求積法'),
 intro:dataText('Compare solids, measure exposed faces and design a box from one sheet.','比較立體、量度外露面，並用一張紙設計紙盒。'),
 lessons:mensurationLessons,examples:mensurationExamples,stepsTitle:dataText('Build the model','建立模型'),
 coreActions:lang=>['foundation','applications'].map(scope=>'<h3>'+mensurationTitles[scope][lang]+'</h3>'+topicLessonActions('mensuration',lang,null,scope==='foundation'?undefined:scope)).join(''),
 worked:(q,lang)=>mensurationDiagram(q,lang,true)
};
export function mensurationHub(lang,studied=[]){return topicLessonHub(msTopic,lang,studied);}
const msCuts=[2,4,4.03,4.04,4.05,4.1,5,6,8,10];
const msOptions=[
 ['Same base and height','同底等高',['Cylinder','圓柱'],['Cone','圓錐']],
 ['Choose a surface','選擇表面',['Cylinder','圓柱'],['Cone','圓錐']],
 ['Length factor','長度倍數',['× 2','× 2'],['× 3','× 3'],['× 4','× 4']],
 ['Add a dome','加上半球頂',['Cylinder','圓柱'],['With dome','加上半球頂']],
 ['Corner size','剪角邊長',...msCuts.map(x=>[x+' cm',x+' cm'])]
];
export function mensurationActivityResult(id,value,lang){
 const i=mensurationLessons.findIndex(l=>l.id===id),v=Number(value),t=(en,zh)=>lang==='zh'?zh:en;
 if(i<0||!Number.isInteger(v)||v<0||v>=msOptions[i].length-2)return '';
 const k=v+2,x=msCuts[v],kind=[[2,4],[7,9],[11,11,11],[7,15]][i]?.[v]||17;
 const note=[
  v?'V = π × 3² × 4 ÷ 3 = 12π cm³':'V = π × 3² × 4 = 36π cm³',
  v?'A = π × 3 × (3 + 5) = 24π cm²':'A = 2π × 3 × (3 + 4) = 42π cm²',
  'A = 10 × '+k+'² = '+10*k*k+' cm² · '+t('Volume factor','體積倍數')+' = '+k**3,
  v?'A = (24 + 18 + 9)π = 51π cm²':'A = (24 + 9 + 9)π = 42π cm²',
  'V = '+x+' × '+Number((21-2*x).toFixed(2))+' × '+Number((29.7-2*x).toFixed(2))+' = '+msVolume(x)+' cm³'
 ][i];
 return '<div class="as-explore">'+mensurationDiagram({model:{kind,a:1,k,x}},lang,true)+'<p class="as-value">'+note+'</p></div>';
}
export function mensurationLessonView(lesson,lang,settings={}){
 const id=lesson.id,[en,zh,...opts]=msOptions[mensurationLessons.indexOf(lesson)],z=lang==='zh';
 const current=Number(settings[id]||0);
 const options=opts.map((o,v)=>`<option value="${v}"${v===current?' selected':''}>${o[z?1:0]}</option>`).join('');
 return topicLessonView(msTopic,lesson,lang,`<section class="panel as-activity"><h2><label for="ms-select">${z?zh:en}</label></h2>
 <select id="ms-select" data-lesson="${id}" aria-controls="ms-output">${options}</select>
 <div id="ms-output" aria-live="polite">${mensurationActivityResult(id,current,lang)}</div></section>`);
}
