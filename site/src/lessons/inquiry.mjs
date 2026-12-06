import {dataText} from '../math/organisation.mjs';
import {generateInquiry} from '../math/inquiry.mjs';

export const inquiryUnitTitle=dataText('Inquiry and investigation','探索與研究');

export const inquiryLessons=[
  {id:'IQ-L1',classification:'integrated-statement',studyVersion:2,families:['IQ01','IQ02','IQ07'],connection:'expressions',
    connectionLabel:dataText('Return to algebraic expressions','重溫代數式'),
    title:dataText('How many seats fit around the tables?','桌子四周可以設多少個座位？'),
    intro:dataText('Help set up a school fair. Join square tables and investigate how changing their arrangement affects the number of seats.','為校園同樂日布置場地。把正方形桌子拼合，研究桌子的排列如何影響座位數目。'),
    think:dataText('Each exposed edge seats one person. Two separate square tables seat eight. Before counting, predict how many people can sit there when the tables share a whole edge.','每條外露桌邊可坐一人。兩張分開的正方形桌子可坐八人。如果把它們沿整條桌邊拼合，先預測現在能坐多少人。'),
    reveal:dataText('Six. Two edges that used to face a visitor now face each other. You can check by tracing the outside of the joined tables.','六人。原本可坐人的兩條邊相接後都藏在裏面。沿着拼合後的外圍走一圈，便可核對。'),
    steps:[
      dataText('Use paper squares or sketches. Pick a layout and record what stays fixed, such as the number of seats per exposed edge. Write your prediction before you count.','可用正方形紙片或草圖。選一種排列，記下保持不變的條件，例如每條外露桌邊可設多少個座位。先寫預測，再點算。'),
      dataText('Make two different cases and keep a record another pupil can reproduce. Include a case that might break your first rule.','設計兩個不同的例子，記錄須足以讓同學重做。選一個可能推翻原先規律的例子。'),
      dataText('Mark the edges counted by each part of your rule. Explain which layouts the argument covers, and revise your claim if you discover an exception.','在圖中標示規律的每一部分點算了哪些邊。說明論證適用的排列，如發現例外，便修訂猜想。'),
      dataText('Try attaching one more table at a place where it touches several others. Count both the old edges that disappear and the new edges that face visitors.','嘗試在新桌會接觸多張舊桌的位置加一張桌子。分別點算消失的舊外露邊和面向訪客的新桌邊。')
    ]},
  {id:'IQ-L2',classification:'integrated-statement',studyVersion:2,families:['IQ03','IQ04','IQ08'],connection:'coordinates',
    connectionLabel:dataText('Revisit lengths and areas on a grid','重溫方格上的長度與面積'),
    title:dataText('Which garden makes the best use of its fence?','怎樣用圍欄圍出最大的花圃？'),
    intro:dataText('Design a rectangular flower bed for the fair. Use grid paper and a list of possibilities to decide how much you can plant.','為同樂日設計長方形花圃。利用方格紙和一份可能情況的清單，判斷可種植的面積。'),
    think:dataText('Two gardens have sides 1 m by 5 m and 2 m by 4 m. Both use 12 m of fence. Would they give a gardener equal space?','兩個花圃的尺寸分別是 1 米乘 5 米和 2 米乘 4 米。兩者都用了 12 米圍欄，可供種植的空間相同嗎？'),
    reveal:dataText('Their areas are 5 m² and 8 m². This pair settles the equal-space claim. To find the greatest possible area, we still need to account for the other permitted shapes.','兩者的面積分別是 5 和 8 平方米。這一對例子已足以解答面積是否必定相等。要求最大面積，還須交代其他容許的形狀。'),
    steps:[
      dataText('Decide whether the boundary length or the planting area is fixed. Give your side lengths and units, and state whether fractional lengths are allowed.','先決定固定的是周界還是種植面積。寫出邊長和單位，並列明是否容許非整數的邊長。'),
      dataText('Start your list with the smallest shorter side. Make one change at a time, keeping a labelled sketch or a table. Explain how you avoid counting rotated copies twice.','由最小的短邊開始列表，每次只改動一項，並繪製有標示的草圖或表格。說明如何避免把轉向後的同一形狀重複計算。'),
      dataText('For a claim about every design, decide whether one counterexample settles it or whether you need a complete list. Explain why your stopping point is sufficient.','遇到關於所有設計的說法，判斷一個反例已足夠，還是需要完整列表。解釋為甚麼可以在所選位置停止搜尋。'),
      dataText('Suppose an existing wall provides one side. Label the depth and the side parallel to the wall, count the sides that need fencing, and check that your design fits the available wall.','假設現有的牆可作花圃的一邊。標示垂直及平行於牆的邊，數清要設圍欄的邊，並檢查設計能否放在可用的牆身範圍內。')
    ]},
  {id:'IQ-L3',classification:'integrated-statement',studyVersion:2,families:['IQ05','IQ06','IQ09'],connection:'central-tendency',
    connectionLabel:dataText('Revisit measures of central tendency','重溫集中趨勢的度量'),
    title:dataText('Which queue would you recommend?','你會建議訪客選哪一條隊？'),
    intro:dataText('Use simulated visitor records to advise the fair organiser. Investigate what one unusually long wait can change and how much five observations can tell you.','利用模擬的訪客記錄向主辦人提出建議。研究一次較長的輪候會影響甚麼，以及五項觀測可支持怎樣的結論。'),
    think:dataText('The waits in minutes were 4, 5, 5, 5 and 6. Suppose the last value was actually 26. Which of the mean and median would move more?','五次輪候時間為 4、5、5、5 和 6 分鐘。若最後一項其實是 26 分鐘，平均數和中位數哪一個改變較多？'),
    reveal:dataText('The mean rises from 5 to 9 minutes because the extra 20 minutes are shared over five records. The middle value is still 5 minutes after sorting.','平均數由 5 分鐘增至 9 分鐘，因為多出的 20 分鐘分攤於五項記錄。重新排序後，中間的數值仍為 5 分鐘。'),
    steps:[
      dataText('Turn “Which is quicker?” into a question you could check. Decide whether the visitor cares about the middle wait, the average wait or another clearly defined feature.','把「哪一條隊較快」寫成可以查證的問題。先訂明是考慮中間的輪候時間、平均輪候時間，還是另一項界定清楚的特徵。'),
      dataText('Use the same definition for both desks. Test a different but plausible record and distinguish what changes in the figures from what changes in your advice.','兩個櫃位須採用同一定義。代入另一項合理記錄，分別說明數值及建議有何改變。'),
      dataText('Tell the organiser what the observations support, one limitation, and what data you would gather next. Another recommendation can be valid if it answers a different stated question.','向主辦人說明記錄支持哪項結論、有甚麼限制，以及下一步會收集哪些數據。若出發的問題不同，另一項建議也可能有理據。'),
      dataText('Compare visitors who arrived in the same period. Also check how many records per desk came from busy times. The overall means can rank the desks in a different order from the means within each period.','比較在相同時段到達的訪客，並點算各櫃位有多少項記錄來自繁忙時段。整體平均數與各時段內的平均數可能支持不同的建議。')
    ]}
];

export function inquiryExamples(lesson,version=lesson.studyVersion || 1){
  // Each original lesson contained its first two investigations.
  const ids=version===1?lesson.families.slice(0,2):lesson.families;
  return ids.map(id=>generateInquiry(id,'lesson-'+id+'-1'));
}
export function recordedInquiryExamples(studied){
  return inquiryLessons.flatMap(lesson=>{
    const prefix='lesson:'+lesson.id+':v';
    if(studied.includes(prefix+lesson.studyVersion))return inquiryExamples(lesson);
    return studied.includes(prefix+'1')?inquiryExamples(lesson,1):[];
  });
}
