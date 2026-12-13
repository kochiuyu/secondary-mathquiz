import {dataText} from '../math/organisation.mjs';
import {probabilityFamilies,generateProbability} from '../math/probability.mjs';

const pbText=dataText;
export const probabilityTitles={foundation:pbText('Probability','概率')};
const pbLessons=[
 {
  title:pbText('Can it happen? Must it happen?','可能發生？必然發生？'),
  intro:pbText('Test a claim against every possible draw.','逐一檢查抽卡的所有可能結果。'),
  think:pbText('Cards show 1 to 8. Is drawing an 8 impossible if the first ten draws all missed it? Replace and mix each time.','卡上寫有 1 至 8。每次抽後放回並洗勻。頭十次都抽不到 8，以後就不可能抽到嗎？'),
  reveal:pbText('The 8 is still there. It can appear, and another card can appear instead. This is a random event.','8 號卡仍在。可以抽到 8，也可以抽到其他數字，所以這是隨機事件。'),
  steps:[
   pbText('Write the sample space, the set of all possible outcomes. For one draw it is {1, 2, 3, 4, 5, 6, 7, 8}. An event is a set of outcomes that satisfy a condition.','列出樣本空間，即所有可能結果的集合。抽一次的樣本空間為 {1, 2, 3, 4, 5, 6, 7, 8}。事件是符合某條件的結果的集合。'),
   pbText('Every card is below 9, so this event is certain (P = 1). No card is above 8, so that event is impossible (P = 0).','每張卡的數字都小於 9，這是必然事件（P = 1）。沒有數字大於 8，這是不可能事件（P = 0）。'),
   pbText('For a random event, find one example and one counterexample. Both are possible, so 0 < P < 1. Random does not mean a half.','對隨機事件，找出一個符合和一個不符合條件的可能結果。故 0 < P < 1。隨機事件的概率不一定是二分之一。')
  ]
 },
 {
  title:pbText('What does a trial tell us?','試驗告訴我們甚麼？'),
  intro:pbText('Compare an estimate with an equally likely model.','比較估計值和等可能結果的模型。'),
  think:pbText('A bag holds R1, R2 and B1. Does having two colours make red a 1/2 chance?','袋內有 R1、R2 和 B1。只有兩種顏色，抽中紅色的概率就是 1/2 嗎？'),
  reveal:pbText('For a uniform draw each ticket has the same chance. Red covers two of three tickets, so P(red) = 2/3.','若每張票被抽中的機會相同，三張中有兩張紅票，故抽中紅票的概率為 2/3。'),
  steps:[
   pbText('For equally likely outcomes, divide the number of favourable outcomes by the total number of outcomes. Check that the denominator includes the matches too.','若各結果等可能，事件的概率等於有利結果數目除以所有可能結果數目。分母也包括有利結果。'),
   pbText('In an experiment, relative frequency = number of successes ÷ number of trials. For 7 heads in 12 tosses it is 7/12.','在試驗中，相對次數等於事件發生次數除以試驗總次數。擲 12 次有 7 次正面，相對次數為 7/12。'),
   pbText('Use relative frequency to estimate an unknown probability under the same conditions. Even a fair coin can give 7 heads in 12 tosses. Its next independent toss still has P(H) = 1/2.','在相同條件下，可用相對次數估計未知的概率。公平硬幣擲 12 次也可能有 7 次正面。下次獨立拋擲時，正面的概率仍是 1/2。')
  ]
 },
 {
  title:pbText('How can we list every outcome once?','怎樣不重不漏地列出結果？'),
  intro:pbText('Use a table to preserve order and spot impossible pairs.','用表格保留次序，找出不可能的數對。'),
  think:pbText('Two independent fair tosses give 0, 1 or 2 heads. Are those three counts equally likely?','獨立拋擲公平硬幣兩次，正面可出現 0、1 或 2 次。三者是否等可能？'),
  reveal:pbText('HH, HT, TH, TT are equally likely. One head occurs in HT and TH, giving 2/4 = 1/2.','HH、HT、TH、TT 等可能。HT 和 TH 都有一次正面，故概率為 2/4 = 1/2。'),
  steps:[
   pbText('Put the first draw down the side and the second across the top. Write 12 for first 1, then 2. The reverse order 21 has its own cell.','左方列出第一次抽卡的結果，上方列出第二次的結果。12 表示先抽 1 後抽 2。次序相反的 21 佔另一格。'),
   pbText('With replacement, every row is complete. Without replacement, cross out 11, 22 and so on. Each remaining ordered pair is equally likely for uniform draws.','放回再抽，每行都可填滿。不放回則劃去 11、22 等。每次等可能地抽卡，餘下的有序數對等可能。'),
   pbText('Circle the matching cells and divide their count by the number of possible cells. For three tosses, extend each two-letter sequence once with H and once with T.','圈出符合條件的格子，把格數除以可能的格數。擲三次時，在每個兩字母排列後分別加上 H 和 T。')
  ]
 },
 {
  title:pbText('Which game gives a better chance?','哪個遊戲較易得獎？'),
  intro:pbText('Compare games and change a rule to meet a target.','比較遊戲，改變規則以達到指定概率。'),
  think:pbText('A box has 3 winning tickets out of 5. Another has 4 out of 8. Which would you choose for one uniform draw?','一箱 5 張票中有 3 張獎票，另一箱 8 張中有 4 張。每張被抽中的機會相同，你會選哪箱抽一次？'),
  reveal:pbText('Choose the first. Its chance is 3/5 = 6/10, compared with 4/8 = 5/10.','選第一箱。其得獎概率為 3/5 = 6/10，另一箱為 4/8 = 5/10。'),
  steps:[
   pbText('State the winning rule. List the equally likely tickets or ordered results separately for each game.','寫出得獎規則，為每個遊戲分別列出等可能的票或有序結果。'),
   pbText('Count the winning outcomes in each list. Compare the fractions with a common denominator. A larger winning count alone can mislead.','數出各表中的得獎結果，用通分比較兩個分數。只比較獎票數目可以引致誤判。'),
   pbText('Adding tickets changes the total. To make 3 wins in 5 into a half chance, add one losing ticket. Check 3/6 = 1/2.','加票會改變總數。要把 5 張中有 3 張獎票的得獎概率改為一半，可加一張非獎票。驗算：3/6 = 1/2。')
  ]
 }
];
export const probabilityLessons=pbLessons.map((lesson,i)=>({
 ...lesson,id:'PB-L'+(i+1),classification:'foundation',
 families:probabilityFamilies.filter(f=>f.objective==='JS-31-'+(i+1)).map(f=>f.id)
}));
export const probabilityExamples=lesson=>lesson.families.map(id=>generateProbability(id,'lesson-'+id));
export const recordedProbabilityExamples=studied=>probabilityLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(probabilityExamples);
