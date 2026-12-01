import {generateRadixFamily} from '../math/radix-families.mjs';
import {generateScientificFamily} from '../math/scientific-families.mjs';
import {generateIndexFamily} from '../math/index-families.mjs';
const ixText=(en,zh)=>({en,zh});
export const indicesLessons=[
 {id:'IX-L1',families:['IX01','IX02'],title:ixText('Positive-index laws and brackets','正整數指數定律與括號'),
  intro:ixText('Start by counting factors, not by memorising a rule. A shared base and a shared index give different operations.','先數因數，不必急着背規則。底數相同與指數相同，所用的運算並不一樣。'),
  prereq:ixText('Read brackets and signed numbers, and recognise multiplication by repeated factors.','先懂得括號、有向數與重複相乘。'),
  cards:[
   ['2^3',ixText('Three factors of 2 give 8, not 6.','三個 2 相乘等於 8，不是 6。')],
   ['a^2 × a^3 = a^5',ixText('Same base, product: join the two lists of factors.','同底數相乘：合併兩組因數，指數相加。')],
   ['a^5 ÷ a^2 = a^3',ixText('Same base, quotient: cancel two nonzero factors. Require a ≠ 0.','同底數相除：從分子及分母各約去兩個非零因數；a ≠ 0。')],
   ['(a^2)^3 = a^6',ixText('Power of a power: three groups of two factors.','乘方再乘方：三組因數，每組有兩個，所以指數相乘。')],
   ['a^3 × b^3 = (a × b)^3',ixText('Same index, product: regroup pairs of factors.','同指數相乘：把每一對因數重新分組。')],
   ['a^3 ÷ b^3 = (a ÷ b)^3',ixText('Same index, quotient: pair an a with each b. Require b ≠ 0.','同指數相除：每個 a 與一個 b 配對，且 b ≠ 0。')],
   ['(-2)^4 = 16',ixText('The negative sign is inside the base. Without the brackets, −2^4 means the negative of 2^4, or −16.','括號內的負號屬於底數。沒有括號時，−2^4 是 2^4 的相反數，即 −16。')],
  ],
  transfer:ixText('Someone says (a^2)^3 and a^2 × a^3 must match. Use repeated factors to respond.','有人說 (a^2)^3 必定等於 a^2 × a^3。用重複相乘解釋。'),
  transferGuide:ixText('The first contains three pairs of a, giving six factors; the second contains two plus three, giving five. The two expressions are not equivalent for every a.','前者是三組、每組兩個 a，合共六個因數；後者有兩個加三個 a，合共五個。兩式並非對所有 a 均等價。')},
 {id:'IX-L2',families:['IX03'],title:ixText('Zero and negative indices','零指數與負整數指數'),
  intro:ixText('Decrease the index by one and divide by the same nonzero base. Keep the sign of the base separate from the sign of the index.','每把指數減一，便除以同一個非零底數。底數的正負與指數的正負要分開判斷。'),
  prereq:ixText('Review nonzero division and reciprocals of fractions.','先重溫非零數作除數及分數的倒數。'),
  cards:[
   ['2^2 = 4',ixText('Each step to the next row divides the value by 2.','每往下一列，就把數值除以 2。')],
   ['2^1 = 2',ixText('The base remains 2.','底數一直是 2。')],
   ['2^0 = 1',ixText('Divide 2 by 2. In general a^0 = 1 when a ≠ 0.','把 2 除以 2。一般來說，a ≠ 0 時，a^0 = 1。')],
   ['2^-1 = 1/2',ixText('Divide 1 by 2. For positive integer n, a to the index −n is the reciprocal of a to the index n, if a ≠ 0.','把 1 除以 2。若 n 為正整數且 a ≠ 0，a 的 −n 次方就是 a 的 n 次方的倒數。')],
   ['2^-2 = 1/4',ixText('Divide once more. A negative index does not make a positive base produce a negative value.','再除以 2。正底數的指數為負，並不會令結果變成負數。')],
   ['0^0',ixText('This lesson leaves 0^0 undefined. A negative index with base 0 is undefined because it would require division by zero; a positive index with base 0 gives zero.','本課不定義 0^0。零底數的負指數乘方會涉及除以零，因此沒有定義；零的正整數次方則等於零。')],
  ],
  transfer:ixText('Compare (−2)^−3 and 2^−3, then explain why 0^−3 is a different situation.','比較 (−2)^−3 和 2^−3，再解釋為何 0^−3 的情況不同。'),
  transferGuide:ixText('The first gives −1/8, the second gives 1/8. The third would require 1/0 and is undefined.','前者等於 −1/8，後者等於 1/8；第三式需要計算 1/0，因此沒有定義。')},
 {id:'IX-L3',families:['IX04'],title:ixText('Apply integral-index laws','應用整數指數定律'),
  intro:ixText('Keep the original domain, collect each variable separately, and only then rewrite using positive indices.','保留原來的定義域，逐個變量合併指數，最後才改寫成正整數指數。'),
  prereq:ixText('Review same-base products, quotients and the reciprocal rule.','先重溫同底數相乘、相除及倒數定律。'),
  cards:[
   ['a^-2 × b^3 ÷ b',ixText('Start with a ≠ 0 and b ≠ 0. The original division by b is not defined when b is zero.','先寫明 a ≠ 0、b ≠ 0。原式含有除以 b，所以 b 為零時沒有定義。')],
   ['a^-2 × b^2',ixText('Combine the b factors: 3 − 1 = 2. This expression has the right value but still uses a negative index.','合併 b 的因式：3 − 1 = 2。這一步的數值正確，但仍有負指數。')],
   ['b^2/a^2',ixText('Put the reciprocal in the denominator; the assumptions still apply.','用倒數把 a 的正整數次方放在分母，原來的限制仍然適用。')],
   ['(a/b)^-2 = b^2/a^2',ixText('A negative index on a quotient reverses numerator and denominator before squaring.','分式的指數為負，先交換分子和分母，再平方。')],
  ],
  transfer:ixText('If a ≠ 0, simplify a^2 ÷ a^2. Can you now substitute a = 0 in the original expression?','若 a ≠ 0，化簡 a^2 ÷ a^2。現在能否把 a = 0 代入原式？'),
  transferGuide:ixText('The simplified value is 1 on the original domain. At zero the original denominator is zero, so the original expression remains undefined.','在原有定義域內，化簡後的值是 1。若 a 為零，原式的分母為零，因此原式仍沒有定義。')},
 {id:'IX-L4',families:['IX05','IX06','IX07'],title:ixText('Scientific notation and scale','科學記數法與大小'),
  intro:ixText('A coefficient tells you the leading digits. A power of ten tells you their place value. Use both to compare positive numbers without rounding.','系數告訴你主要數字，10 的次方則指出位值。比較正數時，兩者缺一不可，而且不用捨入。'),
  prereq:ixText('Review decimal place value and positive, zero and negative indices.', '先重溫小數位值、正整數指數、零指數和負整數指數。'),
  cards:[
   ['36000 = 3.6 × 10^4',ixText('In 36 000, the first nonzero digit is in the ten-thousands place. The digits 3 and 6 give a coefficient of 3.6; 10⁴ preserves the scale.','36 000 的首個非零數字在萬位。把 3 和 6 寫成系數 3.6，再乘以 10⁴，才保留原來的大小。')],
   ['0.0042 = 4.2 × 10^-3',ixText('The first nonzero digit is in the thousandths place. The exponent is negative, but the number is positive.','首個非零數字在千分位，所以指數是 −3。指數雖然是負數，整個數仍是正數。')],
   ['42 × 10^-4 = 4.2 × 10^-3',ixText('The value is unchanged: divide the coefficient by 10 and multiply its power-of-ten factor by 10. Only the second expression has a coefficient from 1 up to, but not including, 10.','系數除以 10，同時把 10 的次方因數乘以 10，數值不變。只有後者的系數符合大於或等於 1 而小於 10 的要求。')],
   ['6.03 × 10^0 = 6.03',ixText('An exponent of zero gives a factor of 1. The zero between 6 and 3 is still needed.', '零指數代表乘以 1；6 和 3 中間的 0 不可省略。')],
   ['4.8 × 10^-3 = 0.0048',ixText('This is larger than 6.2 × 10⁻⁴ = 0.00062 even though 4.8 is smaller than 6.2: the exponent −3 is greater than −4. This shortcut assumes both coefficients are normalised and the units match.','雖然 4.8 小於 6.2，但 −3 大於 −4，所以 0.0048 大於 0.00062。用這方法前，要確保兩個系數都符合要求，而且單位相同。')],
  ],
  transfer:ixText('Two fictional microscope readings are 7.04 × 10⁻⁵ m and 6.9 × 10⁻⁵ m. Which is longer? Rewrite both in ordinary decimal form, keeping all digits.','兩個虛構的顯微鏡讀數是 7.04 × 10⁻⁵ 米和 6.9 × 10⁻⁵ 米。哪個較長？把兩者寫成普通十進數，保留所有數字。'),
  transferGuide:ixText('The ordinary decimals are 0.0000704 and 0.000069 m. The exponents and units are the same, so 7.04 > 6.9 determines the order. This is exact conversion, not a decision about measurement precision.','普通十進數分別是 0.0000704 和 0.000069 米。指數和單位相同，而 7.04 > 6.9，所以前者較長。這裏只作準確換算，不涉及量度精確度。')},
 {id:'IX-L5',families:['IX08','IX09'],classification:'non-foundation',title:ixText('Binary and denary','二進制與十進制'),
  intro:ixText('The same number can have different digits in different bases. Read the places to see what the digits are worth.','同一個數用不同進制表示，寫法可以不同。先看每個數字所在的位置，才知道它代表多少。'),
  prereq:ixText('Start with whole-number place value and division with remainder. This is an optional route outside Foundation practice.','先重溫整數的位值和有餘數的除法。本課是非基礎內容，可自行選讀。'),
  cards:[
   ['10110_2',ixText('Start at the right. Each place is worth twice the place to its right. The table shows 16 + 4 + 2, so this number is 22 in denary. The two zeros keep the other digits in their places.','由右邊開始，左一位的位值是右一位的兩倍。從表可見，這個二進數等於 16 + 4 + 2，即十進數 22。兩個 0 都要保留，其他數字的位值才不會改變。')],
   ['19_10',ixText('To go the other way, choose the largest available power of 2 first. Here 19 = 16 + 2 + 1. Write a 1 in each used place and a 0 in each unused place: 10011 in binary.','換算成二進數時，先選不大於原數的最大 2 的次方。19 = 16 + 2 + 1，所以這三個位置寫 1，其餘寫 0，得二進數 10011。')],
   ['10011_2',ixText('Or divide 19 by 2 repeatedly. The quotients are 9, 4, 2, 1 and 0; the remainders are 1, 1, 0, 0 and 1. The first remainder is the ones digit. Read the remainders backwards to get 10011.','也可把 19 反覆除以 2，所得的商依次為 9、4、2、1、0，餘數依次為 1、1、0、0、1。第一個餘數是個位數字，所以要倒序讀取，得 10011。')],
   ['10000_2',ixText('Binary 1111 is fifteen. The next number, sixteen, needs a new place worth 16. Binary 0000 and binary 0 both represent zero; leading zeros do not change the value.','二進數 1111 是十五；下一個數十六要用到位值為 16 的新一位。二進數 0000 和 0 都表示零；在最左邊加 0 不會改變數值。')],
  ],
  transfer:ixText('Which is larger: 110 (base 2) or 6 (base 10)? What happens if you add a zero at the right instead of at the left?','二進數 110 和十進數 6，哪個較大？若把 0 加在二進數右邊而不是左邊，數值會怎樣？'),
  transferGuide:ixText('They are equal: 4 + 2 = 6. A zero on the left leaves all place values unchanged. A zero on the right shifts each original digit to a place worth twice as much, giving 12 in denary.','兩者相等：4 + 2 = 6。在左邊加 0 不會改變原有數字的位值；在右邊加 0，原有數字各向左移一位，數值增為兩倍，即十進數 12。')},
 {id:'IX-L6',families:['IX10'],classification:'enrichment',title:ixText('Explore hexadecimal','探索十六進制'),
  intro:ixText('What changes when each place is worth sixteen times the one to its right? Use the same place-value idea as in binary.','如果每一位的位值都是右邊一位的十六倍，記數方法會怎樣改變？用二進制學過的位值概念來找答案。'),
  prereq:ixText('Review whole-number place value in binary. This is optional enrichment, not part of Foundation or binary practice.','先重溫二進數的位值。本課是選修增潤，不屬於基礎或二進制練習。'),
  cards:[
   ['2A_16',ixText('A is a single digit worth ten. The 2 sits in the sixteens place, so this is 2 × 16 + 10, or 42 in denary.','A 是一個數字，代表十。2 在位值為 16 的位置，所以這個十六進數等於 2 × 16 + 10，即十進數 42。')],
   ['31_10',ixText('To convert 31, divide by 16. The quotient is 1 and the remainder is 15. Write 1 in the sixteens place and F in the ones place.','把 31 除以 16，商是 1，餘數是 15。第二位寫 1；餘數 15 用 F 表示，寫在個位。')],
   ['1F_16',ixText('Check by expanding: 1 × 16 + 15 = 31. The base label tells us that the F means fifteen.','用位值驗算：1 × 16 + 15 = 31。下標 16 說明這個數用十六進制表示，F 代表十五。')],
   ['10_16',ixText('The numeral 10 in base 16 is sixteen, not ten. The same written digits can represent different values in different bases.','十六進數 10 代表十六，不是十。同一組數字在不同進制可以代表不同數值。')],
  ],
  transfer:ixText('What is FF (base 16) in denary? Why does the next whole number need a third hexadecimal place?','把十六進數 FF 換算為十進數。為甚麼下一個整數要用三位十六進數表示？'),
  transferGuide:ixText('FF is 15 × 16 + 15 = 255. The next whole number is 256 = 16². It takes a 1 in the third place and two zero placeholders, giving 100 in base 16.','FF 等於 15 × 16 + 15 = 255。下一個整數是 256 = 16²，須在第三位寫 1，並在後面用兩個 0 佔位，因此寫成十六進數 100。')},
].map(l=>({...l,version:1}));
export const indicesExamples=l=>(l.id==='IX-L6'?['IX10','IX10']:l.families).map((id,j)=>(id>='IX08'?generateRadixFamily:id>='IX05'?generateScientificFamily:generateIndexFamily)(id,l.id+(l.id==='IX-L6'?':example:':':example-')+j));
// Include worked representations and the actual generated example, but not unseen
// concept contrasts. A changed numeral alone is not fresh conceptual evidence.
const visibleIndexPatterns={
 'IX-L6':['IX10:16:mixed','IX10:16:boundary','IX10:10:boundary'],
 'IX-L5':['IX08:trailing-zero','IX08:all-ones','IX08:boundary','IX08:zero','IX09:internal-zero'],
 'IX-L1':['IX01:same-base-product','IX01:same-base-quotient','IX01:power-of-power','IX01:same-index-product','IX01:same-index-quotient','IX02:bracket-even','IX02:leading-even'],
 'IX-L2':['IX03:zero-index','IX03:negative-index','IX03:negative-base-odd','IX03:zero-to-zero','IX03:zero-to-negative','IX03:zero-to-positive'],
 'IX-L3':['IX04:reciprocal-cancel','IX04:power-of-quotient'],
 'IX-L4':['IX05:large','IX05:small','IX06:small','IX06:zero-index','IX07:unlike-negative','IX07:same-index'],
};
export function recordedIndexExamples(studied){
 return indicesLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(l=>{
  const keys=new Set([...visibleIndexPatterns[l.id],...indicesExamples(l).map(q=>q.exposureKey)]);
  return [...keys].map(exposureKey=>({id:exposureKey.split(':')[0],exposureKey}));
 });
}
