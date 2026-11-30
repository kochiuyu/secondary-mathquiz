import {generateInequalityConcept,inequalityConceptExposureKey} from '../math/inequality-concepts.mjs';
import {inequalityContextLesson,recordedInequalityContextExamples} from './inequality-contexts.mjs';
import {generateInequalityContext} from '../math/inequality-contexts.mjs';
import {inequalitySolvingLesson,recordedInequalitySolvingExamples} from './inequality-solving.mjs';
import {generateInequalitySolving} from '../math/inequality-solving.mjs';
const liLessonPair=(en,zh)=>({en,zh});
export const inequalityLessons=[
 {id:'LI-L1',version:1,families:['LI01','LI02','LI03'],title:liLessonPair('Many values, one condition','一個條件，可以有很多個數符合'),why:liLessonPair('Connect everyday comparison words, inequality signs and a whole ray of real numbers.','把日常的比較用語、不等號與數線上的一段實數連起來。'),
 before:liLessonPair('Compare directed numbers and read simple algebraic expressions. Review exact fractions if needed.','能比較有向數的大小及讀懂簡單代數式；有需要時重溫分數的準確比較。'),
 goals:liLessonPair(['Translate strict and inclusive comparisons.','Explain open and filled endpoints and unbounded rays.','Check a candidate without mistaking it for all possible values.'],['把嚴格及容許相等的比較寫成不等式。','解釋空心、實心端點及無限延伸的射線。','檢查一個數是否符合條件，並區分單一數值與所有可能的數。']),
 readiness:liLessonPair('A real number x is at least 3/2. Is 3/2 allowed? Is 7/4 allowed? Must x be an integer?','實數 x 至少是 3/2。3/2 和 7/4 是否符合條件？x 一定是整數嗎？'),
 readinessAnswer:liLessonPair('Both are allowed: 3/2 meets the boundary and 7/4 is greater. No integer restriction was given; x ≥ 3/2 includes all real values at or above the boundary.','兩者都符合：3/2 正好等於臨界值，7/4 則較大。題目沒有規定 x 是整數；x ≥ 3/2 包括所有不小於臨界值的實數。'),
 sections:[
  {title:liLessonPair('Direction and equality are two decisions','分開判斷方向與是否容許相等'),text:liLessonPair('“At least” and “not less than” mean ≥; “at most” and “not more than” mean ≤. “Greater than” and “less than” use > and <. Thus x > 3/2 excludes 3/2, while x ≥ 3/2 includes it. The boundary is the dividing value, not necessarily an answer by itself.','「至少」和「不少於」用 ≥；「至多」和「不多於」用 ≤。「大於」和「小於」則用 > 和 <。所以 x > 3/2 不包括 3/2，而 x ≥ 3/2 包括它。臨界值把符合與不符合條件的數分開，並不一定就是答案本身。')},
  {title:liLessonPair('Every point represents a real number','每一個位置都代表實數'),text:liLessonPair('On a real number line, values increase to the right. Fractions and decimals have positions between labelled ticks: 7/4 lies between 3/2 and 2. For x ≥ 3/2 there is no largest allowed value. The arrow means the ray continues without bound, beyond the visible drawing. It does not mean that only the labelled ticks are allowed.','實數在數線上由左至右愈來愈大。分數和小數也有位置，例如 7/4 在 3/2 與 2 之間。x ≥ 3/2 沒有最大的符合條件的數；箭頭表示射線在圖示範圍以外仍無限延伸，並非只限於標示的刻度。')},
  {title:liLessonPair('Read the endpoint before the arrow','先看端點，再看箭頭'),text:liLessonPair('An open circle excludes the boundary; a filled circle includes it. A ray to the left shows smaller values, while a ray to the right shows greater values. Combine both features: x ≤ −1/2 uses a filled endpoint at −1/2 and extends left. Negative boundaries follow the same rules as positive ones.','空心端點表示不包括臨界值；實心端點表示包括。向左的射線表示較小的數，向右則表示較大的數。把兩者結合：x ≤ −1/2 在 −1/2 處用實心端點，射線向左延伸。負數的臨界值也遵守同一規則。')},
  {title:liLessonPair('One successful substitution is one check','代入成功，只檢查了一個數'),text:liLessonPair('For x < −1/2, substituting x = −3/4 gives a true comparison because −3/4 is smaller. Substituting x = −1/2 fails because equality is excluded. These checks help explain membership, but one successful value does not prove that two inequalities describe all the same values. Always state the entire condition when all values are requested.','對 x < −1/2，代入 x = −3/4 後成立，因為 −3/4 較小；代入 x = −1/2 則不成立，因為不容許相等。這些檢查能說明某個數是否符合條件，但單一數值成立，並不能證明兩個不等式表示完全相同的數。題目若要求所有符合條件的數，就要寫出完整條件。')}
 ],takeaway:liLessonPair('Read direction and boundary inclusion together. A number-line ray represents every real value along it; substitution checks one value at a time.','把方向與是否包括臨界值一起讀。數線上的射線代表沿線的所有實數；代入則每次只檢查一個數。'),next:liLessonPair('Practise these representations, then explore which operations preserve or reverse their order.','練習不同表示方法，再研究哪些運算會保持或反轉大小關係。')},
 {id:'LI-L2',version:1,families:['LI04'],title:liLessonPair('What changes an inequality sign?','甚麼運算會改變不等號方向？'),why:liLessonPair('Explain order rules using translations, positive scaling and reflection before using them to solve inequalities.','先用平移、正數倍及反射理解大小關係，再把規則用於解不等式。'),
 before:liLessonPair('Read inequality signs and use directed-number arithmetic. Equation steps offer a useful comparison.','能讀懂不等號及進行有向數運算；可參照保持等式成立的步驟。'),
 goals:liLessonPair(['Justify equal addition/subtraction and positive scaling.','Explain negative scaling, swapped sides and linked comparisons.','Recognise the limitations of zero and unknown-sign factors.'],['解釋兩邊同加、同減及同乘正數的效果。','解釋負數倍、左右互換及連接大小關係。','辨認零及正負未明的乘數所帶來的限制。']),
 readiness:liLessonPair('We know −2 < 1. Multiply both numbers by −3. Which product is greater, and why does keeping < fail?','已知 −2 < 1。把兩個數同乘 −3，哪個乘積較大？為甚麼不能保留 <？'),
 readinessAnswer:liLessonPair('The products are 6 and −3, so 6 > −3. A negative scale reflects positions across zero and reverses their order.','乘積分別是 6 和 −3，因此 6 > −3。乘以負數會把位置反射到零的另一側，大小次序因而反轉。'),
 sections:[
  {title:liLessonPair('Move both positions the same distance','把兩個位置平移相同距離'),text:liLessonPair('Starting with a < b, adding 4 gives a + 4 < b + 4. Subtracting 4 also preserves order. Both positions move equally, so neither overtakes the other. The same reasoning applies to ≤, > and ≥, including fractional shifts.','由 a < b 出發，兩邊同加 4 得 a + 4 < b + 4；同減 4 也保持大小方向。兩個位置移動相同距離，不會互相超越。≤、>、≥ 及分數的平移量也遵守同一規則。')},
  {title:liLessonPair('Check the sign before multiplying or dividing','乘除之前，先看正負'),text:liLessonPair('Multiplying or dividing both sides by a known positive number preserves direction. A known negative number reverses it: from a ≤ b, dividing by −2 gives a/(−2) ≥ b/(−2). Equality remains allowed. A negative sign on one term alone is not a reason to reverse the sign; identify the operation applied to both complete sides.','兩邊同乘或同除一個已知正數，方向不變；同乘或同除已知負數，方向反轉。例如 a ≤ b 的兩邊同除 −2，得 a/(−2) ≥ b/(−2)，仍容許相等。某一項出現負號，並不是反轉不等號的理由；要看整個左右兩邊接受了甚麼運算。')},
  {title:liLessonPair('Swap the reading, or link comparisons','互換讀法，或連接大小關係'),text:liLessonPair('a < b can be read as b > a: changing the written order reverses the sign without any multiplication. If a < b and b < c, then a < c. If both premises use ≤, we can guarantee a ≤ c but cannot guarantee a < c, because all three could be equal.','a < b 也可讀成 b > a：左右互換後，不等號方向隨讀法反轉，並沒有做乘法。若 a < b 且 b < c，便有 a < c。若兩個條件都用 ≤，只能保證 a ≤ c，不能保證 a < c，因為三者可能相等。')},
  {title:liLessonPair('Zero loses information; an unknown sign needs cases','零會失去資料；正負未明要分情況'),text:liLessonPair('Multiplying by zero gives 0 = 0 and loses the original order information; it is not a reversible step. Division by zero is undefined. For a real factor k of unknown sign, k = 1 preserves order, k = −1 reverses it and k = 0 gives equality. Do not cancel or divide by an expression before establishing that it is nonzero and knowing its sign.','兩邊同乘零只得到 0 = 0，原來的大小關係資料會消失，不能逆推回去；除以零則沒有定義。對正負未明的實數乘數 k，k = 1 保留方向，k = −1 反轉方向，k = 0 則兩邊相等。在約去或除以某個式之前，必須先確定它不等於零，並知道其正負。')}
 ],takeaway:liLessonPair('Name the operation, establish the sign of the common factor or divisor, then decide the direction. Preserve whether equality is included.','先指出運算，再確定共同乘數或除數的正負，最後決定方向，並保留原來是否容許相等的條件。'),next:liLessonPair('Use a separate check to revisit these rules. Solving and contextual inequality models will follow in later lessons.','用獨立檢視重溫這些規則；解不等式及情境建模將在後續課堂加入。')}
];
export const inequalityLessonExamples=l=>l.families.map((id,i)=>(id==='LI07'||id==='LI08'?generateInequalityContext:id==='LI05'||id==='LI06'?generateInequalitySolving:generateInequalityConcept)(id,l.id+':model-'+i));
function recordedInequalityConceptExamples(studied){
 return inequalityLessons.filter(l=>!['LI-L3','LI-L4'].includes(l.id)&&studied.includes('lesson:'+l.id+':v1')).flatMap(l=>{
  const boundary={n:'3',d:'2'},neg={n:'-1',d:'2'};
  const fixed=l.id==='LI-L1'?[['LI01',{relation:'ge',phrase:0,boundary}],['LI02',{relation:'ge',boundary}],['LI02',{relation:'le',boundary:neg}],...['endpoint','inside'].map(category=>['LI03',{relation:'ge',category,boundary}]),...['endpoint','inside'].map(category=>['LI03',{relation:'lt',category,boundary:neg}]),['LI01',{relation:'gt',phrase:0,boundary}]]:[['LI04',{kind:'add',relation:'lt',k:4}],['LI04',{kind:'subtract',relation:'lt',k:4}],['LI04',{kind:'multiply',relation:'lt',k:-3}],['LI04',{kind:'divide',relation:'le',k:-2}],['LI04',{kind:'swap',relation:'lt'}],...['lt','le'].map(relation=>['LI04',{kind:'chain',relation}]),...['zero-product','zero-divisor','unknown'].map(kind=>['LI04',{kind,relation:'lt'}])];
  // Definitions and general operation rules are shown too. Conservatively retain
  // their semantic variants, so renaming numbers or changing a displayed sign
  // after studying the rule does not create unsupported independent evidence.
  const general=l.id==='LI-L1'?['lt','le','gt','ge'].flatMap(relation=>[0,...(['le','ge'].includes(relation)?[1]:[])].map(phrase=>['LI01',{relation,phrase,boundary}])):['lt','le','gt','ge'].flatMap(relation=>[
   ...['add','subtract'].map(kind=>['LI04',{kind,relation,k:1}]),
   ...['multiply','divide'].flatMap(kind=>[-1,1].map(k=>['LI04',{kind,relation,k}])),
   ...['swap','chain','unknown','zero-product','zero-divisor'].map(kind=>['LI04',{kind,relation}])
  ]);
  return [...inequalityLessonExamples(l),...fixed.concat(general).map(([id,model])=>({id,exposureKey:inequalityConceptExposureKey(id,model)}))];
 });
}

inequalityLessons.push(inequalitySolvingLesson,inequalityContextLesson);
export function recordedInequalityExamples(studied){return [...recordedInequalityConceptExamples(studied),...recordedInequalitySolvingExamples(studied),...recordedInequalityContextExamples(studied)];}
