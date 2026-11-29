import {generateSurd,surdExposureKey} from '../math/surds.mjs';
const suLessonPair=(en,zh)=>({en,zh});
export const surdLessons=[
 {id:'RI-L3',families:['RI05','RI06'],classification:'non-foundation',title:suLessonPair('Simplify and collect surds','化簡根式與合併同類根式'),
  why:suLessonPair('Why does sqrt(8)+sqrt(18) equal 5*sqrt(2), while sqrt(2)+sqrt(3) stays as a sum?','為甚麼 sqrt(8)+sqrt(18) 等於 5*sqrt(2)，而 sqrt(2)+sqrt(3) 仍須保留為兩項？'),
  before:suLessonPair('Recall square roots, prime factors, fractions and signed multiplication. Like terms have the same radical part. This is the additional non-foundation route; no score unlock is required.','先重溫平方根、質因數、分數和有向數乘法。同類根式的根式部分相同。這是額外的非基礎路線，毋須以分數解鎖。'),
  goals:suLessonPair(['Extract square factors from integer and rational radicands.','Combine like surds after simplifying.','Separate exact value from a requested simplest form.'],['從整數及有理數的被開方數中提出平方因數。','化簡後合併同類根式。','分辨數值相等與最簡形式。']),
  readiness:suLessonPair('Since 8 = 4*2, can the square factor 4 come outside sqrt(8) unchanged?','由於 8 = 4*2，平方因數 4 能否原封不動地移到根號外？'),
  readinessAnswer:suLessonPair('No. Its square root comes outside: sqrt(8) = 2*sqrt(2). Squaring the result gives 8.','不能。移到根號外的是它的平方根：sqrt(8) = 2*sqrt(2)。把結果平方可驗算得到 8。'),
  sections:[
   {title:suLessonPair('Group the square factors','把平方因數分組'),text:suLessonPair('Think of sqrt(18) as sqrt(9*2). A square of area 18 has side 3*sqrt(2): the factor 9 contributes a side-length factor 3. For positive radicands, sqrt(a*b) = sqrt(a)*sqrt(b). Do not move the factor itself outside the root.','把 sqrt(18) 看成 sqrt(9*2)。面積為 18 的正方形，其邊長是 3*sqrt(2)：面積的因數 9 對應邊長的因數 3。對正的被開方數，有 sqrt(a*b) = sqrt(a)*sqrt(b)，不是把原來的因數直接移出根號。')},
   {title:suLessonPair('A rational radicand','有理數作被開方數'),text:suLessonPair('sqrt(3/4) = sqrt(3)/2. More generally, for p >= 0 and q > 0, sqrt(p/q) = sqrt(p*q)/q. For example, sqrt(2/3) = sqrt(6)/3. Reduce the rational coefficient and leave a squarefree integer under each remaining root.','sqrt(3/4) = sqrt(3)/2。一般而言，當 p >= 0、q > 0 時，sqrt(p/q) = sqrt(p*q)/q。例如 sqrt(2/3) = sqrt(6)/3。把有理數係數約簡，並使剩下的整數被開方數沒有大於 1 的平方因數。')},
   {title:suLessonPair('Simplify, then collect','先化簡，再合併'),text:suLessonPair('sqrt(8)+sqrt(18) = 2*sqrt(2)+3*sqrt(2) = 5*sqrt(2). The shared radical acts like a common unit. sqrt(2)+sqrt(3) has two different radical parts and cannot be combined by adding the radicands. In particular, it is not sqrt(5).','sqrt(8)+sqrt(18) = 2*sqrt(2)+3*sqrt(2) = 5*sqrt(2)。相同的根式部分就像共同單位。sqrt(2)+sqrt(3) 的根式部分不同，不能把被開方數相加而合併，尤其不等於 sqrt(5)。')},
   {title:suLessonPair('Zero and exact form','零與準確形式'),text:suLessonPair('sqrt(8)-2*sqrt(2) = 0, and sqrt(4)+sqrt(9) = 5. A rational result is a valid exact answer. sqrt(12) and 2*sqrt(3) have the same value, but only the latter meets this lesson’s simplest-form request. A decimal approximation to sqrt(3) is not equal to the exact surd.','sqrt(8)-2*sqrt(2) = 0，而 sqrt(4)+sqrt(9) = 5。有理數結果也是有效的準確答案。sqrt(12) 與 2*sqrt(3) 數值相等，但只有後者符合本課要求的最簡形式。sqrt(3) 的有限小數近似值並不等於該根式的準確值。')}
  ],takeaway:suLessonPair('Extract square factors, reduce coefficients, then collect only matching radicals. Keep exact roots rather than rounded decimals.','先提出平方因數、約簡係數，再合併相同的根式部分。保留準確根式，不以四捨五入的小數代替。'),
  next:suLessonPair('Next, multiply surds and rationalise a nonzero single-term denominator.','接着學習根式乘法，以及非零單項分母的有理化。')},
 {id:'RI-L4',families:['RI07','RI08'],classification:'non-foundation',title:suLessonPair('Multiply and divide surds','根式的乘法與除法'),
  why:suLessonPair('How can multiplying two irrational numbers give a rational answer?','兩個無理數相乘，為甚麼可以得到有理數？'),
  before:suLessonPair('Recall simplification, fraction multiplication and collecting like surds. Divisors must be nonzero. Only single-term denominators are included.','先重溫根式化簡、分數乘法和合併同類根式。除數必須非零，本課只處理單項分母。'),
  goals:suLessonPair(['Multiply rational coefficients and radical parts separately.','Rationalise a nonzero single-term surd denominator.','Check signs, cancellations and short mixed expressions.'],['分別相乘有理數係數和根式部分。','把非零單項根式分母有理化。','檢查正負號、約簡及簡短的混合運算。']),
  readiness:suLessonPair('Is sqrt(3)*sqrt(3) irrational because each factor is irrational?','sqrt(3)*sqrt(3) 的兩個因數都是無理數，結果是否也必定是無理數？'),
  readinessAnswer:suLessonPair('No. The product is 3. A product of irrational numbers can be rational or irrational.','不是。乘積是 3。無理數的乘積可以是有理數，也可以是無理數。'),
  sections:[
   {title:suLessonPair('Multiply the two parts','分開處理兩部分'),text:suLessonPair('(2*sqrt(3))*(-sqrt(6)) = -2*sqrt(18) = -6*sqrt(2). Multiply the rational coefficients, multiply the nonnegative radicands, then simplify. Check the sign before collecting terms.','(2*sqrt(3))*(-sqrt(6)) = -2*sqrt(18) = -6*sqrt(2)。先相乘有理數係數，再相乘非負的被開方數，最後化簡。合併項之前先檢查正負號。')},
   {title:suLessonPair('Make a single radical denominator rational','把單項根式分母有理化'),text:suLessonPair('1/sqrt(2) = sqrt(2)/2. Multiply numerator and denominator by the same nonzero sqrt(2), so the value is unchanged. Both forms have the same exact value, but this lesson asks for the rational-denominator form.','1/sqrt(2) = sqrt(2)/2。分子和分母同乘非零的 sqrt(2)，數值保持不變。兩個形式的準確值相等，但本課要求分母為有理數。')},
   {title:suLessonPair('Carry the coefficient and sign','保留係數和正負號'),text:suLessonPair('3/(2*sqrt(3)) = 3*sqrt(3)/6 = sqrt(3)/2. For a negative divisor, retain the minus sign. The checker supports division by one nonzero canonical term; denominators such as 1+sqrt(2) require a different method and are outside this route.','3/(2*sqrt(3)) = 3*sqrt(3)/6 = sqrt(3)/2。若除數為負，須保留負號。批改器只支援以一個非零標準項作除數；1+sqrt(2) 這類分母須用其他方法，不屬本路線範圍。')},
   {title:suLessonPair('Finish the whole expression','完成整個算式'),text:suLessonPair('(sqrt(6)/sqrt(3))+sqrt(2) = sqrt(2)+sqrt(2) = 2*sqrt(2). Respect brackets, perform multiplication/division, then combine like terms. Explain each equality; an automatically correct final value does not verify your written method.','(sqrt(6)/sqrt(3))+sqrt(2) = sqrt(2)+sqrt(2) = 2*sqrt(2)。按括號及運算次序處理乘除，再合併同類項。須說明每一步等式；答案通過自動批改不代表書寫步驟已獲核實。')}
  ],takeaway:suLessonPair('Use product and quotient rules within their real-number domains. Rationalise only nonzero single-term denominators here, simplify and retain exact values.','在實數適用範圍內使用乘除法則。本課只處理非零單項分母有理化，並化簡及保留準確值。'),
  next:suLessonPair('Try the additional surd practice or a separate check. You may also open the optional, manually reviewed construction investigation.','可做額外根式練習或獨立檢測。亦可開啟須人手評閱的選修構作探究。')}
];
export function recordedSurdExamples(studied){
 const fixed={
  'RI-L3':[['RI05','integer-radicand'],['RI05','rational-radicand'],['RI06','like'],['RI06','unlike'],['RI06','cancellation'],['RI06','rational-result']],
  'RI-L4':[['RI07','rational-product'],['RI07','unlike-product'],['RI08','rationalise'],['RI08','mixed']]
 };
 return surdLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(l=>[
  ...l.families.map((id,i)=>generateSurd(id,l.id+':model-'+i)),
  ...fixed[l.id].map(([id,kind])=>({id,exposureKey:surdExposureKey(id,{kind})}))
 ]);
}
