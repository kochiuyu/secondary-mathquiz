import {dataText} from '../math/organisation.mjs';
import {presentationLessons,presentationExamples,presentationUnitTitle} from '../lessons/presentation.mjs';
import {presentationWorked,pdExplorer} from '../renderers/presentation.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

const presentationTopic={
  route:'presentation',unit:29,title:presentationUnitTitle,
  intro:dataText('Draw a distribution, read two scales on a weather chart and decide whether a headline matches the numbers. Bring paper and a pencil for the drawing tasks.','繪畫數據分佈圖、讀取氣象圖上的兩組刻度，再用數值查證標題。繪圖活動請準備紙和鉛筆。'),
  stepsTitle:dataText('Work with the chart','逐步解讀與繪圖'),lessons:presentationLessons,examples:presentationExamples,worked:presentationWorked
};
export function presentationHub(lang,studied=[]){
  return topicLessonHub(presentationTopic,lang,studied);
}
export function presentationLessonView(lesson,lang,settings={votes:'bar',baseline:'0',weather:'rain'}){
  const activity=lesson.id==='PD-L3'?'weather':lesson.id==='PD-L4'?'votes':lesson.id==='PD-L5'?'baseline':null;
  return topicLessonView(presentationTopic,lesson,lang,activity?pdExplorer(activity,settings[activity],lang):'');
}
