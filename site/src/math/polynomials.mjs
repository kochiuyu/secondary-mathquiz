import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';

const plRows=[
 ['number','Read a signed coefficient','讀出帶符號的係數'],
 ['number','Find the degree','求次數'],
 ['choice','Match like terms','配對同類項'],
 ['manual','Order by powers of x','按 x 的冪次排列'],
 ['manual','Add in two variables','兩個變數的多項式加法'],
 ['manual','Subtract a bracket','減去括號內的多項式'],
 ['expression','Expand two binomials','展開兩個二項式的積'],
 ['manual','Multiply then subtract','先乘後減'],
 ['manual','Extract a common factor','提取公因式'],
 ['manual','Group four terms','四項併項'],
 ['manual','Use the cross-method','用十字相乘法'],
 ['choice','Test a leading coefficient of 2','檢驗首項係數為 2 的情況']
];
export const polynomialsFamilies=plRows.map(([contract,en,zh],i)=>({
 id:'PL'+String(i+1).padStart(2,'0'),topic:'js-11',objective:'JS-11-'+(1+Math.floor(i/4)),
 contract,title:dataText(en,zh),classification:'foundation',state:'implemented-author-draft',version:1
}));

function plProblem(kind,pick){
 const t=dataText,a=pick([2,3,4,5,6]),b=a+pick([2,3,4,5]),c=pick([2,3,4,5,6,7]);
 const same=s=>t(s,s);
 const choice=(...items)=>items.map((s,i)=>({id:['yes','other','miss'][i],label:same(s)}));
 const make=(given,rows,answer,prompt,hint,work,rubric,options)=>({
  model:{kind,given,rows},prompt,hint,reasonRubric:rubric,answer,
  solution:t(work.en+'  '+answer,work.zh+'  '+answer),...(options?{options,answer:'yes'}:{})
 });
 const signs=t('Keep the sign attached to each term.','把每項連同前面的正負號一起讀。');
 const like=t('Match the variables and every exponent before combining coefficients.','合併係數前，先核對各變數及其指數。');
 const expand=t('Multiply each row label by each column label.','把每行的標示分別乘以每列的標示。');
 const reverse=t('Expand your product to check every term.','展開所得的積，逐項核對。');
 const cross=t('Multiply diagonally and add the two products.','把兩組對角的項相乘，再把兩個積相加。');
 switch(kind){
 case 1:return make(`${c}x² − ${b}x + ${a}`,[[`${c}x²`,`−${b}x`,`+${a}`]],String(-b),
  t('Find the coefficient of x.','求 x 的係數。'),signs,t(`The term in x is −${b}x. Its coefficient is`,`含 x 的一次項為 −${b}x，係數為`),signs);
 case 2:{
  const p=pick([2,3,4]),q=pick([1,2,3]),power=['','', '²','³','⁴'];
  return make(`${a}x${power[p]}y${power[q]} + ${b}y² − ${c}`,[[`${p} + ${q}`,'2','0']],String(p+q),
   t('Find the total degree of the polynomial.','求多項式的總次數。'),t('Add exponents within each term.','把同一項內各變數的指數相加。'),
   t(`The degrees are ${p+q}, 2 and 0. The largest is`,`各項的次數為 ${p+q}、2 和 0。最高為`),t('Compare the degrees of all three terms.','比較三項的次數。'));
 }
 case 3:return make(`−${a}x²y`,[['x²','y']],`${b}yx²`,
  t('Which is like the given term? Explain.','哪一項與所示的項是同類項？試解釋。'),like,
  t('Reordering the factors gives x²y in both terms. Choose','兩項的變數部分重新排列後均為 x²y。選'),like,choice(`${b}yx²`,`−${a}xy²`,`${b}x²`));
 case 4:{
  const up=pick([true,false]);
  return make(`−${a}x + ${c} + ${b}x²`,[up?[`${c}`,`−${a}x`,`+${b}x²`]:[`${b}x²`,`−${a}x`,`+${c}`]],
   up?`${c} − ${a}x + ${b}x²`:`${b}x² − ${a}x + ${c}`,
   up?t('Arrange in ascending powers of x.','按 x 的升冪次序排列。'):t('Arrange in descending powers of x.','按 x 的降冪次序排列。'),signs,
   up?t('Use powers 0, 1, 2.','依次排列 0、1、2 次項。'):t('Use powers 2, 1, 0.','依次排列 2、1、0 次項。'),t('Show the powers in order and retain the constant.','依次列出冪次，保留常數項。'));
 }
 case 5:return make(`(${a}x − ${b}y) + (${c}x + ${a}y)`,[[`${a}x`,`−${b}y`],[`${c}x`,`+${a}y`]],`${a+c}x − ${b-a}y`,
  t('Add and collect like terms.','相加並合併同類項。'),like,t(`Group (${a} + ${c})x and (−${b} + ${a})y. Result:`,`合併 (${a} + ${c})x 及 (−${b} + ${a})y，得`),like);
 case 6:return make(`(${b}x − ${a}y) − (${a}x − ${b}y)`,[[`${b}x`,`−${a}y`],[`−${a}x`,`+${b}y`]],`${b-a}x + ${b-a}y`,
  t('Subtract and simplify.','相減並化簡。'),signs,t(`The second bracket contributes −${a}x + ${b}y. Collect to get`,`第二個括號變為 −${a}x + ${b}y。合併得`),t('Show the effect of subtraction on both terms.','寫出減號對兩項的影響。'));
 case 7:return make(`(x + ${a})(x − ${b})`,[['×','x',`−${b}`],['x','x²',`−${b}x`],[`${a}`,`${a}x`,`−${a*b}`]],`x² − ${b-a}x − ${a*b}`,
  t('Expand the product. Show all four products in your working.','展開，並在步驟中寫出四個積。'),expand,
  t(`The middle terms are −${b}x and ${a}x. The constant is −${a*b}. Result:`,`中間兩項為 −${b}x 和 ${a}x，常數項為 −${a*b}。得`),expand);
 case 8:return make(`${a}x(x + ${c}y) − (${b}x² − xy)`,[[`${a}x²`,`+${a*c}xy`],[`−${b}x²`,'+xy']],`−${b-a}x² + ${a*c+1}xy`,
  t('Expand and collect like terms.','展開並合併同類項。'),t('Multiply first. Then apply the minus sign to the whole second bracket.','先乘，再把減號分配至第二個括號的每一項。'),
  t(`${a}x² + ${a*c}xy − ${b}x² + xy simplifies to`,`${a}x² + ${a*c}xy − ${b}x² + xy 化簡得`),t('Show the multiplication and both sign changes.','列出乘法和兩項的符號變化。'));
 case 9:return make(`${a*b}x² − ${a}xy`,[[`${a}x`,`${b}x`],[`${a}x`,'−y']],`${a}x(${b}x − y)`,
  t('Extract the greatest common monomial factor.','提取最高公因式。'),reverse,
  t(`Both terms contain ${a}x. The remaining factors are ${b}x and −y. Product:`,`兩項都有因式 ${a}x，餘下的因式為 ${b}x 和 −y。得`),reverse);
 case 10:return make(`xy + ${a}x + ${b}y + ${a*b}`,[['×','y',`${a}`],['x','xy',`${a}x`],[`${b}`,`${b}y`,`${a*b}`]],`(x + ${b})(y + ${a})`,
  t('Factorise by grouping.','用併項法作因式分解。'),t('Look for the same bracket in two groups.','在兩組中找出相同的括號。'),
  t(`Group as x(y + ${a}) + ${b}(y + ${a}). Extract the shared bracket to get`,`併項得 x(y + ${a}) + ${b}(y + ${a})。提取相同的括號得`),t('Show two groups with a common factor.','寫出有公因式的兩組。'));
 case 11:return make(`x² − ${b-a}x − ${a*b}`,[['x',`+${a}`],['x',`−${b}`]],`(x + ${a})(x − ${b})`,
  t('Factorise over the integers by the cross-method.','用十字相乘法在整數範圍內作因式分解。'),cross,
  t(`${a} × (−${b}) = −${a*b}. Cross sum: −${b}x + ${a}x = −${b-a}x. Hence`,`${a} × (−${b}) = −${a*b}。交叉乘積之和為 −${b}x + ${a}x = −${b-a}x。故得`),cross);
 case 12:{
  const odd=2*a+1;
  // Keep the two possible assignments distinct.
  const r=b===odd?b+1:b;
  const product=`(2x + ${odd})(x + ${r})`;
  return make(`2x² + ${odd+2*r}x + ${odd*r}`,[['2x',`+${odd}`],['x',`+${r}`]],product,
   t('Which product gives this polynomial? Show the cross sum.','哪個積等於此多項式？列出交叉乘積之和。'),cross,
   t(`The cross sum is ${2*r}x + ${odd}x = ${2*r+odd}x. The constant is ${odd*r}. Choose`,`交叉乘積之和為 ${2*r}x + ${odd}x = ${2*r+odd}x，常數項為 ${odd*r}。選`),cross,
   choice(product,`(2x + ${r})(x + ${odd})`,`(2x − ${odd})(x − ${r})`));
 }
 }
}

export function generatePolynomials(id,seed,version=1){
 const i=polynomialsFamilies.findIndex(f=>f.id===id),f=polynomialsFamilies[i];
 if(!f||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Polynomial question version unavailable.');
 const rand=seededRandom(id+':'+seed),q=plProblem(i+1,v=>v[Math.floor(rand()*v.length)]);
 if(q.options)for(let j=q.options.length-1;j>0;j--){
  const k=Math.floor(rand()*(j+1));
  [q.options[j],q.options[k]]=[q.options[k],q.options[j]];
 }
 const contract={type:f.contract};
 if(f.contract!=='manual')contract.answer=q.answer;
 if(f.contract==='number')contract.form='number-literal';
 if(f.contract==='expression')contract.form='expanded';
 return {id,seed,version,objective:f.objective,classification:f.classification,resourceState:'author-draft',contract,
  manualReason:true,marks:f.contract==='manual'?3:2,lines:5,math:'',diagram:{type:'polynomials-grid'},exposureKey:id+':'+q.model.given+':'+q.prompt.en,...q};
}
export function polynomialsFeedback(q,input){
 if(q.diagram?.type!=='polynomials-grid')return null;
 if(q.id==='PL01'&&Number(input)===-Number(q.answer))return dataText('Read the sign immediately before the x term.','留意 x 項前的符號。');
 return q.hint;
}
