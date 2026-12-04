import {escape} from './math.mjs';
import {meFormat,meBounds,meRange,meReading,meUnits} from '../math/measurement.mjs';
import {estimationRound} from '../math/estimation.mjs';

function meRows(caption,rows){
  return `<table class="od-table me-table"><caption>${escape(caption)}</caption><tbody>${rows.map(([label,value])=>`<tr><th scope="row">${escape(label)}</th><td>${escape(value)}</td></tr>`).join('')}</tbody></table>`;
}

function meRuler(m,lang,worked){
  const z=lang==='zh',u=meUnits[m.unit][lang],{low,high}=meBounds(m);
  const caption=`${z?'讀數':'Reading'} ${meReading(m)} ${u} · ${z?'取至最接近的':'nearest'} ${meFormat(m.step)} ${u}`;
  const ticks=[-1,0,1].map((offset,i)=>{
    const x=44+i*116,label=offset===0?meReading(m):meFormat(m.reading+offset*m.step);
    return `<path d="M${x} 30v18"/><text x="${x}" y="65">${escape(label)}</text>`;
  }).join('');
  const interval=worked?`<path class="me-interval" d="M102 22H218"/><circle class="me-filled" cx="102" cy="22" r="4"/><circle class="me-open" cx="218" cy="22" r="4"/>`:'';
  const detail=worked?`<p class="me-limits">${escape(meRange(m))} (${escape(u)})</p>`:'';
  return `<figure class="me-ruler"><figcaption>${escape(caption)}</figcaption>
    <svg viewBox="0 0 320 71" width="320" height="71" role="img" aria-label="${escape(caption)}"><g text-anchor="middle">
    <path d="M18 40H302"/>${ticks}<path class="me-pointer" d="M154 6h12l-6 12z"/>${interval}</g></svg>${detail}</figure>`;
}

function meRectangle(m,lang){
  const z=lang==='zh',u=meUnits.cm[lang];
  const l=`L = ${meReading(m.length)} ${u}`,w=`W = ${meReading(m.width)} ${u}`;
  const caption=z?'長方形板（示意圖）':'Rectangular panel (sketch)';
  return `<figure class="me-rectangle"><figcaption>${caption}</figcaption>
    <svg viewBox="0 0 320 95" width="320" height="95" role="img" aria-label="${escape(l+', '+w)}"><rect x="25" y="30" width="150" height="52" rx="1"/><path d="M25 72h10v10"/><text x="100" y="21" text-anchor="middle">${escape(l)}</text><text class="me-side-label" x="184" y="60">${escape(w)}</text></svg>
    <p>${z?'長和闊分別取至最接近的':'L and W were rounded respectively to the nearest'} ${meFormat(m.length.step)} ${u}${z?' 和 ':' and '}${meFormat(m.width.step)} ${u}${z?'，中點向上取。':', with ties rounded up.'}</p></figure>`;
}

export function measurementWorked(q,lang){
  const z=lang==='zh',m=q.model;
  if(['reading','reference','accuracy','limits'].includes(m.kind))return meRuler(m.scale,lang,true);
  if(m.kind==='rectangle')return meRows(z?'兩邊的取值範圍（厘米）':'Side intervals (cm)',[
    [z?'長':'Length',meRange(m.length,'L')],[z?'闊':'Width',meRange(m.width,'W')]]);
  return '';
}

export function measurementDiagram(q,lang='en',worked=false){
  const m=q.model,z=lang==='zh',s=m.scale,u=s?meUnits[s.unit][lang]:'';
  let body;
  if(m.kind==='reading')body=meRuler(s,lang,worked);
  else if(m.kind==='reference')body=meRows(z?'模擬量度':'Simulated measurement',[
    [z?'儀器讀數':'Instrument reading',`${meReading(s)} ${u}`],[z?'模擬器給出的實際值':'Actual value revealed',`${meFormat(m.actual)} ${u}`]]);
  else if(m.kind==='limits'||m.kind==='accuracy')body=meRows(z?'量度記錄':'Measurement record',[
    [z?'讀數':'Reading',`${meReading(s)} ${u}`],m.kind==='limits'?[z?'實際值的範圍':'Actual-value interval',`${meRange(s)} (${u})`]:[z?'百分誤差':'Percentage error',m.percent+'%']]);
  else if(m.kind==='comparison'){
    const labels=z?['量度','長度讀數','取至最接近的刻度']:['Measurement','Length reading','Rounded to nearest'];
    body=`<table class="od-table me-table"><caption>${z?'兩次長度量度':'Two length measurements'}</caption><thead><tr>${labels.map(v=>`<th scope="col">${v}</th>`).join('')}</tr></thead><tbody>${[m.a,m.b].map((v,i)=>`<tr><th scope="row">${i?'B':'A'}</th><td>${meReading(v)} ${meUnits.cm[lang]}</td><td>${meFormat(v.step)} ${meUnits.cm[lang]}</td></tr>`).join('')}</tbody></table>`;
  }else if(m.kind==='rectangle')body=meRectangle(m,lang);
  else{
    const card=m.context==='card',unit=meUnits[card?'mm':'g'][lang];
    const rows=[[z?'件數':'Count',String(m.n)],[z?'整批讀數':'Batch reading',`${m.total} ${unit}`],[z?'取至最接近的刻度':'Rounded to nearest',`1 ${unit}`]];
    if(m.reference)rows.push([z?'單件的獨立參考範圍':'Independent range for one item',`${meFormat(m.reference[0])}–${meFormat(m.reference[1])} ${unit}`]);
    body=meRows(card?(z?'一疊相同的硬卡紙':'Stack of identical card sheets'):(z?'一批相同的棋子':'Batch of identical counters'),rows);
    if(m.kind==='batch')body+=`<p>${z?'說明整批量度對每件物件分攤的捨入誤差有甚麼影響。':'Explain how measuring the whole batch affects the rounding allowance for one item.'}</p>`;
  }
  return `<div class="me-material" data-phase="${worked?'worked':'question'}">${body}${worked&&m.kind!=='reading'?measurementWorked(q,lang):''}</div>`;
}

export const meGraduations=[100,1000,10000];
export const meStackCounts=[1,10,50];

export function meGraduationResult(step,lang){
  if(!meGraduations.includes(step))throw Error('Unknown ruler graduation.');
  const m={unit:'cm',reading:30000,step},z=lang==='zh';
  return meRuler(m,lang,true)+`<p>${z?'最大絕對誤差':'Maximum absolute error'} <strong data-me-half>${meFormat(step/2)} ${meUnits.cm[lang]}</strong></p>`;
}

export function meStackResult(n,lang){
  if(!meStackCounts.includes(n))throw Error('Unknown stack size.');
  const z=lang==='zh',u=meUnits.mm[lang];
  const total=estimationRound(960*n,1000)/1000,estimate=meFormat(total,n),allowance=meFormat(1,2*n);
  const height=2*n,top=113-height;
  const layers=Array.from({length:n-1},(_,i)=>`M32 ${top+2*i+2}h128`).join('');
  const description=z?`${n} 張硬卡紙，整疊讀數為 ${total} 毫米`:`${n} card sheets, stack reading ${total} mm`;
  return `<figure class="me-stack"><svg viewBox="0 0 300 126" width="300" height="126" role="img" aria-label="${escape(description)}"><rect x="32" y="${top}" width="128" height="${height}"/>${layers?`<path class="me-layers" d="${layers}"/>`:''}<path d="M169 ${top}h11m-5 0v${height}m-6 0h12"/><text class="me-side-label" x="189" y="${Math.min(115,top+height/2+4)}">${total} ${u}</text></svg></figure>
    ${meRows(z?'同一把尺的模擬讀數':'Simulated readings with the same ruler',[
      [z?'張數':'Number of sheets',String(n)],[z?'整疊的讀數':'Rounded stack reading',`${total} ${u}`],
      [z?'每張厚度的估算':'Estimated thickness per sheet',`${total} ÷ ${n} = ${estimate} ${u}`],
      [z?'每張分攤的最大捨入誤差':'Rounding allowance per sheet',`0.5 ÷ ${n} = ${allowance} ${u}`]])}`;
}

export function measurementExplorer(id,lang,settings){
  const z=lang==='zh';
  if(id==='ME-L1')return `<section class="panel me-explorer"><h2>${z?'同一讀數，不同刻度':'One reading, three rulers'}</h2><p>${z?'三把尺量得的讀數都是 30 厘米。改變刻度間距，找出哪把尺的取值範圍最窄。':'All three rulers give a reading of 30 cm. Change the graduation spacing and find which ruler gives the narrowest interval.'}</p>
    <label for="me-graduation">${z?'刻度間距':'Graduation spacing'}</label><select id="me-graduation">${meGraduations.map(step=>`<option value="${step}"${step===settings.step?' selected':''}>${meFormat(step)} ${meUnits.cm[lang]}</option>`).join('')}</select>
    <div id="me-graduation-result" aria-live="polite">${meGraduationResult(settings.step,lang)}</div></section>`;
  if(id==='ME-L4')return `<section class="panel me-explorer"><h2>${z?'一次量多少張？':'How many sheets at once?'}</h2><p>${z?'這個模擬器把相同的硬卡紙疊齊，總厚度取至最接近的 1 毫米。比較每張分攤多少捨入誤差。':'The simulator stacks equal sheets flat, with their edges aligned, and rounds the total thickness to the nearest 1 mm. Compare how much rounding uncertainty falls on each sheet.'}</p>
    <label for="me-stack-count">${z?'一起量度的張數':'Sheets measured together'}</label><select id="me-stack-count">${meStackCounts.map(n=>`<option${n===settings.count?' selected':''}>${n}</option>`).join('')}</select>
    <div id="me-stack-result" aria-live="polite">${meStackResult(settings.count,lang)}</div></section>`;
  return '';
}
