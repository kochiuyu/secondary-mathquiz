import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';

const tgRows=[
 ['Read a sine','讀出正弦'],['Read a cosine','讀出餘弦'],['Change the reference angle','轉換參考角'],['Enlarge a triangle','放大三角形'],
 ['Compare acute angles','比較銳角'],['Use the quotient','運用商的關係'],['Use Pythagoras','運用畢氏定理'],['Complementary tangents','餘角的正切'],
 ['Bisect an equilateral triangle','平分等邊三角形'],['Half a square','正方形的一半'],['Exact tangents','正切的真確值'],['Simplify an exact product','化簡三角比的積'],
 ['Rectangle diagonal','長方形對角線'],['Isosceles altitude','等腰三角形的高'],['Split a trapezium','分割梯形'],['Find an angle','求角度'],
 ['Inclination','傾角'],['Elevation','仰角'],['Depression','俯角'],['Three-figure bearing','三位數方位角'],['Compass bearing','羅盤方位'],['Eastward component','向東的分量']
];
export const trigonometryFamilies=tgRows.map(([en,zh],i)=>({
 id:'TG'+String(i+1).padStart(2,'0'),topic:'js-27',objective:'JS-27-'+Math.min(5,1+Math.floor(i/4)),
 contract:[5,9,10,11,12,20,21].includes(i+1)?'choice':'number',title:dataText(en,zh),
 classification:'foundation',state:'implemented-author-draft',version:1
}));
export const tgDegrees=d=>d*Math.PI/180;
export const tgThree=n=>String(n).padStart(3,'0')+'°';
function tgProblem(kind,pick){
 const t=dataText,model={kind},a=pick([6,7,8,9,10,11,12,13,14,15,16,17,18,19,20]),d=pick([24,28,31,34,38,42,47,51,53,57,61,64,68]);
 const make=(en,zh,result,hint,solution,reasonRubric,unit='')=>{
  const response=Array.isArray(result)?{answer:'match',options:result.map((v,i)=>({id:['match','alt','miss'][i],label:typeof v==='string'?t(v,v):v}))}:{answer:String(result)};
  return {model,prompt:t(en,zh),...response,...(unit?{answerUnit:t(unit,unit)}:{}),hint,solution,reasonRubric};
 };
 const why=t('Name the sides or identity used and show the substitution.','指出所用的邊或恆等式，並列出代入步驟。');
 const sides=t('Locate the right angle first. Name each side from the chosen acute angle.','先找直角，再按指定銳角辨認各邊。');
 if(kind<=8&&kind!==5){
  const [o,b,c]=pick([[3,4,5],[5,12,13],[8,15,17],[7,24,25],[20,21,29],[9,40,41],[12,35,37],[11,60,61]]);
  const [p,q]=pick([true,false])?[o,b]:[b,o];
  const u=p*a,v=q*a,w=c*a;
  const frac=(m,n)=>m+'/'+n;
  if(kind<=4){
   Object.assign(model,{u,v,w});
   const name=['','sin A','cos A','tan B','tan A'][kind],val=[null,frac(p,c),frac(q,c),frac(q,p),frac(p,q)][kind];
   const ratio=['','BC/AB','AC/AB','AC/BC','BC/AC'][kind];
   return make(`ABC is right-angled at C. BC = ${u}, AC = ${v}, AB = ${w}. ${kind===4?'Double all three lengths. ':''}Find ${name} exactly.`,
   `△ABC 中，∠C = 90°，BC = ${u}，AC = ${v}，AB = ${w}。${kind===4?'把三邊長都加倍。':''}求 ${name} 的真確值。`,val,sides,
   t(`${kind===4?'Both factors of 2 cancel. ':''}${name} = ${ratio} = ${val}.`,`${kind===4?'分子分母的公因數 2 可約去。':''}${name} = ${ratio} = ${val}。`),why);
  }
  Object.assign(model,{p,q,c});
  const sin=frac(p,c),cos=frac(q,c),tan=frac(p,q);
  if(kind===6)return make(`For acute A, sin A = ${sin} and cos A = ${cos}. Find tan A.`,`銳角 A 的 sin A = ${sin}，cos A = ${cos}。求 tan A。`,tan,
   t('Divide sine by cosine.','用正弦除以餘弦。'),t(`tan A = (${sin}) ÷ (${cos}) = ${tan}.`,`tan A = (${sin}) ÷ (${cos}) = ${tan}。`),why);
  if(kind===7)return make(`For acute A, sin A = ${sin}. Find cos A exactly.`,`銳角 A 的 sin A = ${sin}。求 cos A 的真確值。`,cos,
   t('Which square root gives a positive cosine?','哪一個平方根使餘弦為正？'),t(`cos A = √(1 − (${sin})²) = ${cos} as A is acute.`,`A 為銳角，故 cos A = √(1 − (${sin})²) = ${cos}。`),why);
  return make(`A is acute and tan A = ${tan}. Find tan(90° − A).`,`A 為銳角，tan A = ${tan}。求 tan(90° − A)。`,frac(q,p),
   t('Look from the other acute angle.','從另一銳角觀察。'),t(`The legs swap roles, so tan B = 1/tan A = ${q}/${p}.`,`兩直角邊的角色互換，故 tan B = 1/tan A = ${q}/${p}。`),why);
 }
 if(kind===5){
  model.d=d;
  return make(`As an angle increases from ${d}° to ${d+10}°, which ratios increase? State the range of each ratio for acute angles.`,`角度由 ${d}° 增至 ${d+10}° 時，哪些三角比增加？寫出銳角各三角比的取值範圍。`,
   ['sin, tan','cos, tan','sin, cos'],t('Keep the hypotenuse fixed.','固定斜邊長。'),
   t('The opposite leg grows and the adjacent leg shrinks. Sine and tangent increase. Cosine decreases. Sine and cosine lie strictly between 0 and 1. Tangent is positive with no upper bound.','對邊變長，鄰邊變短。正弦及正切增加，餘弦減少。正弦與餘弦均大於 0 且小於 1。正切為正且無上限。'),t('Explain all three changes and give all three ranges.','解釋三個變化並寫出三個取值範圍。'));
 }
 if(kind<=12){
  const angle=kind===10?45:pick([30,60]),op=kind===11?'tan':pick(['sin','cos']),short=(angle===30)===(op==='sin');
  const expr=kind===12?`${a} sin 30° cos 30°`:`${a} ${op} ${angle}°`;
  const options=kind===9?[short?'1/2':'√3/2',short?'√3/2':'1/2','√2/2']:kind===10?['√2/2','1/2','1']:kind===11?(angle===30?['√3/3','√3','1']:['√3','√3/3','1']):['√3/4','√3/2','3/4'];
  Object.assign(model,{angle:kind===12?30:angle,expr});
  const rule=kind===10?t('Unit legs give hypotenuse √2.','兩直角邊均長 1，斜邊長 √2。'):t('Halving an equilateral triangle of side 2 gives legs 1 and √3.','把邊長 2 的等邊三角形平分，得直角邊長 1 和 √3。');
  return make(`Choose the exact value of ${expr}. Derive the ratio from a special triangle.`,`選出 ${expr} 的真確值。用特殊三角形推導所用的三角比。`,
   options.map(x=>a+' × '+x),t('Construct the triangle and use Pythagoras.','作出三角形並用畢氏定理。'),
   t(rule.en+' '+expr+' = '+a+' × '+options[0]+'.',rule.zh+expr+' = '+a+' × '+options[0]+'。'),t('Derive the missing side, then substitute the exact ratio or ratios.','推導未知邊長，再代入三角比的真確值。'));
 }
 const deg=tgDegrees(d),tan=Math.tan(deg),b=a+5;
 const calc=(en,zh,formula,value,unit,he,hz)=>{
  const ans=Number(value.toFixed(1));
  return make(en+' Round to 1 decimal place.',zh+'答案取至小數點後一位。',ans,t(he,hz),
   t(he+' '+formula+' ≈ '+ans.toFixed(1)+' '+unit+'.',hz+formula+' ≈ '+ans.toFixed(1)+' '+unit+'。'),
   t('Identify the right triangle, write the ratio and use degree mode. Round only at the end.','找出直角三角形，寫出三角比，用度數模式計算，最後才取近似值。'),unit);
 };
 if(kind===16||kind===17){
  Object.assign(model,{a,b});
  const rect=kind===16;
  return calc(rect?`A rectangle is ${b} cm wide and ${a} cm high. Find the angle between its diagonal and horizontal base.`:`A path rises ${a} m over a horizontal run of ${b} m. Find its inclination to the horizontal.`,
   rect?`長方形闊 ${b} cm，高 ${a} cm。求對角線與水平底邊的夾角。`:`小徑的水平距離為 ${b} m，升高 ${a} m。求小徑與水平線的傾角。`,
   `θ = tan⁻¹(${a}/${b})`,Math.atan(a/b)*180/Math.PI,'°','Divide rise by horizontal run, then use inverse tangent.','升幅除以水平距離，再用反正切。');
 }
 if(kind===20||kind===21){
  const j=pick([0,1,2,3]),angle=pick([10,15,20,25,30,35,40,50,55,60,65,70,75,80]);
  const bearings=[angle,180-angle,180+angle,360-angle],names=['N'+angle+'°E','S'+angle+'°E','S'+angle+'°W','N'+angle+'°W'];
  const source=kind===20?names[j]:tgThree(bearings[j]),labels=kind===20?bearings.map(tgThree):names;
  Object.assign(model,{bearing:bearings[j],source});
  return make(`Convert ${source} to a ${kind===20?'three-figure':'compass'} bearing.`,`把 ${source} 化為${kind===20?'三位數方位角':'羅盤方位'}。`,
   [labels[j],labels[(j+1)%4],labels[(j+3)%4]],t('Measure clockwise from north. South is 180°.','從北順時針量度。南方是 180°。'),
   t(`${names[j]} corresponds to ${['0° + ','180° − ','180° + ','360° − '][j]}${angle}° = ${tgThree(bearings[j])}.`,`${names[j]} 對應 ${['0° + ','180° − ','180° + ','360° − '][j]}${angle}° = ${tgThree(bearings[j])}。`),
   t('Identify the quadrant and show the turn from north.','指出所在方位，列出由北轉過的角度。'));
 }
 Object.assign(model,{a,d});
 switch(kind){
 case 13:return calc(`A rectangle has diagonal ${a} cm making ${d}° with the base. Find its height.`,`長方形對角線長 ${a} cm，與底邊成 ${d}°。求高。`,`h = ${a} sin ${d}°`,a*Math.sin(deg),'cm','The diagonal is the hypotenuse.','對角線是斜邊。');
 case 14:return calc(`An isosceles triangle has base ${2*a} cm and base angles ${d}°. Find its altitude to the base.`,`等腰三角形底長 ${2*a} cm，底角為 ${d}°。求底邊上的高。`,`h = ${a} tan ${d}°`,a*tan,'cm','The altitude bisects the base by symmetry.','由對稱性，高線平分底邊。');
 case 15:return calc(`A right trapezium has parallel sides ${a} and ${2*a} cm. Its sloping side makes ${d}° with the longer base. Find its area.`,`直角梯形的兩條平行邊長 ${a} 和 ${2*a} cm，斜腰與長底成 ${d}°。求面積。`,`A = (${a} + ${2*a}) × ${a} tan ${d}° ÷ 2`,1.5*a*a*tan,'cm²','Drop a perpendicular. The horizontal difference gives the adjacent leg.','作垂線，兩底之差是鄰邊長。');
 case 18:return calc(`On level ground, an observer with eye height 1.5 m sees a tower top at elevation ${d}°. The tower is ${a} m away horizontally. Find its height.`,`在水平地面上，觀察者眼高 1.5 m，望向塔頂的仰角為 ${d}°。塔的水平距離為 ${a} m。求塔高。`,`H = 1.5 + ${a} tan ${d}°`,1.5+a*tan,'m','Add eye height to the rise.','把眼高加到升幅上。');
 case 19:return calc(`From ${a} m above the sea, a buoy is seen at depression ${d}°. Find the horizontal distance.`,`從海面上方 ${a} m 處望向浮標，俯角為 ${d}°。求水平距離。`,`x = ${a} ÷ tan ${d}°`,a/tan,'m','Parallel horizontals give equal alternate angles.','兩水平線平行，內錯角相等。');
 case 22:return calc(`A boat travels ${a} km on bearing ${tgThree(d)}. How far east of its start is it?`,`小船沿方位角 ${tgThree(d)} 航行 ${a} km。它在起點以東多遠？`,`E = ${a} sin ${d}°`,a*Math.sin(deg),'km','The eastward leg is opposite the angle measured from north.','從北量度，向東的分量是對邊。');
 }
}
export function generateTrigonometry(id,seed,version=1){
 const i=trigonometryFamilies.findIndex(f=>f.id===id),f=trigonometryFamilies[i];
 if(!f||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Trigonometry question version unavailable.');
 const rand=seededRandom(id+':'+seed),q=tgProblem(i+1,v=>v[Math.floor(rand()*v.length)]);
 if(q.options)for(let j=q.options.length-1;j>0;j--){
  const k=Math.floor(rand()*(j+1));
  [q.options[j],q.options[k]]=[q.options[k],q.options[j]];
 }
 const contract={type:f.contract};
 if(f.contract!=='manual')contract.answer=q.answer;
 if(f.contract==='number')contract.form='number-literal';
 return {id,seed,version,objective:f.objective,classification:f.classification,resourceState:'author-draft',contract,
  manualReason:true,marks:f.contract==='manual'?3:2,lines:5,math:'',diagram:{type:'trigonometry-figure'},exposureKey:id+':'+JSON.stringify(q.model),...q};
}
export function trigonometryFeedback(q,input){
 if(q.diagram?.type!=='trigonometry-figure')return null;
 if(q.model.kind===1&&Number(input)===q.model.v/q.model.w)return dataText('That is the adjacent leg over the hypotenuse. Look across from A.','這是鄰邊與斜邊的比。找出 A 的對邊。');
 return q.hint;
}
