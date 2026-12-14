import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';

const seRows=[
 [1,'choice','Test a point','檢驗一點'],
 [1,'choice','Vertical or horizontal?','鉛垂還是水平？'],
 [1,'manual','Plot a line','繪畫直線'],
 [2,'ordered-pair','Draw two lines and read the crossing','畫兩直線並讀出交點'],
 [2,'choice','Estimate between grid lines','在格線之間估讀'],
 [3,'ordered-pair','Substitute an expression','代入代數式'],
 [3,'ordered-pair','Scale and eliminate','倍乘和消元'],
 [3,'choice','Count solutions by elimination','用消元法判斷解的數目'],
 [4,'manual','Model two purchases','建立兩次購物的方程'],
 [4,'manual','Model a difference','由相差的數量建立方程'],
 [5,'ordered-pair','Count tickets','計算票數'],
 [5,'choice','Check a club record','核對學會紀錄']
];
export const simultaneousFamilies=seRows.map(([n,contract,en,zh],i)=>({
 id:'SE'+String(i+1).padStart(2,'0'),topic:'js-9',objective:'JS-9-'+n,
 contract,title:dataText(en,zh),classification:'foundation',state:'implemented-author-draft',version:1
}));
function seProblem(kind,pick){
 const t=dataText,p=pick([1,2,3,4,5,6]),b=pick([2,3,4,5]),u=pick([-2,-1,1,2]),v=pick([-2,-1,1,2].filter(n=>n!==u));
 const pair=(x,y)=>`(${x}, ${y})`;
 const make=(given,answer,prompt,hint,solution,reasonRubric,extra={},choices)=>({
  model:{kind,given,...extra},prompt,hint,solution,reasonRubric,answer:Array.isArray(answer)?pair(...answer):answer,
  ...(choices?{options:choices.map(([id,en,zh])=>({id,label:t(en,zh||en)}))}:{})
 });
 const plot=t('Choose two different points on each line. Join them with a ruler.','在每條直線上選兩個不同的點，用直尺連線。');
 const both=t('Check the pair in both original equations.','把數對代回兩條原方程驗算。');
 const model=t('Define x and y with units. Write one equation for each fact.','設 x 和 y，註明單位。按每項資料各列一條方程。');
 const valid=t('Counts must be non-negative whole numbers.','數量必須是非負整數。');
 if(kind===1){
  const y=v+pick([0,1]),c=u+v,ok=u+y===c;
  return make([`x + y = ${c}`,'P '+pair(u,y)],ok?'on':'off',
   t('Does P lie on the line? Show the substitution.','P 在直線上嗎？寫出代入步驟。'),
   t('Use the first coordinate for x.','把第一個坐標代入 x。'),
   t(`${u} + (${y}) = ${u+y} ${ok?'=':'≠'} ${c}. P is ${ok?'on':'off'} the line.`,`${u} + (${y}) = ${u+y} ${ok?'=':'≠'} ${c}，故 P ${ok?'在直線上':'不在直線上'}。`),
   t('Compare the sum with the right side.','比較坐標之和與方程右方。'),{lines:[[1,1,c]],points:[[u,y]],hidden:true},[['on','On the line','在直線上'],['off','Off the line','不在直線上']]);
 }
 if(kind===2){
  const x=pick([true,false]),a=x?'x':'y',r=x?'y':'x',pts=x?[[u,-2],[u,2]]:[[-2,u],[2,u]];
  return make([a+' = '+u],x?'V':'H',t('Which way does this line run? Give two points.','直線的方向如何？寫出其上兩點。'),
   t('Which coordinate stays fixed?','哪個坐標不變？'),
   t(`${r} is free. ${pts.map(w=>pair(...w)).join(' and ')} give a ${x?'vertical':'horizontal'} line.`,`${r} 可任取。連接 ${pts.map(w=>pair(...w)).join(' 和 ')} 得${x?'鉛垂':'水平'}線。`),
   t('Give two distinct points with the fixed coordinate.','寫出符合固定坐標的兩個相異點。'),{lines:[x?[1,0,u]:[0,1,u]],points:pts,hidden:true},[['V','Vertical','鉛垂'],['H','Horizontal','水平']]);
 }
 if(kind===3){
  const c=pick([-3,-2,-1,1,2,3]),ans=pair(c,0)+' , '+pair(0,c);
  return make(['x + y = '+c],ans,t('Plot the line on paper. Record two points and check a third.','在紙上畫直線，記下兩點並驗算第三點。'),plot,
   t(`Set y then x to zero to get ${ans}. Join and extend. ${pair(1,c-1)} also sums to ${c}.`,`先令 y 再令 x 為零，得 ${ans}。連線並延長。${pair(1,c-1)} 的坐標和亦為 ${c}。`),
   t('Two correct points, a ruled line and a third check.','兩點正確，用直尺畫線並驗算第三點。'),{lines:[[1,1,c]],points:[[c,0],[0,c]],hidden:true});
 }
 if(kind===4){
  const c=u+v,d=u-v;
  return make(['x + y = '+c,'x − y = '+d],[u,v],t('Plot both lines on paper. Read and check the intersection (x, y).','在紙上畫兩直線，讀出交點 (x, y) 並驗算。'),plot,
   t(`Plot (0, ${c}) and (1, ${c-1}), then (0, ${-d}) and (${d}, 0). At ${pair(u,v)} the sum is ${c} and difference is ${d}.`,`先標 (0, ${c})、(1, ${c-1})，再標 (0, ${-d})、(${d}, 0)。交點 ${pair(u,v)} 的坐標和為 ${c}，差為 ${d}。`),
   t('Draw both lines and verify the common point.','畫兩線，核對公共點。'),{lines:[[1,1,c],[1,-1,d]],points:[[u,v]],hidden:true});
 }
 if(kind===5){
  const c=pick([1,4,5,7,8]),x=c/3,y=2*x,est=pair(Math.round(x),Math.round(y));
  return make(['y = 2x','x + y = '+c],'near',t('Each square is one unit. Choose the nearest whole coordinates of the crossing. Are they exact?','每格一單位。選出交點坐標各自取至最接近整數的結果。這是真確值嗎？'),
   t('Read across first, then up.','先讀橫坐標，再讀縱坐標。'),
   t(`Read about ${est}. Substitution gives 3x = ${c}, so x = ${c}/3 and y = ${2*c}/3. The grid reading is approximate.`,`估讀為 ${est}。代入得 3x = ${c}，故 x = ${c}/3，y = ${2*c}/3。讀數只是近似值。`),
   t('Distinguish an estimate from an exact solution.','區分估計值和準確解。'),{lines:[[-2,1,0],[1,1,c]],points:[[x,y]],positive:true},[['near',est],['swap',pair(Math.round(y),Math.round(x))],['high',pair(Math.round(x)+1,Math.round(y)+1)]]);
 }
 if(kind===6){
  const c=3*u+b;
  return make(['y = x + '+b,'2x + y = '+c],[u,u+b],t('Solve by substitution. Give (x, y) and check.','用代入法求 (x, y) 並驗算。'),both,
   t(`2x + (x + ${b}) = ${c}, so 3x = ${3*u}. Then x = ${u}, y = ${u} + ${b} = ${u+b}. Check 2(${u}) + ${u+b} = ${c}.`,`2x + (x + ${b}) = ${c}，故 3x = ${3*u}，x = ${u}，y = ${u} + ${b} = ${u+b}。驗算 2(${u}) + ${u+b} = ${c}。`),
   t('Replace y, solve, recover y and check.','代入消去 y，求解後代回並驗算。'),{work:['3x = '+3*u,'y = '+(u+b)]});
 }
 if(kind===7){
  const c=u+v,d=3*u+2*v;
  return make(['x + y = '+c,'3x + 2y = '+d],[u,v],t('Solve by elimination. Give (x, y) and check.','用消元法求 (x, y) 並驗算。'),both,
   t(`Double the first equation. Subtract it from the second. x = ${d} − (${2*c}) = ${u}, y = ${c} − (${u}) = ${v}. Check 3(${u}) + 2(${v}) = ${d}.`,`第一式乘 2。第二式減去所得的式子，得 x = ${d} − (${2*c}) = ${u}，y = ${c} − (${u}) = ${v}。驗算 3(${u}) + 2(${v}) = ${d}。`),
   t('Scale every term, subtract and recover y.','各項同乘，兩式相減後代回求 y。'),{work:['2x + 2y = '+2*c,'x = '+u]});
 }
 if(kind===8){
  const a=pick([0,1,2]),d=2*p+(a===2?0:1);
  return make(['x + y = '+p,`2x + ${a===1?3:2}y = ${d}`],['none','one','many'][a],
   t('Eliminate x. State how many solutions there are and why.','消去 x，指出解的數目並解釋原因。'),
   t('Subtract twice the first equation from the second.','從第二式減去第一式的兩倍。'),
   [t('0 = 1 is impossible. The equations have no solutions.','0 = 1 不成立。這組方程沒有解。'),t(`y = 1 fixes x = ${p-1}. There is one solution.`,`y = 1，故 x = ${p-1}。這組方程只有一個解。`),t('0 = 0. The second equation repeats the first. The equations have infinitely many solutions.','0 = 0。第二式是第一式的兩倍。這組方程有無限多個解。')][a],
   t('Show the reduced equation and interpret it.','寫出消元後的等式並說明意義。'),{work:['− (2x + 2y = '+2*p+')',['0 = 1','y = 1','0 = 0'][a]]},[['none','None','沒有解'],['one','One','只有一個解'],['many','Infinitely many','無限多個解']]);
 }
 if(kind===9){
  const c=2*p+b,d=p+3*b,ans=`2x + y = ${c}, x + 3y = ${d}`;
  return make([`2A + B   $${c}`,`A + 3B   $${d}`],ans,t('A and B are notebook types with fixed prices. Define two unknowns and model both bills. No need to solve.','A、B 是兩款定價筆記簿。設兩個未知數，按兩張單據列方程，毋須求解。'),model,
   t(`Let x and y be the prices in dollars per A and B respectively. Multiply each price by its quantity. ${ans}.`,`設每本 A、B 的售價分別為 x 元、y 元。單價乘以數量，得 ${ans}。`),
   t('Define both prices and match both totals. Accept equivalent models.','定義兩個單價，兩總額正確。接受等價方程。'));
 }
 if(kind===10){
  const n=2*p+b,ans=`x + y = ${n}, x − y = ${b}`;
  return make([`A + B   ${n}`],ans,t(`Two boxes hold ${n} cards altogether. A holds ${b} more than B. Define variables and write both equations.`,`兩盒共有 ${n} 張卡。A 盒比 B 盒多 ${b} 張。設未知數並列出兩條方程。`),model,
   t(`Let x and y count cards in A and B respectively. A is larger, so subtract B from A. ${ans}.`,`設 A、B 盒分別有 x、y 張卡。A 較多，故用 A 減 B。${ans}。`),
   t('Define counts, give the total and the signed difference.','定義數量，列出總和與正確方向的差。'));
 }
 const n=p+b,h=kind===12?pick([0,1]):0,c=5*n+3*p+h;
 const story=t(`${n} tickets cost $${c}. Adult tickets cost $8 and child tickets $5.`,`${n} 張票共 ${c} 元。成人票每張 8 元，兒童票每張 5 元。`);
 const given=[`$8 × x    $5 × y`,`x + y = ${n}`];
 if(kind===11)return make(given,[p,b],t(story.en+' Find (adult count, child count). Check both totals.',story.zh+' 求（成人票數，兒童票數），並核對兩個總數。'),valid,
  t(`x + y = ${n}, 8x + 5y = ${c}. Subtract five times the first. 3x = ${3*p}. ${p} adult and ${b} child tickets give ${n} tickets and $${8*p} + $${5*b} = $${c}.`,`x + y = ${n}，8x + 5y = ${c}。第二式減去第一式的五倍得 3x = ${3*p}。成人票 ${p} 張、兒童票 ${b} 張，共 ${n} 張，票價 ${8*p} + ${5*b} = ${c} 元。`),
  t('Model, eliminate and check both counts and cost.','列式、消元，核對票數和總額。'),{work:['3x = '+3*p]});
 return make(given,h?'no':'yes',t(story.en+' Could this record be correct? Explain.',story.zh+' 這項紀錄可能正確嗎？試解釋。'),valid,
  t(`x + y = ${n}, 8x + 5y = ${c}. Subtract 5 times the first. 3x = ${3*p+h}. `+(h?'A fractional adult count is impossible.':`${p} adult and ${b} child tickets fit both totals.`),`x + y = ${n}，8x + 5y = ${c}。第二式減去第一式的五倍得 3x = ${3*p+h}。`+(h?'成人票數不是整數，故不可能。':`成人票 ${p} 張、兒童票 ${b} 張，符合兩個總數。`)),
  t('Test the whole-number requirement.','檢查票數是否為整數。'),{work:['3x = '+(3*p+h)]},[['yes','Possible','可能'],['no','Impossible','不可能']]);
}

export function generateSimultaneous(id,seed,version=1){
 const i=simultaneousFamilies.findIndex(f=>f.id===id),f=simultaneousFamilies[i];
 if(!f||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Simultaneous question version unavailable.');
 const rand=seededRandom(id+':'+seed),q=seProblem(i+1,v=>v[Math.floor(rand()*v.length)]);
 if(q.options)for(let j=q.options.length-1;j>0;j--){
  const k=Math.floor(rand()*(j+1));
  [q.options[j],q.options[k]]=[q.options[k],q.options[j]];
 }
 const contract={type:f.contract};
 if(f.contract==='ordered-pair') contract.point=q.answer.slice(1,-1).split(',').map(Number);
 else if(f.contract!=='manual')contract.answer=q.answer;
 return {id,seed,version,objective:f.objective,classification:f.classification,resourceState:'author-draft',contract,
  manualReason:true,marks:f.contract==='choice'?2:3,lines:5,math:'',diagram:{type:'simultaneous-grid'},exposureKey:id+':'+q.model.given+':'+q.prompt.en,...q};
}
export function simultaneousFeedback(q,input){
 if(q.diagram?.type!=='simultaneous-grid')return null;
 return q.hint;
}
