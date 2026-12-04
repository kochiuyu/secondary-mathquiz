import {dataText} from '../math/organisation.mjs';
import {inquiryUnitTitle,inquiryLessons,inquiryExamples} from '../lessons/inquiry.mjs';
import {inquiryWorked,inquiryExplorer,iqPeriodExplorer} from '../renderers/inquiry.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

const inquiryTopic={
  route:'inquiry',unit:32,title:inquiryUnitTitle,
  intro:dataText('At a school fair, how should you arrange tables, fence a garden or compare queues? These S1 activities connect algebra, geometry and data within the shared S1–S3 unit. Keep your conjectures and evidence for a teacher to review.','校園同樂日應如何排桌、為花圃設圍欄或比較人龍？這些中一活動把代數、幾何和數據連繫起來，屬於中一至中三共用的探索與研究單元。請記下猜想和證據，交由教師評閱。'),
  stepsTitle:dataText('Plan and carry out your investigation','規劃及進行研究'),lessons:inquiryLessons,examples:inquiryExamples,worked:inquiryWorked
};
export function inquiryHub(lang,studied=[]){
  return topicLessonHub(inquiryTopic,lang,studied);
}
export function inquiryLessonView(lesson,lang,value,period='all'){
  const activity=inquiryExplorer(lesson,value??(lesson.id==='IQ-L3'?6:1),lang);
  return topicLessonView(inquiryTopic,lesson,lang,activity+(lesson.id==='IQ-L3'?iqPeriodExplorer(period,lang):''));
}
export function linkedInquiryActivity(route,lang){
  const lesson=inquiryLessons.find(l=>l.connection===route);
  if(!lesson)return '';
  return `<section class="panel"><h2>${lang==='zh'?'把概念用於探究':'Use this idea in an investigation'}</h2><a href="#lesson/${lesson.id}">${lesson.title[lang]}</a></section>`;
}
