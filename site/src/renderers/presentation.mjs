import {escape} from './math.mjs';
import {generatePresentation,pdChartNames,pdClubs,pdMonths,pdStemRows} from '../math/presentation.mjs';

const pdInk='#243e4a',pdFill='#91c6bd',pdLine='#8a4520';
const pdX=45,pdRight=315,pdTop=32,pdBottom=151;
const pdChartWidth=pdRight-pdX,pdChartHeight=pdBottom-pdTop;

function pdText(x,y,value,anchor='middle'){
  return `<text x="${x}" y="${y}" style="text-anchor:${anchor}">${escape(value)}</text>`;
}
function pdSvg(title,body,kind,height=198){
  return `<svg class="pd-plot" data-chart="${kind}" viewBox="0 0 360 ${height}" role="img" aria-label="${escape(title)}"><title>${escape(title)}</title>${body}</svg>`;
}
function pdFigure(title,svg,details=''){
  return `<figure class="pd-figure"><figcaption>${escape(title)}</figcaption>${svg}${details}</figure>`;
}
function pdTable(title,head,rows){
  return `<table class="od-table pd-table"><caption>${escape(title)}</caption><thead><tr>${head.map(h=>`<th scope="col">${escape(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(([first,...rest])=>`<tr><th scope="row">${escape(first)}</th>${rest.map(v=>`<td>${escape(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function pdAlternative(table,lang){
  return `<details class="pd-alternative"><summary>${lang==='zh'?'讀取圖中數據':'Read the plotted values'}</summary>${table}</details>`;
}

function pdGrid(ticks,leftLabel,rightTicks){
  const grid=ticks.map((val,i)=>{
    const y=pdBottom-i*pdChartHeight/(ticks.length-1);
    return `<path d="M${pdX} ${y}H${pdRight}" stroke="#b8c9cc" fill="none"/>`+pdText(pdX-6,y+4,val,'end')+
      (rightTicks?pdText(pdRight+6,y+4,rightTicks[i],'start'):'');
  }).join('');
  return grid+`<path d="M${pdX} ${pdTop}V${pdBottom}H${pdRight}${rightTicks?'V'+pdTop:''}" fill="none" stroke="${pdInk}" stroke-width="1.6"/>`+
    pdText(pdX,18,leftLabel,'start');
}
function pdBars(values,scale,labels,adjacent=false){
  const width=pdChartWidth/values.length,barWidth=adjacent?width:0.50*width;
  return values.map((v,i)=>{
    const mid=pdX+(i+.5)*width,y=scale(v);
    return `<rect class="pd-bar" x="${mid-barWidth/2}" y="${y}" width="${barWidth}" height="${pdBottom-y}" fill="${pdFill}" stroke="${pdInk}" stroke-width="1.5"/>`+
      (labels?pdText(mid,pdBottom+20,labels[i]):'');
  }).join('');
}
function pdTrace(values,scale){
  const points=values.map((v,i)=>[pdX+(i+.5)*pdChartWidth/values.length,scale(v)]);
  return `<polyline class="pd-trace" points="${points.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${pdLine}" stroke-width="2.7"/>`+
    points.map(([x,y])=>`<circle class="pd-point" cx="${x}" cy="${y}" r="4" fill="white" stroke="${pdLine}" stroke-width="2"/>`).join('');
}
const pdScale=(min,max)=>v=>pdBottom-(v-min)*pdChartHeight/(max-min);
const pdTicks=(base,step,n)=>Array.from({length:n+1},(_,i)=>base+step*i);

function pdGraphPaper(lang){
  const title=lang==='zh'?'繪圖區（可自行標示刻度）':'Drawing grid for your own scale';
  const lines=[];
  for(let x=26;x<=334;x+=14)lines.push(`M${x} 16v140`);
  for(let y=16;y<=156;y+=14)lines.push(`M26 ${y}h308`);
  return pdFigure(title,pdSvg(title,`<path d="${lines.join(' ')}" stroke="#c1cdd1" stroke-width="0.75" fill="none"/>`,'blank',174));
}
function pdRawTimes(m,lang){
  const title=m.kind==='raw-hist'?(lang==='zh'?'輪候時間原始記錄（分鐘）':'Individual waiting times (minutes)'):
    (lang==='zh'?'車程記錄（分鐘）':'Recorded journey times (minutes)');
  return `<figure class="pd-figure"><figcaption>${title}</figcaption><ul class="od-values">${m.values.map(n=>`<li>${n}</li>`).join('')}</ul></figure>`;
}
function pdStems(m,lang,blank=false){
  const z=lang==='zh',rows=pdStemRows(m.values),title=z?'車程時間（分鐘）':'Journey times (minutes)';
  const key=blank?(z?'圖例 ____________________':'Key ____________________'):(z?'圖例　2 | 4 代表 24 分鐘':'Key　2 | 4 represents 24 minutes');
  return stemLeafDiagram(rows,lang,title,key,blank);
}

export function stemLeafDiagram(rows,lang,title,key,blank=false){
  const z=lang==='zh';
  return `<figure class="pd-figure"><table class="pd-stems" data-chart="${blank?'stem-frame':'stem'}"><caption>${blank?(z?'為幹葉圖加上標題':'Add a title to your diagram'):title}</caption>
    <thead><tr><th scope="col">${z?'幹':'Stem'}</th><th scope="col">${z?'葉':'Leaves'}</th></tr></thead>
    <tbody>${rows.map(r=>`<tr><th scope="row">${r.stem}</th><td>${blank?'':r.leaves.join('　')}</td></tr>`).join('')}</tbody></table><figcaption>${key}</figcaption></figure>`;
}
function pdHistTable(m,lang){
  const z=lang==='zh',title=z?'輪候時間分佈':'Distribution of waiting times';
  return pdTable(title,[z?'輪候時間 t（分鐘）':'Wait t (minutes)',z?'人數（頻數）':'Pupils (frequency)'],
    m.counts.map((n,i)=>[`${m.start+i*m.width} ≤ t < ${m.start+(i+1)*m.width}`,n]));
}
function pdHistogram(m,lang){
  const z=lang==='zh',title=z?'學生輪候時間':'Pupil waiting times',edges=pdTicks(m.start,m.width,m.counts.length);
  const body=pdGrid(pdTicks(0,m.step,5),z?'頻數（人）':'Frequency (pupils)')+
    pdBars(m.counts,pdScale(0,5*m.step),null,true)+edges.map((v,i)=>pdText(pdX+i*pdChartWidth/m.counts.length,pdBottom+19,v)).join('')+
    pdText(180,191,z?'輪候時間（分鐘）':'Waiting time (minutes)');
  return pdFigure(title,pdSvg(title,body,'hist'),pdAlternative(pdHistTable(m,lang),lang));
}

function pdWeatherChart(m,lang,reading=''){
  const z=lang==='zh',title=z?'校園氣象站模擬月報':'School weather station · simulated monthly report';
  const months=pdMonths.map(v=>v[lang]),rainTicks=pdTicks(0,m.rainStep,5),tempTicks=pdTicks(m.base,m.tempStep,5);
  const body=pdGrid(rainTicks,z?'雨量（毫米）':'Rain (mm)',tempTicks)+pdText(pdRight,18,z?'平均氣溫（°C）':'Mean temp. (°C)','end')+
    pdBars(m.rain,pdScale(0,rainTicks.at(-1)),months)+pdTrace(m.temp,pdScale(m.base,tempTicks.at(-1)));
  let guide='';
  if(reading){
    const left=reading==='rain',x=pdX+(m.month+.5)*pdChartWidth/months.length;
    const y=left?pdScale(0,rainTicks.at(-1))(m.rain[m.month]):pdScale(m.base,tempTicks.at(-1))(m.temp[m.month]);
    const end=left?pdX:pdRight;
    guide=`<path class="pd-reading-guide" data-axis="${left?'left':'right'}" d="M${x} ${y}H${end}" fill="none" stroke="${pdInk}" stroke-width="2" stroke-dasharray="5 3"/><circle cx="${end}" cy="${y}" r="3" fill="${pdInk}"/>`;
  }
  const legend=z?'棒形讀左軸（雨量），帶圓點的折線讀右軸（平均氣溫）。':'Bars use the left rainfall axis. The line with open circles uses the right temperature axis.';
  const table=pdTable(title,[z?'月份':'Month',z?'雨量（毫米）':'Rain (mm)',z?'平均氣溫（°C）':'Mean temp. (°C)'],months.map((mon,i)=>[mon,m.rain[i],m.temp[i]]));
  return pdFigure(title,pdSvg(title,body+guide,'weather',180),`<p class="pd-note">${legend}</p>`+pdAlternative(table,lang));
}
function pdVoteTable(m,lang){
  const z=lang==='zh';
  return pdTable(z?'學會選舉票數':'Votes in the club poll',[z?'學會':'Club',z?'票數':'Votes'],pdClubs.map((v,i)=>[v[lang],m.counts[i]]));
}
function pdColumnChart(title,values,labels,axis,baseline,step,kind,maximum=Math.max(...values)){
  const divisions=Math.ceil((maximum-baseline)/step),ticks=pdTicks(baseline,step,divisions);
  const scale=pdScale(baseline,ticks.at(-1)),bars=pdBars(values,scale,labels);
  const readings=kind==='loans'?values.map((v,i)=>pdText(pdX+(i+.5)*pdChartWidth/values.length,scale(v)-6,v)).join(''):'';
  return pdSvg(title,pdGrid(ticks,axis)+bars+readings,kind,180);
}
function pdVotesChart(m,kind,lang){
  const z=lang==='zh',clubs=pdClubs.map(c=>c[lang]),title=z?'學會選舉票數':'Votes in the club poll';
  if(kind==='bar'){
    const step=Math.max(...m.counts)/5;
    return pdFigure(title,pdColumnChart(title,m.counts,clubs,z?'票數':'Votes',0,step,'bar'),pdAlternative(pdVoteTable(m,lang),lang));
  }
  return pdFigure(title,pdPiePlot(m,lang,title),pdAlternative(pdVoteTable(m,lang),lang));
}

function pdPiePlot(m,lang,title){
  const survey=m.kind==='survey',clubs=pdClubs.map(c=>c[lang]);
  const total=m.counts.reduce((a,b)=>a+b,0),cx=survey?102:180,cy=96,r=83;
  const point=(a,radius)=>[cx+radius*Math.cos(a),cy+radius*Math.sin(a)];
  let angle=-Math.PI/2;
  const sectors=m.counts.map((v,i)=>{
    const share=v/total,end=angle+share*2*Math.PI,a=point(angle,r),b=point(end,r),mid=point((angle+end)/2,r*.64);
    const fill=['#dce9e5','#9ec7bc','#eef1d3'][i];
    const path=`M${cx} ${cy} L${a.join(' ')} A${r} ${r} 0 ${share>.5?1:0} 1 ${b.join(' ')} Z`;
    angle=end;
    const letter=String.fromCharCode(65+i),percentage=`${Math.round(share*100)}%`;
    const labels=survey?pdText(mid[0],mid[1]+4,letter)+pdText(205,58+38*i,letter+'  '+clubs[i],'start')+pdText(345,58+38*i,percentage,'end'):
      pdText(mid[0],mid[1],clubs[i])+pdText(mid[0],mid[1]+16,percentage);
    return `<path class="pd-sector" d="${path}" fill="${fill}" stroke="${pdInk}" stroke-width="1.5"/>`+labels;
  }).join('');
  return pdSvg(title,sectors,survey?'survey-pie':'pie',188);
}

function pdSurveyPoster(m,lang){
  const z=lang==='zh',title=z?'海報「選擇各學會的學生百分比」':'Poster “Percentage of pupils choosing each club”';
  const clubs=pdClubs.map(c=>c[lang]),total=m.counts.reduce((sum,v)=>sum+v,0);
  const ballots=pdTable(z?'調查記錄':'Survey records',[z?'學會':'Club',z?'選擇該學會的人數':'Pupils choosing the club'],clubs.map((club,i)=>[club,m.counts[i]]));
  const legend=pdTable(title,[z?'學會':'Club',z?'海報標示的百分比':'Percentage on poster'],clubs.map((club,i)=>[club,`${100*m.counts[i]/total}%`]));
  return ballots+pdFigure(title,pdPiePlot(m,lang,title),pdAlternative(legend,lang));
}

function pdSurveyBars(m,lang){
  const z=lang==='zh',title=z?'選擇各學會的受訪學生百分比':'Percentage of survey respondents choosing each club';
  const clubs=pdClubs.map(c=>c[lang]),percentages=m.counts.map(v=>100*v/m.pupils);
  const plot=pdColumnChart(title,percentages,clubs,z?'學生百分比（%）':'Pupils (%)',0,20,'survey-bars',100);
  const table=pdTable(title,[z?'學會':'Club',z?'受訪學生百分比':'Percentage of pupils'],clubs.map((c,i)=>[c,percentages[i]+'%']));
  return pdFigure(title,plot,pdAlternative(table,lang));
}
function pdTrend(m,lang,draw){
  const z=lang==='zh',title=z?'氣象小組的模擬月平均氣溫':'Simulated monthly mean temperatures',months=pdMonths.map(v=>v[lang]);
  const table=pdTable(title,[z?'月份':'Month',z?'氣溫（°C）':'Temp. (°C)'],months.map((v,i)=>[v,m.values[i]]));
  if(!draw)return table;
  const low=Math.floor(Math.min(...m.values)/2)*2,high=Math.ceil(Math.max(...m.values)/2)*2;
  const body=pdGrid(pdTicks(low,2,(high-low)/2),z?'氣溫（°C）':'Temp. (°C)')+pdTrace(m.values,pdScale(low,high))+
    months.map((v,i)=>pdText(pdX+(i+.5)*pdChartWidth/months.length,pdBottom+20,v)).join('');
  return pdFigure(title,pdSvg(title,body,'line',180),pdAlternative(table,lang));
}
function pdBorrowing(m,lang,corrected=false){
  const z=lang==='zh',title=corrected?(z?'從零開始重畫借閱量':'Loans redrawn from zero'):(z?'圖書館借閱量':'Library loans'),labels=z?['上星期','本星期']:['Last week','This week'];
  const table=pdTable(title,[z?'時段':'Period',z?'本數':'Books'],labels.map((v,i)=>[v,m.counts[i]]));
  // Keep ticks legible even when the first count lies far above zero.
  const step=m.step*Math.ceil((Math.max(...m.counts)-m.baseline)/(6*m.step));
  return pdFigure(title,pdColumnChart(title,m.counts,labels,z?'本數':'Books',m.baseline,step,'loans'),pdAlternative(table,lang));
}

function pdPoster(m,lang,worked){
  const z=lang==='zh',labels=z?['第一次','第二次']:['First collection','Second collection'];
  const title=worked?(z?'用等大符號重畫':'Redrawn with equal symbols'):(z?'鋁罐回收海報':'Can collection poster');
  const circles=m.counts.map((v,i)=>{
    if(worked){
      const count=v/m.unit,y=37+i*50;
      return pdText(6,y+4,labels[i],'start')+Array.from({length:count},(_,j)=>`<circle class="pd-symbol" cx="${135+j*20}" cy="${y}" r="7" stroke="${pdInk}" fill="${pdFill}"/>`).join('');
    }
    const x=98+i*164;
    return `<circle class="pd-symbol" cx="${x}" cy="52" r="${i?13*m.factor:13}" fill="${pdFill}" stroke="${pdInk}" stroke-width="1.5"/>`+
      pdText(x,110,labels[i])+pdText(x,130,`${v} ${z?'個':'cans'}`);
  }).join('');
  const desc=worked?(z?`每個等大的圓代表 ${m.unit} 個鋁罐。`:`Each equal circle represents ${m.unit} cans.`):
    (z?`兩次收集量依次為 ${m.counts.join('、')} 個。海報把第二個圓的直徑畫成第一個的 ${m.factor} 倍。`:`The two counts are ${m.counts.join(' and ')} cans. The poster makes the second circle’s diameter ${m.factor} times the first.`);
  return pdFigure(title,pdSvg(title,circles,worked?'icons':'poster',worked?112:146),`<p class="pd-note">${escape(desc)}</p>`);
}

export function presentationWorked(q,lang){
  const m=q.model;
  switch(q.id){
    case 'PD01': return pdStems(m,lang);
    case 'PD03': return pdHistogram(m,lang);
    case 'PD11': return pdHistTable(m,lang)+pdHistogram(m,lang);
    case 'PD13': return pdSurveyBars(m,lang);
    case 'PD07': return m.kind==='hist'?pdHistogram(m,lang):m.kind==='stem'?pdStems(m,lang):m.kind==='trend'?pdTrend(m,lang,true):pdVotesChart(m,q.answer,lang);
    case 'PD08': return pdVotesChart(m,'bar',lang)+pdVotesChart(m,'pie',lang);
    case 'PD09': return m.baseline?pdBorrowing({...m,baseline:0},lang,true):'';
    case 'PD10': return pdPoster(m,lang,true);
    default: return '';
  }
}

export function presentationDiagram(q,lang='en',worked=false){
  const m=q.model;
  let content;
  switch(q.id){
    case 'PD01': content=pdRawTimes(m,lang)+(worked?presentationWorked(q,lang):pdStems(m,lang,true));break;
    case 'PD02': content=pdStems(m,lang);break;
    case 'PD03': content=pdHistTable(m,lang)+(worked?presentationWorked(q,lang):pdGraphPaper(lang));break;
    case 'PD04': content=pdHistogram(m,lang);break;
    case 'PD05': case 'PD06': case 'PD12': content=pdWeatherChart(m,lang);break;
    case 'PD11': content=pdRawTimes(m,lang)+(worked?presentationWorked(q,lang):pdGraphPaper(lang));break;
    case 'PD13': content=pdSurveyPoster(m,lang)+(worked?presentationWorked(q,lang):'');break;
    case 'PD07': content=m.kind==='hist'?pdHistTable(m,lang):m.kind==='stem'?pdRawTimes(m,lang):m.kind==='trend'?pdTrend(m,lang,false):pdVoteTable(m,lang);
      if(worked)content+=presentationWorked(q,lang);break;
    case 'PD08': content=pdVoteTable(m,lang)+(worked?presentationWorked(q,lang):pdGraphPaper(lang));break;
    case 'PD09': content=pdBorrowing(m,lang)+(worked?presentationWorked(q,lang):'');break;
    case 'PD10': content=pdPoster(m,lang,false)+(worked?presentationWorked(q,lang):pdGraphPaper(lang));break;
    default: throw Error('Unknown chart task.');
  }
  return `<div class="pd-material" data-phase="${worked?'worked':'question'}">${content}</div>`;
}

export function pdExploreResult(activity,value,lang){
  const z=lang==='zh';
  if(activity==='weather'&&['rain','temperature'].includes(value)){
    const m=generatePresentation('PD12','lesson-PD12-1').model,left=value==='rain',month=pdMonths[m.month][lang];
    const v=left?m.rain[m.month]:m.temp[m.month],half=(left?m.rainStep:m.tempStep)/2;
    const note=left?(z?`${month}的棒頂向左對準 ${v-half} 與 ${v+half} 毫米的中點，雨量為 ${v} 毫米。`:`In ${month}, trace the bar top to the left. Halfway between ${v-half} and ${v+half} mm is ${v} mm of rain.`):
      (z?`${month}的折線點向右對準 ${v-half} 與 ${v+half} °C 的中點，平均氣溫為 ${v} °C。`:`In ${month}, trace the open circle to the right. Halfway between ${v-half} and ${v+half} °C is a mean temperature of ${v} °C.`);
    return pdWeatherChart(m,lang,value)+`<p class="pd-reading">${escape(note)}</p>`;
  }
  if(activity==='votes'&&['bar','pie'].includes(value)){
    const chart=pdVotesChart({counts:[6,9,15]},value,lang);
    const note=value==='bar'?(z?'美術與音樂的棒高相差 3 票。共用的零基線讓讀者比較票數差距。':'Art and Music differ by 3 votes. The common zero baseline makes the gap between counts visible.'):
      (z?'體育獲全部 30 票中的 15 票，恰佔半圓。各扇形合成代表全體的一個圓。':'Sport received 15 of the 30 votes and fills exactly half the circle. All the sectors together account for everyone.');
    return chart+`<p>${note}</p>`;
  }
  if(activity==='baseline'&&['0','40'].includes(value)){
    const chart=pdBorrowing({counts:[45,50],baseline:Number(value),step:5},lang);
    const note=value==='40'?(z?'兩棒超出基線的高度分別代表 5 本和 10 本，第二棒看似高一倍。借閱量仍只增加 5 本。':'The visible bar heights represent 5 and 10 books above the baseline. One looks twice as tall, although loans rose by just 5 books.'):
      (z?'從零開始，棒長代表 45 本和 50 本。本星期多借了 5 本。':'Measured from zero, the bar lengths represent 45 and 50 books. This week had 5 more loans.');
    return chart+`<p>${note}</p>`;
  }
  throw Error('Unknown chart exploration.');
}

export function pdExplorer(activity,value,lang){
  const z=lang==='zh';
  const activities={
    votes:{title:z?'用兩種圖表達同一批選票':'Show the same votes two ways',label:z?'選擇圖表':'Choose a chart',
      choices:[['bar',pdChartNames.bar[lang]],['pie',pdChartNames.pie[lang]]]},
    baseline:{title:z?'移動基線，觀察相同的借閱量':'Move the baseline for the same loans',label:z?'縱軸起點（本）':'Vertical axis starts at (books)',
      choices:[['0','0'],['40','40']]},
    weather:{title:z?'從重合點找出兩個讀數':'Trace two readings from one point',label:z?'沿虛線讀取':'Follow the guide to read',
      choices:[['rain',z?'雨量（左軸）':'Rainfall (left axis)'],['temperature',z?'平均氣溫（右軸）':'Mean temperature (right axis)']]}
  };
  const {title,label,choices}=activities[activity];
  return `<section class="panel pd-explorer"><h2>${title}</h2><label for="pd-${activity}">${label}</label>
    <select id="pd-${activity}" data-pd-explore="${activity}">${choices.map(([id,text])=>`<option value="${id}"${value===id?' selected':''}>${text}</option>`).join('')}</select>
    <div id="pd-${activity}-result" aria-live="polite">${pdExploreResult(activity,value,lang)}</div></section>`;
}
