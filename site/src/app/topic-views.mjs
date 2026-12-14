import {escape,diagram,optionLabel} from '../renderers/math.mjs';
import {topicLessonActions} from './lesson-actions.mjs';

export function topicLessonHub(topic,lang,studied){
  const z=lang==='zh';
  const year=topic.year||'S1', yearName=z?({S1:'中一',S2:'中二',S3:'中三'}[year]):year;
  const core=topic.lessons.filter(l=>l.classification!=='enrichment'&&(!topic.separateScopes||l.classification!=='non-foundation'));
  const nonFoundation=topic.separateScopes?topic.lessons.filter(l=>l.classification==='non-foundation'):[];
  const optional=topic.lessons.filter(l=>l.classification==='enrichment');
  const cards=(heading,lessons)=>`<section class="section"><h2>${heading}</h2><div class="lesson-grid">${lessons.map(l=>
    `<a class="panel lesson-card" href="#lesson/${l.id}"><h3>${escape(l.title[lang])}</h3><p>${escape(l.intro[lang])}</p><span class="text-link">${(studied.includes('lesson:'+l.id+':v1')||studied.includes('lesson:'+l.id+':v'+(l.studyVersion || 1)))?(z?'重溫課節':'Revisit lesson'):(z?'開啟課節':'Open lesson')} →</span></a>`).join('')}</div></section>`;
  return `<a class="back-link" href="#year/${year}">${yearName}${z?'學習路線':' learning route'}</a>
    <div class="page-heading"><h1>${escape(topic.title[lang])}</h1><p class="lede">${escape(topic.intro[lang])}</p></div>
    ${core.length?cards(yearName+((optional.length||nonFoundation.length)?(z?'基礎課節':' Foundation lessons'):(z?'課節':' lessons')),core):''}
    ${core.length?`<section class="panel"><h2>${(optional.length||nonFoundation.length)?(z?'基礎綜合練習':'Practise the Foundation lessons'):(z?'綜合練習':'Practise across the topic')}</h2>${topic.coreActions?topic.coreActions(lang):topicLessonActions(topic.route,lang)}</section>`:''}
    ${nonFoundation.length?cards(z?'非基礎課節':'Non-foundation lessons',nonFoundation)+topicLessonActions(topic.route,lang,null,'non-foundation'):''}
    ${optional.length?cards(z?'選修增潤':'Optional enrichment',optional)+(topic.separateScopes?topicLessonActions(topic.route,lang,null,'enrichment'):''):''}
    <a href="#topic/js-${topic.unit}">${z?`查看第 ${topic.unit} 單元的課程重點`:`View the Unit ${topic.unit} curriculum objectives`}</a>`;
}

function topicWorkedExample(q,lang,worked){
  const options=q.options?`<ul>${q.options.map(o=>`<li>${escape(optionLabel(o,lang))}</li>`).join('')}</ul>`:'';
  return `<article class="lesson-model"><h3>${escape(q.prompt[lang])}</h3>${diagram(q,lang)}${options}
    <details><summary>${lang==='zh'?'查看解法':'Show the worked solution'}</summary><p>${escape(q.solution[lang])}</p>${worked(q,lang)}</details></article>`;
}

export function topicLessonView(topic,lesson,lang,activity){
  const z=lang==='zh',next=topic.lessons[topic.lessons.indexOf(lesson)+1];
  const title=l=>escape(l.title[lang])+(l.classification==='enrichment'?(z?'（選修增潤）':' (optional enrichment)'):topic.separateScopes&&l.classification==='non-foundation'?(z?'（非基礎）':' (Non-foundation)'):'');
  return `<a class="back-link" href="#${topic.route}">${escape(topic.title[lang])}</a>
    <div class="page-heading"><h1>${title(lesson)}</h1><p class="lede">${escape(lesson.intro[lang])}</p></div>
    <nav class="lesson-roadmap" aria-label="${escape(topic.title[lang])}">${topic.lessons.map(l=>`<a href="#lesson/${l.id}" ${l===lesson?'aria-current="step"':''}>${title(l)}</a>`).join('')}</nav>
    <section class="panel"><h2>${z?'先想一想':'Think first'}</h2><p>${escape(lesson.think[lang])}</p>
    <details><summary>${z?'比較你的想法':'Compare your idea'}</summary><p>${escape(lesson.reveal[lang])}</p></details></section>
    <section class="panel"><h2>${escape(topic.stepsTitle[lang])}</h2><ol class="step-list">${lesson.steps.map(s=>`<li>${escape(s[lang])}</li>`).join('')}</ol></section>
    ${activity}
    <section class="panel"><h2>${z?'試做例題':'Try a worked example'}</h2>${topic.examples(lesson).map(q=>topicWorkedExample(q,lang,topic.worked)).join('')}</section>
    <section class="panel">${topicLessonActions(topic.route,lang,lesson)}${next?`<a href="#lesson/${next.id}">${z?'下一課':'Next lesson'} · ${title(next)}</a>`:`<a href="#${topic.route}">${z?'返回'+topic.title.zh+'課題':'Return to '+topic.title.en}</a>`}</section>`;
}
