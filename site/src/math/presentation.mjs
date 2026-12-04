import {scalar} from './exact.mjs';
import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';

export const presentationFamilies=[
  ['PD01',1,'manual','Draw a stem-and-leaf diagram','繪畫幹葉圖'],
  ['PD02',2,'number','Read an ordered observation','從幹葉圖找出指定位置的數值'],
  ['PD03',1,'manual','Construct a histogram to scale','選用合適刻度繪畫直方圖'],
  ['PD04',2,'number','Read a grouped distribution','從直方圖解讀分佈'],
  ['PD05',3,'number','Read rainfall in the warmest month','找出最暖月份的雨量'],
  ['PD06',3,'number','Compare temperatures using two axes','利用雙軸圖比較氣溫'],
  ['PD07',6,'choice','Match a chart to its purpose','按目的選用統計圖'],
  ['PD08',6,'manual','Present the same votes in two ways','用不同的圖表達同一批票數'],
  ['PD09',7,'choice','Check a headline against its bars','用棒形圖查證標題'],
  ['PD10',7,'manual','Correct a misleading picture chart','修正誤導讀者的象形圖'],
  ['PD11',1,'manual','Build a histogram from individual waits','由個別輪候時間繪畫直方圖'],
  ['PD12',3,'choice','Read a bar and a point at the same height','讀取同一高度的棒頂和折線上的點'],
  ['PD13',7,'number','Check what a survey percentage counts','核對調查百分比的計算基準']
].map(([id,objective,contract,en,zh])=>({id,topic:'js-29',objective:`JS-29-${objective}`,contract,
  classification:'foundation',title:dataText(en,zh),state:'implemented-author-draft',version:1}));

export const pdChartNames={
  stem:dataText('Stem-and-leaf diagram','幹葉圖'),hist:dataText('Histogram','直方圖'),
  bar:dataText('Bar chart','棒形圖'),pie:dataText('Pie chart','圓形圖'),line:dataText('Broken line graph','折線圖')
};
export const pdClubs=[dataText('Art','美術'),dataText('Music','音樂'),dataText('Sport','體育')];
export const pdMonths=[dataText('Apr','4月'),dataText('May','5月'),dataText('Jun','6月'),dataText('Jul','7月')];

function pdShuffled(items,pick){
  const pool=[...items],ordered=[];
  while(pool.length)ordered.push(...pool.splice(pick(pool.map((_,i)=>i)),1));
  return ordered;
}

function pdTimes(pick){
  const start=pick([1,2,3,4]),repeat=pick([0,2,5,8]);
  const gap=pick([true,false]),values=[10*start,10*start+repeat,10*start+repeat,10*start+9,
    10*(start+2)+pick([0,1,4]),10*(start+2)+pick([4,6,9]),10*(start+3)+pick([0,5,8])];
  values.push(10*(gap?start+2:start+1)+pick([0,3,7]),10*(start+3)+pick([1,5,9]));
  return {kind:'stem',values:pdShuffled(values,pick)};
}

export function pdStemRows(values){
  const sorted=[...values].sort((a,b)=>a-b),first=Math.floor(sorted[0]/10),last=Math.floor(sorted.at(-1)/10);
  const rows=Array.from({length:last-first+1},(_,i)=>({stem:first+i,leaves:[]}));
  for(const v of sorted)rows[Math.floor(v/10)-first].leaves.push(v%10);
  return rows;
}

function pdStemTask(id,pick){
  const model=pdTimes(pick),rows=pdStemRows(model.values),sorted=[...model.values].sort((a,b)=>a-b);
  const key=`${rows[0].stem} | ${sorted[0]%10}`;
  if(id==='PD01')return {model,answer:'',
    prompt:dataText('On paper, draw a stem-and-leaf diagram of the recorded journey times. Include a title, a key with units and a row for each stem.','在紙上繪畫車程時間的幹葉圖。寫上標題、附單位的圖例，並為每個幹各設一行。'),
    hint:dataText('Use tens as stems. Enter one units digit per journey, including repeats, and order each row.','以十位數字作幹。每次車程的個位數字作一片葉，重複值也要保留，再把各行的葉排序。'),
    solution:dataText(`The worked diagram contains all ${sorted.length} journeys. For example, ${key} represents ${sorted[0]} minutes. Check the leaf count against the source list.`,`答案圖共有 ${sorted.length} 片葉，每片代表一次車程。例如 ${key} 代表 ${sorted[0]} 分鐘。可用原始記錄的項數核對葉的總數。`),
    reasonRubric:dataText('Check the title, units and key, consecutive stems, ordered leaves and every observation including duplicates. Accept any equivalent clearly keyed layout.','核對標題、單位、圖例、連續的幹、依次排列的葉，以及所有記錄和重複值。圖例清楚且表達等價的畫法均可接受。')};
  const rank=pick([2,4,5,6,8]),value=sorted[rank-1],stem=Math.floor(value/10),leaf=value%10,preceding=sorted.filter(n=>Math.floor(n/10)<stem).length;
  return {model:{...model,rank},answer:String(value),answerUnit:dataText('min','分鐘'),
    prompt:dataText(`Count the journeys in increasing order. What time is at position ${rank}?`,`把車程時間由小至大排列，第 ${rank} 項是多少分鐘？`),
    hint:dataText('Count leaves from the lowest stem. Each repeated leaf occupies its own position.','由最小的幹起逐片數葉。重複出現的葉各佔一個位置。'),
    solution:dataText(`${preceding} observations precede stem ${stem}. Position ${rank} is leaf ${rank-preceding} in that row. The entry ${stem} | ${leaf} gives ${value} minutes.`,`幹 ${stem} 之前共有 ${preceding} 項。第 ${rank} 項在該行的第 ${rank-preceding} 片葉。${stem} | ${leaf} 代表 ${value} 分鐘。`),
    reasonRubric:dataText('Count positions and use the key to combine the stem and the leaf.','點算位置，並根據圖例把幹和葉合成數值。')};
}

function pdBins(pick){
  const start=pick([0,10,20]),width=pick([2,5,10]),step=pick([1,2,3]);
  return {kind:'hist',start,width,step,counts:pdShuffled([pick([0,1]),2,3,5],pick).map(n=>n*step)};
}

function pdHistTask(id,pick){
  const model=pdBins(pick),{start,width,step,counts}=model;
  const edge=i=>start+i*width;
  if(id==='PD03')return {model,answer:'',
    prompt:dataText('Draw a histogram on paper for these waiting times. Label both axes, choose a uniform scale and show the class boundaries.','根據輪候時間在紙上繪畫直方圖。標示兩軸，選用均勻刻度，並標出各組的組界。'),
    hint:dataText('Place each bar over its whole interval. The classes have equal widths, so use frequency for the height.','讓每條柱覆蓋整個組別區間。各組組距相等，可用頻數作柱高。'),
    solution:dataText(`Mark the boundaries from ${start} to ${edge(4)} every ${width} minutes. One possible vertical scale increases by ${step} each division. From left to right the heights are ${counts.join(', ')} pupils.`,`橫軸由 ${start} 至 ${edge(4)} 分鐘，每隔 ${width} 分鐘標出組界。縱軸可每格代表 ${step} 人。由左至右各柱的高度為 ${counts.join('、')} 人。`),
    reasonRubric:dataText('Review the title, axis names and units, equally spaced boundaries, frequency scale starting at zero and the height across each full class. A zero-height class keeps its width. Accept other consistent scales.','評閱標題、軸名、單位、等距組界、由零開始的頻數刻度，以及每個組別的柱闊和柱高。頻數為零的組別也須保留組距。其他合理的均勻刻度均可接受。')};
  const modal=pick([true,false]),i=modal?counts.indexOf(Math.max(...counts)):pick([0,1,2]);
  return {model:{...model,modal,index:i},answer:String(modal?edge(i):counts[i]+counts[i+1]),answerUnit:modal?dataText('min','分鐘'):dataText('pupils','人'),
    prompt:modal?dataText('Which interval contains the most pupils? Enter its lower class boundary in minutes.','哪一組的人數最多？輸入該組的下組界（分鐘）。'):
      dataText(`How many pupils waited at least ${edge(i)} minutes but less than ${edge(i+2)} minutes?`,`有多少名學生的輪候時間最少為 ${edge(i)} 分鐘，但少於 ${edge(i+2)} 分鐘？`),
    hint:modal?dataText('The classes have equal widths. Locate the tallest bar and read its left edge.','各組組距相等。找出最高的柱，讀取其左方組界。'):dataText('Follow the two boundaries down to the time axis. Add the heights of the whole bars between them.','在時間軸找出兩個組界，把其間完整的柱所代表的頻數相加。'),
    solution:modal?dataText(`The tallest bar has ${counts[i]} pupils and spans ${edge(i)} ≤ t < ${edge(i+1)}. Its lower boundary is ${edge(i)} minutes.`,`最高一柱有 ${counts[i]} 人，所屬組別是 ${edge(i)} ≤ t < ${edge(i+1)}，下組界為 ${edge(i)} 分鐘。`):
      dataText(`The two classes have ${counts[i]} and ${counts[i+1]} pupils. Their combined frequency is ${counts[i]+counts[i+1]}.`,`兩組分別有 ${counts[i]} 人和 ${counts[i+1]} 人，合計有 ${counts[i]+counts[i+1]} 人。`),
    reasonRubric:dataText('Identify the relevant class boundaries and support the answer with bar heights on the frequency scale.','指出相關組界，並用頻數軸上讀取的柱高支持答案。')};
}

function pdWeather(pick){
  const rainStep=pick([10,20,25]),base=pick([12,14,16]),tempStep=pick([2,3]);
  const rain=pdShuffled([1,2,3,4],pick).map(n=>n*rainStep),temp=pdShuffled([1,2,3,4],pick).map(n=>base+n*tempStep);
  return {kind:'weather',rainStep,base,tempStep,rain,temp};
}

function pdWeatherTask(id,pick){
  const model=pdWeather(pick),{rain,temp}=model;
  const warm=temp.indexOf(Math.max(...temp)),wet=rain.indexOf(Math.max(...rain)),dry=rain.indexOf(Math.min(...rain));
  const m=pdMonths[warm],w=pdMonths[wet],d=pdMonths[dry],diff=Math.abs(temp[wet]-temp[dry]);
  const askRain=id==='PD05';
  return {model,answer:String(askRain?rain[warm]:diff),answerUnit:askRain?dataText('mm','毫米'):dataText('°C','°C'),
    prompt:askRain?dataText('How much rain fell in the month with the highest mean temperature?','平均氣溫最高的月份有多少雨量？'):
      dataText('Find the difference in mean temperature between the wettest month and the driest month. Give the positive difference.','找出雨量最多和最少的兩個月份，求兩者平均氣溫的相差（取正值）。'),
    hint:askRain?dataText('Find the highest point of the temperature line, then read the rainfall bar for the same month using the left axis.','先找出氣溫折線的最高點，再用左軸讀取同月雨量棒的高度。'):dataText('Compare bar heights to identify the months. Read their temperatures from the line using the right axis.','先比較各棒的高度以找出月份，再用右軸讀取折線上相應的氣溫。'),
    solution:askRain?dataText(`The line peaks in ${m.en} at ${temp[warm]} °C on the right axis. Its bar reaches ${rain[warm]} mm on the left axis.`,`右軸顯示折線在${m.zh}達最高點 ${temp[warm]} °C。從左軸讀取該月棒高，雨量為 ${rain[warm]} 毫米。`):
      dataText(`${w.en} is wettest (${rain[wet]} mm) and ${d.en} is driest (${rain[dry]} mm). Their temperatures are ${temp[wet]} °C and ${temp[dry]} °C. The difference is ${diff} °C.`,`${w.zh}雨量最多（${rain[wet]} 毫米），${d.zh}最少（${rain[dry]} 毫米）。兩者平均氣溫分別為 ${temp[wet]} °C 和 ${temp[dry]} °C，相差 ${diff} °C。`),
    reasonRubric:dataText('Identify the month or months, the relevant marks, the axis for each series and the unit of the result.','指出有關月份、相應的棒或折線、各數列所用的軸和答案的單位。')};
}

function pdVotes(pick){
  const k=pick([2,3,4,5]);
  return {kind:'votes',counts:pdShuffled([2,3,5],pick).map(n=>k*n)};
}

const pdPurposes={
  bar:dataText('The poll organiser wants readers to compare the vote counts for three named clubs on a common scale. Which chart makes differences in counts easiest to see?','主辦者希望讀者在共用刻度上比較三個學會的票數。哪種圖最方便看出票數相差多少？'),
  pie:dataText('Each pupil cast one vote. The organiser wants readers to see each club’s share as part of one whole. Which chart shows that directly?','每人只投一票。主辦者希望讀者看出各學會佔全部票數的比例。哪種圖能直接顯示這一點？'),
  stem:dataText('A pupil wants to see the spread of journey times and still recover every individual time from its digits. Which chart fits both aims?','一名學生想查看車程時間的分佈，並能從圖中數字還原每一項時間。哪種圖同時符合這兩個目的？'),
  hist:dataText('Only grouped waiting times survive. Which display shows the distribution along a continuous time scale with the full width of every class visible?','現只保留了分組後的輪候時間。哪種圖能沿連續的時間軸展示分佈，並顯示每組的整個組距？'),
  line:dataText('The weather club wants to join successive monthly temperatures so readers can follow rises and falls over time. Which chart shows this?','天文學會想連接連續月份的氣溫，讓讀者追蹤升降。哪種圖適合？')
};
const pdFeatures={
  bar:dataText('Separate bars share a zero baseline, so their lengths compare the club counts directly.','各學會的棒分開排列，並共用零基線，棒長可直接比較票數。'),
  pie:dataText('Each sector angle is 360° times the club’s share. All the votes together fill one circle.','每個扇形的圓心角等於該學會的票數比例乘以 360°，全部票數合成一個圓。'),
  stem:dataText('Each leaf preserves one units digit beside its tens stem. Repeated values are visible and recoverable.','每片葉保留一個個位數字，配上十位的幹便可還原原值，重複值也清楚可見。'),
  hist:dataText('Each bar spans one numerical interval. For these equal-width classes its height gives the class frequency.','每條柱覆蓋一段數值區間。各組組距相等，柱高表示該組的頻數。'),
  line:dataText('Month order carries meaning. Joining adjacent points makes the direction of change between months easy to follow.','月份有先後次序。連接相鄰的點，可看出月份之間的升降趨勢。')
};

function pdChoiceTask(id,pick){
  const kind=id==='PD08'?'bar':pick(Object.keys(pdPurposes));
  const model=kind==='hist'?pdBins(pick):kind==='stem'?pdTimes(pick):kind==='line'?{kind:'trend',values:pdWeather(pick).temp}:pdVotes(pick);
  if(id==='PD08'){
    const total=model.counts.reduce((s,n)=>s+n,0),shares=model.counts.map(n=>100*n/total),angles=model.counts.map(n=>360*n/total);
    return {model,answer:'',
      prompt:dataText('On paper, use a bar chart or a pie chart to present these club votes. Give a reason for your choice and explain what the other chart would make easier to see.','在紙上用棒形圖或圓形圖表達學會票數。說明選圖的理由，並解釋另一種圖較容易顯示甚麼。'),
      hint:dataText('Decide whether readers need counts or shares. Include the labels and scale or sector sizes they need.','想想讀者需要比較票數還是比例。加上合適的標籤、刻度或扇形角度。'),
      solution:dataText(`A zero-based bar chart compares ${model.counts.join(', ')} votes. Of ${total} votes the club shares are ${shares.join('%, ')}%, giving sector angles ${angles.join('°, ')}°. The pie chart emphasises each share of the whole. Either chart can earn full credit with a suitable reason.`,`由零開始的棒形圖可比較三個票數 ${model.counts.join('、')}。總票數為 ${total}，三個學會分別佔 ${shares.join('%、')}%，扇形圓心角為 ${angles.join('°、')}°。圓形圖突出各學會佔整體的比例。兩種選擇如理據恰當均可得全分。`),
      reasonRubric:dataText('Check labels and a faithful scale or sector angles, a purpose that the chosen chart serves, and a specific advantage of the alternative.','核對標籤、刻度或扇形角度是否準確，並評閱所選圖表能達到的目的及另一圖表的具體優點。')};
  }
  return {model,answer:kind,options:pdShuffled(Object.keys(pdChartNames),pick).map(key=>({id:key,label:pdChartNames[key]})),
    prompt:pdPurposes[kind],hint:dataText('Identify what readers should be able to compare or recover from the chart.','找出讀者需要從圖中比較或還原甚麼資料。'),
    solution:dataText(`${pdChartNames[kind].en}. ${pdFeatures[kind].en}`,`${pdChartNames[kind].zh}。${pdFeatures[kind].zh}`),
    reasonRubric:dataText('Explain how the chart’s marks represent these data and serve the stated purpose.','說明圖中符號如何表達數據，以及圖表怎樣配合題目所述的目的。')};
}

function pdHeadline(id,pick){
  const step=pick([2,5,10]),first=step*pick([4,6,8]),doubled=pick([true,false]);
  const second=doubled?2*first:first+step*pick([1,2]),difference=second-first;
  const claim=pick(['difference','double']),reported=claim==='difference'?pick([difference,difference+step]):null;
  const baseline=pick([0,doubled?first-step:first-difference]);
  const model={kind:'headline',baseline,step,counts:[first,second],claim,reported};
  const supported=claim==='difference'?reported===difference:second===2*first;
  const scale=baseline?dataText(`Above the baseline of ${baseline}, the visible bar heights represent ${first-baseline} and ${second-baseline} books.`,`基線在 ${baseline}，兩棒超出基線的高度分別代表 ${first-baseline} 本和 ${second-baseline} 本。`):
    dataText('The bars start at zero, so their lengths preserve the ratio.','各棒由零開始，棒長比例反映數值比例。');
  return {model,answer:supported?'yes':'no',options:pdShuffled([{id:'yes',label:dataText('Supported','有數據支持')},{id:'no',label:dataText('Unsupported','沒有數據支持')}],pick),
    prompt:claim==='difference'?dataText(`A library notice says “Loans rose by ${reported} books.” Does the chart support that headline?`,`圖書館告示寫着「借閱量增加了 ${reported} 本」。圖中的數據支持這個標題嗎？`):
      dataText('A library notice says “Loans doubled.” Does the chart support that headline?','圖書館告示寫着「借閱量增至原來的兩倍」。圖中的數據支持這個標題嗎？'),
    hint:dataText('Read both counts and the axis baseline. Check the difference or ratio named in the headline.','讀出兩個實際數值和基線，按標題所述核對差或比。'),
    solution:dataText(`${second} − ${first} = ${difference} books. Double the first count would be ${2*first}. ${scale.en} The headline is ${supported?'supported':'unsupported'}.`,`${second} − ${first} = ${difference} 本。首個數值的兩倍是 ${2*first} 本。${scale.zh}${supported?'數據支持':'數據不支持'}這個標題。`),
    reasonRubric:dataText('Quote both counts, check the numerical claim and explain how the baseline affects the impression.','引述兩個借閱量，核對標題所述的數量關係，並說明基線如何影響觀感。')};
}

function pdPictogram(id,pick){
  const unit=pick([5,10,20]),icons=pick([2,3]),factor=pick([2,3]),first=icons*unit,second=first*factor;
  return {model:{kind:'poster',unit,icons,factor,counts:[first,second]},answer:'',
    prompt:dataText(`A recycling poster scales up a circular symbol to show two collections. Explain how its area could mislead a reader. On paper, redesign the display using one equal-sized symbol for every ${unit} cans and write a fair headline.`,`回收海報以放大的圓形符號比較兩次收集量。說明圓的面積可能如何誤導讀者。在紙上重新設計圖表，每 ${unit} 個鋁罐用一個大小相同的符號表示，並寫一個準確的標題。`),
    hint:dataText('Compare both the diameters and the areas. Then count equal-sized symbols using a common key.','比較直徑和面積的倍數，再按相同的圖例點算等大的符號。'),
    solution:dataText(`The diameter grows by a factor of ${factor}, so the area grows by a factor of ${factor*factor}. The count grows from ${first} to ${second}, a factor of ${factor}. Use ${icons} and ${icons*factor} equal symbols with a key of ${unit} cans each. A fair headline is “The second collection had ${factor} times as many cans.”`,`直徑變為原來的 ${factor} 倍，面積因而變為 ${factor*factor} 倍。鋁罐由 ${first} 個增加至 ${second} 個，數量是原來的 ${factor} 倍。兩次分別畫 ${icons} 和 ${icons*factor} 個等大符號，註明每個代表 ${unit} 個鋁罐。標題可寫「第二次收集的鋁罐數目是第一次的 ${factor} 倍」。`),
    reasonRubric:dataText('Distinguish the area factor from the count factor. Check the shared symbol size, key and counts, then judge the headline against the data.','區分面積倍數與數量倍數，核對符號大小、共用圖例及符號數目，再用數據查證標題。')};
}

function pdRawHistogram(id,pick){
  const start=pick([0,5,10]),width=pick([2,5,10]);
  const counts=pdShuffled([pick([0,1]),2,3,pick([4,5])],pick);
  const offsets=Array.from({length:width},(_,i)=>i);
  const waits=counts.flatMap((count,i)=>Array.from({length:count},(_,j)=>{
    const offset=j===0||j===2?0:j===1?width-1:pick(offsets);
    return start+i*width+offset;
  }));
  const model={kind:'raw-hist',start,width,step:1,counts,values:pdShuffled(waits,pick)};
  const boundary=start+width*counts.findIndex((count,i)=>i>0&&count>0);
  return {model,answer:'',
    prompt:dataText(`Draw a histogram of all ${waits.length} waits. Use four classes of width ${width} minutes starting at ${start}. Include the lower boundary and exclude the upper boundary of each class. Label the axes and choose a frequency scale.`,`根據全部 ${waits.length} 項輪候時間繪畫直方圖。由 ${start} 分鐘起分成四組，每組組距為 ${width} 分鐘。各組包括下組界，不包括上組界。標示兩軸，並選用合適的頻數刻度。`),
    hint:dataText('Write the five boundaries first. Place each recorded wait in one class. Keep the space for all four classes on the time axis.','先寫出五個組界，把每項記錄分入其中一組。在時間軸上保留全部四組的位置。'),
    solution:dataText(`A wait of ${boundary} minutes belongs to ${boundary} ≤ t < ${boundary+width}. Counting each observation once gives ${counts.join(' + ')} = ${waits.length} pupils. Draw each bar across its full interval at the corresponding frequency.`,`輪候 ${boundary} 分鐘屬於 ${boundary} ≤ t < ${boundary+width} 這一組。每項記錄只數一次，四組合計 ${counts.join(' + ')} = ${waits.length} 人。在各組的整個區間上按相應頻數畫柱。`),
    reasonRubric:dataText('Check the four tallies against the raw times, including repeats at boundaries. Look for a title, labelled axes with units, a uniform scale from zero for frequency, and bars filling each class. Accept any consistent scale.','根據原始記錄核對四組頻數，留意在組界上重複出現的時間。評閱標題、軸名和單位、由零開始的均勻頻數刻度，以及柱是否覆蓋整個組距。其他合適的均勻刻度亦可接受。')};
}

function pdMeeting(id,pick){
  const rainStep=pick([10,20]),tempStep=pick([2,4]),base=pick([8,12,16]);
  const month=pick([0,1,2,3]),levels=pdShuffled([1,2,3,4],pick);
  const rain=levels.map(v=>v*rainStep),temp=levels.map(v=>base+(v%4+1)*tempStep);
  const level=pick([1.5,2.5,3.5].filter(v=>v*rainStep!==base+v*tempStep));
  const r=rain[month]=level*rainStep, t=temp[month]=base+level*tempStep, name=pdMonths[month];
  const readings=[['axes',r,t],['swapped',t,r],['both-left',r,r],['both-right',t,t]];
  const options=pdShuffled(readings,pick).map(([id,mm,c])=>({id,label:dataText(`${mm} mm of rain, ${c} °C`,`雨量 ${mm} 毫米，氣溫 ${c} °C`)}));
  const lo=Math.floor(level);
  return {model:{kind:'weather',rainStep,tempStep,base,rain,temp,month},answer:'axes',options,
    prompt:dataText(`In ${name.en} the temperature point sits on top of the rainfall bar. Which pair belongs in the weather report for that month? Explain how you read each scale.`,`在${name.zh}，氣溫折線上的點與雨量棒頂重合。哪一組讀數應記入該月的氣象報告？說明如何讀取兩條軸的刻度。`),
    hint:dataText('Follow the shared height to both axes. On each axis, find the two neighbouring tick values and read halfway between them.','從重合的位置水平移向兩條軸。分別找出相鄰的兩個刻度，讀取它們正中間的值。'),
    solution:dataText(`On the left, halfway between ${lo*rainStep} and ${(lo+1)*rainStep} is ${r} mm of rain. On the right, halfway between ${base+lo*tempStep} and ${base+(lo+1)*tempStep} is ${t} °C. Each axis gives its own value at the shared height.`,`左軸上，${lo*rainStep} 和 ${(lo+1)*rainStep} 的中間值是 ${r} 毫米雨量。右軸上，${base+lo*tempStep} 和 ${base+(lo+1)*tempStep} 的中間值是 ${t} °C。同一高度在兩條軸上各有相應的讀數。`),
    reasonRubric:dataText('Pair the rainfall bar with millimetres on the left and the line point with degrees Celsius on the right. Explain both halfway readings.','說明雨量棒對應左軸的毫米刻度，氣溫折線上的點對應右軸的攝氏度刻度，並交代兩個中間讀數。')};
}

function pdSurvey(id,pick){
  const groups=pick([2,3,4,5,6]),picks=pick([1,2]);
  const counts=pdShuffled(pick([[2,3,5],[2,4,4],[3,3,4],[1,4,5]]),pick).map(v=>v*groups);
  const total=10*groups,pupils=total/picks,index=pick([0,1,2]),club=pdClubs[index];
  const percentage=100*counts[index]/pupils,sector=100*counts[index]/total;
  const basis=picks===1?dataText('Each pupil chose one club.','每名學生選了一個學會。'):dataText('Each pupil chose two different clubs.','每名學生選了兩個不同的學會。');
  return {model:{kind:'survey',counts,pupils,picks,index},answer:String(percentage),answerUnit:dataText('%','%'),
    prompt:dataText(`${pupils} pupils answered the survey. ${basis.en} What percentage of the pupils chose ${club.en}? Explain whether the percentage shown for that club matches the poster’s title.`,`共有 ${pupils} 名學生回答調查。${basis.zh}有百分之幾的受訪學生選了${club.zh}學會？說明海報上該學會的百分比是否符合海報標題。`),
    hint:dataText('Find the number who chose this club, the number of pupils and the total number of selections. Which total does the poster title refer to?','找出選擇該學會的人數、受訪學生總數及選擇總人次。海報標題所指的是哪個總數？'),
    solution:dataText(`${club.en}: ${counts[index]} ÷ ${pupils} × 100% = ${percentage}% of pupils. The sector shows ${counts[index]} ÷ ${total} × 100% = ${sector}% of all selections. `+(picks===1?'The title fits because each pupil made one selection.':'Each pupil contributed two selections. The sector gives half the percentage of pupils. The bar chart shows the percentages of pupils using one scale.'),
      `${club.zh}學會佔受訪學生的 ${counts[index]} ÷ ${pupils} × 100% = ${percentage}%。扇形所佔的是全部選擇人次的 ${counts[index]} ÷ ${total} × 100% = ${sector}%。`+(picks===1?'每名學生只選一項，因此海報標題恰當。':'每名學生選兩項，扇形的百分比只有受訪學生百分比的一半。答案的棒形圖以同一刻度顯示選擇各學會的學生百分比。')),
    reasonRubric:dataText('Name both denominators, use the survey rule to explain their relationship, and judge whether the title describes the sectors.','指出兩個分母，按調查規則說明它們的關係，並判斷海報標題是否準確描述各扇形。')};
}

const pdTasks=[pdStemTask,pdStemTask,pdHistTask,pdHistTask,pdWeatherTask,pdWeatherTask,pdChoiceTask,pdChoiceTask,pdHeadline,pdPictogram,pdRawHistogram,pdMeeting,pdSurvey];

export function generatePresentation(id,seed,version=1){
  const i=presentationFamilies.findIndex(f=>f.id===id);
  if(i<0||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Presentation question version unavailable.');
  const f=presentationFamilies[i],random=seededRandom(id+':'+seed),pick=items=>items[Math.floor(random()*items.length)];
  const q=pdTasks[i](id,pick),manual=f.contract==='manual',contract={type:f.contract};
  if(!manual)contract.answer=q.answer;
  if(f.contract==='number')contract.form='number-literal';
  const exposureModel=['stem','raw-hist'].includes(q.model.kind)?{...q.model,values:[...q.model.values].sort((a,b)=>a-b)}:q.model;
  return {id,seed,version,objective:f.objective,classification:f.classification,resourceState:'author-draft',contract,
    manualReason:true,marks:manual?4:2,lines:manual?4:2,math:'',diagram:{type:'presentation'},
    exposureKey:id+':'+JSON.stringify([exposureModel,q.answer]),...q};
}

export function presentationFeedback(q,input){
  if(!q.id.startsWith('PD'))return null;
  if(q.id==='PD12'&&['swapped','both-left','both-right'].includes(input))
    return dataText('Trace the bar to the left scale marked mm and the point to the right scale marked °C. Each scale has its own tick spacing.','由棒頂移向標示毫米的左軸，由折線上的點移向標示 °C 的右軸。兩條軸各有自己的刻度間距。');
  if(q.contract.type!=='number')return q.hint;
  let value;
  try{value=scalar(input).toString();}catch{return q.hint;}
  const m=q.model;
  if(q.id==='PD13'&&m.picks===2&&value===String(100*m.counts[m.index]/(m.picks*m.pupils)))
    return dataText('That percentage uses all the selections as the denominator. The question asks for a percentage of the pupils who answered.','這個百分比以全部選擇人次為分母。題目所問的是佔受訪學生人數的百分比。');
  if(q.id==='PD02'&&value===String(Number(q.answer)%10))
    return dataText('That is the leaf digit. Use the stem and the key to recover the full journey time.','這是葉的數字。利用幹和圖例，還原完整的車程時間。');
  if(q.id==='PD04'&&m.modal&&value===String(Math.max(...m.counts)))
    return dataText('That height gives a frequency in pupils. For a time boundary, read the left edge on the horizontal axis.','該柱高表示人數。要求時間的組界，請在橫軸讀取該柱的左端。');
  if(q.id==='PD05'&&value===String(Math.max(...m.temp)))
    return dataText('You found the temperature peak. Stay in that month and use the bar with the rainfall scale in millimetres.','你已找出最高氣溫。對準該月的棒，用毫米刻度讀取雨量。');
  if(q.id==='PD06'&&value===String(Math.max(...m.rain)-Math.min(...m.rain)))
    return dataText('That difference comes from the rain bars. Read the two line points for those months in degrees Celsius.','這是兩條雨量棒的差。在該兩個月份讀取折線上的氣溫，以攝氏度計。');
  return q.hint;
}
