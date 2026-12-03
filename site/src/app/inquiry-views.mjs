import {dataText} from '../math/organisation.mjs';
import {inquiryLessons,inquiryExamples} from '../lessons/inquiry.mjs';
import {inquiryWorked,inquiryExplorer} from '../renderers/inquiry.mjs';
import {topicLessonHub,topicLessonView} from './topic-views.mjs';

const inquiryTopic={
  route:'inquiry',unit:32,title:dataText('Inquiry and investigation','探索與研究'),
  intro:dataText('At a school fair, how should you arrange tables, fence a garden or compare queues? These S1 activities connect algebra, geometry and data within the shared S1–S3 unit. Keep your conjectures and evidence for a teacher to review.','校園同樂日應如何排桌、為花圃設圍欄或比較人龍？這些中一活動把代數、幾何和數據連繫起來，屬於中一至中三共用的探索與研究單元。請記下猜想和證據，交由教師評閱。'),
  stepsTitle:dataText('Plan and carry out your investigation','規劃及進行研究'),lessons:inquiryLessons,examples:inquiryExamples,worked:inquiryWorked
};
export function inquiryHub(lang,studied=[]){
  return topicLessonHub(inquiryTopic,lang,studied);
}
export function inquiryLessonView(lesson,lang,value){
  return topicLessonView(inquiryTopic,lesson,lang,inquiryExplorer(lesson,value??(lesson.id==='IQ-L3'?6:1),lang));
}
export function linkedInquiryActivity(route,lang){
  const lesson=inquiryLessons.find(l=>l.connection===route);
  if(!lesson)return '';
  return `<section class="panel"><h2>${lang==='zh'?'把概念用於探究':'Use this idea in an investigation'}</h2><a href="#lesson/${lesson.id}">${lesson.title[lang]}</a></section>`;
}
