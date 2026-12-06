import {polygonLessons, polygonLessonExamples, polygonLessonTurns} from '../lessons/polygons.mjs';
import {polygonText} from '../math/polygons.mjs';
import {polygonDiagram} from '../renderers/polygons.mjs';
import {escape, diagram, optionLabel} from '../renderers/math.mjs';

const pgScopeNames = {
  foundation: polygonText('Foundation', '基礎'),
  'non-foundation': polygonText('Non-foundation', '非基礎'),
  enrichment: polygonText('Optional enrichment', '選修增潤')
};

function pgActions(lang, lesson) {
  const z = lang === 'zh', target = lesson ? ` data-lesson="${lesson.id}"` : '';
  const words = lesson
    ? [z ? '練習本課題目' : 'Practise this lesson', z ? '檢視本課所學' : 'Check this lesson', z ? '製作本課練習紙' : 'Make a lesson worksheet']
    : [z ? '基礎練習' : 'Practise Foundation questions', z ? '基礎檢視' : 'Check Foundation questions', z ? '製作基礎練習紙' : 'Make a Foundation worksheet'];
  return `<div class="hero-actions">${['practice', 'check', 'paper'].map((action, i) =>
    `<button type="button" class="${i === 0 ? 'primary' : 'secondary'}" data-action="polygons-${action}"${target}>${words[i]}</button>`).join('')}</div>`;
}

export function polygonHub(lang, studied = []) {
  const z = lang === 'zh';
  const groups = Object.keys(pgScopeNames).map(scope => {
    const lessons = polygonLessons.filter(lesson => lesson.classification === scope);
    return `<section class="section"><h2>${pgScopeNames[scope][lang]}</h2><div class="lesson-grid">${lessons.map(lesson =>
      `<a class="panel lesson-card" href="#lesson/${lesson.id}"><h3>${escape(lesson.title[lang])}</h3><p>${escape(lesson.intro[lang])}</p><span class="text-link">${[1, lesson.studyVersion].some(v => studied.includes('lesson:' + lesson.id + ':v' + v)) ? (z ? '重溫課節' : 'Revisit lesson') : (z ? '開啟課節' : 'Open lesson')} →</span></a>`).join('')}</div></section>`;
  }).join('');
  return `<a class="back-link" href="#year/S1">${z ? '中一學習路線' : 'S1 learning route'}</a>
    <div class="page-heading"><h1>${z ? '多邊形' : 'Polygons'}</h1>
    <p class="lede">${z ? '先用邊和角辨認正多邊形，再把圖形分成三角形，或沿邊界走一圈，解釋角度公式。' : 'Start with sides and corners. Cut the shape into triangles or walk around its boundary to explain the angle rules.'}</p>
    <a href="#lesson/GE-L3">${z ? '重溫三角形的內角和外角' : 'Revisit triangle interior and exterior angles'}</a></div>
    ${groups}<section class="panel"><h2>${z ? '練習多邊形的角度' : 'Practise polygon angles'}</h2>${pgActions(lang)}
    <p>${z ? '密鋪及作圖練習可在相應課節中選取。' : 'Open the tiling or construction lesson to practise those activities.'}</p>
    <button type="button" class="secondary" data-action="polygons-mixed-paper">${z ? '製作綜合練習紙（含密鋪、作圖及增潤題）' : 'Make a mixed worksheet with tiling, constructions and enrichment'}</button></section>
    <p><a href="#coordinates">${z ? '下一個中一課題：直角坐標' : 'Next S1 topic · Rectangular coordinates'}</a></p>
    <a href="#topic/js-20">${z ? '查看第 20 單元的課程重點' : 'View the Unit 20 curriculum objectives'}</a>`;
}

function pgWorkedExample(q, lang) {
  const z = lang === 'zh';
  const visual = q.diagram && ['outline', 'reflex', 'counterexample', 'triangleTile', 'quadTile', 'equilateral', 'hexagon', 'pentagon'].includes(q.diagram.kind)
    ? polygonDiagram(q.diagram, lang, true) : '';
  return `<article class="lesson-model"><h3>${escape(q.prompt[lang])}</h3>${diagram(q, lang)}
    ${q.options ? `<ul>${q.options.map(o => `<li>${escape(optionLabel(o, lang))}</li>`).join('')}</ul>` : ''}
    <details><summary>${z ? '查看解法' : 'Show the worked solution'}</summary><p>${escape(q.solution[lang])}</p>${visual}</details></article>`;
}

export function polygonTurnResult(turn, lang) {
  const n = Math.floor(360 / turn), used = n * turn;
  if (used === 360) return lang === 'zh' ? `${n} × ${turn}° = 360°。走完 ${n} 條等長的邊，剛好圍成正 ${n} 邊形。`
    : `${n} × ${turn}° = 360°. With ${n} equal edges the path closes as a regular ${n}-sided polygon.`;
  return lang === 'zh' ? `轉 ${n} 次合共 ${used}°，還差 ${360 - used}°。轉 ${n + 1} 次則達 ${used + turn}°。這個轉角無法剛好圍成一圈。`
    : `${n} turns give ${used}°, leaving ${360 - used}°. With ${n + 1} turns the total is ${used + turn}°. These turns cannot complete exactly one circuit.`;
}

function pgTurnExplorer(lang, turn) {
  const z = lang === 'zh';
  return `<section class="panel"><h2>${z ? '等長的邊能否圍成一圈？' : 'Can the path close?'}</h2>
    <p>${z ? '花圃的邊長相等，每次向左轉的角度也相等。先預測 44°、45° 和 46° 中哪些轉角可以圍成凸正多邊形，再逐一試算。' : 'A garden has equal edges and equal left turns. Predict which of 44°, 45° and 46° could make a regular convex polygon, then test each turn.'}</p>
    <label for="pg-turn">${z ? '每個頂點的左轉角' : 'Left turn at each vertex'}</label>
    <select id="pg-turn">${polygonLessonTurns.map(value => `<option value="${value}"${value === turn ? ' selected' : ''}>${value}°</option>`).join('')}</select>
    <p id="pg-turn-result" aria-live="polite">${polygonTurnResult(turn, lang)}</p></section>`;
}

export function polygonLessonView(lesson, lang, turn = 45) {
  const z = lang === 'zh', pos = polygonLessons.indexOf(lesson), next = polygonLessons[pos + 1];
  const nextLink = next ? `<a href="#lesson/${next.id}">${z ? '下一課' : 'Next lesson'} · ${escape(next.title[lang])}</a>` : `<a href="#polygons">${z ? '返回多邊形課題' : 'Return to Polygons'}</a>`;
  return `<a class="back-link" href="#polygons">${z ? '多邊形' : 'Polygons'}</a>
    <div class="page-heading"><p class="eyebrow">${pgScopeNames[lesson.classification][lang]}</p>
    <h1>${escape(lesson.title[lang])}</h1><p class="lede">${escape(lesson.intro[lang])}</p></div>
    <nav class="lesson-roadmap" aria-label="${z ? '多邊形課節' : 'Polygon lessons'}">${polygonLessons.map(l => `<a href="#lesson/${l.id}" ${l === lesson ? 'aria-current="step"' : ''}>${escape(l.title[lang])}</a>`).join('')}</nav>
    <section class="panel"><h2>${z ? '先想一想' : 'Think first'}</h2><p>${escape(lesson.think[lang])}</p>
    <details><summary>${z ? '比較你的想法' : 'Compare your idea'}</summary><p>${escape(lesson.reveal[lang])}</p></details></section>
    <section class="panel"><h2>${z ? '逐步推理' : 'Work through the reasoning'}</h2>
    ${lesson.figure ? polygonDiagram(lesson.figure, lang, true) : ''}
    <ol class="step-list">${lesson.steps.map(pair => `<li>${escape(pair[lang])}</li>`).join('')}</ol></section>
    ${lesson.id === 'PG-L3' ? pgTurnExplorer(lang, turn) : ''}
    <section class="panel"><h2>${z ? '試做例題' : 'Try a worked example'}</h2>${polygonLessonExamples(lesson).map(q => pgWorkedExample(q, lang)).join('')}</section>
    <section class="panel">${pgActions(lang, lesson)}${nextLink}</section>`;
}
