import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';

export const fieldworkFamilies=[
 ['A fixed fence','固定圍欄長度'],['A fixed capacity','固定容量'],
 ['A meeting point','相約地點'],['A moving midpoint','移動的中點'],
 ['Same mean, same risk?','平均值相同，風險也相同嗎？'],['Repair a reward scheme','改良獎分計劃']
].map(([en,zh],i)=>({id:'FW0'+(i+1),topic:'js-32',objective:'JS-UNIT32-STATEMENT',
 classification:'integrated-statement',contract:'manual',title:dataText(en,zh),state:'implemented-author-draft',version:1}));

export function fieldworkCase(kind,n){
 const t=dataText;
 if(kind===1){
  const rows=[0,1,2,3].map(k=>[k,n-k,n+k,n*n-k*k]);
  return {model:{kind,n,rows},
   prompt:t(`A rectangular garden uses ${4*n} m of fencing. Predict the greatest area. Test sides ${n} − k and ${n} + k metres for the listed k values. Can any positive side lengths beat your best result? Justify your answer.`,`長方形花園用盡 ${4*n} 米圍欄。預測最大面積。按表中 k 值，測試邊長為 ${n} − k 和 ${n} + k 米的情況。其他正數邊長能否得出更大面積？試說明。`),
   hint:t('What stays fixed when one side gains exactly what the other loses? Use a difference of squares.','一邊增加的長度剛好等於另一邊減少的長度，甚麼量保持不變？試用平方差。'),
   solution:t(`The adjacent lengths sum to ${2*n}. Put the shorter one first. Every pair has the form ${n} − k, ${n} + k with 0 ≤ k < ${n}. The area is ${n*n} − k² m². Since k² ≥ 0, the square alone reaches ${n*n} m². A table suggests this but the identity proves it.`,`兩鄰邊之和為 ${2*n}。先寫較短的一邊，所有邊長組合都可寫成 ${n} − k 和 ${n} + k，其中 0 ≤ k < ${n}。面積為 ${n*n} − k² 平方米。因 k² ≥ 0，只有正方形達到 ${n*n} 平方米。表格提示規律，恆等式則給出證明。`),
   reasonRubric:t('Prediction, table, fixed sum, identity, maximum with equality case.','預測、列表、固定和、恆等式、最大值及取等號的情況。')};
 }
 if(kind===2){
  const volume=16*n**3,rows=[n,2*n,4*n].map(s=>[s,volume/s**2,2*s*s,4*volume/s,2*s*s+4*volume/s]);
  return {model:{kind,n,rows},
   prompt:t(`A closed square-based box holds ${volume} cm³. Choose one of the three base sides s in cm. Predict which needs least card. Find heights, top plus base area, side area and total area. Test the ranking again without lids. State a practical assumption.`,`一個正方形底的有蓋盒容量為 ${volume} 立方厘米。底邊長 s（厘米）只限表中的三個選擇。預測哪款最省卡紙。求高度、頂底總面積、側面積和總面積。去掉盒蓋後再比較，並指出一項實際假設。`),
   hint:t('Use h = volume ÷ s². Removing a lid saves just one square.','用 h = 體積 ÷ s²。去掉盒蓋只節省一個正方形。'),
   solution:t(`Use 2s² + 4sh. In order of increasing s, the closed areas are ${66*n*n}, ${40*n*n}, ${48*n*n} cm². Choose s = ${2*n}. Subtract s² for open boxes to get ${65*n*n}, ${36*n*n}, ${32*n*n} cm². Now s = ${4*n} wins. Ignore folds and waste. This compares only the three designs.`,`用 2s² + 4sh。按 s 由小至大，有蓋面積為 ${66*n*n}、${40*n*n}、${48*n*n} 平方厘米，選 s = ${2*n}。各減 s²，無蓋面積為 ${65*n*n}、${36*n*n}、${32*n*n} 平方厘米，改選 s = ${4*n}。忽略摺邊及損耗。結論只適用於這三款。`),
   reasonRubric:t('Prediction, heights, closed areas, revised ranking, assumption.','預測、高度、有蓋面積、修訂排序、假設。')};
 }
 if(kind===3){
  const rows=[-2,0,1,3].map(y=>[y,n*n+y*y,n*n+y*y]);
  return {model:{kind,n,rows},
   prompt:t(`Two gates are A(0, 0) and B(${2*n}, 0). Predict all points equally far from them. Test P(${n}, y) in the table. Show why no other x-coordinate works. If a path requires y = 4, where should the gates share a sign?`,`兩閘門為 A(0, 0) 和 B(${2*n}, 0)。猜想所有到兩閘等距的點。按表測試 P(${n}, y)。證明其他橫坐標都不適合。若路徑規定 y = 4，共用指示牌應設在哪裏？`),
   hint:t('Compare squared distances from (x, y). Which term cancels?','比較 (x, y) 到兩點的距離平方。哪一項可消去？'),
   solution:t(`For x = ${n}, both squares are ${n*n} + y². Conversely x² + y² = (x − ${2*n})² + y² gives ${4*n}x = ${4*n*n}, so x = ${n}. The entire perpendicular bisector works. Place the sign at (${n}, 4).`,`當 x = ${n}，兩距離平方同為 ${n*n} + y²。反過來，由 x² + y² = (x − ${2*n})² + y² 得 ${4*n}x = ${4*n*n}，故 x = ${n}。整條垂直平分線都符合，指示牌設於 (${n}, 4)。`),
   reasonRubric:t('Conjecture, distances, general equation, converse, sign location.','猜想、距離、一般方程、逆向論證、指示牌位置。')};
 }
 if(kind===4){
  const rows=[-2,0,2,4].map(x=>[x,2*x+n,x/2,x+n/2]);
  return {model:{kind,n,rows},
   prompt:t(`B(x, y) moves on y = 2x + ${n}. M(u, v) is halfway from the origin to B. Predict the path of M and test the listed x values. Derive a relation between u and v. Is every point on your proposed path possible?`,`B(x, y) 沿 y = 2x + ${n} 移動。M(u, v) 是原點與 B 的中點。預測 M 的軌跡並測試表中的 x 值。推導 u 與 v 的關係。猜想的軌跡上每一點都可達到嗎？`),
   hint:t('Write x and y in terms of the midpoint coordinates. Try reversing the construction.','用中點坐標表示 x 和 y。嘗試逆向構作。'),
   solution:t(`u = x/2 and v = y/2. Substitute x = 2u, y = 2v to get 2v = 4u + ${n}. Thus v = 2u + ${n/2}. The slope stays 2. For every point on this line, (2u, 2v) satisfies the original equation, so the whole line is reached.`,`u = x/2，v = y/2。代入 x = 2u，y = 2v，得 2v = 4u + ${n}，即 v = 2u + ${n/2}。斜率仍為 2。此線上每一點對應的 (2u, 2v) 都滿足原方程，所以整條直線都可達到。`),
   reasonRubric:t('Prediction, table, midpoint substitution, equation, reverse argument.','預測、列表、中點代入、方程、逆向論證。')};
 }
 if(kind===5){
  const rows=[0,1,2,3].map(j=>[j+1,n,j===3?4*n:0]);
  return {model:{kind,n,rows},
   prompt:t(`Draw one of four equally likely cards. Scheme A always awards ${n} points. Scheme B awards ${4*n} on card 4 and zero otherwise. Record the prizes. Compare the expected prizes and the chances of falling below ${n}. Recommend a scheme for someone who needs at least ${n} points today. Would a target of ${2*n} change your advice?`,`等可能地抽四張卡中的一張。甲必得 ${n} 分。乙抽到 4 號得 ${4*n} 分，否則零分。記錄獎分，比較期望值及少於 ${n} 分的概率。若今天至少需要 ${n} 分，應選哪個方案？若目標改為 ${2*n} 分呢？`),
   hint:t('Count the cards meeting each target separately from calculating the mean.','分別點算達到各目標的卡數，另行計算平均分。'),
   solution:t(`Both totals are ${4*n}, so both means are ${n}. The chance of falling short of ${n} is 0 for A and 3/4 for B. Choose A to guarantee ${n}. For ${2*n}, A cannot succeed but B succeeds with probability 1/4. Equal means can hide different risks.`,`兩者總分同為 ${4*n}，平均都是 ${n}。少於 ${n} 分的概率，甲為 0，乙為 3/4。選甲保證取得 ${n} 分。若要 ${2*n} 分，甲不可能達標，乙則有 1/4 機會。平均值相同，風險可以不同。`),
   reasonRubric:t('Outcomes, weighted means, shortfall probabilities, first choice, revised choice.','列出結果、加權平均、不達標概率、首次選擇、修訂選擇。')};
 }
 const rows=[1,2,3,4].map(j=>[j,4*n/j,j+'/4']);
 return {model:{kind,n,rows},
  prompt:t(`A club wants an average award of ${n} points. Of four equally likely cards, j award p points each and the rest award zero. Find p for each j. Test the claim that twice as many winning cards need twice the prize. Which design gives the greatest chance of at least ${2*n} points? Allow fractional prizes.`,`學會希望平均派發 ${n} 分。四張等可能的卡中有 j 張各獎 p 分，其餘零分。求各 j 對應的 p。檢驗「獲獎卡數加倍，獎分也要加倍」的說法。哪款獲得至少 ${2*n} 分的機會最大？獎分可為分數。`),
  hint:t('Keep the total prize over four cards fixed. Check the threshold as well as the chance of winning.','保持四張卡的總獎分不變。除獲獎概率外，還要核對獎分是否達標。'),
  solution:t(`jp/4 = ${n}, so p = ${4*n}/j. Doubling j halves p. To reach ${2*n}, j must be 1 or 2. Choose 2 winning cards paying ${2*n} each. The chance is 2/4, higher than 1/4. With 3 or 4 winners no card reaches the target.`,`jp/4 = ${n}，故 p = ${4*n}/j。j 加倍時 p 減半。要達到 ${2*n} 分，j 只能為 1 或 2。選兩張各獎 ${2*n} 分，概率為 2/4，高於 1/4。若有三或四張獲獎卡，沒有卡可達標。`),
  reasonRubric:t('Mean equation, prize table, scaling rule, feasible designs, optimal probability.','平均值方程、獎分表、比例規律、可行方案、最佳概率。')};
}
export function generateFieldwork(id,seed,version=1){
 const i=fieldworkFamilies.findIndex(f=>f.id===id),f=fieldworkFamilies[i];
 if(!f||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Unknown S3 investigation.');
 const random=seededRandom(id+':'+seed),n=4+Math.floor(random()*12);
 const q=fieldworkCase(i+1,i===5?3*n:n);
 return {id,seed,version,objective:f.objective,classification:f.classification,resourceState:'author-draft',
  contract:{type:'manual'},manualReason:true,marks:5,lines:6,answer:'',math:'',diagram:{type:'fieldwork-grid'},
  exposureKey:id+':'+JSON.stringify(q.model),...q};
}
