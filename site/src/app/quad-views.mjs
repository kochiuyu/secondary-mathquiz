import {dataText} from '../math/organisation.mjs';
import {quadLessons,quadTitles,quadExamples} from '../lessons/quad.mjs';
import {quadDiagram} from '../renderers/quad.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

const qdTopic={separateScopes:true,route:'quad',year:'S2',unit:23,title:quadTitles.foundation,
 intro:dataText('Start with parallel sides and discover what the diagonals tell you. Then prove the tests, connect midpoints and investigate hinged frames.','從平行的對邊出發，探索對角線的性質，再證明判別條件、連接中點和探究鉸接框架。'),
 lessons:quadLessons,examples:quadExamples,stepsTitle:dataText('Build the argument','逐步推論'),
 worked:(q,lang)=>quadDiagram(q,lang,true)
};
export function quadHub(lang,studied=[]){return topicLessonHub(qdTopic,lang,studied);}
const qdOptions=[
 ['Add a diagonal','加入對角線',['Outline','輪廓'],['Draw AC','連接 AC'],['Draw both','連接兩條對角線']],
 ['Compare the diagonals','比較對角線',['Rectangle','長方形'],['Rhombus','菱形'],['Square','正方形']],
 ['Choose the given facts','選擇已知條件',['Opposite sides','對邊相等'],['Opposite angles','對角相等'],['Shared midpoint','公共中點'],['Equal and parallel','相等且平行']],
 ['Start with a parallelogram','從平行四邊形出發',['Equal diagonals','對角線相等'],['Perpendicular diagonals','對角線互相垂直'],['Both','兩者兼備']],
 ['Choose the construction','選擇輔助線',['Join midpoints','連接中點'],['Extend DE','延長 DE'],['Three parallels','三條平行線'],['Add GH','加入 GH']],
 ['Set the hinge angle','調校鉸接角度',...['90°','80°','70°','60°','50°'].map(v=>[v,v])]
];
export function quadActivityResult(id,value,lang){
 const i=quadLessons.findIndex(l=>l.id===id),v=Number(value),t=(en,zh)=>lang==='zh'?zh:en;
 if(i<0||!Number.isInteger(v)||v<0||v>=qdOptions[i].length-2)return '';
 let model,note;
 if(i===0){
  model={kind:1,show:v};
  note=[t('AB ∥ CD and AD ∥ BC. Predict which sides are equal.','AB ∥ CD，AD ∥ BC。預測哪些邊等長。'),t('△ABC ≅ △CDA by ASA. Find the two pairs of alternate angles.','由角邊角得 △ABC ≅ △CDA。找出兩組內錯角。'),t('△AOB ≅ △COD. Match AO with OC and BO with OD.','△AOB ≅ △COD。AO 對應 OC，BO 對應 OD。')][v];
 }else if(i===1){
  model={kind:[4,5,6][v]};
  note=[t('AC = BD. All four half-diagonals match.','AC = BD。四條半對角線等長。'),t('AC ⟂ BD. Both diagonals bisect vertex angles.','AC ⟂ BD。兩條對角線各自平分一組對角。'),t('AC = BD and AC ⟂ BD. Each corner splits into two 45° angles.','AC = BD 且 AC ⟂ BD。每個角分成兩個 45° 角。')][v];
 }else if(i===2){
  model={kind:7+v};
  note=[t('AB = CD, AD = BC. Use SSS on AC.','AB = CD，AD = BC。以 AC 為公共邊用邊邊邊。'),t('∠A = ∠C = 65°. If ∠B = ∠D, each is 115°.','∠A = ∠C = 65°。若 ∠B = ∠D，則兩角各為 115°。'),t('AO = CO, BO = DO. Use SAS twice.','AO = CO，BO = DO。兩次運用邊角邊。'),t('AB ∥ CD and AB = CD. Which angle gives SAS?','AB ∥ CD 且 AB = CD。哪個角可用來證明邊角邊全等？')][v];
 }else if(i===3){
  model={kind:11+v};
  note=[t('A rectangle. Prove ∠A = ∠B, then use their sum of 180°.','長方形。證明 ∠A = ∠B，再用兩角之和 180°。'),t('A rhombus. Compare the two 90° angles at O.','菱形。比較 O 處兩個 90° 角。'),t('A square. Four equal sides and four 90° angles.','正方形。四邊等長，四角均為 90°。')][v];
 }else if(i===4){
  model={kind:v<2?14:16,show:v%2,a:8,b:10};
  note=[t('BC = 14 cm. Predict DE.','BC = 14 cm。預測 DE 的長度。'),t('DF = BC = 14 cm. Hence DE = 7 cm.','DF = BC = 14 cm，故 DE = 7 cm。'),t('AB = BC = 8 cm and DE = 10 cm. Predict EF.','AB = BC = 8 cm，DE = 10 cm。預測 EF 的長度。'),t('GE = EH = 8 cm. By ASA, EF = DE = 10 cm.','GE = EH = 8 cm。由角邊角得 EF = DE = 10 cm。')][v];
 }else{
  const x=90-v*10;
  model={kind:19,x};
  note=v?t(`The sides match. A ${x}° angle cannot match any corner of the square.`,`各邊等長。${x}° 的角不能與正方形的任何一角重合。`):t('Both squares match. Change the angle while keeping each rod fixed.','兩個正方形全等。保持棒長不變，試改變角度。');
 }
 return `<div class="as-explore">${quadDiagram({model},lang,i===2)}<p class="as-value">${note}</p></div>`;
}
export function quadLessonView(lesson,lang,settings={}){
 const id=lesson.id,[en,zh,...opts]=qdOptions[quadLessons.indexOf(lesson)],z=lang==='zh';
 const current=Number(settings[id]||0);
 const options=opts.map((o,v)=>`<option value="${v}"${v===current?' selected':''}>${o[z?1:0]}</option>`).join('');
 return topicLessonView(qdTopic,lesson,lang,`<section class="panel as-activity"><h2><label for="qd-select">${z?zh:en}</label></h2>
 <select id="qd-select" data-lesson="${id}" aria-controls="qd-output">${options}</select>
 <div id="qd-output" aria-live="polite">${quadActivityResult(id,current,lang)}</div></section>`);
}
