import {dataText} from '../math/organisation.mjs';
import {investigationsLessons,investigationsTitles,investigationsExamples} from '../lessons/investigations.mjs';
import {investigationsDiagram} from '../renderers/investigations.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

const ivTopic={route:'investigations',year:'S2',unit:32,title:investigationsTitles.integrated,
 intro:dataText('Make a prediction, keep a record and defend or revise your claim. Your teacher reviews the whole investigation.','先預測，記錄過程，再論證或修正猜想。教師會評閱整份研究記錄。'),
 lessons:investigationsLessons,examples:investigationsExamples,stepsTitle:dataText('Plan the investigation','規劃探究過程'),
 worked:(q,lang)=>investigationsDiagram(q,lang,true)
};
export function investigationsHub(lang,studied=[]){return topicLessonHub(ivTopic,lang,studied);}
const ivOptions=[
 ['Choose a side length','選邊長','4','5','6'],
 ['Choose the largest score','選最大得分','3','4','5'],
 ['Change the fixed fee','改變一次性費用','$8','$9','$10']
];
export function investigationsActivityResult(id,value,lang){
 const i=investigationsLessons.findIndex(l=>l.id===id),v=Number(value),t=(en,zh)=>lang==='zh'?zh:en;
 if(i<0||!Number.isInteger(v)||v<0||v>2)return '';
 let model,note;
 if(i===0){
  const n=4+v;
  model={kind:1,n,rows:[[n,n*n,(n-2)**2,4*n-4]]};
  note=`${n}² − ${n-2}² = 4 × ${n} − 4 = ${4*n-4}`;
 }else if(i===1){
  const n=3+v;
  model={kind:3,n,rows:Array.from({length:n},(_,r)=>Array.from({length:n},(_,c)=>r+c+2))};
  note=t('Pairs with sum ','和為 ')+(n+1)+t(' as a fraction of all pairs',' 的序偶佔全部序偶的比例')+' · '+n+'/'+(n*n);
 }else{
  const fee=v+8;
  model={kind:5,rows:[3,4,5,6].map(x=>[x,4*x,fee+2*x])};
  note='x = '+fee/2+' · '+(fee%2?t('No whole order ties.','沒有同價的整數訂量。'):t('Both shops charge $','兩店同價 $')+fee*2);
 }
 return `<div class="as-explore">${investigationsDiagram({model},lang,true)}<p class="as-value">${note}</p></div>`;
}
export function investigationsLessonView(lesson,lang,settings={}){
 const id=lesson.id,[en,zh,...opts]=ivOptions[investigationsLessons.indexOf(lesson)],z=lang==='zh';
 const current=Number(settings[id]||0);
 const options=opts.map((o,v)=>`<option value="${v}"${v===current?' selected':''}>${o}</option>`).join('');
 return topicLessonView(ivTopic,lesson,lang,`<section class="panel as-activity"><h2><label for="iv-select">${z?zh:en}</label></h2>
 <select id="iv-select" data-lesson="${id}" aria-controls="iv-output">${options}</select>
 <div id="iv-output" aria-live="polite">${investigationsActivityResult(id,current,lang)}</div>
 <a href="#${lesson.link}">${z?'重溫':'Revisit'} · ${lesson.linkTitle[lang]}</a></section>`);
}
