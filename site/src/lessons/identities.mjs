import {dataText} from '../math/organisation.mjs';
import {identitiesFamilies,generateIdentities} from '../math/identities.mjs';

const itText=dataText;
export const identitiesTitles={foundation:itText('Identities','恆等式')};
const itLessons=[
 {
  title:itText('Does one successful test prove an identity?','驗證一個值就能證明恆等式嗎？'),
  intro:itText('Distinguish an equation from an identity, disprove a claim and compare coefficients.','分辨方程和恆等式，舉反例並比較係數。'),
  think:itText('Mei says (x + 3)² = x² + 9 is an identity because at x = 0 both sides are 9. What happens at x = 1?','小美說 (x + 3)² = x² + 9 是恆等式，因為當 x = 0 時兩邊都是 9。若 x = 1 呢？'),
  reveal:itText('At x = 1 the left side is 16 and the right is 10. This single counterexample disproves the claim. Expanding gives x² + 6x + 9 = x² + 9, so only x = 0 works.','當 x = 1 時，左方為 16，右方為 10。這個反例已足以否定說法。展開得 x² + 6x + 9 = x² + 9，故只有 x = 0 符合。'),
  steps:[
   itText('An equation asks which values satisfy an equality. An identity, written ≡, is true for every allowed value. Exclude values that make a denominator zero.','解方程是找出使等式成立的值。恆等式以 ≡ 表示，對所有容許的值都成立。使分母為零的值必須排除。'),
   itText('Prove 3(x + 2) − x ≡ 2x + 6 by simplifying the left side. For any real x, 3x + 6 − x = 2x + 6. No particular value of x was needed.','證明 3(x + 2) − x ≡ 2x + 6。對任意實數 x，左方化簡為 3x + 6 − x = 2x + 6，等於右方。整個過程毋須指定 x 的值。'),
   itText('In A(x + 2) + B ≡ 3x + 11, x varies while A and B stay fixed. Compare Ax + 2A + B with 3x + 11. The x terms give A = 3. The constants give 2A + B = 11, so B = 5. Substitute back to verify.','在 A(x + 2) + B ≡ 3x + 11 中，x 可變，A 和 B 是常數。比較 Ax + 2A + B 和 3x + 11。比較 x 的係數得 A = 3，常數項給出 2A + B = 11，故 B = 5。代回驗證。')
  ]
 },
 {
  title:itText('When do the cross products cancel?','交叉乘積何時互相抵消？'),
  intro:itText('Expand a sum times a difference and both perfect squares.','展開和與差的積，以及和的平方與差的平方。'),
  think:itText('Compare (2x − 3)(2x + 3) with (2x − 3)². Which has a term in x?','比較 (2x − 3)(2x + 3) 和 (2x − 3)²。哪一個展開後有一次項？'),
  reveal:itText('In the first product, 6x and −6x cancel. In the square, −6x occurs twice. The results are 4x² − 9 and 4x² − 12x + 9.','第一式的 6x 和 −6x 抵消。第二式有兩個 −6x。結果分別為 4x² − 9 和 4x² − 12x + 9。'),
  steps:[
   itText('Multiply all four pairs. (a − b)(a + b) ≡ a² + ab − ab − b² ≡ a² − b². The terms ab and −ab cancel.','把四對項分別相乘。(a − b)(a + b) ≡ a² + ab − ab − b² ≡ a² − b²。兩項 ab 和 −ab 互相抵消。'),
   itText('Two equal brackets give (a + b)² ≡ a² + 2ab + b² or (a − b)² ≡ a² − 2ab + b². The sign of the middle term changes. The last term is +b² in both.','相同括號相乘得 (a + b)² ≡ a² + 2ab + b² 或 (a − b)² ≡ a² − 2ab + b²。中間項的符號改變，末項同為 +b²。'),
   itText('The parts may themselves be expressions. For x ≠ 0, put a = x and b = 1/x. Then (x − 1/x)² ≡ x² − 2 + 1/x² because x × (1/x) = 1.','兩部分本身也可以是代數式。當 x ≠ 0，取 a = x 和 b = 1/x。由於 x × (1/x) = 1，故 (x − 1/x)² ≡ x² − 2 + 1/x²。')
  ]
 },
 {
  title:itText('Which pattern works in reverse?','可以逆用哪個公式？'),
  intro:itText('Factorise a difference of squares and recognise perfect square trinomials.','用平方差及完全平方公式作因式分解。'),
  think:itText('The first and last terms of 9x² + 6x + 4 are squares. Is the whole expression (3x + 2)²?','9x² + 6x + 4 的首末兩項都是平方。整式是否等於 (3x + 2)²？'),
  reveal:itText('No. Twice the product of 3x and 2 is 12x. The required middle term is missing.','不是。3x 和 2 的積的兩倍是 12x，與原式的中間項不同。'),
  steps:[
   itText('For a² − b² write (a − b)(a + b). For example, 9x² − 4 ≡ (3x − 2)(3x + 2). A sum of squares does not fit this rule.','把 a² − b² 寫成 (a − b)(a + b)。例如 9x² − 4 ≡ (3x − 2)(3x + 2)。平方和不適用此公式。'),
   itText('For three terms identify a² and b². Check the remaining term against +2ab and −2ab. Thus 9x² + 12x + 4 ≡ (3x + 2)² and 9x² − 12x + 4 ≡ (3x − 2)².','三項式先找出 a² 和 b²，再核對餘項是否為 +2ab 或 −2ab。因此 9x² + 12x + 4 ≡ (3x + 2)²，而 9x² − 12x + 4 ≡ (3x − 2)²。'),
   itText('Check by expanding. In 4x² − 20xy + 25y², choose a = 2x and b = 5y. The cross terms are both −10xy, confirming (2x − 5y)².','展開驗算。對 4x² − 20xy + 25y²，取 a = 2x、b = 5y。兩個交叉乘積都是 −10xy，故確認可寫成 (2x − 5y)²。')
  ]
 }
];
export const identitiesLessons=itLessons.map((lesson,i)=>({
 ...lesson,id:'IT-L'+(i+1),classification:'foundation',
 families:identitiesFamilies.filter(f=>f.objective==='JS-12-'+(i+1)).map(f=>f.id)
}));
export const identitiesExamples=lesson=>lesson.families.map(id=>generateIdentities(id,'lesson-'+id));
export const recordedIdentitiesExamples=studied=>identitiesLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(identitiesExamples);
