import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';

export const investigationsFamilies=[
 ['Count a tiled frame two ways','用兩種方法數框邊的磚'],
 ['Test a scale claim','檢驗放大後的磚數'],
 ['Is the larger total more likely?','較大的和較常出現嗎？'],
 ['Repair a fairground game','改良攤位遊戲'],
 ['Choose a printing plan','選擇印刷收費計劃'],
 ['Test a revised quotation','檢驗新報價']
].map(([en,zh],i)=>({id:'IV0'+(i+1),topic:'js-32',objective:'JS-UNIT32-STATEMENT',
 classification:'integrated-statement',contract:'manual',title:dataText(en,zh),state:'implemented-author-draft',version:1}));

// Each model supplies the same numerical evidence to both language editions.
function ivFrame(kind,pick){
 const t=dataText,n=pick([3,4,5,6,7,8]),k=kind===1?1:pick([2,3]);
 const count=s=>4*s-4;
 const model={kind,n,k,rows:kind===1?[n,n+1,n+2].map(s=>[s,s*s,(s-2)**2,count(s)]):
  [n,k*n].map(s=>[s,4*s,count(s),s*s])};
 if(kind===1)return {model,
  prompt:t(`A square mosaic has ${n} unit tiles along each side. Colour only the outermost ring. Predict its tile count, test the next two sizes and justify a rule for every whole side s ≥ 3 in two ways.`,`正方形拼圖每邊有 ${n} 塊單位方磚。只把最外一圈塗色。先預測塗色磚數，再試較大的兩個相鄰尺寸。用兩種方法解釋適用於所有整數邊長 s ≥ 3 的規律。`),
  hint:t('Compare the missing centre with a count along the four edges. Which tiles belong to two edges?','比較扣除中央部分與沿四邊點算的方法。哪些磚同時在兩條邊上？'),
  solution:t(`I predict ${count(n)}. The next counts are ${count(n+1)} and ${count(n+2)}. Removing the centre leaves s² − (s − 2)² = 4s − 4. Counting four edges gives 4s, but each corner was counted twice. Subtract the four extra counts. Both arguments work for every allowed s.`,`我預測有 ${count(n)} 塊。其後兩個尺寸分別有 ${count(n+1)} 和 ${count(n+2)} 塊。扣除中央部分得 s² − (s − 2)² = 4s − 4。沿四邊數得 4s，但四角各數了兩次，須減去重複的四塊。兩種方法均適用於所有容許的 s。`),
  reasonRubric:t('Prediction, three counts, centre calculation, corner argument, general rule with domain.','預測、三個數量、扣除中央、解釋四角、規律及適用範圍。')};
 return {model,
  prompt:t(`A square mosaic grows from ${n} to ${k*n} unit tiles per side. The border stays one tile wide. A pupil predicts ${k} times as many border tiles. Test the claim, compare perimeter and area, then explain what happens if the border also grows to ${k} tiles wide.`,`正方形拼圖每邊由 ${n} 塊單位方磚增加至 ${k*n} 塊。框邊仍闊一塊磚。有同學預測框邊磚數變為原來的 ${k} 倍。檢驗猜想，比較周界及面積，再解釋若框邊也加闊至 ${k} 塊磚會怎樣。`),
  hint:t('Compare the outer square and the uncoloured inner square. Which lengths scale together?','比較外面與內部未塗色的正方形。哪些長度按相同比例放大？'),
  solution:t(`Perimeter scales by ${k} and area by ${k*k}. The thin border grows from ${count(n)} to ${count(n*k)}, exceeding ${k*count(n)} by ${4*(k-1)}. The corner correction stays four. With width ${k}, each old tile becomes a ${k} × ${k} block. The border now has ${k*k*count(n)} tiles.`,`周界變為 ${k} 倍，面積變為 ${k*k} 倍。窄框由 ${count(n)} 塊增至 ${count(n*k)} 塊，比預測的 ${k*count(n)} 塊多 ${4*(k-1)} 塊，因為仍只須扣除四角重複的四塊。若框闊 ${k} 塊，每塊舊磚變為 ${k} × ${k} 塊，框邊共有 ${k*k*count(n)} 塊。`),
  reasonRubric:t('Both border counts, verdict, perimeter ratio, area ratio, scaled-width argument.','兩個框邊磚數、判斷、周界比、面積比、解釋框闊也放大的情況。')};
}

function ivGame(kind,pick){
 const t=dataText,n=pick([3,4,5,6]),target=kind===3?pick([n+2,2*n-1,2*n]):n+1;
 const model={kind,n,target,rows:Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i+j+2))};
 const rule=t(`Spin two independent fair spinners numbered 1 to ${n} once each. Add their scores. `,`兩個公平轉盤各有 1 至 ${n} 的數字，獨立地各轉一次，求兩數之和。`);
 const hint=t('Make one cell per ordered pair. The two spinners can swap scores.','每個格子代表一個序偶。兩個轉盤的得分可以對調。');
 const less=n*(n-1)/2,above=2*n+1-target;
 if(kind===3)return {model,hint,
  prompt:t(rule.en+`Which is more likely, ${n+1} or ${target}? Predict, complete the table and compare probabilities. Find a different total as likely as ${target} and explain why.`,rule.zh+`和為 ${n+1} 還是 ${target} 較可能？先預測，填表後比較概率。找出另一個與 ${target} 出現概率相同的和，並說明原因。`),
  solution:t(`The ${n*n} cells are equally likely. Total ${n+1} occurs ${n} times, versus ${above} for ${target}, so ${n}/${n*n} > ${above}/${n*n}. Replace each score r by ${n+1} − r. This pairs every outcome totalling ${target} with one totalling ${2*n+2-target}, and reverses exactly.`,`${n*n} 格等可能。和為 ${n+1} 有 ${n} 格，和為 ${target} 有 ${above} 格，故 ${n}/${n*n} > ${above}/${n*n}。把每個得分 r 換成 ${n+1} − r，和為 ${target} 的結果便與和為 ${2*n+2-target} 的結果一一對應，且可逆轉。`),
  reasonRubric:t('Prediction, complete table, equally likely pairs, comparison, justified matching total.','預測、完整表格、等可能序偶、比較、有理據的另一個和。')};
 return {model,hint,
  prompt:t(rule.en+`A wins for sums below ${n+1}. B wins otherwise. Predict who benefits and count the cases. Change the rule so each player has the same chance. Explain ties and check your rule.`,rule.zh+`和小於 ${n+1} 時甲勝，否則乙勝。預測誰較有利並點算。修改規則使雙方勝算相同。交代如何處理平手並驗證。`),
  solution:t(`A has ${less} cells and B has ${n*n-less}, including all ${n} cells with sum ${n+1}. Replay those ${n} ties. Now each side wins ${less} of the ${n*n} pairs per round. Among ${2*less} decisive pairs, half favour each player. The same fair rule applies on every replay.`,`甲有 ${less} 格，乙有 ${n*n-less} 格，包括和為 ${n+1} 的全部 ${n} 格。這 ${n} 格改為平手重轉。每輪雙方各有 ${less} 格勝出。在 ${2*less} 個分勝負的結果中，雙方各佔一半。每次重轉均用同一公平規則。`),
  reasonRubric:t('Both original counts, source of bias, revised rule, tie policy, proof of equal chances. Accept other fair rules.','原有兩個數量、偏差原因、新規則、平手安排、公平理據。接受其他公平規則。')};
}

function ivPrint(kind,pick){
 const t=dataText,r=pick([3,4,5]),n=pick([5,6,7,8,9,10]),fee=2*n+(kind===6?1:0),a=x=>r*x,b=x=>fee+(r-2)*x;
 const model={kind,n,r,fee,rows:[n-1,n,n+1,n+2].map(x=>[x,a(x),b(x)])};
 const rule=t(`Print x identical posters. A charges $${r} each. B charges $${fee} once plus $${r-2} each. `,`印製 x 張相同海報。甲每張收 ${r} 元。乙收一次性費用 ${fee} 元，另每張收 ${r-2} 元。`);
 const hint=t('Compare the change in the cost difference per extra poster.','每多印一張，兩者費用的差如何改變？');
 if(kind===5)return {model,hint,
  prompt:t(rule.en+'Predict when both cost the same. Test nearby quantities, write two cost equations and recommend a plan for every positive whole order.',rule.zh+'預測何時收費相同。測試附近的數量，列出兩條費用方程，並就所有正整數訂量提出建議。'),
  solution:t(`Let y be cost in dollars. y = ${r}x and y = ${fee} + ${r-2===1?'':r-2}x meet when 2x = ${fee}, at (${n}, ${a(n)}). B costs $2 more at ${n-1} and $2 less at ${n+1}. B minus A is ${fee} − 2x. Choose A below ${n}, either at ${n} and B above ${n}.`,`設費用為 y 元。y = ${r}x 和 y = ${fee} + ${r-2===1?'':r-2}x 在 2x = ${fee} 時相交於 (${n}, ${a(n)})。印 ${n-1} 張乙貴 2 元，印 ${n+1} 張乙便宜 2 元。乙減甲為 ${fee} − 2x。少於 ${n} 張選甲，${n} 張兩者皆可，多於 ${n} 張選乙。`),
  reasonRubric:t('Variables and units, two equations, crossing, nearby evidence, all three recommendations.','變量與單位、兩式、交點、附近數據、三種情況的建議。')};
 return {model,hint,
  prompt:t(rule.en+'A pupil rounds the crossing to a whole order and calls it a tie. Test this. Find the first order for which B is cheaper. Change only the fixed fee to create an exact tie and justify your change.',rule.zh+'有同學把交點的橫坐標捨入至整數，認為該訂量收費相同。試驗證。求乙首次較便宜的訂量。只改一次性費用使某整數訂量收費相同，並解釋。'),
  solution:t(`Equality needs 2x = ${fee}, so x = ${n+0.5} is impossible for whole posters. At ${n}, A costs $${a(n)} and B $${b(n)}. At ${n+1}, A costs $${a(n+1)} and B $${b(n+1)}. The difference B − A falls by $2 each time, so ${n+1} is the first cheaper B order. A fee of $${2*n} makes both cost $${a(n)} at ${n}.`,`同價須有 2x = ${fee}，即 x = ${n+0.5}，並非整數。印 ${n} 張甲收 ${a(n)} 元、乙收 ${b(n)} 元。印 ${n+1} 張甲收 ${a(n+1)} 元、乙收 ${b(n+1)} 元。乙減甲每次下降 2 元，故乙首次較便宜是 ${n+1} 張。把一次性費用改為 ${2*n} 元，印 ${n} 張便同收 ${a(n)} 元。`),
  reasonRubric:t('Exact crossing, whole-order constraint, nearby checks, first cheaper order, verified fee revision.','準確交點、整數限制、附近驗算、首次較便宜的訂量、驗證新收費。')};
}

export function generateInvestigations(id,seed,version=1){
 const i=investigationsFamilies.findIndex(f=>f.id===id),f=investigationsFamilies[i];
 if(!f||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Unknown S2 investigation.');
 const random=seededRandom(id+':'+seed),q=[ivFrame,ivGame,ivPrint][Math.floor(i/2)](i+1,a=>a[Math.floor(random()*a.length)]);
 return {id,seed,version,objective:f.objective,classification:f.classification,resourceState:'author-draft',
  contract:{type:'manual'},manualReason:true,marks:5,lines:6,answer:'',math:'',diagram:{type:'investigations-grid'},
  exposureKey:id+':'+JSON.stringify(q.model),...q};
}
