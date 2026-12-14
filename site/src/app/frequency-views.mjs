import {dataText} from '../math/organisation.mjs';
import {frequencyLessons,frequencyTitles,frequencyExamples} from '../lessons/frequency.mjs';
import {frequencyDiagram} from '../renderers/frequency.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

import {topicLessonActions} from './lesson-actions.mjs';
import {fcCrossing,fcSmoothReading} from '../math/frequency.mjs';
const fcTopic={separateScopes:true,route:'frequency',year:'S3',unit:29,title:dataText('Frequency charts','頻數圖'),
 intro:dataText('Follow 20 fictional plant heights from grouped counts to percentiles. Draw on graph paper and compare with the model.','用 20 株植物的模擬高度，從分組頻數探究百分位數。在方格紙上作圖，再與示例比較。'),
 lessons:frequencyLessons,examples:frequencyExamples,stepsTitle:dataText('Build the model','建立模型'),
 coreActions:lang=>['foundation','applications'].map(scope=>'<h3>'+frequencyTitles[scope][lang]+'</h3>'+topicLessonActions('frequency',lang,null,scope==='foundation'?undefined:scope)).join(''),
 worked:(q,lang)=>frequencyDiagram(q,lang,true)
};
export function frequencyHub(lang,studied=[]){return topicLessonHub(fcTopic,lang,studied);}
const fcOptions=[
 ['Compare the joins','比較連線',['Polygon','多邊形'],['Curve','曲線']],
 ['From counts to totals','由頻數到累積頻數',['Frequency polygon','頻數多邊形'],['Cumulative polygon','累積頻數多邊形'],['Cumulative curve','累積頻數曲線']],
 ['How many fall below the mark?','低於指定高度的有多少株？',['30 cm','30 cm'],['40 cm','40 cm'],['50 cm','50 cm'],['60 cm','60 cm']],
 ['Trace a level','沿水平線讀數',['Q₁','Q₁'],['Median','中位數'],['Q₃','Q₃'],['P₈₀','P₈₀']]
];
export function frequencyActivityResult(id,value,lang){
 const i=frequencyLessons.findIndex(l=>l.id===id),v=Number(value),t=(en,zh)=>lang==='zh'?zh:en;
 if(i<0||!Number.isInteger(v)||v<0||v>=fcOptions[i].length-2)return '';
 const f=[2,4,8,4,2],base=20,model={base,f,j:i===2?v+1:undefined,kind:[9,9,12,13+v][i],cumulative:i>=2||i===1&&v>0,curve:i===0&&v===1||i===1&&v===2||i===2};
 const y=[5,10,15,16][v],below=[2,6,14,18][v];
 let art=frequencyDiagram({model},lang,true);
 let note;
 if(i===0)note=t('The five marks at 25, 35, 45, 55 and 65 cm show 2, 4, 8, 4 and 2 plants. Only the joining changes.','25、35、45、55 和 65 cm 的標記點分別表示 2、4、8、4 和 2 株。只有連線方式改變。');
 if(i===1)note=v===0?'f = 2, 4, 8, 4, 2':t('Running totals','累積頻數')+' = 0, 2, 6, 14, 18, 20';
 if(i===2)note=t('Below ','低於 ')+(30+v*10)+' cm · '+below+' / 20 = '+5*below+'%';
 if(i===3){
  const plots=[false,true].map(curve=>{
   const level=curve?fcSmoothReading(model,y):fcCrossing(model,y);
   return '<p>'+t(curve?'Curve':'Polygon',curve?'曲線':'多邊形')+' ≈ '+level.toFixed(1)+' cm</p>'+frequencyDiagram({model:{...model,curve,kind:13+v,level:y}},lang,true);
  });
  art=plots.join('');
  note=y*5+'% × 20 = '+y;
 }
 return '<div class="as-explore">'+art+'<p class="as-value">'+note+'</p></div>';
}
export function frequencyLessonView(lesson,lang,settings={}){
 const id=lesson.id,[en,zh,...opts]=fcOptions[frequencyLessons.indexOf(lesson)],z=lang==='zh';
 const current=Number(settings[id]||0);
 const options=opts.map((o,v)=>`<option value="${v}"${v===current?' selected':''}>${o[z?1:0]}</option>`).join('');
 return topicLessonView(fcTopic,lesson,lang,`<section class="panel as-activity"><h2><label for="fc-select">${z?zh:en}</label></h2>
 <select id="fc-select" data-lesson="${id}" aria-controls="fc-output">${options}</select>
 <div id="fc-output" aria-live="polite">${frequencyActivityResult(id,current,lang)}</div></section>`);
}
