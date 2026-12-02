import {coordinateLessons,coordinateLessonExamples} from '../lessons/coordinates.mjs';
import {escape,diagram} from '../renderers/math.mjs';

function rcLessonActions(lang,lesson) {
  const z=lang==='zh', target=lesson ? ` data-lesson="${lesson.id}"` : '';
  const actions=[
    ['practice',z?'開始練習':'Start practice'],['check',z?'獨立檢視':'Independent check'],['paper',z?'製作練習紙':'Make a worksheet']
  ];
  return `<div class="hero-actions">${actions.map(([name,label],i)=>`<button type="button" class="${i?'secondary':'primary'}" data-action="coordinates-${name}"${target}>${label}</button>`).join('')}</div>`;
}

export function coordinateHub(lang,studied=[]) {
  const z=lang==='zh';
  return `<a class="back-link" href="#year/S1">${z?'中一學習路線':'S1 learning route'}</a>
    <div class="page-heading"><h1>${z?'直角坐標':'Rectangular coordinates'}</h1><p class="lede">${z?'從地圖上的一個集合點開始。用方格量距離、求面積，再追蹤點在平移、反射和旋轉後的位置。':'Start with a meeting point on a map. Measure distances and areas on the grid, then follow a point through translations, reflections and rotations.'}</p>
    <a href="#signed">${z?'重溫有向數與方向':'Revisit directed numbers and direction'}</a></div>
    <section class="section"><h2>${z?'中一課節':'S1 lessons'}</h2><div class="lesson-grid">${coordinateLessons.map(l=>`<a class="panel lesson-card" href="#lesson/${l.id}"><h3>${escape(l.title[lang])}</h3><p>${escape(l.intro[lang])}</p><span class="text-link">${studied.includes('lesson:'+l.id+':v1')?(z?'重溫課節':'Revisit lesson'):(z?'開啟課節':'Open lesson')} →</span></a>`).join('')}</div></section>
    <section class="panel"><h2>${z?'綜合練習':'Practise across the topic'}</h2>${rcLessonActions(lang)}</section>
    <a href="#topic/js-26">${z?'查看第 26 單元的課程重點':'View the Unit 26 curriculum objectives'}</a>`;
}

export function coordinateLessonView(lesson,lang) {
  const z=lang==='zh', next=coordinateLessons[coordinateLessons.indexOf(lesson)+1];
  const examples=coordinateLessonExamples(lesson).map(q=>`<article class="lesson-model"><h3>${escape(q.prompt[lang])}</h3>
    ${diagram(q,lang)}<details><summary>${z?'查看解法':'Show the worked solution'}</summary><p>${escape(q.solution[lang])}</p>${q.diagram.kind==='length' || q.model.shape==='rectangle' ? '' : diagram(q,lang,true)}</details></article>`).join('');
  return `<a class="back-link" href="#coordinates">${z?'直角坐標':'Rectangular coordinates'}</a>
    <div class="page-heading"><h1>${escape(lesson.title[lang])}</h1><p class="lede">${escape(lesson.intro[lang])}</p></div>
    <nav class="lesson-roadmap" aria-label="${z?'直角坐標課節':'Coordinate lessons'}">${coordinateLessons.map(l=>`<a href="#lesson/${l.id}" ${l===lesson?'aria-current="step"':''}>${escape(l.title[lang])}</a>`).join('')}</nav>
    <section class="panel"><h2>${z?'先想一想':'Think first'}</h2><p>${escape(lesson.think[lang])}</p>
    <details><summary>${z?'比較你的想法':'Compare your idea'}</summary><p>${escape(lesson.reveal[lang])}</p></details></section>
    <section class="panel"><h2>${z?'跟着方格思考':'Reason with the grid'}</h2><ol class="step-list">${lesson.steps.map(step=>`<li>${escape(step[lang])}</li>`).join('')}</ol></section>
    <section class="panel"><h2>${z?'試做例題':'Try a worked example'}</h2>${examples}</section>
    <section class="panel">${rcLessonActions(lang,lesson)}${next?`<a href="#lesson/${next.id}">${z?'下一課':'Next lesson'} · ${escape(next.title[lang])}</a>`:`<a href="#coordinates">${z?'返回直角坐標課題':'Return to Rectangular coordinates'}</a>`}</section>`;
}
