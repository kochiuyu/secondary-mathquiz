import {dataText} from '../math/organisation.mjs';
import {polynomialsFamilies,generatePolynomials} from '../math/polynomials.mjs';

const plText=dataText;
export const polynomialsTitles={foundation:plText('Polynomials','多項式')};
const plLessons=[
 {
  title:plText('What belongs to a term?','一項包括甚麼？'),
  intro:plText('Read signs, degrees and like terms, then arrange a polynomial.','辨認符號、次數和同類項，再排列多項式。'),
  think:plText('Which two terms make up x³ − 2x? Is 1/x also a polynomial in x?','x³ − 2x 由哪兩項組成？1/x 也是 x 的多項式嗎？'),
  reveal:plText('The terms are x³ and −2x. The coefficient of x is −2. In 1/x the exponent is −1, which is not allowed in a polynomial in x.','兩項是 x³ 和 −2x。x 的係數為 −2。1/x 中 x 的指數是 −1，不符合多項式的要求。'),
  steps:[
   plText('A monomial is a number or a product of a coefficient and variables raised to non-negative integer powers. A polynomial is a finite sum of monomials. After collecting like terms, two non-zero terms make a binomial.','單項式可以是一個數，或是係數與各變數的非負整數次冪的積。有限個單項式的和是多項式。合併同類項後有兩個非零項的多項式是二項式。'),
   plText('In −3x²y + 5yx² − 7, the first two terms are like terms. They have the same variables with the same exponents. Combine them to get 2x²y − 7. The constant term is −7. The term xy² is unlike x²y.','在 −3x²y + 5yx² − 7 中，首兩項的變數及相應指數相同，是同類項。合併得 2x²y − 7，常數項為 −7。xy² 與 x²y 是異類項。'),
   plText('The total degree of x²y is 2 + 1 = 3. For a non-zero polynomial take the greatest term degree after collecting. To order by x alone, compare only its exponents. Descending gives x³ − 2x + 4. Ascending gives 4 − 2x + x³.','x²y 的總次數為 2 + 1 = 3。非零多項式的次數是合併同類項後各項次數的最大值。若按 x 排列，只比較 x 的指數。降冪為 x³ − 2x + 4，升冪為 4 − 2x + x³。')
  ]
 },
 {
  title:plText('Where does the middle term come from?','中間項從何而來？'),
  intro:plText('Add, subtract and multiply expressions in one or two variables.','進行一元及二元多項式的加、減、乘運算。'),
  think:plText('A rectangle has sides x + 2 and x + 3, with x positive. Does x² + 6 cover the whole area?','長方形兩邊長為 x + 2 和 x + 3，x 為正數。x² + 6 是整個面積嗎？'),
  reveal:plText('The two missing strips have areas 2x and 3x. Add all four parts to get x² + 5x + 6.','漏了面積為 2x 和 3x 的兩條長方形。四部分相加得 x² + 5x + 6。'),
  steps:[
   plText('Add like terms by adding their coefficients. Subtract a bracket by changing every sign inside it. For example, (3x + y) − (x − 4y) = 3x + y − x + 4y = 2x + 5y.','相加時，把同類項的係數相加。減去括號時，括號內各項都要變號。例如 (3x + y) − (x − 4y) = 3x + y − x + 4y = 2x + 5y。'),
   plText('Use the product table below. Multiply each row by each column. For a negative term the table records signed products. A negative entry does not represent a physical length.','用下方乘法表，把每行的項分別乘以各列的項。如有負項，表格記錄帶符號的積，負數並不代表實際長度。'),
   plText('Multiply before adding or subtracting. In 2x(x + 3y) − xy, the products are 2x² and 6xy. Only the xy terms combine, giving 2x² + 5xy.','先乘後加減。2x(x + 3y) − xy 中，兩個積是 2x² 和 6xy。只有含 xy 的兩項可合併，得 2x² + 5xy。')
  ]
 },
 {
  title:plText('Can we reverse the expansion?','如何把展開的結果還原？'),
  intro:plText('Extract a common factor, group terms and test cross products.','提取公因式、併項，並檢驗交叉乘積。'),
  think:plText('The first and last terms of (x + 2)(x + 5) match x² + 6x + 10. Is that enough?','(x + 2)(x + 5) 展開後的首項和常數項都與 x² + 6x + 10 相同。這樣就足夠嗎？'),
  reveal:plText('The cross products add to 7x. The product is x² + 7x + 10. Always test the middle term.','交叉乘積之和為 7x，展開得 x² + 7x + 10。必須檢查中間項。'),
  steps:[
   plText('If P = AB for polynomials A and B, each is a factor of P. Factorisation reverses expansion. In 6x² − 9xy both terms contain 3x, so write 3x(2x − 3y).','若多項式 P = AB，而 A 和 B 都是多項式，則兩者都是 P 的因式。因式分解是展開的逆運算。6x² − 9xy 兩項都有 3x，可寫成 3x(2x − 3y)。'),
   plText('For xy + 2x + 3y + 6, group the first two and last two terms. This gives x(y + 2) + 3(y + 2). Extract the bracket to obtain (x + 3)(y + 2).','把 xy + 2x + 3y + 6 的首兩項及末兩項分別併項，得 x(y + 2) + 3(y + 2)。提取相同的括號得 (x + 3)(y + 2)。'),
   plText('For 2x² + 7x + 3, try rows 2x, 1 and x, 3. The columns give 2x² and 3. The cross sum is 6x + x = 7x. Read across the rows to get (2x + 1)(x + 3).','分解 2x² + 7x + 3，試在第一行放 2x、1，第二行放 x、3。兩列相乘分別得 2x² 和 3。交叉乘積之和為 6x + x = 7x。橫讀兩行得 (2x + 1)(x + 3)。'),
   plText('Some quadratics have no integer linear factors. For x² + x + 1 the integer pairs with product 1 are 1, 1 and −1, −1. Neither sum is 1.','有些二次式不能分解為兩個整係數一次因式。以 x² + x + 1 為例，積為 1 的整數配對只有 1、1 及 −1、−1，兩對的和都不是 1。')
  ]
 }
];
export const polynomialsLessons=plLessons.map((lesson,i)=>({
 ...lesson,id:'PL-L'+(i+1),classification:'foundation',
 families:polynomialsFamilies.filter(f=>f.objective==='JS-11-'+(i+1)).map(f=>f.id)
}));
export const polynomialsExamples=lesson=>lesson.families.map(id=>generatePolynomials(id,'lesson-'+id));
export const recordedPolynomialsExamples=studied=>polynomialsLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(polynomialsExamples);
