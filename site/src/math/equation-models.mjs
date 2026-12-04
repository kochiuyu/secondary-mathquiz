import {Q} from './exact.mjs';

const equationWords=(en,zh)=>({en,zh});
const equationTerm=n=>n===1?'x':n===-1?'−x':String(n).replace('-','−')+'x';
const equationOffset=n=>n===0?'':n<0?' − '+Math.abs(n):' + '+n;
const equationInteger=n=>String(n).replace('-','−');

export function bothSidesQuestion(q,int,pick){
 const coefficients=[-5,-4,-3,-2,-1,1,2,3,4,5];
 const a=pick(coefficients.filter(n=>Math.abs(n)>1)),d=pick(coefficients.filter(n=>n!==a));
 const b=pick([-5,-4,-3,-2,-1,1,2,3,4,5]),c=int(-8,8);
 const root=new Q(int(-16,16),pick([1,2,3,4])),constant=a*b+c;
 const e=new Q(a-d).mul(root).add(new Q(constant)),step=new Q(a-d).mul(root);
 const left=equationInteger(a)+'(x'+equationOffset(b)+')'+equationOffset(c);
 const right=equationTerm(d)+(e.n===0n?'':e.n<0n?' − '+e.neg():' + '+e);
 const expanded=equationTerm(a)+equationOffset(constant)+' = '+right;
 const value=new Q(d).mul(root).add(e);
 q.model={kind:'both-sides',a,b,c,d,e:e.toString()};
 q.math=left+' = '+right;q.answer=root.toString();
 q.prompt=equationWords('Solve for x. Substitute your answer into both sides of the original equation.','求 x，並把答案代入原方程兩邊檢驗。');
 q.hint=equationWords('Expand the bracket. Collect the x terms on one side and the constants on the other.','先展開括號，再把含 x 的項和常數項分別集中在等號兩邊。');
 q.solution=equationWords(`Expanding gives ${expanded}. Collecting terms gives ${equationTerm(a-d)} = ${step}, so x = ${root}. Substitution in the original equation gives ${value} on each side.`,`展開得 ${expanded}。移項並合併同類項，得 ${equationTerm(a-d)} = ${step}，所以 x = ${root}。代回原方程，兩邊均為 ${value}。`);
 q.contract={type:'number',answer:q.answer,form:'number-literal'};
 q.diagram={type:'equation-balance',left,right};
}

export function fractionEquation(q,pick){
 // The distinct coefficients 1/a and 1/b guarantee a unique root.
 const [a,b,multiple]=pick([[2,3,6],[3,2,6],[2,5,10],[5,2,10],[4,6,12],[6,4,12],[3,5,15],[5,3,15]]);
 const s=pick([-7,-5,-4,-3,-2,-1,1,2,3,4,5,7]),t=pick([-8,-6,-4,-3,-2,-1,1,2,3,4,6,8].filter(n=>n!==s));
 const u=multiple/a,v=multiple/b,root=new Q(v*t-u*s,u-v),common=root.add(new Q(s)).div(new Q(a));
 const left='(x'+equationOffset(s)+')',right='(x'+equationOffset(t)+')';
 const cleared=(u===1?'':u)+left+' = '+(v===1?'':v)+right;
 q.model={kind:'constant-denominators',a,b,s,t};
 q.math=left+'/'+a+' = '+right+'/'+b;
 q.prompt=equationWords('Solve the equation and check your value in the original fractions.','解方程，並把所得數值代入原來的兩個分式檢驗。');
 q.answer=root.toString();
 q.hint=equationWords('Find a common multiple of the denominators. Multiply each complete side by it, keeping each numerator together.','找出兩個分母的公倍數。兩邊同乘這個數，並把每個分子視為一個整體。');
 q.solution=equationWords(`Multiply both sides by ${multiple} to obtain ${cleared}. Expanding and collecting gives ${equationTerm(u-v)} = ${v*t-u*s}, so x = ${root}. Both original fractions then equal ${common}.`,`兩邊同乘 ${multiple}，得 ${cleared}。展開並合併同類項，得 ${equationTerm(u-v)} = ${v*t-u*s}，所以 x = ${root}。代回後，兩個分式的值均為 ${common}。`);
 q.contract={type:'number',answer:q.answer,form:'number-literal'};
}

export function shelfEquation(q,int){
 const moved=int(2,9),lower=int(3,18);
 const upper=lower+2*moved;
 q.model={kind:'shelf-transfer',lower,moved};
 q.math='';q.answer=`x - ${moved} = ${lower} + ${moved}`;
 q.prompt=equationWords(`The lower shelf has ${lower} books. After ${moved} books move from the upper shelf to the lower shelf, the shelves hold equal numbers. Let x be the original number on the upper shelf. Write an equation and explain what each side counts.`,`下層書架原有 ${lower} 本書。從上層移 ${moved} 本到下層後，兩層的書本數目相同。設上層原有 x 本書。列出方程，並解釋兩邊各代表甚麼。`);
 q.hint=equationWords('Track the books leaving one shelf and arriving on the other. Compare the two counts after the move.','留意哪一層的書減少、哪一層的書增加。比較移動後兩層的數目。');
 q.solution=equationWords(`After the move the upper shelf has x − ${moved} books and the lower shelf has ${lower} + ${moved}. One model is x − ${moved} = ${lower} + ${moved}. It gives x = ${upper}. Both shelves then have ${lower+moved} books.`,`移動後，上層有 x − ${moved} 本，下層有 ${lower} + ${moved} 本。可列方程 x − ${moved} = ${lower} + ${moved}，得上層原有 ${upper} 本。移動後兩層各有 ${lower+moved} 本。`);
 q.manualReason=true;q.contract={type:'manual'};
 q.reasonRubric=equationWords('Credit an equation that represents the transfer and an explanation of both counts. Accept reversed sides or an equivalent rearrangement supported by the pupil’s reasoning.','評閱方程是否反映書本的轉移，並檢查對兩個數量的解釋。接受左右互換或合理說明的等價方程。');
 q.diagram={type:'shelf-transfer'};
}

export function perimeterEquation(q,int){
 const width=new Q(int(5,21),2),extra=int(2,8),length=width.add(new Q(extra));
 const perimeter=width.add(length).mul(new Q(2)).toString();
 q.model={kind:'perimeter-length',extra,perimeter};
 q.math='';q.answer=length.toString();q.answerUnit=equationWords('cm','厘米');
 q.prompt=equationWords(`A rectangle has perimeter ${perimeter} cm. Its length is ${extra} cm greater than its width. Let x be its width in cm. Form an equation and find the length. Check the perimeter.`,`一個長方形的周界為 ${perimeter} 厘米，長比闊多 ${extra} 厘米。設闊為 x 厘米。列方程求長，並檢驗周界。`);
 q.hint=equationWords('Count two widths and two lengths. After finding x, use the difference to find the requested length.','周界包含兩條闊邊和兩條長邊。求出 x 後，利用長和闊的差求所問的長。');
 q.solution=equationWords(`The four sides give 2x + 2(x + ${extra}) = ${perimeter}. Hence 4x = ${Number(perimeter)-2*extra} and the width is ${width} cm. The length is ${width} + ${extra} = ${length} cm. Check: 2 × (${width} + ${length}) = ${perimeter} cm.`,`四條邊給出 2x + 2(x + ${extra}) = ${perimeter}，所以 4x = ${Number(perimeter)-2*extra}，闊為 ${width} 厘米。長為 ${width} + ${extra} = ${length} 厘米。檢驗：2 × (${width} + ${length}) = ${perimeter} 厘米。`);
 q.manualReason=true;q.contract={type:'number',answer:q.answer,form:'number-literal'};
 q.reasonRubric=equationWords('Look for two lengths and two widths in the model, the length in centimetres, and a check against the stated perimeter.','檢查方程有否計入兩條長邊和兩條闊邊、答案是否以厘米表示長，以及有否代回原周界檢驗。');
 q.diagram={type:'perimeter-length'};
}
