import {Q,scalar} from './exact.mjs';
const apText=(en,zh)=>({en,zh});
export const estimationFamilies=[
 ['AP01','Distinguish exact and approximate reports','分辨準確值與近似值','JS-3-1','choice'],
 ['AP02','Round to decimal places','取至指定位數的小數','JS-3-1','number'],
 ['AP03','Round to significant figures','取至指定位數的有效數字','JS-3-1','number'],
 ['AP04','Round to a stated place','取至指定的位','JS-3-1','number'],
 ['AP05','Compare rounding strategies','比較捨入策略','JS-3-2','number'],
 ['AP06','Calculate a prescribed estimate','按指定策略估算','JS-3-2','number'],
 ['AP07','Choose rounding for a context','按情境取整','JS-3-3','number'],
 ['AP08','Design and review an estimate (optional)','設計及檢視估算（選修增潤）','JS-3-4','manual'],
 ['AP09','Compare two reports of a length','比較兩個長度近似值','JS-3-1','number'],
 ['AP10','Decide whether an estimate settles a budget','用估算判斷預算是否足夠','JS-3-3','choice']
].map(([id,en,zh,objective,contract])=>({id,title:apText(en,zh),objective,contract,topic:'js-3',version:['AP01','AP02'].includes(id)?2:1,state:'implemented-author-draft',optional:id==='AP08',source:'EDB JS 2017; explanatory notes 2020, Unit 3; independent review pending'}));
export const estimationCoreFamilies=estimationFamilies.filter(f=>!f.optional);
function estimationRandom(seed){let s=2166136261;for(const c of seed)s=Math.imul(s^c.charCodeAt(0),16777619);return()=>{s+=0x6d2b79f5;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
export function estimationDecimal(n,places){if(!Number.isSafeInteger(n)||n<0||!Number.isInteger(places)||places<0||places>8)throw Error('Invalid bounded decimal.');if(!places)return String(n);const s=String(n).padStart(places+1,'0');return s.slice(0,-places)+'.'+s.slice(-places);}
// Work in integer ticks; no binary floating-point rounding is used.
export function estimationRound(n,step,mode='nearest'){
 if(!Number.isSafeInteger(n)||n<0||!Number.isSafeInteger(step)||step<=0||!['nearest','up','down'].includes(mode))throw Error('Invalid rounding domain.');
 const a=BigInt(n),b=BigInt(step),whole=a/b,remainder=a%b;
 return Number((whole+((mode==='up'&&remainder>0n)||(mode==='nearest'&&remainder*2n>=b)?1n:0n))*b);
}
export function estimationSignificant(n,scale,figures){
 if(!Number.isSafeInteger(n)||n<=0||n>999999999||!Number.isInteger(scale)||scale<4||scale>8||!Number.isInteger(figures)||figures<2||figures>4)throw Error('Invalid significant-figure domain.');
 const step=10**Math.max(0,String(n).length-figures);
 const rounded=estimationRound(n,step),places=Math.max(0,scale+figures-String(rounded).length);
 const shownPlaces=Math.min(places,scale);
 let answer=estimationDecimal(rounded/10**(scale-shownPlaces),shownPlaces);
 if(places>scale)answer+='0'.repeat(places-scale);
 return {answer,places,step};
}
export function estimationExposureKey(id,m){const semantic=id==='AP01'?{kind:m.kind,report:m.report}:id==='AP08'?{kind:m.kind,scenario:m.scenario}:m;return id+':'+JSON.stringify(semantic);}
export function generateEstimation(id,seed,version){
 const f=estimationFamilies.find(f=>f.id===id);if(!f)throw Error('Unknown estimation family.');
 version??=f.version;
 if(version!==1&&version!==f.version)throw Error('This estimation question version is unavailable.');
 if(typeof seed!=='string'||seed.length>80)throw Error('Invalid seed.');
 const rnd=estimationRandom(id+':'+seed),int=(a,b)=>Math.floor(rnd()*(b-a+1))+a,pick=a=>a[int(0,a.length-1)],shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=int(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;};
 const q={id,seed,version,objective:f.objective,marks:id==='AP08'?4:3,lines:6,resourceState:'author-draft',manualReason:true};let value,places;
 if(id==='AP09'||id==='AP10'){
  const task=id==='AP09'?estimationPlanQuestion(int,pick):estimationShoppingQuestion(int,pick,shuffle);
  return {...q,...task,exposureKey:estimationExposureKey(id,task.model)};
 }
 if(id==='AP01'){
  const report=pick(['count','defined','measured','rounded']),n=int(12,98);q.model={kind:'report',report,n};q.math='';q.answer=['count','defined'].includes(report)?'exact':'approximate';
  const counted=version===1
   ?apText(`Every attendee was counted once, with no omissions or duplicates. The exact tally is ${n}.`,`每名出席者均點算一次，沒有遺漏或重複，準確點算結果為 ${n} 人。`)
   :apText(`At the event, every attendee was counted once. Nobody was missed or counted twice. The tally was ${n} people.`,`活動中逐一點算所有出席者，沒有遺漏或重複，點算結果為 ${n} 人。`);
  const scenario={count:counted,defined:apText('By the definition of the units, 1 metre equals 100 centimetres.','按照單位的定義，1 米等於 100 厘米。'),measured:apText(`A ruler measurement is reported as ${n}.0 cm to the nearest tenth of a centimetre.`,`用尺量得的長度報作 ${n}.0 厘米，已取至最接近的十分之一厘米。`),rounded:apText(`An exact tally was rounded to the nearest ten and reported as about ${n*10} people.`,`把準確點算結果取至最接近的十位，報作「大約 ${n*10} 人」。`)}[report];
  q.prompt=apText(`${scenario.en} Is the report stated to be exact or approximate? Explain why.`,`${scenario.zh} 這份報告所述的是準確值還是近似值？請說明理由。`);
  q.options=shuffle([{id:'exact',label:apText('Exact','準確值')},{id:'approximate',label:apText('Approximate','近似值')}]);q.hint=apText('Read how the number was obtained and reported. A decimal is not automatically approximate; an integer is not automatically exact.','留意數值如何得出及報告。小數未必是近似值，整數也未必是準確值。');
  q.solution=q.answer==='exact'?apText('The given complete tally or unit definition is exact under the stated assumptions. Its notation alone is not the deciding factor.','題設明言完整點算或按定義換算，因此在所列假設下是準確值；不能只憑記法判斷。'):apText('The report deliberately gives a rounded measurement or tally. It does not retain the full underlying value.','報告已把量度或點算結果取近似值，沒有保留原來數值的全部資料。');
 }else if(id==='AP02'){
  const n=pick([int(0,999999),123450,999950,120000,5,50,500]),scale=4,dp=int(0,3),step=10**(scale-dp),rounded=estimationRound(n,step);places=dp;value=estimationDecimal(rounded/step,dp);q.model={kind:'decimal-places',n,scale,dp};q.math=estimationDecimal(n,scale);
  q.prompt=apText(`Round the displayed exact decimal to ${dp} decimal places. For these nonnegative values, a halfway value rounds upwards. Write all ${dp} digits after the decimal point (none if ${dp}=0).`,`把所示準確小數以四捨五入法取至 ${dp} 位小數。本組非負數恰在中點時向上取。須保留小數點後 ${dp} 位（${dp}=0 時不寫小數點）。`);
  q.hint=apText('Keep the requested decimal places, inspect the next digit, and round once from the original value. Keep required trailing zeros.','保留指定位數的小數，查看下一位，直接由原值捨入一次；保留所需末尾零。');
  q.solution=apText(`${q.math} ≈ ${value} to ${dp} decimal places. The result reports a precision; extra or missing decimal places change that report.`,`${q.math} ≈ ${value}（${dp} 位小數）。答案亦表達所需準確程度，多寫或少寫小數位都會改變報告方式。`);
  if(version===2){
   const precision=dp===1?'1 decimal place':dp+' decimal places';
   const format=dp===0?'Give a whole number.':dp===1?'Write one digit after the decimal point.':`Write ${dp} digits after the decimal point.`;
   const chineseFormat=dp===0?'答案寫成整數。':`答案須保留小數點後 ${dp} 位。`;
   q.prompt=apText(`Round the displayed number to ${precision}. Round halfway values upwards. ${format}`,`把所示數值以四捨五入法取至 ${dp} 位小數，中點向上取。${chineseFormat}`);
   const sign=rounded===n?'=':'≈';
   q.solution=apText(`${q.math} ${sign} ${value} to ${precision}. ${format}`,`${q.math} ${sign} ${value}（${dp} 位小數）。${chineseFormat}`);
  }
 }else if(id==='AP03'){
  const n=pick([int(1000,99999),45000,99995,10005]),scale=pick([5,6,7]),figures=pick([2,3,4]),out=estimationSignificant(n,scale,figures);places=out.places;value=out.answer;q.model={kind:'significant',n,scale,figures};q.math=estimationDecimal(n,scale);
  q.prompt=apText(`Round the displayed positive decimal to ${figures} significant figures using nearest rounding, halfway upwards. Write a decimal with its required trailing zeros; do not use a fraction or scientific notation.`,`把所示正小數以四捨五入法取至 ${figures} 位有效數字，中點向上取。請用小數並保留所需末尾零，不用分數或科學記數法。`);
  q.hint=apText('Start counting at the first nonzero digit. Leading zeros locate the decimal; zeros after the first nonzero digit can be significant. Recheck the place after a carry.','由第一個非零數字開始數。前導零只表示位值；第一個非零數字後的零可以是有效數字。進位後須重新檢查位值。');
  q.solution=apText(`${q.math} ≈ ${value} to ${figures} significant figures. Leading zeros do not count. The displayed trailing zeros retain the requested precision.`,`${q.math} ≈ ${value}（${figures} 位有效數字）。前導零不計算，所寫末尾零保留指定的準確程度。`);
 }else if(id==='AP04'){
  const n=int(0,99999),step=pick([10,100,1000]);q.model={kind:'place',n,step};q.math=String(n);value=String(estimationRound(n,step));
  q.prompt=apText(`Round this whole number to the nearest ${step}, halfway upwards.`,`把這個整數以四捨五入法取至最接近的 ${step}，中點向上取。`);
  q.hint=apText('Locate the two neighbouring multiples of the stated place. Compare distances and keep the nearer one; a halfway value uses the higher one.','找出該位值兩個相鄰倍數，比較距離，取較接近的一個；恰在中點則取較大者。');
  q.solution=apText(`${n} ≈ ${value} to the nearest ${step}. This is rounding to a place, not counting significant figures.`,`${n} ≈ ${value}（取至最接近的 ${step}）。這是取至指定的位，並非數有效數字。`);
 }else if(id==='AP05'){
  const n=int(0,9999),step=pick([10,100]),mode=pick(['nearest','up','down']);q.model={kind:'strategy',n,step,mode};q.math=String(n);value=String(estimationRound(n,step,mode));
  const word={nearest:apText('round to nearest, halfway upwards','捨入至最接近的倍數，中點向上取'),up:apText('round up','上捨入'),down:apText('round down','下捨入')}[mode];
  q.prompt=apText(`Apply this strategy to a multiple of ${step}: ${word.en}. An exact multiple stays unchanged.`,`以 ${step} 的倍數作${word.zh}。原值若已是該倍數，則保持不變。`);
  q.hint=apText('Rounding up gives the least allowed multiple not below the value; rounding down gives the greatest allowed multiple not above it. Nearest can go either way.','上捨入取不小於原值的最小指定倍數，下捨入取不大於原值的最大指定倍數；捨入則可能向上或向下。');
  q.solution=apText(`The requested ${word.en} result is ${value}. Nearby multiples are ${Math.floor(n/step)*step} and ${Math.ceil(n/step)*step}; an exact multiple need not move.`,`${word.zh}的結果為 ${value}；兩邊倍數為 ${Math.floor(n/step)*step} 及 ${Math.ceil(n/step)*step}。若原值已是倍數，便不移動。`);
  q.diagram={type:'estimation-model',kind:'line',n,step};
 }else if(id==='AP06'){
  const a=int(11,99),b=int(11,99),op=pick(['add','multiply','divide']),ar=estimationRound(a,10),br=estimationRound(b,10);q.model={kind:'prescribed',a,b,op};q.math=`${a} ${op==='add'?'+':op==='multiply'?'×':'÷'} ${b}`;value=String(op==='add'?new Q(ar+br):op==='multiply'?new Q(ar*br):new Q(ar,br));
  q.prompt=apText('Use exactly this estimation strategy: round EACH input to the nearest ten, halfway upwards; then apply the displayed operation to the rounded inputs. Enter the exact value of that estimate, as a number or fraction, without units. Do not round the final result again. Explain your replacements.','只用指定估算策略：先把每個原數取至最接近的十位，中點向上取，再以捨入後兩數作所示運算。輸入這個估算結果的準確數值或分數，不加單位，不把最終結果再捨入，並說明替代的數值。');
  q.hint=apText('An estimate follows the stated replacements; it is not the exact calculation rounded at the end. The positive divisor cannot round to zero here.','按所列規則替代原數，不是先精確運算再把答案捨入。本題的正除數不會被捨入為零。');
  q.solution=apText(`Replace ${a} by ${ar} and ${b} by ${br}. The prescribed estimate is ${value}. Other strategies can give other estimates; this check only verifies this specified procedure.`,`以 ${ar} 代替 ${a}、以 ${br} 代替 ${b}，指定估算結果為 ${value}。其他策略可能有其他估算值；本自動檢查只核對題設步驟。`);
 }else if(id==='AP07'){
  const mode=pick(['capacity','budget']),capacity=pick([24,30,40,50]),people=int(1,300),price=int(8,60),budget=int(0,500);q.model=mode==='capacity'?{kind:'context',mode,people,capacity}:{kind:'context',mode,budget,price};q.math=mode==='capacity'?`${people} ÷ ${capacity}`:`${budget} ÷ ${price}`;value=String(mode==='capacity'?Math.ceil(people/capacity):Math.floor(budget/price));
  q.prompt=mode==='capacity'?apText(`There are exactly ${people} passengers. Each bus holds at most ${capacity}; every passenger needs a seat. Find the minimum whole number of buses. Explain why the rounding direction fits the requirement.`,`確有 ${people} 名乘客，每輛巴士最多載 ${capacity} 人，每人均須有座位。求最少整數輛巴士，並解釋為何這樣取整。`):apText(`A fictional ticket costs exactly HK$${price}. With HK$${budget} and no other fees, find the maximum whole number of tickets affordable without exceeding the budget. Explain the rounding direction.`,`假設每張票準確售 HK$${price}，預算 HK$${budget}，沒有其他費用。求不超過預算最多可買多少整數張票，並解釋取整方向。`);
  q.hint=apText('Enough seats require rounding a non-integer quotient up; affordable complete tickets require rounding it down. If the quotient is already an integer, keep it.','座位足夠時非整數商須向上取整；只買付得起的整數張票時須向下取整；商若已是整數則不變。');
  q.solution=mode==='capacity'?apText(`${value} buses provide ${Number(value)*capacity} seats; one fewer would fail the ${people}-seat requirement. This is a minimum sufficient whole count.`,`${value} 輛提供 ${Number(value)*capacity} 個座位，少一輛便不能滿足 ${people} 人的需求。這是足夠的最少整數數目。`):apText(`${value} tickets cost HK$${Number(value)*price}; one more would cost HK$${(Number(value)+1)*price}, beyond HK$${budget}. This is a maximum affordable whole count.`,`${value} 張共售 HK$${Number(value)*price}，多一張便要 HK$${(Number(value)+1)*price}，超過 HK$${budget}。這是付得起的最多整數張數。`);
 }else{
  const scenario=pick(['supplies','crowd','travel']),n=int(12,40);q.model={kind:'investigation',scenario,n};q.answer='A proposed strategy with assumptions, an estimate and a reasonableness check.';q.math=scenario==='supplies'?`${n}; 27–33`:scenario==='crowd'?`${n}; 18–24`:`${n}; 20–30`;
  const context=scenario==='supplies'?apText(`A school event needs one drink per learner. There are ${n} classes, with roughly 27–33 learners in each. Counts are provisional.`,`學校活動每名學生需一份飲品，共 ${n} 班，每班約 27–33 人，人數尚未確定。`):scenario==='crowd'?apText(`A crowd occupies about ${n} rows, with roughly 18–24 people per row. Row lengths and gaps vary.`,`一群人約佔 ${n} 行，每行大約 18–24 人，各行長度及空隙不一。`):apText(`A trip is approximately ${n} km, with an expected moving speed around 20–30 km/h. There may also be stops.`,`路程約 ${n} 公里，預期行駛速率約 20–30 公里／小時，中途也可能停留。`);
  q.prompt=apText(`Optional enrichment (JS-3-4), entirely manually reviewed. ${context.en} Propose a useful estimate for the decision, choose your own justified precision/strategy, state assumptions and check reasonableness. Give an alternative or range and a limitation. Put a short proposal in the answer and details in the reason. Several responses can be valid.`,`選修增潤（JS-3-4），全題人工評閱。${context.zh} 請按決策需要提出估算，自選並解釋合適的準確程度及策略，列出假設、檢查合理性，並給另一估算或範圍及一項限制。答案欄寫簡短建議，理由欄詳述。可有多個合理答案。`);
  q.hint=apText('Decide what the estimate is for before choosing precision. A planning allowance, a central estimate and a rough range answer different needs; state which you chose.','先決定估算用途，再選準確程度。留有餘量的計劃數、中央估計及粗略範圍服務不同需要，須說清所選方法。');
  q.solution=scenario==='supplies'?apText(`One possible plan is about ${n*33} drinks if using 33 per class as a provisional high planning figure. A central estimate is about ${n*30}; a rough model range is ${n*27}–${n*33}. The figures are not guaranteed attendance bounds, so confirm counts and consider spare supplies. Other justified plans are valid.`,`一種計劃是每班暫按較高的 33 人準備，約需 ${n*33} 份；中央估計約 ${n*30} 份，粗略模型範圍為 ${n*27}–${n*33}。這不是實際出席人數的保證界限，仍須確認人數及考慮備用份數；接受其他有理由的計劃。`):scenario==='crowd'?apText(`One central model uses 21 per row: about ${n*21} people. Using the provisional figures gives roughly ${n*18}–${n*24}. Check row variation and empty spaces; neither the range nor the central value is a certified count. Accept other justified sampling/rounding strategies.`,`可暫按每行 21 人估約 ${n*21} 人；依暫定數據的粗略範圍為 ${n*18}–${n*24}。須檢視行列差異及空隙；此範圍和中央值都不是經核實的點算。接受其他合理抽樣或捨入方法。`):apText(`Using 25 km/h gives about ${new Q(n,25)} h moving time. Using 20–30 km/h gives roughly ${new Q(n,30)}–${new Q(n,20)} h before stops. Route uncertainty and stops can change the total; add and justify any allowance rather than calling it exact. Accept other useful justified precision choices.`,`暫用每小時 25 公里，行駛時間約 ${new Q(n,25)} 小時；按每小時 20–30 公里，未計停留約 ${new Q(n,30)}–${new Q(n,20)} 小時。路線及停留會改變總時間；額外時間須有理由，不能當作準確值。接受其他適用且有解釋的準確程度。`);
  q.contract={type:'manual'};q.optional=true;
 }
 if(!q.contract){if(q.options)q.contract={type:'choice',answer:q.answer};else {q.answer=String(value);q.contract={type:'number',answer:q.answer,form:'number-literal',...(places!==undefined?{decimalPlaces:places}:{})};}}
 q.reasonRubric=id==='AP08'?apText('Review the decision, assumptions, strategy, precision, plausible alternatives/range and limitations. Evaluate the whole proposal manually; the worked example is not a unique answer.','人工檢視決策需要、假設、策略、準確程度、其他合理估算／範圍及限制；示例並非唯一答案。'):apText('Review the interpretation of precision, rounding direction, replacement steps and contextual meaning as appropriate. Automatic value/choice checking does not verify the written explanation.','按題意檢視準確程度、捨入方向、替代步驟及情境意思；自動核對數值或選項不會核實書面解釋。');
 q.exposureKey=estimationExposureKey(id,q.model);return q;
}
function estimationPlanQuestion(int,pick){
 const n=pick([int(10001,989999),99950,480200,340000,124950]);
 const scale=4,figures=pick([3,4]),source=estimationDecimal(n,scale);
 const coarse=estimationSignificant(n,scale,figures-1),fine=estimationSignificant(n,scale,figures);
 function distance(report){
  const [whole,decimal='']=report.split('.');
  const ticks=Math.abs(n-Number(whole+decimal.padEnd(scale,'0')));
  return estimationDecimal(ticks,scale).replace(/0+$/,'').replace(/\.$/,'');
 }
 const coarseGap=distance(coarse.answer),fineGap=distance(fine.answer);
 const comparison=fineGap===coarseGap
  ?apText('Both reports are equally close.','兩個近似值與原值的距離相同。')
  :apText('The finer report is closer.','位數較多的近似值較接近原值。');
 return {
  model:{kind:'plan-length',n,scale,figures},math:'',answer:fine.answer,
  contract:{type:'number',form:'number-literal',answer:fine.answer,decimalPlaces:fine.places},
  prompt:apText(
   `A school plan specifies a path of ${source} m. The notice gives ${coarse.answer} m to ${figures-1} significant figures. Give the plan length to ${figures} significant figures, in metres. Explain how far each report is from the plan length.`,
   `校園平面圖標明一段小徑長 ${source} 米。告示把長度寫成 ${coarse.answer} 米（${figures-1} 位有效數字）。把圖上的長度取至 ${figures} 位有效數字，以米為單位。說明兩個近似值各與圖上的長度相差多少。`),
  hint:apText('Round directly from the plan length. Count from its first nonzero digit and keep the zeros needed to show the requested precision. Compare each report with the same original value.','由圖上的長度直接取近似值。從第一個非零數字起數，保留表示所需準確程度的零，再分別將兩個近似值與同一原值相比。'),
  solution:apText(
   `To ${figures} significant figures the length is ${fine.answer} m. Its distance from ${source} m is ${fineGap} m. For ${coarse.answer} m the distance is ${coarseGap} m. ${comparison.en}`,
   `取至 ${figures} 位有效數字得 ${fine.answer} 米，與 ${source} 米相差 ${fineGap} 米。原告示的 ${coarse.answer} 米則相差 ${coarseGap} 米。${comparison.zh}`),
  reasonRubric:apText('Check both differences in metres and the comparison. Accept equal distances when the reports have the same numerical value.','檢查兩個相差的數值、單位和比較結果。兩個近似值數值相同時，應接納相差相同的答案。')
 };
}
export function estimationReceiptTotals(prices){
 const down=prices.map(cents=>Math.floor(cents/100));
 const up=prices.map(cents=>Math.ceil(cents/100));
 return {down,up,lower:down[0]+down[1],upper:up[0]+up[1],total:prices[0]+prices[1]};
}
function estimationShoppingQuestion(int,pick,shuffle){
 const mode=pick(['within','over','undecided','exact']);
 const prices=[int(5,29)*100,int(5,29)*100].map(whole=>{
  if(mode==='exact')return whole;
  const cents=int(1,99);
  return whole+(mode==='undecided'?cents:pick([0,cents]));
 });
 const {lower,upper,total}=estimationReceiptTotals(prices);
 let budget=upper;
 if(mode==='within')budget+=int(0,2);
 if(mode==='over')budget=lower-int(1,3);
 if(mode==='undecided')budget=lower+1;
 const answer=upper<=budget?'within':lower>budget?'over':'undecided';
 const results={
  within:apText(`Even HK$${upper} fits the HK$${budget} budget.`,`即使按較高的 ${upper} 港元計算，${budget} 港元的預算也足夠。`),
  over:apText(`Even HK$${lower} exceeds HK$${budget}.`,`即使按較低的 ${lower} 港元計算，也已超出 ${budget} 港元的預算。`),
  undecided:apText(`HK$${budget} lies between the estimates. The exact total is HK$${estimationDecimal(total,2)}, so the budget ${total<=budget*100?'is enough':'is too small'}.`,`${budget} 港元介乎兩個估算之間。按原價計算共 ${estimationDecimal(total,2)} 港元，所以預算${total<=budget*100?'足夠':'不足'}。`)
 };
 return {
  model:{kind:'shopping',prices,budget},math:'',diagram:{type:'estimation-receipt',prices},
  answer,contract:{type:'choice',answer},
  prompt:apText(
   `Buy one of each item in the table, with a budget of HK$${budget}. Round each price down and up to whole dollars. What do those two estimated totals alone tell you? Show both sums. If they do not settle it, use the exact prices to decide.`,
   `打算購買表內兩款貨品各一件，預算為 ${budget} 港元。把每項售價分別下捨入和上捨入至整元。單憑這兩個估算總額，可以得出甚麼結論？列出兩條算式。若未能判斷，再用原價計算。`),
  options:shuffle([{id:'within',label:apText('The budget is enough.','預算一定足夠。')},{id:'over',label:apText('The total exceeds the budget.','總額一定超出預算。')},{id:'undecided',label:apText('The estimates leave the decision open.','單憑估算仍未能判斷。')}]),
  hint:apText('Compare the higher estimate with the budget. If needed, try the lower estimate. Spending exactly the budget is allowed.','先比較較高的估算總額與預算，有需要時再比較較低的估算總額。剛好用盡預算也是足夠的。'),
  solution:apText(`Rounding down gives HK$${lower} in total. Rounding up gives HK$${upper}. ${results[answer].en}`,`下捨入的總額為 ${lower} 港元，上捨入的總額為 ${upper} 港元。${results[answer].zh}`),
  reasonRubric:apText('Check the two rounded sums and the comparison with the budget. For an inconclusive estimate, check the exact total and purchase decision.','檢查兩個捨入後的算式及與預算的比較。若估算未能判斷，還要檢查原價總額及購買決定。')
 };
}
export function estimationFeedback(q,input){
 if(!q.id?.startsWith('AP')||q.options||q.contract.type==='manual')return null;let supplied;try{supplied=scalar(input);}catch{return null;}
 if(supplied.eq(scalar(q.answer))&&Number.isInteger(q.contract.decimalPlaces))return apText('The value matches. Report the requested precision, including trailing zeros, as a decimal rather than a fraction.','數值相同，請用小數寫出指定準確程度，保留末尾零，不用分數。');
 if(q.id==='AP06'){const m=q.model,exact=m.op==='add'?new Q(m.a+m.b):m.op==='multiply'?new Q(m.a*m.b):new Q(m.a,m.b);if(supplied.eq(exact)&&!supplied.eq(scalar(q.answer)))return apText('That is the exact calculation on the original inputs. This task asks for the estimate after rounding each input first.','這是以原數準確運算的值；本題要求先把每個原數捨入後再運算的估算值。');}
 return null;
}
