import {slopeProblem} from './slopes.mjs';
import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';

const sdRows=[
 ['Straight-line distance','直線距離'],['Squared distance','距離的平方'],
 ['Midpoint across the axes','跨軸線段的中點'],['Recover an endpoint','反求端點'],
 ['Internal x-coordinate','內分點的橫坐標'],['Internal y-coordinate','內分點的縱坐標'],
 ['Read the internal ratio','求內分比'],['Recover the far endpoint','反求遠端點'],
 ['Beyond B','越過 B'],['Beyond A','越過 A'],['External ratio','求外分比'],['Reverse external division','逆用外分點公式'],
 ['Find a slope','求斜率'],['Vertical or horizontal?','鉛垂還是水平？'],
 ['Parallel paths','平行路線'],['Perpendicular paths','垂直路線'],
 ['Prove a right angle','證明直角'],['Prove a parallelogram','證明平行四邊形']
];
export const sectionFamilies=sdRows.map(([en,zh],i)=>({
 id:'SD'+String(i+1).padStart(2,'0'),topic:'js-26',objective:'JS-26-'+(i<2?5:i<8?6:i<12?10:i<14?7:i<16?8:9),
 classification:i<4||i>=12?'foundation':i<8?'non-foundation':'enrichment',
 contract:[13,16,17].includes(i)?'manual':'number',title:dataText(en,zh),state:'implemented-author-draft',version:1
}));

export function generateSection(id,seed,version=1){
 const f=sectionFamilies.find(f=>f.id===id);
 if(!f||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Coordinate question version unavailable.');
 const kind=sectionFamilies.indexOf(f)+1,t=dataText,rand=seededRandom(id+':'+seed);
 const pick=v=>v[Math.floor(rand()*v.length)],sign=()=>pick([-1,1]);
 if(kind>12){
  const task=slopeProblem(kind,pick),manual=f.contract==='manual';
  return {id,seed,version,objective:f.objective,classification:f.classification,resourceState:'author-draft',
   contract:manual?{type:'manual'}:{type:'number',answer:task.answer,form:'number-literal'},
   manualReason:true,marks:manual?3:2,lines:5,math:'',diagram:{type:'section-figure'},exposureKey:id+':'+JSON.stringify(task.model),...task};
 }
 const external=kind>8,mid=kind===3||kind===4;
 const [m,n]=mid||kind<=2?[1,1]:external?(kind===10?pick([[1,2],[2,3],[1,3]]):pick([[3,1],[3,2],[4,3],[5,2]])):pick([[1,2],[2,1],[3,2],[2,3]]);
 const den=external?m-n:m+n;
 const step=kind===1?pick([[3,4],[4,3],[6,8],[5,12]]):kind===2?pick([[1,2],[2,3],[3,5],[4,5]]):[pick([1,2,3]),pick([1,2,3])];
 const u=step[0]*sign(),v=step[1]*sign(),a=kind===3?-Math.sign(u):pick([-6,-4,-3,-1,0,2,3,5]),b=pick([-6,-4,-2,-1,0,1,3,5]);
 const x=a+(kind<=2?u:den*u),y=b+(kind<=2?v:den*v),p=a+m*u,q=b+m*v;
 const model={kind,a,b,x,y,p,q,m,n};
 const A='A('+a+', '+b+')',B='B('+x+', '+y+')',P=(mid?'M':'P')+'('+p+', '+q+')';
 const ends=A+', '+B+'. ',sq=u*u+v*v;
 let answer,prompt,hint,solution,reasonRubric;
 if(kind<=2){
  answer=kind===1?Math.sqrt(sq):sq;
  prompt=t(ends+(kind===1?'Find AB.':'Find AB². Leave the distance squared.'),ends+(kind===1?'求 AB。':'求 AB²，毋須開方。'));
  hint=t('Use the two perpendicular changes as legs.','以水平和鉛垂變化量的絕對值作兩直角邊長。');
  const calc='AB² = ('+x+' − ('+a+'))² + ('+y+' − ('+b+'))² = ('+u+')² + ('+v+')² = '+sq+'.'+(kind===1?' AB = √'+sq+' = '+answer+'.':'');
  solution=t(calc,calc);
  reasonRubric=t('Show both changes and apply Pythagoras.','寫出兩個坐標的變化量並應用畢氏定理。');
 }else if(mid){
  answer=kind===3?p:y;
  prompt=kind===3?t(ends+'Find the x-coordinate of midpoint M.',ends+'求中點 M 的橫坐標。'):t(A+' and midpoint '+P+'. Find the y-coordinate of B.', '已知 '+A+' 和中點 '+P+'，求 B 的縱坐標。');
  hint=t('The midpoint takes the average on each axis.','中點的每個坐標都是兩端對應坐標的平均數。');
  const calc=kind===3?'x = ('+a+' + ('+x+')) ÷ 2 = '+p+'.':'y = 2 × ('+q+') − ('+b+') = '+y+'.';
  solution=t(calc+' Check '+P+' between '+A+' and '+B+'.',calc+' 可核對 '+P+' 在 '+A+' 和 '+B+' 正中間。');
  reasonRubric=t('Use the average or undo it to recover an endpoint.','列出平均數算式或逆算端點。');
 }else{
  const reverse=kind===8||kind===12,ratio=kind===7||kind===11,axis=kind===6||kind===10||kind===12?1:0;
  const start=[a,b][axis],finish=[x,y][axis],point=[p,q][axis],delta=[u,v][axis],coord=axis?'y':'x';
  answer=ratio?m:reverse?finish:point;
  const given=reverse?A+', '+P+'. ':ends+(ratio?P+'. ':'');
  const mode=external?'P divides AB externally. ':'P divides AB internally. ';
  const modeZh=external?'P 是 AB 的外分點。':'P 是 AB 的內分點。';
  const data='AP : PB = '+(ratio?'k':m)+' : '+n+'. ';
  prompt=t(given+mode+data+(ratio?'Find k.':'Find the '+coord+'-coordinate of '+(reverse?'B.':'P.')),given+modeZh+data+(ratio?'求 k。':'求 '+(reverse?'B':'P')+' 的'+(axis?'縱':'橫')+'坐標。'));
  hint=external?t('Use the signed difference m − n. Which endpoint is nearer to P?','用帶符號的差 m − n。哪一端較接近 P？'):t('From A, travel m of the m + n equal steps.','由 A 起計，在 m + n 等份中走 m 份。');
  const calc=ratio?'k = '+n+' × |'+p+' − ('+a+')| ÷ |'+x+' − ('+p+')| = '+m+'.':
   coord+' step = ('+(reverse?point:finish)+' − ('+start+')) ÷ ('+(reverse?m:den)+') = '+delta+'. '+coord+' = '+start+' + ('+(reverse?den:m)+') × ('+delta+') = '+answer+'.';
  const order=external?(m>n?'A → B → P':'P → A → B'):'A → P → B';
  solution=t(order+'. '+calc+' Check '+P+', '+B+'.',order+'。'+calc.replace(' step',' 方向每份的變化量')+' 核對 '+P+'、'+B+'。');
  reasonRubric=t('Show the order of points and the signed coordinate calculation.','列明各點的次序，寫出帶符號的坐標算式。');
 }
 const value=String(answer);
 return {id,seed,version,objective:f.objective,classification:f.classification,resourceState:'author-draft',contract:{type:'number',answer:value,form:'number-literal'},
 manualReason:true,marks:2,lines:5,math:'',diagram:{type:'section-figure'},model,answer:value,prompt,hint,solution,reasonRubric,exposureKey:id+':'+JSON.stringify(model)};
}
export function sectionFeedback(q,input){
 if(q.diagram?.type!=='section-figure')return null;
 if(q.model.kind===1&&Number(input)===Number(q.answer)**2)return dataText('That is AB². Take its positive square root.','這是 AB²。請取正平方根。');
 return q.hint;
}
