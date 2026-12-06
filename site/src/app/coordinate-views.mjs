import {coordinateLessons,coordinateLessonExamples,coordinateMirrors,coordinateMirrorExample} from '../lessons/coordinates.mjs';
import {escape,diagram} from '../renderers/math.mjs';

import {topicLessonActions} from './lesson-actions.mjs';

export function coordinateHub(lang,studied=[]) {
  const z=lang==='zh';
  return `<a class="back-link" href="#year/S1">${z?'中一學習路線':'S1 learning route'}</a>
    <div class="page-heading"><h1>${z?'直角坐標':'Rectangular coordinates'}</h1><p class="lede">${z?'從地圖上的一個集合點開始。用方格量距離、求面積，再追蹤點在平移、反射和旋轉後的位置。':'Start with a meeting point on a map. Measure distances and areas on the grid, then follow a point through translations, reflections and rotations.'}</p>
    <a href="#signed">${z?'重溫有向數與方向':'Revisit directed numbers and direction'}</a></div>
    <section class="section"><h2>${z?'中一課節':'S1 lessons'}</h2><div class="lesson-grid">${coordinateLessons.map(l=>`<a class="panel lesson-card" href="#lesson/${l.id}"><h3>${escape(l.title[lang])}</h3><p>${escape(l.intro[lang])}</p><span class="text-link">${(studied.includes('lesson:'+l.id+':v1')||studied.includes('lesson:'+l.id+':v'+(l.studyVersion || 1)))?(z?'重溫課節':'Revisit lesson'):(z?'開啟課節':'Open lesson')} →</span></a>`).join('')}</div></section>
    <section class="panel"><h2>${z?'綜合練習':'Practise across the topic'}</h2>${topicLessonActions('coordinates',lang)}</section>
    <a href="#topic/js-26">${z?'查看第 26 單元的課程重點':'View the Unit 26 curriculum objectives'}</a>
    <p><a href="#organisation">${z?'下一個中一課題：整理數據':'Next S1 topic · Organisation of data'} →</a></p>`;
}

export function coordinateMirrorResult(k,lang) {
  const example = coordinateMirrorExample(k), x = example.diagram.image[0], gap = Math.abs(k+2);
  const description = gap === 0
    ? (lang==='zh'?'P 位於反射軸上，故 P′ 與 P 重合。':'P lies on the mirror, so its image P′ coincides with it.')
    : (lang==='zh'?`P 與 P′ 分別在反射軸兩側，各距反射軸 ${gap} 格。`:`P and P′ are on opposite sides of the mirror, each ${gap} grid ${gap===1?'interval':'intervals'} from it.`);
  return `<p>${description} P′ = (${x}, 1).</p>${diagram(example,lang,true)}`;
}

function coordinateMirrorExplorer(k,lang) {
  const z = lang==='zh';
  return `<section class="panel"><h2>${z?'移動反射軸':'Move the mirror line'}</h2><p>${z?'固定點 P(−2, 1)。選擇反射軸，先預測 P′ 的位置，再展開解答。':'Keep P at (−2, 1). Choose a mirror line and predict where P′ will land before revealing it.'}</p>
    <label for="rc-mirror">${z?'反射軸':'Mirror line'}</label> <select id="rc-mirror">${coordinateMirrors.map(v=>`<option value="${v}" ${v===k?'selected':''}>x = ${v}</option>`).join('')}</select>
    <div id="rc-mirror-prompt">${diagram(coordinateMirrorExample(k),lang)}</div>
    <details><summary>${z?'查看反射後的點':'Reveal the reflected point'}</summary><div id="rc-mirror-result" aria-live="polite">${coordinateMirrorResult(k,lang)}</div></details></section>`;
}

export function coordinateLessonView(lesson,lang,mirror=-1) {
  const z=lang==='zh', next=coordinateLessons[coordinateLessons.indexOf(lesson)+1];
  const examples=coordinateLessonExamples(lesson).map(q=>`<article class="lesson-model"><h3>${escape(q.prompt[lang])}</h3>
    ${diagram(q,lang)}<details><summary>${z?'查看解法':'Show the worked solution'}</summary><p>${escape(q.solution[lang])}</p>${q.diagram.kind==='length' || q.model.shape==='rectangle' ? '' : diagram(q,lang,true)}</details></article>`).join('');
  return `<a class="back-link" href="#coordinates">${z?'直角坐標':'Rectangular coordinates'}</a>
    <div class="page-heading"><h1>${escape(lesson.title[lang])}</h1><p class="lede">${escape(lesson.intro[lang])}</p></div>
    <nav class="lesson-roadmap" aria-label="${z?'直角坐標課節':'Coordinate lessons'}">${coordinateLessons.map(l=>`<a href="#lesson/${l.id}" ${l===lesson?'aria-current="step"':''}>${escape(l.title[lang])}</a>`).join('')}</nav>
    <section class="panel"><h2>${z?'先想一想':'Think first'}</h2><p>${escape(lesson.think[lang])}</p>
    <details><summary>${z?'比較你的想法':'Compare your idea'}</summary><p>${escape(lesson.reveal[lang])}</p></details></section>
    <section class="panel"><h2>${z?'跟着方格思考':'Reason with the grid'}</h2><ol class="step-list">${lesson.steps.map(step=>`<li>${escape(step[lang])}</li>`).join('')}</ol></section>
    ${lesson.id==='RC-L5'?coordinateMirrorExplorer(mirror,lang):''}
    <section class="panel"><h2>${z?'試做例題':'Try a worked example'}</h2>${examples}</section>
    <section class="panel">${topicLessonActions('coordinates',lang,lesson)}${next?`<a href="#lesson/${next.id}">${z?'下一課':'Next lesson'} · ${escape(next.title[lang])}</a>`:`<a href="#coordinates">${z?'返回直角坐標課題':'Return to Rectangular coordinates'}</a>`}</section>`;
}
