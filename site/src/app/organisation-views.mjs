import {dataText} from '../math/organisation.mjs';
import {organisationLessons,organisationLessonExamples} from '../lessons/organisation.mjs';
import {groupingExplorer,organisationSolution} from '../renderers/organisation.mjs';
import {statisticsHub,statisticsLessonView} from './statistics-views.mjs';

const organisationTopic={
  route:'organisation',unit:28,title:dataText('Organisation of data','數據的組織'),
  intro:dataText('How long was the canteen wait? How many books did pupils borrow? Turn everyday records into frequency tables and choose classes that answer your question.','飯堂輪候了多久？同學借了多少本書？把生活中的記錄整理成頻數分佈表，選擇適合問題的組別。'),
  stepsTitle:dataText('Work with the records','逐步整理數據'),lessons:organisationLessons,examples:organisationLessonExamples,worked:organisationSolution
};

export function organisationHub(lang,studied=[]){
  return statisticsHub(organisationTopic,lang,studied);
}

export function organisationLessonView(lesson,lang,width=3){
  return statisticsLessonView(organisationTopic,lesson,lang,lesson.id==='OD-L4'?groupingExplorer(lang,width):'');
}
