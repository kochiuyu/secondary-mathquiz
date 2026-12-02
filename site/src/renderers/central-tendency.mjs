import {centralMeasures,centralModeText} from '../math/central-tendency.mjs';
import {escape} from './math.mjs';

function ctRecordStrip(values,caption,lang,{ranks=[],missing,worked=false}={}){
  const z=lang==='zh';
  const cells=values.map((v,i)=>{
    if(v===null)return worked?`<li><strong>${escape(missing)}</strong></li>`:`<li><span class="ct-missing" aria-label="${z?'遺漏值':'Missing observation'}">?</span></li>`;
    if(ranks.includes(i+1))return `<li class="ct-middle"><strong>${v}</strong><span class="sr-only"> (${z?'中間位置':'middle position'})</span></li>`;
    return `<li>${v}</li>`;
  });
  return `<figure class="ct-records"><figcaption>${escape(caption)}</figcaption><ol class="od-values">${cells.join('')}</ol></figure>`;
}

function ctFrequencyTable(model,lang,withPositions=false){
  const z=lang==='zh',classes=model.kind==='classes';
  const n=model.rows.reduce((sum,r)=>sum+r.count,0),middle=[Math.floor((n+1)/2),Math.ceil((n+1)/2)];
  let last=0;
  const rows=model.rows.map((r,i)=>{
    const first=last+1;last+=r.count;
    const label=classes?`${r.lo}–${r.hi}`:String(r.value);
    const reported=classes&&i===model.reported;
    const positions=first===last?String(first):`${first}–${last}`;
    const centre=withPositions&&middle.some(k=>first<=k&&k<=last);
    return `<tr><th scope="row">${escape(label)}${reported?` <small>(${z?'已知眾數組':'reported modal class'})</small>`:''}</th><td>${r.count}</td>${withPositions?`<td>${centre?`<strong>${positions}</strong>`:positions}</td>`:''}</tr>`;
  });
  return `<table class="od-table ct-table"><caption>${escape(model.caption[lang])}</caption><thead><tr><th scope="col">${classes?(z?'時間組別':'Time interval'):(z?'記錄值':'Recorded value')}</th><th scope="col">${z?'頻數':'Frequency'}</th>${withPositions?`<th scope="col">${z?'排列位置':'Positions in order'}</th>`:''}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
}

export function centralWorked(q,lang){
  const z=lang==='zh';
  if(q.id==='CT03'){
    const {sorted,ranks}=centralMeasures(q.model.values);
    return ctRecordStrip(sorted,z?'排列後的記錄（粗體為中間位置）':'Ordered observations (middle positions in bold)',lang,{ranks});
  }
  if(q.id==='CT04')return ctFrequencyTable(q.model,lang,true);
  if(q.id==='CT05'){
    const {rows}=centralMeasures(q.model.values);
    return ctFrequencyTable({kind:'values',caption:{en:'Frequency of each value',zh:'各記錄值的頻數'},rows},lang);
  }
  return '';
}

export function centralDiagram(q,lang='en',worked=false){
  const m=q.model;
  const data=m.kind==='raw'?ctRecordStrip(m.values,m.caption[lang],lang,{missing:q.answer,worked}):
    ctFrequencyTable(m,lang,worked&&q.id==='CT04');
  const detail=worked&&q.id!=='CT04'?centralWorked(q,lang):'';
  return `<div class="ct-material" data-phase="${worked?'worked':'question'}">${data}${detail}</div>`;
}

const ctOriginalWaits=[2,3,4,4,7];
export const centralWaitChoices=[1,3,7,37];

export function centralComparison(value,lang){
  if(!centralWaitChoices.includes(value))throw Error('Unknown waiting time.');
  const z=lang==='zh',changed=[...ctOriginalWaits.slice(0,-1),value],current=centralMeasures(changed);
  const before=centralMeasures(ctOriginalWaits);
  const cells=(stats,tag)=>`<td data-ct-stat="${tag}-mean">${stats.mean}</td><td data-ct-stat="${tag}-median">${stats.median}</td><td data-ct-stat="${tag}-modes">${centralModeText(stats.modes,lang)}</td>`;
  const explanation={
    7:z?'五項合共 20 分鐘。平均數、中位數和眾數剛好都是 4 分鐘。':'The five waits total 20 minutes. The mean, median and mode all happen to be 4 minutes.',
    37:z?'最後一項增加了 30 分鐘，五人的平均數增加 6 分鐘。排序後第 3 項仍是 4。':'The final wait grew by 30 minutes, raising the mean by 6 minutes across five pupils. The third value in order is still 4.',
    1:z?'原本最長的一項移到最前。排序後第 3 項由 4 變為 3，眾數仍是 4。':'The former longest wait is now first. The third value changes from 4 to 3 while the mode stays 4.',
    3:z?'3 和 4 各出現兩次，兩個都是眾數。排序後第 3 項是 3。':'Both 3 and 4 occur twice, so both are modes. The third ordered wait is 3.'
  };
  return ctRecordStrip(current.sorted,z?'改動後由小至大排列（分鐘）':'Revised waits in order (minutes)',lang,{ranks:current.ranks})+
    `<table class="od-table ct-compare"><caption>${z?'五名學生的輪候時間（分鐘）':'Waiting times for five pupils (minutes)'}</caption>
    <thead><tr><th scope="col">${z?'記錄':'Records'}</th><th scope="col">${z?'平均數':'Mean'}</th><th scope="col">${z?'中位數':'Median'}</th><th scope="col">${z?'眾數':'Mode(s)'}</th></tr></thead>
    <tbody><tr><th scope="row">${z?'原來':'Original'}</th>${cells(before,'original')}</tr><tr><th scope="row">${z?'改動後':'Revised'}</th>${cells(current,'revised')}</tr></tbody></table><p>${explanation[value]}</p>`;
}

export function centralExplorer(lang,value=7){
  const z=lang==='zh';
  return `<section class="panel ct-explorer"><h2>${z?'改變一人的輪候時間':'Change one pupil’s wait'}</h2>
    ${ctRecordStrip(ctOriginalWaits,z?'原來五項記錄（分鐘）':'Original five waits (minutes)',lang)}
    <label for="ct-last-wait">${z?'把最後一項 7 分鐘改為':'Replace the final 7-minute wait with'}</label>
    <select id="ct-last-wait">${centralWaitChoices.map(n=>`<option value="${n}"${n===value?' selected':''}>${n} ${z?'分鐘':'min'}</option>`).join('')}</select>
    <div id="ct-comparison" aria-live="polite">${centralComparison(value,lang)}</div></section>`;
}
