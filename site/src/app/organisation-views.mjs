import {organisationLessons,organisationLessonExamples} from '../lessons/organisation.mjs';
import {groupingExplorer,organisationSolution} from '../renderers/organisation.mjs';
import {escape,diagram,optionLabel} from '../renderers/math.mjs';
import {topicLessonActions} from './lesson-actions.mjs';

export function organisationHub(lang,studied=[]) {
  const z=lang==='zh';
  return `<a class="back-link" href="#year/S1">${z?'中一學習路線':'S1 learning route'}</a>
    <div class="page-heading"><h1>${z?'數據的組織':'Organisation of data'}</h1>
    <p class="lede">${z?'飯堂輪候了多久？同學借了多少本書？把生活中的記錄整理成頻數分佈表，選擇適合問題的組別。':'How long was the canteen wait? How many books did pupils borrow? Turn everyday records into frequency tables and choose classes that answer your question.'}</p></div>
    <section class="section"><h2>${z?'中一課節':'S1 lessons'}</h2><div class="lesson-grid">${organisationLessons.map(l=>
      `<a class="panel lesson-card" href="#lesson/${l.id}"><h3>${escape(l.title[lang])}</h3><p>${escape(l.intro[lang])}</p><span class="text-link">${studied.includes('lesson:'+l.id+':v1')?(z?'重溫課節':'Revisit lesson'):(z?'開啟課節':'Open lesson')} →</span></a>`).join('')}</div></section>
    <section class="panel"><h2>${z?'綜合練習':'Practise across the topic'}</h2>${topicLessonActions('organisation',lang)}</section>
    <a href="#topic/js-28">${z?'查看第 28 單元的課程重點':'View the Unit 28 curriculum objectives'}</a>`;
}

function odWorkedExample(q,lang) {
  const z=lang==='zh';
  const options=q.options?`<ul>${q.options.map(o=>`<li>${escape(optionLabel(o,lang))}</li>`).join('')}</ul>`:'';
  const completed=organisationSolution(q,lang);
  return `<article class="lesson-model"><h3>${escape(q.prompt[lang])}</h3>${diagram(q,lang)}${options}
    <details><summary>${z?'查看解法':'Show the worked solution'}</summary><p>${escape(q.solution[lang])}</p>${completed}</details></article>`;
}

export function organisationLessonView(lesson,lang,width=3) {
  const z=lang==='zh', next=organisationLessons[organisationLessons.indexOf(lesson)+1];
  return `<a class="back-link" href="#organisation">${z?'數據的組織':'Organisation of data'}</a>
    <div class="page-heading"><h1>${escape(lesson.title[lang])}</h1><p class="lede">${escape(lesson.intro[lang])}</p></div>
    <nav class="lesson-roadmap" aria-label="${z?'數據的組織課節':'Data organisation lessons'}">${organisationLessons.map(l=>`<a href="#lesson/${l.id}" ${l===lesson?'aria-current="step"':''}>${escape(l.title[lang])}</a>`).join('')}</nav>
    <section class="panel"><h2>${z?'先想一想':'Think first'}</h2><p>${escape(lesson.think[lang])}</p>
    <details><summary>${z?'比較你的想法':'Compare your idea'}</summary><p>${escape(lesson.reveal[lang])}</p></details></section>
    <section class="panel"><h2>${z?'逐步整理數據':'Work with the records'}</h2><ol class="step-list">${lesson.steps.map(s=>`<li>${escape(s[lang])}</li>`).join('')}</ol></section>
    ${lesson.id==='OD-L4'?groupingExplorer(lang,width):''}
    <section class="panel"><h2>${z?'試做例題':'Try a worked example'}</h2>${organisationLessonExamples(lesson).map(q=>odWorkedExample(q,lang)).join('')}</section>
    <section class="panel">${topicLessonActions('organisation',lang,lesson)}${next?`<a href="#lesson/${next.id}">${z?'下一課':'Next lesson'} · ${escape(next.title[lang])}</a>`:`<a href="#organisation">${z?'返回數據的組織課題':'Return to Organisation of data'}</a>`}</section>`;
}
