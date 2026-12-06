import {dataClasses, dataFrequencies, dataRowLabel, dataValue, classPlanLabel, classWidthValue, frequencyDraft, organisationContexts} from '../math/organisation.mjs';
import {escape} from './math.mjs';

function odRawList(context,values,lang) {
  const heading=lang==='zh'?`示例原始記錄（${values.length} 項）`:`Example raw records (${values.length} observations)`;
  return `<div class="od-raw"><p><strong>${heading}</strong> · ${escape(context.label[lang])}</p>
    <ul class="od-values" aria-label="${heading}">${values.map(n=>`<li>${dataValue(context,n)}</li>`).join(' ')}</ul></div>`;
}

function odTable(caption,heading,labels,frequencies,lang,{draft,missing=-1,total}={}) {
  const z=lang==='zh', editing=Array.isArray(draft);
  const rows=labels.map((label,i)=>{
    let cell;
    if(editing){
      cell=`<label class="od-cell-label"><span class="sr-only">${escape(label)} · ${z?'頻數':'Frequency'}</span><input type="text" class="od-count" data-od-row="${i}" inputmode="numeric" maxlength="5" autocomplete="off" spellcheck="false" value="${escape(draft[i])}"></label>`;
    } else if(i===missing || !frequencies) {
      cell=i===missing?`<span class="od-missing" aria-label="${z?'待求頻數':'Missing frequency'}">?</span>`:`<span class="od-blank" aria-label="${z?'填寫頻數':'Space for frequency'}">______</span>`;
    } else cell=String(frequencies[i]);
    return `<tr><th scope="row">${escape(label)}</th><td>${cell}</td></tr>`;
  }).join('');
  const footer=editing?`<tfoot><tr><th scope="row">${z?'已填頻數小計':'Entered subtotal'}</th><td><output data-od-subtotal aria-live="polite">${odSubtotal(draft)}</output></td></tr></tfoot>`:
    total!==undefined?`<tfoot><tr><th scope="row">${z?'總頻數':'Total frequency'}</th><td>${total}</td></tr></tfoot>`:'';
  return `<table class="od-table"><caption>${escape(caption)}</caption><thead><tr><th scope="col">${escape(heading)}</th><th scope="col">${z?'頻數':'Frequency'}</th></tr></thead><tbody>${rows}</tbody>${footer}</table>`;
}

function odSubtotal(cells) {
  const filled=cells.map(v=>v.trim()).filter(Boolean);
  if(!filled.length || filled.some(v=>!/^[0-9０-９]{1,5}$/u.test(v)))return '—';
  return String(filled.reduce((sum,v)=>sum+Number(v.normalize('NFKC')),0));
}

function odPlanLabels(context,start,size,width,lang) {
  if(!width) return Array.from({length:size},(_,i)=>lang==='zh'?`第 ${i+1} 組`:`Class ${i+1}`);
  return dataClasses(start,width*context.scale,size).map(row=>classPlanLabel(context,row));
}

function odPlanTable(q,lang,worked,entry) {
  const m=q.model,context=organisationContexts[m.context],z=lang==='zh';
  const editing=Array.isArray(entry),width=worked?q.contract.width:editing?classWidthValue(entry[0]):null;
  const labels=odPlanLabels(context,m.start,m.rows.length,width,lang);
  const widthLabel=z?'組距':'Class width';
  const prompt=editing?`<label>${widthLabel} <input type="text" data-od-width inputmode="numeric" maxlength="5" autocomplete="off" spellcheck="false" value="${escape(entry[0])}"></label>`:
    `<p>${widthLabel} · ${worked?width:'________'}</p>`;
  const rowLabels=!editing&&!worked?labels.map(label=>label+'  ____________'):labels;
  return prompt+odTable(z?'自訂組距的頻數分佈表':'Frequency table using your class width',z?'組別界限':'Class limits',
    rowLabels,worked?q.contract.counts:null,lang,{draft:editing?entry.slice(1):null,total:worked?m.values.length:undefined});
}

export function organisationDiagram(q,lang='en',worked=false,entry=null,includeRecords=true) {
  const m=q.model, context=organisationContexts[m.context], z=lang==='zh';
  if(q.id==='OD09'){
    const shared={scale:1,label:{en:'Recorded numbers in each list',zh:'兩組各自的記錄數值'}};
    return `<div class="od-material" data-phase="${worked?'worked':'question'}">${odRawList(shared,m.values,lang)}</div>`;
  }
  const exact=['OD02','OD03','OD10'].includes(q.id);
  const labelRows=rows=>rows.map(row=>dataRowLabel(context,row,exact));
  const heading=exact?(z?'記錄值':'Recorded value'):(z?'組別':'Class');
  const raw=!includeRecords?'':['OD02','OD05','OD06','OD11'].includes(q.id)?odRawList(context,m.values,lang):`<p class="od-quantity">${escape(context.label[lang])}</p>`;
  let tables;
  if(q.id==='OD10'){
    const labels=labelRows(m.rows);
    const before=odTable(z?'原有的頻數':'Original frequencies',heading,labels,m.before,lang,{total:m.values.length});
    const after=odTable(z?'修正後的頻數':'Corrected frequencies',heading,labels,worked?q.contract.counts:null,lang,
      {draft:entry,total:worked?m.values.length:undefined});
    tables=`<div class="od-table-pair">${before}${after}</div>`;
  } else if(q.id==='OD11'){
    tables=odPlanTable(q,lang,worked,entry);
  } else if(q.id==='OD06'){
    tables=`<div class="od-proposal"><strong>${z?'建議組別':'Proposed classes'}</strong><ol>${labelRows(m.rows).map(label=>`<li>${escape(label)}</li>`).join('')}</ol></div>`;
  } else if(q.id==='OD07'||q.id==='OD08'){
    const fine=odTable(z?'較窄的組別':'Narrower classes',heading,labelRows(m.rows),dataFrequencies(m.values,m.rows),lang,{total:m.values.length});
    const giveWide=q.id==='OD08'||worked;
    const wide=odTable(z?'較闊的組別':'Wider classes',heading,labelRows(m.wideRows),giveWide?dataFrequencies(m.values,m.wideRows):null,lang,
      {draft:entry,total:giveWide?m.values.length:undefined});
    tables=`<div class="od-table-pair">${fine}${wide}</div>`;
  } else {
    const missing=q.id==='OD03'&&!worked?m.missing:-1, show=worked||q.id==='OD03';
    tables=odTable(exact?(z?'不分組頻數分佈表':'Ungrouped frequency table'):(z?'分組頻數分佈表':'Grouped frequency table'),heading,labelRows(m.rows),
      show?dataFrequencies(m.values,m.rows):null,lang,{draft:entry,missing,total:show?m.values.length:undefined});
  }
  return `<div class="od-material" data-phase="${worked?'worked':'question'}">${raw}${tables}</div>`;
}

export function frequencyEntry(q,raw,lang) {
  const z=lang==='zh', plan=q.contract.type==='class-plan',size=q.contract.counts.length+(plan?1:0);
  const cells=frequencyDraft(raw,size)||Array(size).fill('');
  const serial=cells.some(v=>v!=='')?JSON.stringify(cells):'';
  const settings=plan?` data-context="${q.model.context}" data-start="${q.model.start}" data-lang="${lang}"`:'';
  const legend=plan?(z?'選擇組距並填寫頻數':'Choose a class width and enter the frequencies'):(z?'填寫各行頻數':'Enter the row frequencies');
  return `<fieldset class="od-entry"${settings}><legend>${legend}</legend>
    ${organisationDiagram(q,lang,false,cells)}<input type="hidden" name="answer" value="${escape(serial)}"></fieldset>`;
}

export function updateFrequencyEntry(input) {
  const box=input.closest('.od-entry');
  if(!box)return;
  const cells=[...box.querySelectorAll('[data-od-row]')].map(field=>field.value);
  const width=box.querySelector('[data-od-width]'),entries=width?[width.value,...cells]:cells;
  if(width && input===width){
    const lang=box.dataset.lang,context=organisationContexts[box.dataset.context];
    const labels=odPlanLabels(context,Number(box.dataset.start),cells.length,classWidthValue(width.value),lang);
    box.querySelectorAll('tbody tr').forEach((row,i)=>{
      row.querySelector('th').textContent=labels[i];
      row.querySelector('.sr-only').textContent=labels[i]+' · '+(lang==='zh'?'頻數':'Frequency');
    });
  }
  const answer=box.querySelector('[name="answer"]');
  answer.value=entries.some(v=>v!=='')?JSON.stringify(entries):'';
  box.querySelector('[data-od-subtotal]').textContent=odSubtotal(cells);
  answer.dispatchEvent(new Event('input',{bubbles:true}));
}

export function organisationSolution(q,lang) {
  return q.contract.type==='frequency-table'||q.contract.type==='class-plan'||q.id==='OD03'?organisationDiagram(q,lang,true,null,false):'';
}

export function organisationAnswerText(q,raw,lang) {
  if(q.options) return q.options.find(option=>option.id===raw)?.label[lang]||'—';
  if(q.contract.type==='class-plan'){
    const cells=frequencyDraft(raw,q.contract.counts.length+1);
    if(!cells?.some(s=>s.trim()))return '—';
    const [width,...counts]=cells.map(v=>v.trim()||'—');
    return lang==='zh'?`組距 ${width}，頻數 ${counts.join('、')}`:`Width ${width} · Frequencies ${counts.join(', ')}`;
  }
  if(q.contract.type!=='frequency-table') return raw||'—';
  const cells=frequencyDraft(raw,q.contract.counts.length);
  return cells?.some(v=>v.trim())?cells.map(v=>v.trim()||'—').join(', '):'—';
}

const odPageRecords=[4,1,8,3,11,2,3,6,8,0,5,1,10,4,2,7,5,2];

export function groupingExplorerTable(width,lang) {
  if(![2,3,6].includes(width))throw Error('Unknown class width.');
  const z=lang==='zh', rows=dataClasses(0,width,12/width), context=organisationContexts.pages;
  return odTable(z?`每組涵蓋 ${width} 個整數頁數`:`Groups spanning ${width} consecutive page counts`,
    z?'閱讀頁數':'Pages read',rows.map(r=>dataRowLabel(context,r)),dataFrequencies(odPageRecords,rows),lang,{total:odPageRecords.length});
}

export function groupingExplorerReason(width,lang) {
  if(![2,3,6].includes(width))throw Error('Unknown class width.');
  const rows=dataClasses(0,width,12/width),counts=dataFrequencies(odPageRecords,rows);
  let below=0,across=0;
  rows.forEach((row,i)=>{
    if(row.hi<=4)below+=counts[i];
    else if(row.lo<4)across+=counts[i];
  });
  if(!across)return lang==='zh'?`0–1 和 2–3 兩組都在分界值以下。把頻數相加，得 ${counts[0]} + ${counts[1]} = ${below} 人。`:
    `The 0–1 and 2–3 rows are wholly below 4. Add their frequencies to get ${counts[0]} + ${counts[1]} = ${below} pupils.`;
  return lang==='zh'?`有 ${below} 人肯定少於 4 頁。橫跨分界值的一組有 ${across} 人。單看此表，少於 4 頁的人數最少為 ${below}，最多為 ${below+across}。`:
    `${below} pupils are in classes wholly below 4. The class crossing 4 has ${across} pupils. From this table alone the number below 4 could be anywhere from ${below} to ${below+across}.`;
}

export function groupingExplorer(lang,width) {
  const z=lang==='zh';
  return `<section class="panel od-explorer"><h2>${z?'同一批記錄，不同組距':'Regroup the same records'}</h2>
    ${odRawList(organisationContexts.pages,odPageRecords,lang)}
    <label for="od-group-width">${z?'每組涵蓋多少個相鄰的整數頁數？':'How many consecutive page counts should each class cover?'}</label>
    <select id="od-group-width">${[2,3,6].map(n=>`<option value="${n}" ${n===width?'selected':''}>${n}</option>`).join('')}</select>
    <div id="od-group-result" aria-live="polite">${groupingExplorerTable(width,lang)}</div>
    <p>${z?'只看分組後的表，哪種組距讓你確定閱讀少於 4 頁的學生人數？試試三種組距。':'Using the grouped table alone, which width lets you count exactly how many pupils read fewer than 4 pages? Try all three widths.'}</p>
    <details><summary>${z?'比較你的推理':'Compare your reasoning'}</summary><p id="od-group-reason" aria-live="polite">${groupingExplorerReason(width,lang)}</p></details></section>`;
}
