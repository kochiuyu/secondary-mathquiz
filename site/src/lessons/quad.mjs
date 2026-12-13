import {dataText} from '../math/organisation.mjs';
import {generateQuad,quadFamilies} from '../math/quad.mjs';

const qdText=dataText;
export const quadTitles={
 foundation:qdText('Quadrilaterals','四邊形'),
 'non-foundation':qdText('Quadrilateral proofs and parallel lines','四邊形證明與平行線'),
 enrichment:qdText('Congruent quadrilaterals','全等四邊形')
};
const qdLessons=[
 {
  title:qdText('What follows from two pairs of parallel sides?','兩組對邊平行可推出甚麼？'),
  intro:qdText('Prove three properties of a parallelogram from its definition.','從定義證明平行四邊形的三項性質。'),
  think:qdText('Draw a sloping parallelogram. Does each diagonal cut the other in half? Must the two diagonals be equally long?','畫一個傾斜的平行四邊形。兩條對角線會互相平分嗎？它們必定等長嗎？'),
  reveal:qdText('Each cuts the other in half. The two halves of AC can have a different length from the two halves of BD.','兩條對角線互相平分。AC 的一半與 BD 的一半可以不等長。'),
  steps:[
   qdText('Begin with AB ∥ CD and AD ∥ BC. These two facts define parallelogram ABCD. Draw AC. Alternate angles give ∠BAC = ∠DCA and ∠BCA = ∠DAC.','從定義出發，平行四邊形 ABCD 有 AB ∥ CD，AD ∥ BC。連接 AC，由內錯角相等得 ∠BAC = ∠DCA 及 ∠BCA = ∠DAC。'),
   qdText('AC is common, so △ABC ≅ △CDA by ASA. Hence AB = CD, BC = DA and ∠B = ∠D. Adding the two pairs of equal angles along AC gives ∠A = ∠C.','AC 為公共邊，故 △ABC ≅ △CDA（角邊角）。所以 AB = CD，BC = DA，∠B = ∠D。把 AC 兩側對應的角相加得 ∠A = ∠C。'),
   qdText('Let BD meet AC at O. AB ∥ CD gives ∠BAO = ∠DCO and ∠ABO = ∠CDO. We proved AB = CD, so △AOB ≅ △COD by ASA. Thus AO = CO and BO = DO.','設 BD 與 AC 交於 O。由 AB ∥ CD 得 ∠BAO = ∠DCO，∠ABO = ∠CDO。已證 AB = CD，故 △AOB ≅ △COD（角邊角）。因此 AO = CO，BO = DO。')
  ]
 },
 {
  title:qdText('Which properties does a square inherit?','正方形兼具哪些性質？'),
  intro:qdText('Sort rectangles, rhombuses and squares using their diagonals.','用對角線的性質區分長方形、菱形及正方形。'),
  think:qdText('A tile has four equal sides. Must every corner measure 90°?','一塊地磚四邊等長。每個角都必定是 90° 嗎？'),
  reveal:qdText('A rhombus with a 60° angle is a counterexample. Every square has four equal sides. The converse fails.','有一角為 60° 的菱形是反例。正方形必有四邊相等，逆命題卻不成立。'),
  steps:[
   qdText('All three shapes are parallelograms. A rectangle has four right angles. △DAB and △CBA match by SAS using AD = BC, the right angles and common AB. Hence DB = CA. Bisection now gives four equal half-diagonals.','三者都是平行四邊形。長方形有四個直角。由 AD = BC、兩直角及公共邊 AB 得 △DAB ≅ △CBA（邊角邊），故 DB = CA。兩對角線互相平分成四條等長線段。'),
   qdText('A rhombus has four equal sides. AC splits it into congruent triangles by SSS, so AC bisects angles A and C. Repeat with BD. Since AO = CO and BO is common, △AOB ≅ △COB by SSS. The equal angles at O form a straight angle, so each is 90°.','菱形四邊等長。由邊邊邊，AC 把菱形分成兩個全等三角形，故 AC 平分 ∠A 和 ∠C。BD 亦同理。因 AO = CO 且 BO 為公共邊，由邊邊邊得 △AOB ≅ △COB。O 處兩個相等的角合成平角，故各為 90°。'),
   qdText('A square is both a rectangle and a rhombus. Its diagonals are equal, perpendicular and bisect each other. They bisect its right angles into 45° angles.','正方形既是長方形，也是菱形。它的對角線等長、互相垂直且互相平分，又把直角平分成兩個 45° 角。')
  ]
 },
 {
  title:qdText('Four ways to establish a parallelogram','判別平行四邊形的四種方法'),
  intro:qdText('Prove each test before using it. Start only from the facts given.','先證明每項判別條件才使用。只從已知資料出發。'),
  think:qdText('A trapezium has parallel bases and equal sloping legs. Does that guarantee a parallelogram?','梯形的兩底平行，兩腰相等。這足以保證它是平行四邊形嗎？'),
  reveal:qdText('No. An isosceles trapezium with unequal bases works. For the one-pair test, the same pair must be both parallel and equal.','不足夠。兩底不等的等腰梯形是反例。只用一組對邊判別時，必須是同一組既平行又等長。'),
  steps:[
   qdText('Both pairs of opposite sides equal. Draw AC and use SSS. Two pairs of equal alternate angles establish both parallels.','兩組對邊分別相等。連接 AC，運用邊邊邊，由兩組內錯角相等證明兩組對邊平行。'),
   qdText('Both pairs of opposite angles equal. The angle sum of 360° makes each adjacent pair supplementary. Use the converse of the co-interior angle property twice.','兩組對角分別相等。因內角和為 360°，每組鄰角互補。兩次運用同旁內角互補的逆命題。'),
   qdText('Diagonals bisect each other. Use SAS with vertically opposite angles twice, then read off equal alternate angles.','對角線互相平分。利用對頂角相等，兩次運用邊角邊，得兩組內錯角相等。'),
   qdText('One pair of opposite sides equal and parallel. Use AC, an alternate angle pair and the equal sides for SAS. A second equal angle pair gives the other parallel. See the four proofs below.','一組對邊相等且平行。由 AC、一組內錯角及相等的邊運用邊角邊。再由另一組角相等推出另一組對邊平行。詳見下列四個證明。')
  ]
 },
 {
  title:qdText('Prove the most specific shape','證明四邊形的具體類別'),
  intro:qdText('Decide what the diagonals can establish once a parallelogram is known.','先確定平行四邊形，再以對角線判別其類別。'),
  think:qdText('Two diagonals cross at right angles. Is that enough to prove a rhombus?','兩條對角線互相垂直，足以證明是菱形嗎？'),
  reveal:qdText('No. Draw a kite with AO = 2, CO = 5 and BO = DO = 3 on perpendicular lines. The diagonals do not bisect each other.','不足夠。沿垂直線畫一個箏形，令 AO = 2，CO = 5，BO = DO = 3。它的對角線並不互相平分。'),
  steps:[
   qdText('If the diagonals bisect each other, first conclude that the figure is a parallelogram. Check that both midpoint statements are given or proved.','若兩條對角線互相平分，先判定圖形為平行四邊形。檢查兩個中點關係是否已知或已證。'),
   qdText('In a parallelogram, equal diagonals give equal adjacent angles by SSS. They sum to 180°, so both are right angles. Perpendicular diagonals give equal adjacent sides by SAS.','在平行四邊形中，若對角線相等，則由邊邊邊得鄰角相等。因兩角互補，故均為直角。若對角線互相垂直，則由邊角邊得鄰邊相等。'),
   qdText('Use both results together to prove a square. A diagram suggests a route. Each line of a proof still needs a reason.','結合兩項結果證明正方形。可藉圖形尋找思路，證明的每一步仍須有理由。')
  ]
 },
 {
  title:qdText('Midpoints and equal intercepts','中點與相等的截距'),
  intro:qdText('Build the mid-point and intercept theorems from congruence and parallelograms.','利用全等及平行四邊形證明中點定理和截線定理。'),
  think:qdText('Join the midpoints D and E of AB and AC. How could you double DE without using similar triangles?','連接 AB、AC 的中點 D、E。不用相似三角形，怎樣把 DE 延長至兩倍？'),
  reveal:qdText('Extend DE beyond E to F with EF = DE. Look for two triangles around E and a new parallelogram.','延長 DE 至 F，使 EF = DE。找出 E 兩旁的三角形和一個新的平行四邊形。'),
  steps:[
   qdText('AE = CE, DE = FE and ∠AED = ∠CEF. Thus △AED ≅ △CEF by SAS. Hence AD = CF and AD ∥ CF by equal alternate angles. Now DB = AD = CF and DB ∥ CF.','AE = CE，DE = FE，∠AED = ∠CEF。由邊角邊得 △AED ≅ △CEF。故 AD = CF，且由內錯角相等得 AD ∥ CF。於是 DB = AD = CF 且 DB ∥ CF。'),
   qdText('DBCF is a parallelogram, so DF ∥ BC and DF = BC. Thus DE ∥ BC and DE = BC/2. Conversely the unique parallel to BC through D must pass through the midpoint of AC.','DBCF 是平行四邊形，故 DF ∥ BC，DF = BC。因此 DE ∥ BC 且 DE = BC/2。反過來，過 D 平行於 BC 的唯一直線必經 AC 中點。'),
   qdText('Intercept theorem. Three parallel lines AD, BE, CF cut equal segments AB = BC on one transversal. On the other transversal DEF, prove DE = EF. Through E draw GH parallel to AC, meeting AD at G and CF at H.','截線定理：三條平行線 AD、BE、CF 在一條截線上截出 AB = BC。要證明另一截線 DEF 上的 DE = EF。過 E 作 GH ∥ AC，分別交 AD、CF 於 G、H。'),
   qdText('Parallelograms AGEB and BEHC give GE = AB = BC = EH. ∠DGE = ∠FHE by alternate angles and ∠DEG = ∠FEH by vertical angles. Hence △DGE ≅ △FHE by ASA, so DE = EF.','由平行四邊形 AGEB 及 BEHC 得 GE = AB = BC = EH。∠DGE = ∠FHE（內錯角），∠DEG = ∠FEH（對頂角），故 △DGE ≅ △FHE（角邊角），所以 DE = EF。')
  ]
 },
 {
  title:qdText('Can a hinged frame change shape?','鉸接框架能否變形？'),
  intro:qdText('Explore which lengths determine a quadrilateral up to congruence.','探究哪些長度足以確定四邊形全等。'),
  think:qdText('Four rigid strips are joined at their ends. Why does adding a diagonal brace help?','四條硬條首尾鉸接。為何加入一條對角支架有幫助？'),
  reveal:qdText('The brace fixes two triangles. Without it, the angles may change while the side lengths stay fixed.','支架固定了兩個三角形。沒有支架時，各邊長度不變而角度可改變。'),
  steps:[
   qdText('Start with squares. One matching side suffices because the angles are fixed. An equal diagonal also works by cutting into 45° triangles. For rectangles compare both adjacent dimensions.','先考慮正方形。角度固定，一組對應邊相等已足夠。對角線等長也可以，因為可分成含 45° 角的三角形。長方形則比較兩個相鄰尺寸。'),
   qdText('Make two different rhombuses from the same four strips. Record the side lengths and one angle. A single counterexample disproves a universal claim.','用相同的四條硬條拼出兩個不同的菱形。記錄邊長及一個角。一個反例即可否定全稱命題。'),
   qdText('For two convex quadrilaterals, match the four sides in order and one corresponding diagonal. Use SSS on both halves. Explain why placing the other vertices on opposite sides matters.','比較兩個凸四邊形，依次配對四邊及一條對角線。對兩半各用邊邊邊，再解釋為何其餘頂點須在對角線的兩側。')
  ]
 }
];
export const quadLessons=qdLessons.map((l,i)=>{
 const group=quadFamilies.filter(f=>f.objective==='JS-23-'+(i+1));
 return {...l,id:'QD-L'+(i+1),classification:group[0].classification,families:group.map(f=>f.id)};
});
export const quadExamples=lesson=>lesson.families.map(id=>generateQuad(id,'lesson-'+id));
export const recordedQuadExamples=studied=>quadLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(quadExamples);
