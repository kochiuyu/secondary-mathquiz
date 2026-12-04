import {iqGardenPairs,iqWaitSummary,iqTableBoard,iqTableChanges,iqWallPlans,iqPeriodMeans} from '../math/inquiry.mjs';
import {escape} from './math.mjs';

function iqTable(caption,heads,rows,kind){
  return `<table class="od-table iq-table" data-iq-table="${kind}"><caption>${escape(caption)}</caption><thead><tr>${heads.map(h=>`<th scope="col">${escape(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr><th scope="row">${escape(row[0])}</th>${row.slice(1).map(v=>`<td>${escape(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

function iqGrid(rows,cols,label){
  const step=18,w=cols*step,h=rows*step;
  const vertical=Array.from({length:cols-1},(_,i)=>`M${(i+1)*step} 0v${h}`);
  const horizontal=Array.from({length:rows-1},(_,i)=>`M0 ${(i+1)*step}h${w}`);
  return `<figure class="iq-grid" data-rows="${rows}" data-cols="${cols}"><svg aria-hidden="true" width="${w+4}" height="${h+4}" viewBox="-2 -2 ${w+4} ${h+4}"><rect width="${w}" height="${h}" fill="white" stroke="#173349" stroke-width="2.4"/><path d="${[...vertical,...horizontal].join(' ')}" fill="none" stroke="#586e78" stroke-width="1" stroke-dasharray="3 2"/></svg><figcaption>${escape(label)}</figcaption></figure>`;
}

function iqArrangement(rows,cols,lang){
  return lang==='zh'?`${rows} 行 ${cols} 列`:`${rows} ${rows===1?'row':'rows'} of ${cols}`;
}

function iqPlacementBoard(model,lang){
  const z=lang==='zh',board=iqTableBoard(model);
  const header=board[0].map((_,i)=>`<th scope="col">${i+1}</th>`).join('');
  const rows=board.map((row,i)=>`<tr><th scope="row">${i+1}</th>${row.map(cell=>{
    const kind=cell==='T'?'table':cell?'position':'empty';
    const label=cell==='T'?(z?'原有桌子':'Existing table'):cell|| (z?'空格':'Empty square');
    return `<td class="iq-cell-${kind}" aria-label="${escape(label)}">${cell||'·'}</td>`;
  }).join('')}</tr>`);
  return `<table class="iq-board"><caption>${z?'原有桌子及三個可選位置':'Existing tables and three possible positions'}</caption><thead><tr><th scope="col">${z?'行／列':'Row / col'}</th>${header}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
}

function iqWallSketch(lang){
  const z=lang==='zh',caption=z?'實線代表牆，虛線代表圍欄。圖形不按比例繪畫。':'Solid line for the wall, dashed lines for the fence. Sketch not to scale.';
  return `<figure class="iq-grid iq-wall"><svg role="img" aria-label="${z?'花圃一邊靠牆，其餘三邊設圍欄':'Garden with one side along the wall and fence on the other three sides'}" width="292" height="85" viewBox="0 0 292 85">
    <text x="179" y="13" text-anchor="middle">${z?'沿牆邊長':'Length along wall'}</text>
    <path d="M77 22 H280" fill="none" stroke="#173349" stroke-width="5"/>
    <path class="iq-fence" d="M91 24 V71 H255 V24" fill="none" stroke="#173349" stroke-width="2.5" stroke-dasharray="6 3"/>
    <text class="iq-depth" x="47" y="52" text-anchor="middle">${z?'垂直邊長':'Depth'}</text></svg><figcaption>${caption}</figcaption></figure>`;
}

function iqPeriodRecords(model,lang){
  const z=lang==='zh';
  return iqTable(z?'各時段的模擬輪候時間（分鐘）':'Simulated waits by arrival period (minutes)',
    z?['櫃位','清閒時段','繁忙時段']:['Desk','Quiet period','Busy period'],
    [[z?'甲':'A',model.a.quiet.join(', '),model.a.busy.join(', ')],[z?'乙':'B',model.b.quiet.join(', '),model.b.busy.join(', ')]],'periods');
}

function iqNotebook(q,lang,worked){
  const z=lang==='zh',m=q.model,blank='________',title=worked?(z?'一份可行的研究記錄':'One possible investigation record'):(z?'研究記錄（可自行加行）':'Investigation record (add rows as needed)');
  let heads,rows;
  if(m.kind==='row'||m.kind==='layout'){
    heads=z?['排列','外露桌邊數','座位數']:['Layout','Exposed edges','Seats'];
    const other=z?'自選排列':'Your own layout';
    const cases=m.kind==='row'?[[1,1],[1,2],...(worked?[[1,3]]:[]),[1,m.n]]:[[1,m.rows*m.cols],[m.rows,m.cols]];
    if(worked&&m.kind==='layout'){
      const testCols=m.rows*m.cols===4?3:2;
      cases.push([1,2*testCols],[2,testCols]);
    }
    rows=cases.map(([r,c])=>[iqArrangement(r,c,lang),worked?2*(r+c):blank,worked?2*(r+c)*m.k:blank]);
    if(!worked)rows.push([other,blank,blank]);
  }else if(m.kind==='fence'||m.kind==='area'){
    const fence=m.kind==='fence';
    heads=z?['短邊（米）','另一邊（米）',fence?'面積（平方米）':'圍欄（米）']:['Shorter side (m)','Other side (m)',fence?'Area (m²)':'Fence (m)'];
    rows=worked?iqGardenPairs(m.kind,fence?m.half:m.area).map(([w,l])=>[w,l,fence?w*l:2*(w+l)]):
      [[1,blank,blank],[blank,blank,blank],[blank,blank,blank]];
  }else if(m.kind==='extra-table'){
    heads=z?['新桌位置','相接邊數','加桌後座位數','座位增減']:['Position','Shared sides','Seats afterwards','Change in seats'];
    const {before,trials}=iqTableChanges(m);
    rows=trials.map(t=>[t.position,...(worked?[t.shared,before+t.change,t.change>0?'+'+t.change:t.change]:[blank,blank,blank])]);
  }else if(m.kind==='wall-garden'){
    heads=z?['垂直邊長（米）','沿牆邊長（米）','面積（平方米）',`可用牆長 ${m.wall} 米時放得下？`]:['Depth (m)','Along wall (m)','Area (m²)',`Fits ${m.wall} m of wall?`];
    rows=worked?iqWallPlans(m.fence,m.wall+2).map(p=>[p.depth,p.along,p.area,p.along<=m.wall?(z?'是':'Yes'):(z?'否':'No')]):
      Array.from({length:4},()=>[blank,blank,blank,blank]);
  }else if(m.kind==='queue-periods'){
    heads=z?['櫃位','清閒時段平均（分鐘）','繁忙時段平均（分鐘）','六人平均（分鐘）']:['Desk','Quiet mean (min)','Busy mean (min)','All six mean (min)'];
    rows=[m.a,m.b].map((desk,i)=>{
      const stats=iqPeriodMeans(desk);
      return [(z?['甲','乙']:['A','B'])[i],...(worked?[stats.quiet,stats.busy,stats.all]:[blank,blank,blank])];
    });
  }else{
    heads=z?['櫃位及情況','平均數（分鐘）','中位數（分鐘）']:['Desk and case','Mean (min)','Median (min)'];
    const cases=[[z?'甲（原記錄）':'A (original)',m.a],[z?'乙':'B',m.b]];
    if(m.kind==='correction'){
      const replacement=(v)=>m.a.map((x,i)=>i===2?v:x);
      cases.push([z?`甲（改為 ${m.correction}）`:`A (use ${m.correction})`,replacement(m.correction)]);
      if(worked){
        const tie=m.b.reduce((s,x)=>s+x,0)-m.a.reduce((s,x,i)=>s+(i===2?0:x),0);
        cases.push([z?`甲（另試 ${tie}）`:`A (try ${tie})`,replacement(tie)]);
      }
    }
    rows=cases.map(([label,values])=>{const summary=iqWaitSummary(values);return [label,worked?summary.mean:blank,worked?summary.median:blank];});
    if(!worked&&m.kind==='correction')rows.push([z?'甲（自選數值）':'A (your own value)',blank,blank]);
  }
  const caption=worked&&m.kind==='wall-garden'?(z?`可用牆長最多 ${m.wall+2} 米的所有設計`:`All designs fitting up to ${m.wall+2} m of wall`):title;
  return iqTable(caption,heads,rows,worked?'worked':'record');
}

export function inquiryWorked(q,lang){
  return iqNotebook(q,lang,true);
}
export function inquiryDiagram(q,lang,worked=false){
  const m=q.model,z=lang==='zh';
  let supplied='';
  if(m.kind==='row'||m.kind==='layout'){
    const shapes=m.kind==='row'?[[1,1],[1,2]]:[[1,m.rows*m.cols],[m.rows,m.cols]];
    supplied=`<div class="iq-grids">${shapes.map(([r,c])=>iqGrid(r,c,iqArrangement(r,c,lang))).join('')}</div>`;
  }else if(m.kind==='extra-table')supplied=iqPlacementBoard(m,lang);
  else if(m.kind==='wall-garden')supplied=iqWallSketch(lang);
  else if(m.kind==='queue-periods')supplied=iqPeriodRecords(m,lang);
  else if(m.kind==='waits'||m.kind==='correction'){
    supplied=iqTable(z?'模擬輪候記錄':'Simulated wait records',z?['櫃位','依到達次序記錄的分鐘數']:['Desk','Minutes in arrival order'],
      [[z?'甲':'A',m.a.join(', ')],[z?'乙':'B',m.b.join(', ')]],'records');
  }
  return `<div class="iq-material" data-inquiry="${m.kind}"><p>${escape(q.rule[lang])}</p>${supplied}${iqNotebook(q,lang,worked)}</div>`;
}

const inquiryExplorers={
  'IQ-L1':{values:[1,2,3],label:{en:'Rows for 12 tables',zh:'把 12 張桌子排成多少行'}},
  'IQ-L2':{values:[1,2,3,4,5],label:{en:'Shorter side of a garden with 20 m of fence (m)',zh:'用 20 米圍欄時，花圃較短的邊長（米）'}},
  'IQ-L3':{values:[6,12,26],label:{en:'Last simulated wait (minutes)',zh:'最後一次模擬輪候時間（分鐘）'}}
};

export function inquiryExploreResult(id,value,lang){
  const n=Number(value),z=lang==='zh';
  if(!inquiryExplorers[id]?.values.includes(n))throw Error('Unknown investigation case.');
  if(id==='IQ-L1'){
    const cols=12/n,places=2*(cols+n);
    return iqGrid(n,cols,iqArrangement(n,cols,lang))+`<p>${z?`每條外露桌邊設一個座位。兩條長邊和兩條短邊共提供 ${places} 個座位。`:`One seat per exposed edge gives ${places} seats around the four sides.`}</p>`;
  }
  if(id==='IQ-L2'){
    const length=10-n;
    return iqGrid(n,length,z?`${n} 米乘 ${length} 米（每格 1 平方米）`:`${n} m by ${length} m (each square is 1 m²)`)+`<p>${z?`周界 20 米，種植面積 ${n*length} 平方米。`:`Perimeter 20 m. Planting area ${n*length} m².`}</p>`;
  }
  const waits=[4,5,5,5,n],{mean,median}=iqWaitSummary(waits);
  return iqTable(z?'更改一項記錄後':'After changing one record',z?['輪候時間（分鐘）','平均數（分鐘）','中位數（分鐘）']:['Waits (min)','Mean (min)','Median (min)'],[[waits.join(', '),mean,median]],'explorer');
}

const iqPracticeDesks={a:{quiet:[5,3],busy:[10,11,9,10]},b:{quiet:[5,6,4,5],busy:[12,10]}};
const iqPeriodLabels={all:{en:'All six visitors',zh:'全部六名訪客'},quiet:{en:'Quiet period',zh:'清閒時段'},busy:{en:'Busy period',zh:'繁忙時段'}};

export function iqPeriodResult(period,lang){
  if(!Object.hasOwn(iqPeriodLabels,period))throw Error('Unknown arrival period.');
  const z=lang==='zh';
  const rows=[iqPracticeDesks.a,iqPracticeDesks.b].map((desk,i)=>{
    const count=period==='all'?desk.quiet.length+desk.busy.length:desk[period].length;
    return [(z?['甲','乙']:['A','B'])[i],count,iqPeriodMeans(desk)[period]];
  });
  return iqTable(iqPeriodLabels[period][lang],z?['櫃位','記錄人數','平均輪候時間（分鐘）']:['Desk','Visitors recorded','Mean wait (min)'],rows,'period-summary');
}

export function iqPeriodExplorer(period,lang){
  const z=lang==='zh';
  return `<section class="panel iq-explorer"><h2>${z?'同一批訪客，分時段比較會怎樣？':'What happens if you compare the same arrival period?'}</h2>
    ${iqPeriodRecords(iqPracticeDesks,lang)}
    <label for="iq-period">${z?'選擇要比較的訪客':'Choose the visitors to compare'}</label>
    <select id="iq-period">${Object.entries(iqPeriodLabels).map(([key,label])=>`<option value="${key}"${key===period?' selected':''}>${label[lang]}</option>`).join('')}</select>
    <div id="iq-period-result" aria-live="polite">${iqPeriodResult(period,lang)}</div></section>`;
}

export function inquiryExplorer(lesson,value,lang){
  const {id}=lesson,cfg=inquiryExplorers[id],z=lang==='zh';
  return `<section class="panel iq-explorer"><h2>${z?'改變一個條件，再作檢驗':'Change one condition and test it'}</h2><label for="iq-case">${escape(cfg.label[lang])}</label>
    <select id="iq-case" data-iq-lesson="${id}">${cfg.values.map(v=>`<option value="${v}"${Number(value)===v?' selected':''}>${v}</option>`).join('')}</select>
    <div id="iq-result" aria-live="polite">${inquiryExploreResult(id,value,lang)}</div>
    <a href="#${lesson.connection}">${escape(lesson.connectionLabel[lang])}</a></section>`;
}
