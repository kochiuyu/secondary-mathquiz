import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';

const fmRows=[
 ['number','Cancel a common factor','約去公因式'],['manual','Add and subtract fractions','分式加減'],
 ['choice','Multiply fractions','分式相乘'],['manual','Divide by a fraction','除以分式'],
 ['number','Density of a sample','樣本的密度'],['number','Temperature conversion','換算溫度'],
 ['number','Find a missing volume','求未知體積'],['number','Recover the number of journeys','反求行程次數'],
 ['choice','Undo a fixed charge','扣除固定收費'],['choice','Recover a parallel side','求梯形的平行邊'],
 ['manual','Collect a repeated subject','合併重複出現的主項'],['manual','Move a denominator','移項處理分母']
];
export const formulaeFamilies=fmRows.map(([contract,en,zh],i)=>({
 id:'FM'+String(i+1).padStart(2,'0'),topic:'js-13',objective:'JS-13-'+(1+Math.floor(i/4)),classification:'foundation',
 contract,title:dataText(en,zh),state:'implemented-author-draft',version:1
}));

export function generateFormulae(id,seed,version=1){
 const i=formulaeFamilies.findIndex(f=>f.id===id),f=formulaeFamilies[i],kind=i+1,t=dataText;
 if(!f||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Formula question version unavailable.');
 const random=seededRandom(id+':'+seed),roll=n=>Math.floor(random()*n);
 const a=2+roll(8),b=a+1+roll(8),c=5*(roll(20)-8),v=5*(2+roll(18)),d=a/2;
 let given,target,result,prompt,hint,solution,reasonRubric,answer,answerUnit,options;
 const choose=(yes,no,other)=>{
  answer='match';
  options=[yes,no,other].map((s,j)=>({id:['match','alt','miss'][j],label:t(s,s)}));
  for(let j=2;j>0;j--){const k=roll(j+1);[options[j],options[k]]=[options[k],options[j]];}
 };
 const exclude='x ≠ 0, x ≠ −'+a;
 const factor='(x + '+a+')';
 if(kind<=4){
  reasonRubric=t('Show the simplification and list every excluded value.','列出化簡步驟和所有不可取的值。');
  hint=t('Identify zero denominators first. Cancel only whole factors.','先找出使分母為零的值。只可約去整個因式。');
  prompt=t('Simplify and state all restrictions on x.','化簡並列出 x 的所有限制。');
  target='?';
  if(kind===1){
   given='('+b+'x + '+a*b+') / [x'+factor+']';target='k / x';result=b+' / x';answer=String(b);
   prompt=t('Simplify to k/x. Enter k and explain which x values are excluded.','化簡為 k/x。輸入 k 並解釋 x 不可取哪些值。');
   solution=t('Factor the top as '+b+factor+'. Cancel '+factor+' to get '+result+'. Keep '+exclude+'.','分子分解為 '+b+factor+'。約去 '+factor+' 得 '+result+'。保留限制 '+exclude+'。');
  }else if(kind===2){
   given=b+'/x + 1/'+factor+' − '+(b-1)+'/x';
   result='(2x + '+a+') / [x'+factor+']';
   hint=t('Combine the two fractions with denominator x first.','先合併兩個分母為 x 的分式。');
   solution=t('The terms in 1/x leave 1/x. Use denominator x'+factor+'. The numerator is x + '+a+' + x. Hence '+result+', '+exclude+'.','合併同分母項後剩下 1/x。通分至 x'+factor+'，分子為 x + '+a+' + x。故得 '+result+'，'+exclude+'。');
  }else if(kind===3){
   given='['+b+' / '+factor+'] × ['+factor+' / x]';
   result=b+' / x';choose(result,b+'x',b+' / '+factor);
   prompt=t('Choose the simplified product and state the original restrictions.','選出化簡後的積，並列出原式的限制。');
   solution=t('Cancel the factor '+factor+' across the product. This gives '+result+' with '+exclude+'.','把積的分子和分母中的 '+factor+' 約去，得 '+result+'，其中 '+exclude+'。');
  }else{
   given='['+b+' / '+factor+'] ÷ [x / '+factor+']';result=b+' / x';
   hint=t('The divisor must be defined and nonzero. Multiply by its reciprocal.','除式必須有定義且不等於零。乘以它的倒數。');
   solution=t('Both denominators exclude −'+a+'. The divisor also excludes x = 0. Multiply by '+factor+'/x and cancel to get '+result+'.','兩個分母都要求 x ≠ −'+a+'，除式亦要求 x ≠ 0。乘以 '+factor+'/x 並約簡，得 '+result+'。');
  }
 }else if(kind<=8){
  hint=t('Substitute each known value with its unit. Isolate the remaining letter.','把各已知值連同單位代入，再解出餘下的未知數。');
  reasonRubric=t('Show substitution, arithmetic and units.','列出代入步驟、計算及單位。');
  if(kind===5){
   given='D = m / V';target='D = ?';answer=String(d);answerUnit=t('g/cm³','克/厘米³');
   prompt=t('A sample has mass '+d*v+' g and volume '+v+' cm³. Find its density in g/cm³.','樣本質量為 '+d*v+' 克，體積為 '+v+' 立方厘米。求密度（克/厘米³）。');
   result='D = '+d*v+' ÷ '+v+' = '+d;
   solution=t('Divide mass by volume. '+result+' g/cm³.','質量除以體積。'+result+' 克/厘米³。');
  }else if(kind===6){
   given='F = 9C / 5 + 32';target='F = ?';answer=String(9*c/5+32);answerUnit=t('°F','°F');
   prompt=t('Convert '+c+' °C to degrees Fahrenheit.','把 '+c+' °C 換算為華氏度。');
   result='F = '+9*c/5+' + 32 = '+answer;
   solution=t('Substitute C = '+c+'. Multiply by 9/5 before adding 32. '+result+' °F.','代入 C = '+c+'，先乘以 9/5 再加 32。'+result+' °F。');
  }else if(kind===7){
   given='D = m / V';target='V = ?';answer=String(v);answerUnit=t('cm³','立方厘米');
   prompt=t('A block has density '+d+' g/cm³ and mass '+d*v+' g. Find its volume in cm³.','方塊的密度為 '+d+' 克/厘米³，質量為 '+d*v+' 克。求體積（立方厘米）。');
   result='V = '+d*v+' ÷ '+d+' = '+v;
   solution=t('Substitution gives '+d+'V = '+d*v+'. '+result+' cm³.','代入並整理得 '+d+'V = '+d*v+'。'+result+' 立方厘米。');
  }else{
   given='T = '+b+' + '+a+'n';target='n = ?';answer=String(v/5);answerUnit=t('journeys','程');
   prompt=t('A travel card costs $'+b+' plus $'+a+' per journey. The total T is $'+(b+a*v/5)+'. Find the number n of journeys.','交通卡收費為 $'+b+'，另加每程 $'+a+'。總費用 T 為 $'+(b+a*v/5)+'，求行程次數 n。');
   result='n = ('+(b+a*v/5)+' − '+b+') / '+a+' = '+answer;
   solution=t('Remove the fixed payment first. '+result+' journeys.','先扣除固定費用。'+result+' 程。');
  }
 }else{
  hint=t('Apply the same inverse operation to both sides. Keep brackets around a sum.','等式兩邊同時進行相同的逆運算。和式須加括號。');
  reasonRubric=t('Show equivalent steps and isolate the requested letter.','列出等價變形的步驟，並使指定字母獨立成為主項。');
  if(kind===9){
   given='T = '+a+'n + '+b;target='n = ?';result='n = (T − '+b+') / '+a;
   choose(result,'n = T − '+b+' / '+a,'n = (T + '+b+') / '+a);
   prompt=t('Choose the formula for the number of journeys n in terms of total cost T.','選出以總費用 T 表示行程次數 n 的公式。');
   solution=t('Subtract '+b+' from both sides. Divide the whole difference by '+a+'. '+result+'.','兩邊同減 '+b+'，再把整個差除以 '+a+'。'+result+'。');
  }else if(kind===10){
   given='A = '+a+'(x + y) / 2';target='y = ?';result='y = 2A / '+a+' − x';
   choose(result,'y = 2A / '+a+' + x','y = (2A − x) / '+a);
   prompt=t('A trapezium has height '+a+' and parallel sides x and y. Choose the formula for y.','梯形的高為 '+a+'，兩條平行邊長為 x 和 y。選出以 y 為主項的公式。');
   solution=t('Multiply by 2 and divide by '+a+' to obtain x + y = 2A / '+a+'. Subtract x. '+result+'.','乘以 2，再除以 '+a+' 得 x + y = 2A / '+a+'。減去 x，得 '+result+'。');
  }else if(kind===11){
   given='P = '+a+'x + bx + '+b;target='x = ?';result='x = (P − '+b+') / ('+a+' + b)';
   prompt=t('Make x the subject. State the condition for a unique solution.','以 x 為主項，並列出有唯一解的條件。');
   hint=t('Take x out as a common factor before dividing.','先提出公因式 x，再作除法。');
   solution=t('P − '+b+' = ('+a+' + b)x. Divide to get '+result+', provided b ≠ −'+a+'.','P − '+b+' = ('+a+' + b)x。兩邊同除得 '+result+'，條件為 b ≠ −'+a+'。');
  }else{
   given='R = '+b+' / (t + '+a+')';target='t = ?';result='t = '+b+' / R − '+a;
   prompt=t('Make t the subject and give the restrictions on t and R.','以 t 為主項，並列出 t 和 R 的限制。');
   solution=t('Since t ≠ −'+a+', multiply through to get R(t + '+a+') = '+b+'. The numerator is nonzero, so R ≠ 0. Divide by R and subtract '+a+'. '+result+'.','因 t ≠ −'+a+'，去分母得 R(t + '+a+') = '+b+'。分子非零，故 R ≠ 0。除以 R 再減 '+a+'，得 '+result+'。');
  }
  if(kind>=11)reasonRubric=t('Show the rearrangement and justify all restrictions.','列出變換步驟，並解釋各項限制。');
 }
 const model={kind,given,target,result};
 const contract={type:f.contract,...(answer===undefined?{}:{answer}),...(f.contract==='number'?{form:'number-literal'}:{})};
 return {id,seed,version,objective:f.objective,classification:f.classification,resourceState:'author-draft',contract,
  manualReason:true,marks:f.contract==='manual'?3:2,lines:5,math:'',diagram:{type:'formulae-figure'},
  model,exposureKey:id+':'+given+':'+prompt.en,prompt,hint,solution,reasonRubric,
  ...(answer===undefined?{}:{answer}),...(answerUnit?{answerUnit}:{}),...(options?{options}:{})};
}
export function formulaeFeedback(q,input){
 if(q.diagram?.type!=='formulae-figure')return null;
 return q.hint;
}
