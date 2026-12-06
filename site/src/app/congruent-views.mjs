import {dataText} from '../math/organisation.mjs';
import {cgConditions} from '../math/congruent.mjs';
import {cgMethods,cgSpecial} from '../math/triangle-constructions.mjs';
import {congruentLessons,congruentExamples} from '../lessons/congruent.mjs';
import {cgConstructionFigure,cgPanel} from '../renderers/triangle-constructions.mjs';
import {congruentDiagram} from '../renderers/congruent.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

const cgTopic={separateScopes:true,route:'congruent',year:'S2',unit:21,title:dataText('Congruent triangles','全等三角形'),
  intro:dataText('Match corresponding vertices, prove congruence and use equal sides or angles. Extend the work to compass constructions, plane figures and constructible angles.','配對對應頂點，證明三角形全等，並運用等邊和等角。再延伸至尺規作圖、平面圖形與可作的角。'),
  lessons:congruentLessons,examples:congruentExamples,stepsTitle:dataText('Work through the reasoning','逐步推理'),
  worked:(q,lang)=>['construction','investigate'].includes(q.model.kind)||q.model.rule==='SSA'?congruentDiagram(q,lang,true):''
};
export function congruentHub(lang,studied=[]){
  return topicLessonHub(cgTopic,lang,studied);
}
export function cgOverlay(value,lang){
  const z=lang==='zh',t=Math.max(0,Math.min(100,Number(value)))/100,shape='-32,17 37,17 -9,-25';
  const frame=(transform,style)=>`<polygon points="${shape}" transform="${transform}" ${style}/>`;
  const start=frame('translate(52 52)','fill="none" stroke="#82938e" stroke-dasharray="4 3"');
  const target=frame('translate(184 52) rotate(90)','fill="none" stroke="#364957" stroke-width="3"');
  const trace=frame(`translate(${52+132*t} 52) rotate(${90*t})`,'fill="#8cc9b9" fill-opacity=".55" stroke="#17614e" stroke-width="1.5"');
  const caption=t===1?(z?'兩個邊界完全重合。':'The two boundaries coincide.'):(z?'移動描圖，觀察三個頂點何時同時重合。':'Move the tracing and watch for all three vertices to coincide.');
  return cgPanel(start+target+trace,caption,caption,'0 0 240 106');
}
export function cgRulePanel(rule,lang){
  if(!Object.hasOwn(cgConditions,rule))return '';
  const [givens,en,zh]=cgConditions[rule],z=lang==='zh';
  const drawing=congruentDiagram({model:{kind:'condition',rule}},lang,true);
  return `<p>${z?'已知條件':'Given'} · ${givens}</p>${drawing}<p>${z?zh:en}</p>`;
}
export function cgMethodPanel(value,lang){
  if(!Object.hasOwn(cgMethods,value)&&!Object.hasOwn(cgSpecial,value))return '';
  const special=Object.hasOwn(cgSpecial,value),method=special?'special':value,angle=special?Number(value):null;
  const words=special?cgSpecial[value][lang]:cgMethods[value].steps[lang],z=lang==='zh';
  return cgConstructionFigure(method,angle,lang,false)+`<details><summary>${z?'作圖後查看步驟及弧線':'After drawing, compare the steps and arcs'}</summary><p>${words}</p>${cgConstructionFigure(method,angle,lang,true)}${special?'':'<p>'+cgMethods[value].check[lang]+'</p>'}</details>`;
}
function cgActivity(lesson,lang){
  const z=lang==='zh';
  switch(lesson.id){
    case 'CG-L1':return `<section class="panel"><h2>${z?'把描圖移到目標上':'Bring the tracing onto the target'}</h2><label for="cg-overlay">${z?'平移並旋轉描圖':'Slide and turn the tracing'}</label><input id="cg-overlay" type="range" min="0" max="100" value="0" step="5"><div id="cg-overlay-result" aria-live="polite">${cgOverlay(0,lang)}</div></section>`;
    case 'CG-L2':return `<section class="panel"><h2>${z?'比較判別法及反例':'Compare tests and counterexamples'}</h2><label for="cg-rule">${z?'選擇一組條件':'Choose a set of conditions'}</label><select id="cg-rule">${Object.keys(cgConditions).map(rule=>'<option>'+rule+'</option>').join('')}</select><div id="cg-rule-result" aria-live="polite">${cgRulePanel('SSS',lang)}</div></section>`;
    case 'CG-L3':
    case 'CG-L4':{
      const forward=lesson.id==='CG-L3',m={kind:'isosceles',letters:'ABC',equalAngles:!forward};
      return `<section class="panel"><h2>${z?'交換底邊兩端':'Exchange the base vertices'}</h2>${congruentDiagram({model:m},lang)}
        <p>${z?'以 A ↔ A、B ↔ C、C ↔ B 作配對。哪些是已知？哪個結論須證明？':'Pair A ↔ A, B ↔ C and C ↔ B. Which equality is given, and which must follow?'}</p>
        <details><summary>${z?'比較兩個方向的論證':'Compare the two directions'}</summary><p>${forward?(z?'AB = AC → SAS → ∠B = ∠C。反方向用 ASA 及底邊 BC。':'AB = AC → SAS → ∠B = ∠C. The reverse direction uses ASA and the base BC.'):(z?'∠B = ∠C → ASA → AB = AC。反方向用 SAS 及頂角。':'∠B = ∠C → ASA → AB = AC. The reverse direction uses SAS and the apex angle.')}</p></details></section>`;
    }
    case 'CG-L5':return `<section class="panel"><h2>${z?'尺規作圖練習':'Compass-and-straightedge workshop'}</h2><label for="cg-method">${z?'選擇作圖任務':'Choose a construction'}</label><select id="cg-method">${Object.entries(cgMethods).map(([id,m])=>`<option value="${id}">${m.name[lang]}</option>`).join('')}${Object.keys(cgSpecial).map(a=>`<option value="${a}">${a}°</option>`).join('')}</select><div id="cg-method-result" aria-live="polite">${cgMethodPanel('median',lang)}</div></section>`;
    case 'CG-L6':return `<section class="panel"><h2>${z?'追蹤凹位':'Trace the notch'}</h2>${congruentDiagram({model:{kind:'traces',order:'TSR',reflect:true}},lang)}<details><summary>${z?'沿邊核對後查看':'Compare after tracing'}</summary><p>${z?'T 可與 K 完全重疊。R 的最長邊只有 3 格，S 的凹位寬度不同。':'T superposes exactly on K. The longest edge of R is only 3 squares and S has a different notch width.'}</p></details></section>`;
    default:return `<section class="panel"><h2>${z?'從兩個起始角找規律':'Look for a pattern from two starting angles'}</h2><p>${z?'先寫出由 120° 及 360° 開始，分別平分四次所得到的角。':'Predict the first four halvings of 120° and of 360°.'}</p><details><summary>${z?'檢查兩組角度':'Check both sequences'}</summary><p>120° → 60° → 30° → 15° → 7.5°</p><p>360° → 180° → 90° → 45° → 22.5°</p><p>${z?'同一步數時，第二組的角都是第一組的三倍。':'At each step, the angle in the second sequence is three times the corresponding angle in the first.'}</p></details></section>`;
  }
}
export function congruentLessonView(lesson,lang){
  return topicLessonView(cgTopic,lesson,lang,cgActivity(lesson,lang));
}
