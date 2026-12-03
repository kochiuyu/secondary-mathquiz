import {dataText} from '../math/organisation.mjs';
import {measurementLessons,measurementExamples} from '../lessons/measurement.mjs';
import {measurementExplorer,measurementWorked} from '../renderers/measurement.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

const measurementTopic={
  route:'measurement',unit:15,title:dataText('Errors in measurement','量度的誤差'),
  intro:dataText('A ruler reads 30 cm. How long could the object really be? Read the scale, find the limits and decide whether the measurement is precise enough for your purpose.','一把尺量得 30 厘米。物件實際可以有多長？讀取刻度、找出界限，並按用途判斷量度是否夠準確。'),
  stepsTitle:dataText('Read the scale and reason from it','從刻度推算'),lessons:measurementLessons,examples:measurementExamples,worked:measurementWorked
};

export function measurementHub(lang,studied=[]){
  return topicLessonHub(measurementTopic,lang,studied);
}

export function measurementLessonView(lesson,lang,settings={step:1000,count:1}){
  return topicLessonView(measurementTopic,lesson,lang,measurementExplorer(lesson.id,lang,settings));
}
