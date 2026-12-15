import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';

const fcRows=[
 ['Tally a class','點算組頻數'],['Draw a frequency polygon','繪畫頻數多邊形'],['Sketch a frequency curve','繪畫頻數曲線'],['Find a class mark','求組中值'],
 ['Build a cumulative polygon','繪畫累積頻數多邊形'],['Sketch a cumulative curve','繪畫累積頻數曲線'],['Accumulate a polygon','把頻數多邊形轉成累積頻數多邊形'],['Recover a polygon','還原頻數多邊形'],
 ['Read a frequency polygon','解讀頻數多邊形'],['Read a frequency curve','解讀頻數曲線'],['Recover an interval count','求區間頻數'],['Locate a reading','找出數據的位置'],
 ['Lower quartile','下四分位數'],['Median','中位數'],['Upper quartile','上四分位數'],['Percentiles from a curve','從曲線估計百分位數']
];
export const frequencyFamilies=fcRows.map(([en,zh],i)=>({
 id:'FC'+String(i+1).padStart(2,'0'),topic:'js-29',objective:'JS-29-'+(i<8?4:5),classification:'foundation',
 contract:[2,3,5,6,7,8,16].includes(i+1)?'manual':'number',title:dataText(en,zh),state:'implemented-author-draft',version:1
}));
export function fcPoints({base,f},cumulative){
 if(cumulative){
  let total=0;
  return [[base,0],...f.map((v,i)=>[base+10*(i+1),total+=v])];
 }
 return [0,...f,0].map((v,i)=>[base-5+10*i,v]);
}
export function fcCrossing(m,y){
 const pts=fcPoints(m,true),i=pts.findIndex(p=>p[1]>=y);
 if(!i)return m.base;
 const [x0,y0]=pts[i-1],[x1,y1]=pts[i];
 return x0+(x1-x0)*(y-y0)/(y1-y0);
}
export function generateFrequency(id,seed,version=1){
 const i=frequencyFamilies.findIndex(f=>f.id===id),family=frequencyFamilies[i];
 if(!family||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Frequency chart version unavailable.');
 const rand=seededRandom(id+':'+seed),pick=xs=>xs[Math.floor(rand()*xs.length)],kind=i+1,t=dataText;
 const base=pick([10,15,20,25,30,35,40,45,50,55,60,65,70,75,80]);
 const f=pick([[2,4,8,4,2],[3,4,6,4,3],[1,5,8,4,2],[2,5,6,5,2],[2,4,7,5,2],[1,6,6,4,3],[3,4,7,5,1],[2,5,7,4,2]]);
 const cumulative=[5,6,7,11,12,13,14,15,16].includes(kind),curve=[3,6,10,12,16].includes(kind);
 const model={kind,base,f,cumulative,curve},j=pick([1,2,3]),lo=base+j*10,hi=lo+10;
 const raw=f.flatMap((v,k)=>Array.from({length:v},()=>base+10*k+Math.floor(rand()*10)));
 for(let k=raw.length-1;k;k--){const r=Math.floor(rand()*(k+1));[raw[k],raw[r]]=[raw[r],raw[k]];}
 if(kind<=3||kind===5||kind===6)model.raw=raw;
 if([1,4,9,10,11,12].includes(kind))model.j=j;
 const pts=fcPoints(model,cumulative),coords=pts.map(p=>'('+p.join(', ')+')').join(' '),cf=fcPoints(model,true).map(p=>p[1]);
 const q={id,seed,version,objective:family.objective,classification:'foundation',resourceState:'author-draft',contract:{type:family.contract},
  manualReason:true,marks:family.contract==='manual'?3:2,lines:5,math:'',diagram:{type:'frequency-figure'},model,exposureKey:id+':'+JSON.stringify(model)};
 const report=(prompt,hint,solution,reasonRubric)=>({...q,prompt,hint,solution,reasonRubric});
 const num=(answer,prompt,hint,solution,unit='')=>({...report(prompt,hint,solution,
  t('Identify the class or level and show how you read or calculate the result.','指出組別或水平，列出讀圖或計算步驟。')),
  answer:String(answer),contract:{type:'number',form:'number-literal',answer:String(answer)},...(unit?{answerUnit:t(unit,unit)}:{})});
 const source=t(`Plant heights (cm): ${raw.join(', ')}. `,`植物高度（cm）：${raw.join('、')}。`);
 const tally=t('Include the lower boundary and exclude the upper one.','包括下組界，不包括上組界。');
 if(kind===1)return num(f[j],t(source.en+`How many satisfy ${lo} ≤ h < ${hi}?`,source.zh+`有多少株符合 ${lo} ≤ h < ${hi}？`),tally,
  t(`Matching heights: ${raw.filter(v=>v>=lo&&v<hi).join(', ')} cm. Count = ${f[j]}.`,`符合的高度為 ${raw.filter(v=>v>=lo&&v<hi).join('、')} cm，共 ${f[j]} 株。`));
 if(kind===4)model.f=[];
 if(kind===4)return num(lo+5,t(`A class is ${lo} ≤ h < ${hi} cm. Find the class mark for a frequency polygon.`,`組別為 ${lo} ≤ h < ${hi} cm。求繪畫頻數多邊形用的組中值。`),
  t('Use the class mark.','使用組中值。'),t(`Midpoint = (${lo} + ${hi}) ÷ 2 = ${lo+5} cm.`,`組中值 = (${lo} + ${hi}) ÷ 2 = ${lo+5} cm。`),'cm');
 if(kind<=8){
  const name=frequencyFamilies[i].title,convert=kind===7||kind===8;
  const data=convert?t('Use the graph. ','根據所示統計圖。'):source;
  const method=kind===8?t('Subtract consecutive totals and plot at midpoints.','相鄰累積頻數相減，再按組中值標點。'):cumulative?t('Add successive counts and plot at upper boundaries. Start at zero.','逐組累加，在上組界標點。從零開始。'):t('Plot counts at class marks. Add a zero class mark at each end.','在組中值標出頻數，兩端各補一個頻數為零的組中值。');
  const shape=curve?t('Use a smooth line through the points.','以平滑曲線穿過各點。'):t('Join with straight segments.','以直線段連接。');
  return report(t(data.en+`Use five 10 cm classes starting at ${base} cm, lower end included, upper end excluded. ${name.en}. ${shape.en}`,
    data.zh+`由 ${base} cm 起分五組，組距 10 cm，包括下組界而不包括上組界。${name.zh}。${shape.zh}`),method,
   t(`Counts: ${f.join(', ')}. ${method.en} ${coords}. ${shape.en}`,`頻數為 ${f.join('、')}。${method.zh}${coords}。${shape.zh}`),
   t('One mark each for counts, point positions and correct joining. Accept reasonable smooth sketches for curves.','頻數、標點、連線各一分。曲線可接受合理的平滑畫法。'));
 }
 if(kind<=10)return num(f[j],t(`The classes have width 10 cm. Read the marked frequency for ${lo} ≤ h < ${hi} cm.`,`組距為 10 cm。讀出 ${lo} ≤ h < ${hi} cm 一組在標記點的頻數。`),
  t('Read at the class midpoint.','在組中值讀數。'),t(`At ${lo+5} cm the marked point gives ${f[j]} plants.`,`在 ${lo+5} cm 的標記點讀得 ${f[j]} 株。`));
 if(kind===11)return num(f[j],t(`How many plants have heights ${lo} ≤ h < ${hi} cm? In your reason, give the percentage strictly below the upper boundary.`,`有多少株植物的高度符合 ${lo} ≤ h < ${hi} cm？在理由欄寫出嚴格低於上組界的百分比。`),
  t('Take the increase in cumulative frequency.','求累積頻數的增幅。'),t(`Below ${hi} minus below ${lo} gives ${cf[j+1]} − ${cf[j]} = ${f[j]}. At ${hi} cm, ${cf[j+1]}/20 gives ${cf[j+1]*5}%, corresponding to P${cf[j+1]*5}.`,`低於 ${hi} 的株數減去低於 ${lo} 的株數，即 ${cf[j+1]} − ${cf[j]} = ${f[j]}。${hi} cm 對應 ${cf[j+1]}/20，即 ${cf[j+1]*5}%，對應 P${cf[j+1]*5}。`));
 if(kind===12)return num(cf[j]*5,t(`A plant is ${lo} cm tall. What percentage of the 20 plants are strictly shorter? Read the marked point.`,`一株植物高 ${lo} cm。根據標記點，20 株植物中有多少百分比嚴格低於此高度？`),
  t('Read the count first and convert to a percentage.','先讀株數，再化為百分比。'),t(`${cf[j]} are shorter. ${cf[j]} ÷ 20 × 100% = ${cf[j]*5}%.`,`有 ${cf[j]} 株較矮。${cf[j]} ÷ 20 × 100% = ${cf[j]*5}%。`),'%');
 if(kind<=15){
  const y=(kind-12)*5,x=fcCrossing(model,y),name=family.title,k=cf.findIndex(v=>v>=y),x0=base+10*(k-1);
  const work=`${x0} + 10 × (${y} − ${cf[k-1]}) / ${f[k-1]} ≈ ${x.toFixed(1)} cm`;
  return num(Number(x.toFixed(1)),t(`Estimate the ${name.en.toLowerCase()} height from this cumulative polygon of 20 plants. Interpolate along the straight segment to 1 decimal place.`,`用這 20 株植物的累積頻數多邊形估計高度的${name.zh}。沿直線段用內插法求值，取至小數點後一位。`),
   t('Find the target count, then use the fraction of the rise.','先求目標累積頻數，再用升幅所佔的比例。'),
   t(`Use ${y*5}% of 20 = ${y}. Height = ${work}.`,`取 20 的 ${y*5}% 得 ${y}。高度 = ${work}。`),'cm');
 }
 const estimates=[5,10,15,16].map(y=>fcSmoothReading(model,y).toFixed(1)).join(', ');
 return report(t('For 20 plants estimate Q₁, the median, Q₃ and P₈₀ from the cumulative curve. Draw guides and explain why the heights are estimates.','從 20 株植物的累積頻數曲線估計 Q₁、中位數、Q₃ 及 P₈₀。畫輔助線並解釋為何所得為估計值。'),
 t('Start at 25%, 50%, 75% and 80% of the final total.','從總數的 25%、50%、75% 和 80% 開始。'),
 t(`Trace across at 5, 10, 15 and 16, then down. About ${estimates} cm respectively. Grouping hides individual heights.`,`由 5、10、15 和 16 水平讀至曲線，再向下讀數，依次約為 ${estimates} cm。分組後看不到各株的實際高度。`),
 t('One mark each for levels, readings within 1 cm and explanation.','水平正確、讀數誤差不超過 1 cm、解釋合理，各一分。'));
}

// Monotone cubic Hermite interpolation. Slopes are in counts per class.
export function fcSlope(pts,i){
 const l=pts[i][1]-pts[Math.max(0,i-1)][1],r=pts[Math.min(i+1,pts.length-1)][1]-pts[i][1];
 return l*r>0?2*l*r/(l+r):0;
}
export function fcSmoothReading(m,y){
 const pts=fcPoints(m,true),i=pts.findIndex(p=>p[1]>=y)-1;
 if(i<0)return m.base;
 const a=pts[i][1],b=pts[i+1][1],p=fcSlope(pts,i),q=fcSlope(pts,i+1);
 let lo=0,hi=1;
 for(let step=0;step<45;step++){
  const u=(lo+hi)/2,v=1-u;
  const level=a*v*v*v+(3*a+p)*v*v*u+(3*b-q)*v*u*u+b*u*u*u;
  if(level<y)lo=u;else hi=u;
 }
 return pts[i][0]+10*(lo+hi)/2;
}
export function frequencyFeedback(q,input){
 if(q.diagram?.type!=='frequency-figure')return null;
 if(q.model.kind===4&&Number(input)===q.model.base+10*q.model.j)return dataText('That is the lower boundary. Move halfway across the class.','這是下組界。請移到組別的中間。');
 return q.hint;
}
