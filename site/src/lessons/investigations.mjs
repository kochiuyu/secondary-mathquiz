import {dataText} from '../math/organisation.mjs';
import {generateInvestigations} from '../math/investigations.mjs';

const ivText=dataText;
export const investigationsTitles={integrated:ivText('S2 inquiry and investigation','中二探索與研究')};
export const investigationsLessons=[
 {
  link:'identities',linkTitle:ivText('Identities','恆等式'),
  title:ivText('How does a border grow?','框邊如何增長？'),
  intro:ivText('Use a tiled square to connect identities with enlargement.','從正方形拼圖連繫恆等式與放大。'),
  think:ivText('A 5 × 5 square has five tiles on each edge. Does its outer ring have 20 tiles?','5 × 5 的正方形每邊有五塊磚。最外圈有 20 塊嗎？'),
  reveal:ivText('Mark the corners. Each belongs to two edges. Count each once to get 16. The centre check gives 25 − 9 = 16.','標出四角，每角屬於兩條邊。各角只算一次得 16 塊。扣除中央驗算得 25 − 9 = 16。'),
  steps:[
   ivText('Sketch a new size. Predict the count, then colour the outside ring and record each case.','畫一個新尺寸，先預測，再塗最外圈並記錄每次結果。'),
   ivText('Write the centre side in terms of the outer side. Use a difference of squares and compare with counting the edges.','用外邊長表示內邊長，利用平方差，並與沿邊點算的結果比較。'),
   ivText('Challenge a partner to double every length. If the ring stays one tile wide, which length did you forget to double?','請同伴把所有長度加倍。若框仍闊一塊磚，哪個長度沒有加倍？')]
 },
 {
  link:'probability',linkTitle:ivText('Probability','概率'),
  title:ivText('Who has the better game?','遊戲對誰較有利？'),
  intro:ivText('Compare ordered outcomes, then rewrite an unfair rule.','比較有序結果，再改寫不公平的規則。'),
  think:ivText('Two fair independent spinners each show 1, 2 or 3. Are sums 2 and 4 equally likely?','兩個獨立公平轉盤各有 1、2、3。和為 2 與和為 4 等可能嗎？'),
  reveal:ivText('Only (1, 1) makes 2. Three pairs make 4, including both (1, 3) and (3, 1).','只有 (1, 1) 的和為 2。和為 4 有三個序偶，包括 (1, 3) 和 (3, 1)。'),
  steps:[
   ivText('Draw two sets of numbered cards. Pick one from each set, replace and shuffle. Record ten rounds before comparing with the table.','製作兩套數字卡，每套抽一張，放回並洗勻。記錄十輪後與表格比較。'),
   ivText('Use rows for the first score and columns for the second. Equal chances apply to cells. Sums can occupy different numbers of cells.','以行表示第一個得分，列表示第二個得分。各格等可能，但各個和所佔的格數可以不同。'),
   ivText('Explain any difference between your short trial and the model. Test a revised rule by assigning each cell a winner or a replay.','解釋短期試驗與模型的差異。為每格指定勝方或重轉，以檢驗新規則。')]
 },
 {
  link:'simultaneous',linkTitle:ivText('Linear equations in two unknowns','二元一次方程'),
  title:ivText('Which quote should the club accept?','學會應接受哪份報價？'),
  intro:ivText('Connect simultaneous equations with a purchasing decision.','用聯立方程分析採購決定。'),
  think:ivText('One shop charges $4 per poster. Another charges $9 once plus $2 each. Can an order cost the same at both?','甲店每張海報收 4 元，乙店收一次性費用 9 元，另每張收 2 元。兩店能否同價？'),
  reveal:ivText('4x = 9 + 2x gives x = 4.5. At four posters A wins by $1. At five B wins by $1. No whole order ties.','4x = 9 + 2x 得 x = 4.5。四張時甲便宜 1 元，五張時乙便宜 1 元。整數訂量不會同價。'),
  steps:[
   ivText('Define x as the whole number of posters and y as total cost in dollars. Pay a fixed fee only once.','設 x 為海報張數，須為整數，y 為總費用（元）。固定費用只付一次。'),
   ivText('Write both cost equations. Solve for the crossing, then check the whole orders on either side.','列出兩條費用方程。求交點，再核對兩旁的整數訂量。'),
   ivText('State your assumptions about quality and extra charges. Ask a partner to change one fee and test your recommendation.','交代品質和額外費用的假設。請同伴更改一項收費，檢驗你的建議。')]
 }
].map((l,i)=>({...l,id:'IV-L'+(i+1),families:['IV0'+(2*i+1),'IV0'+(2*i+2)],classification:'integrated-statement'}));
export const investigationsExamples=l=>l.families.map(id=>generateInvestigations(id,'lesson-'+id));
export const recordedInvestigationsExamples=studied=>investigationsLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(investigationsExamples);
