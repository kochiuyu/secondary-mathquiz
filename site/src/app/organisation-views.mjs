import {dataText} from '../math/organisation.mjs';
import {organisationLessons,organisationLessonExamples,organisationUnitTitle} from '../lessons/organisation.mjs';
import {groupingExplorer,organisationSolution} from '../renderers/organisation.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

const organisationTopic={
  route:'organisation',unit:28,title:organisationUnitTitle,
  intro:dataText('How long was the canteen wait? How many books did pupils borrow? Turn everyday records into frequency tables and choose classes that answer your question.','飯堂輪候了多久？同學借了多少本書？把生活中的記錄整理成頻數分佈表，選擇適合問題的組別。'),
  stepsTitle:dataText('Work with the records','逐步整理數據'),lessons:organisationLessons,examples:organisationLessonExamples,worked:organisationSolution
};

export function organisationHub(lang,studied=[]){
  return topicLessonHub(organisationTopic,lang,studied)+`<p><a href="#presentation">${lang==='zh'?'下一個中一課題：數據的表達':'Next S1 topic · Presentation of data'} →</a></p>`;
}

export function organisationLessonView(lesson,lang,width=3){
  return topicLessonView(organisationTopic,lesson,lang,lesson.id==='OD-L4'?groupingExplorer(lang,width):'');
}
