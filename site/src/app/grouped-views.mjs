import {dataText} from '../math/organisation.mjs';
import {groupedSummary} from '../math/grouped.mjs';
import {groupedLessons,groupedTitles,groupedExamples} from '../lessons/grouped.mjs';
import {groupedDiagram} from '../renderers/grouped.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';
import {topicLessonActions} from './lesson-actions.mjs';

const gmTopic={route:'grouped',year:'S2',unit:30,title:groupedTitles.foundation,
  intro:dataText('Explore what grouping hides about waiting times. Then use weights to combine marks and compare groups. All records and selection rules are fictional.',
    '探究輪候時間分組後隱去了甚麼資料，再用權數計算總評分數和比較各組數據。所有記錄和甄選規則均屬虛構。'),
  lessons:groupedLessons,examples:groupedExamples,stepsTitle:dataText('Work through the data','逐步分析數據'),
  worked:(q,lang)=>groupedDiagram(q,lang,true)
};
export function groupedHub(lang,studied=[]){
  const z=lang==='zh';
  const groups=['grouped','weighted'].map(scope=>`<section class="panel"><h2>${groupedTitles[scope][lang]}</h2>
    <p>${scope==='grouped'?(z?'第 1 至 2 課':'Lessons 1 and 2'):(z?'第 3 至 4 課':'Lessons 3 and 4')} · ${z?'6 題':'6 questions'}</p>
    ${topicLessonActions('grouped',lang,null,scope)}</section>`).join('');
  return topicLessonHub(gmTopic,lang,studied)+`<div class="lesson-grid">${groups}</div>
    <p><a href="#central-tendency">${z?'重溫中一的不分組數據':'Revisit S1 ungrouped data'}</a></p>`;
}

const gmWaits=[1,2,2,3,6,8,9,9,11,11];
const gmControls={
  'GM-L1':{values:[4,3,6],title:dataText('Regroup the same ten waits','把同一批輪候時間重新分組')},
  'GM-L2':{values:[3,4,6],title:dataText('Move the class boundaries','改變組界')},
  'GM-L3':{values:['1:1','1:3','2:6','3:1'],title:dataText('Change the weights, keep the marks','分數不變，改變權數')},
  'GM-L4':{values:[78,79,80,81],title:dataText('Find the first mark that works','找出剛好達標的最低分數')}
};
function gmWaitActivity(width,median,lang){
  const z=lang==='zh',counts=Array.from({length:12/width},()=>0);
  gmWaits.forEach(t=>counts[Math.floor(t/width)]++);
  const model={kind:median?'median':'mean',start:0,width,counts};
  const info=groupedSummary(model),classes=info.modes.map(i=>`${i*width} ≤ t &lt; ${(i+1)*width}`).join(z?'、':' and ');
  const records=`<p>${z?'實際輪候時間（分鐘）':'Actual waits in minutes'}</p><ol class="od-values">${gmWaits.map((v,i)=>`<li>${median&&(i===4||i===5)?'<strong>'+v+'</strong>':v}</li>`).join('')}</ol>`;
  const table=groupedDiagram({model},lang,true);
  if(median){
    const i=info.index,needed=5-info.cumulative[i];
    return records+table+`<p>${z?'順序取第 5 和第 6 項，準確中位數為':'Use the fifth and sixth waits. The exact median is'} (6 + 8) ÷ 2 = 7 ${z?'分鐘。':'minutes.'}</p>
      <p class="gm-result">${z?'圖上估計值':'Graph estimate'} · ${i*width} + (${needed}/${counts[i]}) × ${width} = ${info.median} ${z?'分鐘':'minutes'}</p>
      <p>${z?'試改用另一組距。何時估計值與準確值相同？':'Try a different class width. When does the estimate match the exact median?'}</p>`;
  }
  return records+table+`<p>${z?'準確平均數':'Exact mean'} · 62 ÷ 10 = 6.2 ${z?'分鐘':'minutes'}</p>
    <p class="gm-result">${z?'估計平均數':'Estimated mean'} · ${info.total} ÷ 10 = ${info.mean} ${z?'分鐘':'minutes'}</p>
    <p>${z?'眾數組':'Modal class'} · ${classes}</p>
    <p>${z?'改變組距，觀察哪些數值保持不變。':'Change the width. Which values stay the same?'}</p>`;
}
function gmWeightActivity(value,lang){
  const z=lang==='zh',[a,b]=value.split(':').map(Number),n=a+b,mean=(60*a+84*b)/n;
  const cells=Array.from({length:n},(_,i)=>`<span>${i<a?60:84}</span>`).join('');
  return `<p>${z?'小測 60 分，專題研習 84 分。每格代表一份權數。':'Quiz 60, project 84. Each box represents one unit of weight.'}</p>
    <div class="gm-strip" aria-hidden="true">${cells}</div>
    <p class="gm-result">(${a} × 60 + ${b} × 84) ÷ ${n} = ${mean}</p>
    <div class="gm-scale" aria-hidden="true"><span>60</span><div><i style="left:${100*b/n}%"></i></div><span>84</span></div>
    <p>${z?'專題研習所佔的比例':'Project share'} · ${b}/${n}. ${z?'比較 1 比 3 和 2 比 6。哪一點沒有移動？':'Compare 1 to 3 with 2 to 6. Which point stays still?'}</p>`;
}
export function gmActivityResult(id,value,lang){
  if(!Object.hasOwn(gmControls,id)||!gmControls[id].values.some(v=>String(v)===String(value)))return '';
  if(id==='GM-L3')return gmWeightActivity(value,lang);
  const v=Number(value),z=lang==='zh';
  if(id!=='GM-L4')return gmWaitActivity(v,id==='GM-L2',lang);
  const model={kind:'selection',weights:[2,3],written:68},score=(136+3*v)/5;
  return groupedDiagram({model,answer:String(v)},lang,true)+`<p class="gm-result">(2 × 68 + 3 × ${v}) ÷ 5 = ${score} ${score>=75?'≥':'&lt;'} 75</p>
    <p>${score>=75?(z?'達標。試少 1 分。':'Qualifies. Try one mark less.'):(z?'未達標。把平均分捨入至整數不符合規則。':'Below the target. Rounding the mean to a whole mark is against the rule.')}</p>`;
}
export function groupedLessonView(lesson,lang,settings={}){
  const id=lesson.id,control=gmControls[id],z=lang==='zh';
  const label=id==='GM-L3'?(z?'小測與專題研習的權數比':'Weight ratio of quiz to project'):
    id==='GM-L4'?(z?'總評分數最少要達到 75 分，不作捨入。選擇面試分數。':'Aim for an unrounded mean of at least 75. Choose the interview mark.'):(z?'組距（分鐘）':'Class width in minutes');
  const current=control.values.find(v=>String(v)===settings[id])??control.values[0];
  const choices=control.values.map(v=>`<option value="${v}"${v===current?' selected':''}>${v}</option>`).join('');
  const activity=`<section class="panel gm-activity"><h2>${control.title[lang]}</h2>
    <label for="gm-select">${label}</label><select id="gm-select" data-lesson="${id}" aria-controls="gm-output">${choices}</select>
    <div id="gm-output" aria-live="polite">${gmActivityResult(id,current,lang)}</div></section>`;
  return topicLessonView(gmTopic,lesson,lang,activity);
}
