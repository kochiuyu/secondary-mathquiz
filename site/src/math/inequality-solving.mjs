import {Q} from './exact.mjs';
const liSolvePair=(en,zh)=>({en,zh});
const liSolveReverse={'<':'>','<=':'>=','>':'<','>=':'<='};
const liSolveSymbol=s=>s.replace('<=','≤').replace('>=','≥');
const liSolveJSON=q=>({n:String(q.n),d:String(q.d)});
export const inequalitySolvingFamilies=[
 ['LI05','Solve a linear inequality','解一元一次不等式'],
 ['LI06','Solve with brackets or terms on both sides','解含括號或兩邊均有未知數的不等式']
].map(([id,en,zh])=>({id,title:liSolvePair(en,zh),objective:'JS-14-3',contract:'linear-inequality',topic:'js-14',version:1,state:'implemented-author-draft',source:'EDB JS 2017; explanatory notes 2020, Unit 14 foundation; independent review pending'}));
export function inequalitySolvingExposureKey(id,m){
 return id+':'+JSON.stringify({kind:m.kind,sign:Math.sign(Number(m.coefficient.n)),relation:m.relation,boundaryKind:m.boundary.n==='0'?'zero':m.boundary.d==='1'?'integer':'fraction'});
}
export function generateInequalitySolving(id,seed,version=1){
 if(version!==1)throw Error('This inequality solving version is unavailable.');
 if(!inequalitySolvingFamilies.some(f=>f.id===id))throw Error('Unknown inequality solving family.');
 if(typeof seed!=='string'||seed.length>80)throw Error('Invalid seed.');
 let state=2166136261;for(const ch of id+':'+seed)state=Math.imul(state^ch.charCodeAt(0),16777619);
 const random=()=>{state+=0x6d2b79f5;let v=state;v=Math.imul(v^v>>>15,v|1);v^=v+Math.imul(v^v>>>7,v|61);return ((v^v>>>14)>>>0)/4294967296;};
 const int=(a,b)=>a+Math.floor(random()*(b-a+1)),nonzero=()=>int(1,4)*(int(0,1)?1:-1),rational=()=>new Q(nonzero(),int(1,2));
 const relation=['<','<=','>','>='][int(0,3)],boundary=new Q(int(-9,9),int(1,3)),a=rational(),b=new Q(int(-4,4),int(1,2));
 const kind=id==='LI05'?'simple':int(0,1)?'bracket':'both-sides';
 let c=new Q(0),d,coefficient=a,constant=b,expression;
 const term=(v,suffix='')=>`(${v})${suffix}`;
 if(kind==='bracket'){
  constant=a.mul(b);d=a.mul(boundary).add(constant);expression=`${term(a)}(x + ${term(b)}) ${liSolveSymbol(relation)} ${d}`;
 }else{
  if(kind==='both-sides'){c=a.add(rational());coefficient=a.add(c.neg());}
  d=coefficient.mul(boundary).add(b);expression=`${term(a,'x')} + ${term(b)} ${liSolveSymbol(relation)} ${kind==='both-sides'?term(c,'x')+' + ':''}${term(d)}`;
 }
 const solvedRelation=coefficient.n<0n?liSolveReverse[relation]:relation,answer=`x ${solvedRelation} ${boundary}`,difference=d.add(constant.neg());
 const model={kind,relation,a:liSolveJSON(a),b:liSolveJSON(b),c:liSolveJSON(c),d:liSolveJSON(d),coefficient:liSolveJSON(coefficient),constant:liSolveJSON(constant),boundary:liSolveJSON(boundary)};
 const included=solvedRelation.includes('='),left=solvedRelation.startsWith('<');
 const q={id,seed,version,objective:'JS-14-3',marks:4,lines:6,resourceState:'author-draft',manualReason:true,model,math:expression,answer,
  contract:{type:'linear-inequality',version:1,variable:'x',domain:'real',relation:solvedRelation,boundary:liSolveJSON(boundary),form:'solved'},
  prompt:liSolvePair('Solve for all real x. Isolate x, give the exact boundary, then draw the answer on a number line on paper and explain the sign.','求所有符合條件的實數 x。把 x 獨立放在一邊，寫出準確的臨界值，再在紙上用數線表示答案，並解釋不等號方向。'),
  hint:liSolvePair('Expand any brackets, collect x terms on one side and constants on the other. Check the sign before dividing.','先展開括號，把含 x 的項移到同一邊，常數移到另一邊；除之前先看除數的正負。'),
  solution:liSolvePair(`${kind==='bracket'?'Expand the bracket, then collect':'Collect'}: (${coefficient})x ${liSolveSymbol(relation)} ${difference}. Divide by ${coefficient}; ${coefficient.n<0n?'reverse':'retain'} the sign. ${liSolveSymbol(answer)}. Use a ${included?'filled':'open'} endpoint at ${boundary}, with the ray extending ${left?'left':'right'} without bound. A sample substitution checks only that value.`,`${kind==='bracket'?'展開括號後整理':'整理同類項'}：(${coefficient})x ${liSolveSymbol(relation)} ${difference}。兩邊同除 ${coefficient}，${coefficient.n<0n?'反轉':'保持'}不等號方向，得 ${liSolveSymbol(answer)}。在 ${boundary} 處畫${included?'實心':'空心'}端點，射線向${left?'左':'右'}方無限延伸。代入一個數，只能檢查該數是否符合條件。`),
  reasonRubric:liSolvePair('Manual review: check expansion/collection, the sign of the nonzero divisor, direction and endpoint inclusion. Review the separate paper sketch for an equal scale, exact labelled endpoint and unbounded arrow. Only the typed real inequality is checked automatically; keep the drawing separately.','人手評閱：檢查展開及整理、非零除數的正負、不等號方向及是否包括端點。另檢查紙上數線是否等距、準確標示端點並以箭頭表示無限延伸。系統只核對輸入的實數不等式；繪圖請另行保存。')};
 q.exposureKey=inequalitySolvingExposureKey(id,model);return q;
}
