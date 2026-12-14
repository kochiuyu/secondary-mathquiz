import {dataText} from '../math/organisation.mjs';
import {generateExpectation,expectationFamilies} from '../math/expectation.mjs';
const evText=dataText;
export const expectationTitles={'non-foundation':evText('Expected value','期望值')};
export const expectationLessons=[
 {title:evText('Count outcomes to find the mean','由點算結果求期望值'),
 intro:evText('Group matching scores and use their probabilities as weights.','合併相同分數，用它們的概率作權重。'),
 think:evText('Toss two fair coins. If all four ordered results are equally likely, are 0, 1 and 2 heads equally likely?','擲兩枚公平硬幣，四個有序結果等可能。出現 0、1 和 2 個正面的機會相同嗎？'),
 reveal:evText('TT, TH, HT, HH give 0, 1, 1, 2 heads. Exactly one head has two ways to occur.','反反、反正、正反、正正分別有 0、1、1、2 個正面。恰有一個正面的情況有兩種。'),
 steps:[
 evText('List each possible score. Count how many equally likely outcomes give it. The weights for 0, 1 and 2 are 1/4, 2/4 and 1/4. Check that they add to 1.','列出各可能分數，點算每個分數對應多少個等可能結果。0、1、2 的權重分別為 1/4、2/4、1/4，總和應為 1。'),
 evText('Multiply each value by its probability and add. The expected number of heads is 0 × 1/4 + 1 × 2/4 + 2 × 1/4 = 1.','把各數值乘以相應概率再相加。正面數目的期望值為 0 × 1/4 + 1 × 2/4 + 2 × 1/4 = 1。'),
 evText('The result describes a long-run average. One fair coin gives an expected 0.5 heads even though a single toss gives only 0 or 1.','期望值表示長期平均值。擲一枚公平硬幣，正面數目的期望值為 0.5，雖然每次只能有 0 或 1 個正面。')]},
 {title:evText('Fair costs and expected gains','公平費用與預期收益'),
 intro:evText('Decide whether a prize covers its cost on average.','判斷平均獎分能否抵銷費用。'),
 think:evText('A draw costs 3 points. One of four equally likely cards pays 8 points. The rest pay zero. Is the biggest prize enough to judge the offer?','抽一次卡要付 3 分。四張等可能的卡只有一張獎 8 分，其餘零分。只看最高獎分足以判斷是否划算嗎？'),
 reveal:evText('The expected prize is 8 × 1/4 = 2 points. Paying 3 means an average loss of 1 point per draw.','獎分的期望值為 8 × 1/4 = 2 分。付出 3 分即每次平均損失 1 分。'),
 steps:[
 evText('Net change means prize minus cost. Even a zero prize costs 3 points. A winning draw gains 5, while each other draw loses 3.','淨得分等於獎分減費用。即使沒有獎分也要付 3 分。中獎淨得 5 分，其餘情況各損失 3 分。'),
 evText('Check by weighting the net changes. (5 − 3 − 3 − 3) ÷ 4 = −1. A fair cost equals the expected prize, giving zero expected net change.','用淨得分的加權平均核對。(5 − 3 − 3 − 3) ÷ 4 = −1。公平費用等於獎分的期望值，使淨得分的期望值為零。'),
 evText('With replacement and shuffling, 20 draws at the original cost give an expected loss of 20 points. One win can still happen. More draws increase the expected loss.','每次放回卡再洗牌，按原費用抽 20 次，預期共損失 20 分。個別一次仍可能中獎。抽得越多，預期總損失越大。')]}
].map((lesson,i)=>({...lesson,id:'EV-L'+(i+1),classification:'non-foundation',families:expectationFamilies.slice(i*4,i*4+4).map(f=>f.id)}));
export const expectationExamples=lesson=>lesson.families.map(id=>generateExpectation(id,'lesson-'+id));
export const recordedExpectationExamples=studied=>expectationLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(expectationExamples);
