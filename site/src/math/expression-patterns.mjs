import {Q} from './exact.mjs';

const exWords=(en,zh)=>({en,zh});

function setExpressionChoices(q,options,correct,int){
 for(let i=options.length-1;i>0;i--){
  const j=int(0,i);
  [options[i],options[j]]=[options[j],options[i]];
 }
 q.options=options;
 q.answer=correct;
 q.contract={type:'choice',answer:correct};
}

export function groupedReading(q,int,pick){
 const group=pick(['fractions','powers']);
 const k=int(2,7);
 const entries=group==='fractions'?[
  ['shared',`(a + b)/${k}`,exWords(`The sum of a and b, divided by ${k}`,`a 與 b 的和除以 ${k}`),
   exWords(`Add a and b first. The fraction bar divides their whole sum by ${k}.`,`先把 a 與 b 相加。分數線表示把整個和除以 ${k}。`)],
  ['last',`a + b/${k}`,exWords(`The sum of a and the quotient of b by ${k}`,`a 加上 b 除以 ${k} 所得的商`),
   exWords(`Divide b by ${k}, then add a. Only b is above the fraction bar.`,`先把 b 除以 ${k}，再加 a。分數線上方只有 b。`)],
  ['divisor',`a/(b + ${k})`,exWords(`a divided by the sum of b and ${k}`,`a 除以 b 與 ${k} 的和`),
   exWords(`The denominator is the whole sum b + ${k}. Divide a by that sum.`,`分母是整個和 b + ${k}。把 a 除以這個和。`)]
 ]:[
  ['whole-square','(a + b)²',exWords('The square of the sum of a and b','a 與 b 的和的平方'),
   exWords('Add first, then square. For a = 2 and b = 3, the result is 5² = 25.','先求和，再平方。若 a = 2、b = 3，便得 5² = 25。')],
  ['two-squares','a² + b²',exWords('The sum of the squares of a and b','a 的平方與 b 的平方的和'),
   exWords('Square each quantity, then add. For a = 2 and b = 3, the result is 4 + 9 = 13.','先把兩個量各自平方，再相加。若 a = 2、b = 3，便得 4 + 9 = 13。')],
  ['twice','2(a + b)',exWords('Twice the sum of a and b','a 與 b 的和的兩倍'),
   exWords('Double the whole sum. For a = 2 and b = 3, the result is 2 × 5 = 10.','把整個和乘以 2。若 a = 2、b = 3，便得 2 × 5 = 10。')]
 ];
 const [reading,notation,,solution]=pick(entries);
 q.model=group==='fractions'?{kind:'grouped-reading',reading,k}:{kind:'grouped-reading',reading};
 q.math=notation;
 q.prompt=exWords('The letters a and b stand for positive numbers. Which phrase reads this expression correctly?','a 和 b 代表正數。哪個片語能準確表達這個代數式？');
 q.hint=group==='fractions'?exWords('Look at everything above and below the fraction bar.','留意分數線上方及下方各包括哪些量。'):exWords('Find the operation applied to the whole expression last.','找出整個代數式最後進行的運算。');
 q.solution=solution;
 setExpressionChoices(q,entries.map(([id,,label])=>({id,label})),reading,int);
}

export function beadPattern(q,int){
 const perColumn=int(2,5),perEnd=int(1,3);
 q.model={kind:'bead-pattern',perColumn,perEnd};
 q.math='';
 q.diagram={type:'bead-pattern',perColumn,perEnd};
 q.prompt=exWords(
  `Design x has x columns of ${perColumn} filled beads and ${perEnd} open bead${perEnd===1?'':'s'} at each end. Write an expression in x for the total number of beads.`,
  `第 x 款圖案有 x 直行實心珠，每行 ${perColumn} 粒，左右兩端各有 ${perEnd} 粒空心珠。用 x 寫出珠的總數。`);
 q.answer=`${perColumn}x+${2*perEnd}`;
 q.contract={type:'expression',answer:q.answer};
 q.hint=exWords('Count the filled columns first. How many open beads stay in place when a column is added?','先數實心珠的直行。每多加一行，仍有多少粒空心珠留在兩端？');
 q.solution=exWords(
  `The filled columns contribute ${perColumn}x beads. The two ends contribute ${perEnd} + ${perEnd} = ${2*perEnd} beads, giving ${perColumn}x + ${2*perEnd} in total. At x = 3 this gives ${3*perColumn+2*perEnd}.`,
  `x 直行共有 ${perColumn}x 粒實心珠，兩端共有 ${perEnd} + ${perEnd} = ${2*perEnd} 粒空心珠，總數為 ${perColumn}x + ${2*perEnd}。代入 x = 3，得 ${3*perColumn+2*perEnd} 粒。`);
}

export function squareInputResults(halves){
 const input=new Q(halves,2);
 const square=input.mul(input).toString();
 return {input:input.toString(),square,position:halves>0&&halves%2===0,side:halves>0};
}

export function squareContexts(q,int,pick){
 const kind=pick(['position','length','zero','negative']);
 const halves=kind==='position'?2*int(1,9):kind==='length'?2*int(0,8)+1:kind==='negative'?-int(1,10):0;
 const {input,square,position,side}=squareInputResults(halves);
 q.model={kind:'square-contexts',halves};
 q.math='x²';
 q.prompt=exWords(
  `Try x = ${input} in two settings. In the sequence 1, 4, 9, …, x is the position counted from 1. For a square of positive side length, x is its side in cm. Which results are possible?`,
  `在兩種情況下試用 x = ${input}。在數列 1、4、9、…… 中，x 是從 1 開始計的項數位置；在邊長為正數的正方形中，x 是以厘米計的邊長。哪些結果成立？`);
 const both=value=>exWords(`Term ${value} and area ${value} cm²`,`項值為 ${value}，面積為 ${value} 平方厘米`);
 const area=value=>exWords(`Area ${value} cm² only`,`只可求得面積 ${value} 平方厘米`);
 const options=[{id:'both',label:both(square)},{id:'area',label:area(square)},{id:'neither',label:exWords('Neither setting accepts this input','兩種情況都不能使用這個輸入值')}];
 if(side&&String(halves)!==square)options.push({id:'double',label:(position?both:area)(String(halves))});
 q.hint=exWords('Decide where the input is allowed first. Then multiply the input by itself wherever it can be used.','先判斷哪些情況容許這個輸入值，再在適用的情況下把輸入值自乘。');
 if(position)q.solution=exWords(`${input} is a positive whole number. It can be a position or a side length. ${input} × ${input} = ${square}, so the term is ${square} and the area is ${square} cm².`,`${input} 是正整數，可表示項的位置或正方形的邊長。${input} × ${input} = ${square}，所以項值是 ${square}，面積是 ${square} 平方厘米。`);
 else if(side)q.solution=exWords(`${input} is a positive length between two whole numbers. It can be a side length in cm. Its square is (${input}) × (${input}) = ${square}, so the area is ${square} cm². Sequence positions must be whole numbers.`,`${input} 是介乎兩個整數之間的正數，可以作為以厘米計的邊長。自乘得 (${input}) × (${input}) = ${square}，面積是 ${square} 平方厘米。項的位置必須是正整數。`);
 else q.solution=exWords(`Positions start at 1 and each square here has a positive side length. The input ${input} satisfies neither condition.`,`項的位置由 1 開始，而題中正方形的邊長必須為正數。${input} 並不符合這兩個條件。`);
 setExpressionChoices(q,options,position?'both':side?'area':'neither',int);
}
