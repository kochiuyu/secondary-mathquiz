import {dataText} from '../math/organisation.mjs';
import {centralUnitTitle,centralLessons,centralLessonExamples} from '../lessons/central-tendency.mjs';
import {ctCandidateExplorer,centralExplorer,centralWorked} from '../renderers/central-tendency.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

const centralTopic={
  route:'central-tendency',unit:30,title:centralUnitTitle,
  intro:dataText('Five pupils wait for lunch. Which number gives the middle wait when the five waiting times are put in order? Which measures the average wait per pupil? Choose a measure that answers the question.','五名學生輪候午膳。把五人的輪候時間依次排列，哪個數值居中？哪個數值反映每人的平均輪候時間？按問題選擇合適的度量。'),
  stepsTitle:dataText('Work through the data','用數據逐步推算'),lessons:centralLessons,examples:centralLessonExamples,worked:centralWorked
};

export function centralHub(lang,studied=[]){
  return topicLessonHub(centralTopic,lang,studied);
}

export function centralLessonView(lesson,lang,lastWait=7,candidate=5){
  const activity=lesson.id==='CT-L2'?ctCandidateExplorer(lang,candidate):lesson.id==='CT-L4'?centralExplorer(lang,lastWait):'';
  return topicLessonView(centralTopic,lesson,lang,activity);
}
