import {escape,diagram,optionLabel} from '../renderers/math.mjs';
import {topicLessonActions} from './lesson-actions.mjs';

export function statisticsHub(topic,lang,studied){
  const z=lang==='zh';
  return `<a class="back-link" href="#year/S1">${z?'中一學習路線':'S1 learning route'}</a>
    <div class="page-heading"><h1>${escape(topic.title[lang])}</h1><p class="lede">${escape(topic.intro[lang])}</p></div>
    <section class="section"><h2>${z?'中一課節':'S1 lessons'}</h2><div class="lesson-grid">${topic.lessons.map(l=>
      `<a class="panel lesson-card" href="#lesson/${l.id}"><h3>${escape(l.title[lang])}</h3><p>${escape(l.intro[lang])}</p><span class="text-link">${studied.includes('lesson:'+l.id+':v1')?(z?'重溫課節':'Revisit lesson'):(z?'開啟課節':'Open lesson')} →</span></a>`).join('')}</div></section>
    <section class="panel"><h2>${z?'綜合練習':'Practise across the topic'}</h2>${topicLessonActions(topic.route,lang)}</section>
    <a href="#topic/js-${topic.unit}">${z?`查看第 ${topic.unit} 單元的課程重點`:`View the Unit ${topic.unit} curriculum objectives`}</a>`;
}

function statisticsExample(q,lang,worked){
  const options=q.options?`<ul>${q.options.map(o=>`<li>${escape(optionLabel(o,lang))}</li>`).join('')}</ul>`:'';
  return `<article class="lesson-model"><h3>${escape(q.prompt[lang])}</h3>${diagram(q,lang)}${options}
    <details><summary>${lang==='zh'?'查看解法':'Show the worked solution'}</summary><p>${escape(q.solution[lang])}</p>${worked(q,lang)}</details></article>`;
}

export function statisticsLessonView(topic,lesson,lang,activity){
  const z=lang==='zh',next=topic.lessons[topic.lessons.indexOf(lesson)+1];
  return `<a class="back-link" href="#${topic.route}">${escape(topic.title[lang])}</a>
    <div class="page-heading"><h1>${escape(lesson.title[lang])}</h1><p class="lede">${escape(lesson.intro[lang])}</p></div>
    <nav class="lesson-roadmap" aria-label="${escape(topic.title[lang])}">${topic.lessons.map(l=>`<a href="#lesson/${l.id}" ${l===lesson?'aria-current="step"':''}>${escape(l.title[lang])}</a>`).join('')}</nav>
    <section class="panel"><h2>${z?'先想一想':'Think first'}</h2><p>${escape(lesson.think[lang])}</p>
    <details><summary>${z?'比較你的想法':'Compare your idea'}</summary><p>${escape(lesson.reveal[lang])}</p></details></section>
    <section class="panel"><h2>${escape(topic.stepsTitle[lang])}</h2><ol class="step-list">${lesson.steps.map(s=>`<li>${escape(s[lang])}</li>`).join('')}</ol></section>
    ${activity}
    <section class="panel"><h2>${z?'試做例題':'Try a worked example'}</h2>${topic.examples(lesson).map(q=>statisticsExample(q,lang,topic.worked)).join('')}</section>
    <section class="panel">${topicLessonActions(topic.route,lang,lesson)}${next?`<a href="#lesson/${next.id}">${z?'下一課':'Next lesson'} · ${escape(next.title[lang])}</a>`:`<a href="#${topic.route}">${z?'返回'+topic.title.zh+'課題':'Return to '+topic.title.en}</a>`}</section>`;
}
