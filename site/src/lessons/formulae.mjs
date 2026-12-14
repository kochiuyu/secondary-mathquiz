import {dataText} from '../math/organisation.mjs';
import {generateFormulae,formulaeFamilies} from '../math/formulae.mjs';
const fmText=dataText;
export const formulaeTitles={foundation:fmText('Formulae','公式')};
export const formulaeLessons=[
 {title:fmText('Operations with algebraic fractions','代數分式運算'),
 intro:fmText('Keep the original restrictions as you simplify.','化簡時保留原式的限制。'),
 think:fmText('Is 3x/(3x + 2) always equal to 1/3? Try x = 1.','3x/(3x + 2) 是否恆等於 1/3？試代入 x = 1。'),
 reveal:fmText('At x = 1 the fraction is 3/5. The denominator is a sum. Its second term has no factor 3x.','當 x = 1 時，分式的值是 3/5。分母是和式，第二項沒有因式 3x。'),
 steps:[
 fmText('First exclude zeros of every denominator. For (2x + 6)/[x(x + 3)], exclude 0 and −3. Write 2(x + 3) above the line. Cancel the common factor to get 2/x, still excluding both values.','先排除所有使分母為零的值。(2x + 6)/[x(x + 3)] 要排除 0 和 −3。分子寫成 2(x + 3)，約去公因式後得 2/x，兩個限制仍須保留。'),
 fmText('For addition or subtraction, use one denominator. With x ≠ 0, −1, the difference 1/x − 1/(x + 1) has numerator (x + 1) − x = 1 over x(x + 1).','加減時先通分。當 x ≠ 0 且 x ≠ −1，1/x − 1/(x + 1) 通分後分母為 x(x + 1)，分子為 (x + 1) − x = 1。'),
 fmText('For multiplication, multiply the numerators and denominators separately. To divide, the divisor must also be nonzero. Flip only the divisor and multiply. For example, 2/x ÷ (3/x) = 2/x × (x/3) = 2/3 for x ≠ 0.','相乘時分子與分子相乘，分母與分母相乘。相除時除式也不能為零。只把除式倒轉，再相乘。例如當 x ≠ 0，2/x ÷ (3/x) = 2/x × (x/3) = 2/3。')]},
 {title:fmText('Substitute and solve','代入並求解'),
 intro:fmText('Use measurements to find density, volume or temperature.','利用量度結果求密度、體積或溫度。'),
 think:fmText('A 60 g block takes up 20 cm³. What does 60 ÷ 20 measure?','一個質量為 60 克的方塊佔 20 立方厘米。60 ÷ 20 表示甚麼？'),
 reveal:fmText('Each cubic centimetre has an average mass of 3 g. The density is 3 g/cm³.','每立方厘米的平均質量為 3 克，密度為 3 克/厘米³。'),
 steps:[
 fmText('Match each quantity to its letter. In D = m/V, D is density, m is mass and V is volume. Use consistent units and a positive volume.','把各量與字母配對。在 D = m/V 中，D 是密度，m 是質量，V 是體積。單位須一致，體積須為正數。'),
 fmText('If D = 3 and m = 60, substitution gives 3 = 60/V. Multiply by V, then divide by 3. This recovers V = 20 cm³.','若 D = 3，m = 60，代入得 3 = 60/V。乘以 V 再除以 3，求得 V = 20 立方厘米。'),
 fmText('Put negative inputs in brackets. At C = −10, F = 9(−10)/5 + 32 = −18 + 32 = 14 °F. Check that the result is below the freezing point of water, 32 °F.','負數代入時要加括號。當 C = −10，F = 9(−10)/5 + 32 = −18 + 32 = 14 °F。核對結果是否低於水的冰點 32 °F。')]},
 {title:fmText('Change the subject','變換公式的主項'),
 intro:fmText('Work backwards or collect a repeated letter.','逆向運算，或合併含相同字母的項。'),
 think:fmText('If T = 3n + 6, is n = T/3 − 6? Test T = 12.','若 T = 3n + 6，是否 n = T/3 − 6？用 T = 12 檢驗。'),
 reveal:fmText('The proposed rule gives −2, but 3(−2) + 6 = 0. Instead n = (T − 6)/3 gives 2 and 3(2) + 6 = 12.','所提公式得 −2，但 3(−2) + 6 = 0。用 n = (T − 6)/3 得 2，而 3(2) + 6 = 12。'),
 steps:[
 fmText('The subject stands alone on one side. Undo operations in reverse order on both sides. For T = 3n + 6, subtract 6 before dividing the whole difference by 3.','主項單獨在等式一邊。兩邊按相反次序進行逆運算。若 T = 3n + 6，先減 6，才把整個差除以 3。'),
 fmText('When the target occurs twice, factor it out. A = px + qx gives A = (p + q)x, so x = A/(p + q) if p + q ≠ 0.','若主項出現兩次，先提出公因式。由 A = px + qx 得 A = (p + q)x。若 p + q ≠ 0，則 x = A/(p + q)。'),
 fmText('If p + q = 0, the equation becomes A = 0. Every x works when A = 0 and no x works otherwise. Check a rearrangement by putting it back into the original equation.','若 p + q = 0，等式變成 A = 0。當 A = 0，任何 x 都適合，否則無解。把所得公式代回原式核對。')]}
].map((lesson,i)=>({...lesson,id:'FM-L'+(i+1),classification:'foundation',families:formulaeFamilies.slice(i*4,i*4+4).map(f=>f.id)}));
export const formulaeExamples=lesson=>lesson.families.map(id=>generateFormulae(id,'lesson-'+id));
export const recordedFormulaeExamples=studied=>formulaeLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(formulaeExamples);
