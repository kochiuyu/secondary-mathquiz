import {dataText} from '../math/organisation.mjs';
import {pyTriple} from '../math/pythagoras.mjs';
import {pythagorasLessons,pythagorasExamples} from '../lessons/pythagoras.mjs';
import {pythagorasDiagram,pyDissection} from '../renderers/pythagoras.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

const pyTopic={separateScopes:true,route:'pythagoras',year:'S2',unit:25,title:dataText('Pythagoras’ theorem','畢氏定理'),
  intro:dataText('Prove the theorem with areas, use its converse to locate a right angle and solve distance problems. Explore integer triples in an optional fourth lesson.','用面積證明畢氏定理，運用逆定理找出直角，再解距離問題。第四課是探究畢氏三元數的選修增潤課節。'),
  lessons:pythagorasLessons,examples:pythagorasExamples,stepsTitle:dataText('Work through the reasoning','逐步推理'),
  worked:(q,lang)=>['rounding','consecutive'].includes(q.model.kind)?'':pythagorasDiagram(q,lang,true)
};
export function pythagorasHub(lang,studied=[]){
  return topicLessonHub(pyTopic,lang,studied);
}
const pyControls={
  'PY-L1':{title:dataText('Keep the same four triangles','保留相同的四個三角形'),label:dataText('Choose a leg length a. Keep b = 5.','選擇直角邊長 a，固定 b = 5。'),values:[3,2,4,5,6,7]},
  'PY-L2':{title:dataText('What changes when the longest side changes?','改變最長邊會怎樣？'),label:dataText('Choose AC. Keep AB = 6 and BC = 8.','選擇 AC 的長度，固定 AB = 6 和 BC = 8。'),values:[9,10,11]},
  'PY-L3':{title:dataText('Trace the two halves of a roof','逐一分析屋頂的兩部分'),label:dataText('Choose how far to work through the problem','選擇要顯示的步驟'),values:[1,2,3],
    labels:[dataText('1 · Find the common side','1 · 找出公用邊'),dataText('2 · Use the left triangle','2 · 運用左邊的三角形'),dataText('3 · Use the right triangle','3 · 運用右邊的三角形')]},
  'PY-L4':{title:dataText('Change one input and compare','改變一個數再比較'),label:dataText('Choose n. Keep m = 4.','選擇 n 的值，固定 m = 4。'),values:[1,2,3]}
};
export function pyActivityResult(id,value,lang){
  const z=lang==='zh',v=Number(value);
  if(!Object.hasOwn(pyControls,id)||!pyControls[id].values.includes(v))return '';
  switch(id){
    case 'PY-L1':{
      const total=v*v+25;
      return pyDissection('abc',lang,true,v,5)+
        `<p>${z?'兩圖各減去四個三角形的面積後，空白面積相等。':'Take away four triangles in each picture. The uncovered areas agree.'}</p>
        <p class="py-result">c² = ${v}² + 5² = ${v*v} + 25 = ${total}</p>
        <p>${z?'試改變 a，觀察中央正方形的方向。哪一個面積關係一直成立？':'Change a and watch the central square turn. Which area relationship stays the same?'}</p>`;
    }
    case 'PY-L2':{
      const model={kind:'locate',a:6,b:8,c:v,vertices:'ABC'},yes=v===10;
      const conclusion=yes?(z?'由畢氏定理的逆定理得 ∠B = 90°。':'By the converse, ∠B = 90°.'):
        (z?'不符合畢氏定理的等式，故沒有直角。':'The equality fails, so there is no right angle.');
      return pythagorasDiagram({model},lang,true)+`<p class="py-result">6² + 8² = 100 ${yes?'=':'≠'} ${v*v} = ${v}²</p><p>${conclusion}</p>`;
    }
    case 'PY-L3':{
      const model={kind:'truss',ab:13,bd:5,dc:9};
      return pythagorasDiagram({model},lang,v===3)+`<p>${z?'已知 AD ⟂ BC。先求哪一邊才能找出 AC？':'Given AD ⟂ BC, which side helps you find AC?'}</p>`+
        (v>=2?'<p>△ABD · AD² = 13² − 5² = 144 → AD = 12 cm</p>':'')+
        (v===3?'<p>△ACD · AC² = 144 + 9² = 225 → AC = 15 cm</p>':'');
    }
    case 'PY-L4':{
      const [a,b,c]=pyTriple(4,v);
      return pythagorasDiagram({model:{kind:'generate',m:4,n:v}},lang,true)+
        `<p class="py-result">${a}² + ${b}² = ${a*a} + ${b*b} = ${c*c} = ${c}²</p>
        <details><summary>${z?'哪幾組可由 (3, 4, 5) 放大而成？':'Which results are multiples of (3, 4, 5)?'}</summary><p>${z?'只有 n = 2 時，(12, 16, 20) 正好是 (3, 4, 5) 的 4 倍。其餘兩組的短直角邊與長直角邊之比都不是 3 比 4。':'Only n = 2 gives (12, 16, 20), four times (3, 4, 5). In the other two triples, the ratio of the two legs differs from 3 to 4.'}</p></details>`;
    }
  }
}
function pyActivity(lesson,lang){
  const id=lesson.id,control=pyControls[id];
  const choices=control.values.map((v,i)=>`<option value="${v}">${control.labels?.[i][lang]||v}</option>`).join('');
  return `<section class="panel py-activity"><h2>${control.title[lang]}</h2><label for="py-select">${control.label[lang]}</label>
    <select id="py-select" data-lesson="${id}" aria-controls="py-output">${choices}</select>
    <div id="py-output" aria-live="polite">${pyActivityResult(id,control.values[0],lang)}</div></section>`;
}
export function pythagorasLessonView(lesson,lang){
  return topicLessonView(pyTopic,lesson,lang,pyActivity(lesson,lang));
}
