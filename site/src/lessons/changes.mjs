import {dataText} from '../math/organisation.mjs';
import {generateChanges,changesFamilies} from '../math/changes.mjs';
const dcText=dataText;
export const changesTitles={'non-foundation':dcText('Changing every value','改變每一項數據')};
export const changesLessons=[
 {title:dcText('Add the same amount','各項加上相同常數'),
 intro:dcText('Correct a batch of readings without starting again.','修正整組讀數，毋須由頭計算。'),
 think:dcText('A sensor reads 3 degrees too high each day. How should you correct the weekly mean?','感應器每天的讀數都高了 3 度。應如何修正一星期的平均值？'),
 reveal:dcText('Subtract 3 from the mean. Seven corrections lower the total by 21, which is 3 per day.','把平均數減 3。七次修正令總和減少 21，平均每天減少 3。'),
 steps:[
 dcText('If n values have total S, adding c to each gives S + nc. Divide by n to get S/n + c. A negative c means subtracting.','設 n 項數據的總和為 S，每項加 c 後，總和為 S + nc。除以 n 得 S/n + c。若 c 為負數，即相當於減去一個正數。'),
 dcText('The order stays the same. The middle value shifts by c. For two middle values, their average also shifts by c.','次序不變，中間一項加 c。若有兩個中間值，它們的平均數也加 c。'),
 dcText('A value and all its copies move together. Each mode increases by c, even when several values tie. A list with no mode still has none.','相同數值一起平移，頻數不變。即使有多個眾數，每個眾數都加 c。原本沒有眾數的數據仍沒有眾數。')]},
 {title:dcText('Multiply every value','各項乘以相同常數'),
 intro:dcText('Change units and follow the mean, median and modes.','轉換單位，觀察平均數、中位數和眾數。'),
 think:dcText('The median length of five ropes is 1.5 m. If all readings are in centimetres, is the median 101.5 cm?','繩長讀數的中位數為 1.5 米。若全部改用厘米，中位數是 101.5 厘米嗎？'),
 reveal:dcText('Each metre contains 100 centimetres. Multiply by 100 to get 150 cm.','每米有 100 厘米。乘以 100 得 150 厘米。'),
 steps:[
 dcText('Multiplying all n values by k multiplies their sum by k. Their new mean is kS/n, where S is the old sum.','把 n 項數據都乘以 k，總和也乘以 k。若原總和為 S，新平均數為 kS/n。'),
 dcText('For positive k the order stays the same. Multiply the middle value or the average of the middle pair by k.','當 k 為正數，次序不變。把中間一項或中間兩項的平均數乘以 k。'),
 dcText('Distinct values remain distinct for any nonzero k. Each frequency stays the same. For 2, 2, 5, multiplying by 3 gives 6, 6, 15. The mode becomes 6 and its frequency stays 2.','當 k 不為零，不同數值仍可區分，頻數不變。例如 2、2、5 各乘 3 得 6、6、15。眾數變成 6，出現次數仍為 2。')]},
 {title:dcText('Reverse, collapse or change just one?','反轉次序、全部歸零，還是只改一項？'),
 intro:dcText('Test the rule with a negative factor, zero and a single edit.','用負乘數、零及只改一項的情況檢驗規律。'),
 think:dcText('A list has no mode. Can one multiplication create a mode?','一組數據沒有眾數。一次乘法能否令它有眾數？'),
 reveal:dcText('Multiply every item in 1, 3, 5 by zero. Now 0 occurs three times.','把 1、3、5 各乘以零，現在 0 出現了三次。'),
 steps:[
 dcText('A negative factor reverses order. For 1, 2, 4, 9 multiplied by −2, the ordered results are −18, −8, −4, −2. The new median is −6, twice the old median with its sign reversed.','乘以負數會反轉次序。把 1、2、4、9 各乘以 −2，排序後為 −18、−8、−4、−2。新中位數為 −6，等於原中位數乘以 −2。'),
 dcText('With a negative factor, all tied modes transform too. With zero, every item becomes 0. For two or more items the only mode is then 0, and both mean and median are 0.','乘以負數時，各個並列眾數也乘以該數。乘以零時，全部數值變成 0。若至少有兩項，唯一眾數便是 0，平均數和中位數也都是 0。'),
 dcText('Changing only one item breaks the common-change rule. Adding 10 once to five readings raises the mean by 10 ÷ 5 = 2. Recheck the order and frequencies for the other measures.','只改一項時不能直接套用全組規律。五項讀數中只把一項加 10，平均數便增加 10 ÷ 5 = 2。至於其他度量，須重新核對次序和頻數。')]}
].map((lesson,i)=>({...lesson,id:'DC-L'+(i+1),classification:'non-foundation',families:changesFamilies.slice(i*4,i*4+4).map(f=>f.id)}));
export const changesExamples=lesson=>lesson.families.map(id=>generateChanges(id,'lesson-'+id));
export const recordedChangesExamples=studied=>changesLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(changesExamples);
