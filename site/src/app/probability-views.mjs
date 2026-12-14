import {dataText} from '../math/organisation.mjs';
import {pbPairs} from '../math/probability.mjs';
import {probabilityLessons,probabilityTitles,probabilityExamples} from '../lessons/probability.mjs';
import {probabilityDiagram} from '../renderers/probability.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

const pbTopic={route:'probability',year:'S2',unit:31,title:probabilityTitles.foundation,
 intro:dataText('Predict a draw, run a coin experiment and compare games using tables.','預測抽卡結果，模擬擲硬幣，並用表格比較遊戲。'),
 lessons:probabilityLessons,examples:probabilityExamples,stepsTitle:dataText('From outcomes to probability','從結果到概率'),
 worked:(q,lang)=>probabilityDiagram(q,lang,true)
};
export function probabilityHub(lang,studied=[]){return topicLessonHub(pbTopic,lang,studied);}
const pbOptions=[
 ['Draw one of six cards','抽出六張卡中的一張',['Below 1','小於 1'],['Below 3','小於 3'],['Below 7','小於 7']],
 ['Simulate fair tosses · cumulative record','模擬擲公平硬幣 · 累積紀錄',...['10','20','50','100'].map(n=>[n+' tosses',n+' 次'])],
 ['Draw twice and aim for a sum of 4','抽兩次，目標是和為 4',['Replace','放回'],['Do not replace','不放回']],
 ['Draw twice with replacement. Choose a winning sum.','抽兩次，抽後放回。選擇得獎的和。',...['2','3','4','5','6'].map(n=>[n,n])]
];
// Keep the same simulated tosses when switching languages or extending the record.
const pbTosses=Array.from({length:100},()=>Math.random()<0.5?'H':'T');
export function probabilityActivityResult(id,value,lang){
 const i=probabilityLessons.findIndex(l=>l.id===id),v=Number(value),t=(en,zh)=>lang==='zh'?zh:en;
 if(i<0||!Number.isInteger(v)||v<0||v>=pbOptions[i].length-2)return '';
 let grid,hits,note,kind;
 if(i===0){
  kind=1;grid=[['1','2','3','4','5','6']];hits=grid[0].filter(n=>+n<[1,3,7][v]);
  note=[t('Impossible','不可能事件'),t('Random','隨機事件'),t('Certain','必然事件')][v]+` · P = ${hits.length}/6`;
 }else if(i===1){
  const n=[10,20,50,100][v],h=pbTosses.slice(0,n).filter(x=>x==='H').length;
  kind=5;grid=[['H',String(h)],['T',String(n-h)]];hits=['H'];
  note=t('Relative frequency of heads','正面的相對次數')+` = ${h}/${n} = ${h/n}. `+t('The model gives 1/2. Reload for a new run.','模型的概率為 1/2。重新載入可再試。');
 }else{
  kind=7;grid=pbPairs(3,i===3||!v);
  const target=i===2?4:v+2,all=grid.flat().filter(s=>s!=='×');
  hits=all.filter(s=>Number(s[0])+Number(s[1])===target);
  note=t('Matching pairs','符合的數對')+' '+hits.join(', ')+` · P = ${hits.length}/${all.length}`;
 }
 return `<div class="as-explore">${probabilityDiagram({model:{kind,grid,hits}},lang,true)}<p class="as-value">${note}</p></div>`;
}
export function probabilityLessonView(lesson,lang,settings={}){
 const id=lesson.id,[en,zh,...opts]=pbOptions[probabilityLessons.indexOf(lesson)],z=lang==='zh';
 const current=Number(settings[id]||0);
 const options=opts.map((o,v)=>`<option value="${v}"${v===current?' selected':''}>${o[z?1:0]}</option>`).join('');
 return topicLessonView(pbTopic,lesson,lang,`<section class="panel as-activity"><h2><label for="pb-select">${z?zh:en}</label></h2>
 <select id="pb-select" data-lesson="${id}" aria-controls="pb-output">${options}</select>
 <div id="pb-output" aria-live="polite">${probabilityActivityResult(id,current,lang)}</div></section>`);
}
