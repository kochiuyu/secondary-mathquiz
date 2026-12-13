import {groupedSummary} from '../math/grouped.mjs';
import {escape} from './math.mjs';

function gmTable(caption,headings,rows){
  const head=headings.map(h=>`<th scope="col">${escape(h)}</th>`).join('');
  const body=rows.map(([name,...values])=>`<tr><th scope="row">${escape(name)}</th>${values.map(v=>`<td>${escape(v)}</td>`).join('')}</tr>`).join('');
  return `<table class="od-table gm-table"><caption>${escape(caption)}</caption><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

function gmWaitTable(m,lang,worked){
  const z=lang==='zh',mid=m.kind==='mean',mode=m.kind==='mode';
  const heads=z?['輪候時間 t（分鐘）','頻數']:['Wait t (min)','Frequency'];
  const extra=worked&&mid,median=['median','boundary','recover'].includes(m.kind);
  if(extra)heads.push(...(z?['組中點','乘積']:['Class mark','Product']));
  if(worked&&median)heads.push(z?'累積頻數':'Running total');
  const rows=m.counts.map((f,i)=>{
    const lo=m.start+i*m.width,hi=lo+m.width;
    const values=[`${lo} ≤ t < ${hi}`,f??'?'];
    if(extra)values.push((lo+hi)/2,(lo+hi)/2*f);
    if(worked&&median)values.push(m.counts.slice(0,i+1).reduce((s,v)=>s+v,0));
    if(worked&&mode&&f===Math.max(...m.counts))values[1]+=z?'（最高）':' (highest)';
    return values;
  });
  return gmTable(z?'乘客輪候時間分佈':'Waiting times at a bus stop',heads,rows);
}

// X starts at the first boundary. Mark the crossing only on a solution or in the explorer.
export function gmPolygon(m,lang,worked=false){
  const z=lang==='zh',{n,cumulative,median}=groupedSummary(m);
  const x=t=>42+(t-m.start)/(m.width*m.counts.length)*260,y=f=>181-f/n*150;
  const times=cumulative.map((_,i)=>m.start+i*m.width);
  const points=times.map((t,i)=>[x(t),y(cumulative[i])]);
  const level=y(n/2),cross=x(median);
  const label=z?'累積頻數':'Cumulative frequency',unit=z?'輪候時間 t（分鐘）':'Waiting time t (minutes)';
  const alt=(z?'累積頻數多邊形。各頂點（分鐘，累積頻數）為 ':'Cumulative frequency polygon. Vertices (minutes, cumulative frequency) are ')+
    times.map((t,i)=>`(${t}, ${cumulative[i]})`).join(', ')+(worked?`. ${n/2} → ${median}`:'');
  const grid=Array.from({length:11},(_,i)=>{
    const f=n*i/10,h=y(f);
    return `<path d="M42 ${h}H302"/><text x="23" y="${h+4}">${f}</text>`;
  }).join('');
  const ticks=times.map(t=>`<path d="M${x(t)} 31V181"/><text x="${x(t)}" y="200">${t}</text>`).join('');
  return `<figure class="gm-polygon"><svg viewBox="0 0 326 233" role="img" aria-label="${escape(alt)}">
    <text x="163" y="16">${label}</text>
    <g class="gm-grid">${grid}${ticks}</g>
    <path d="M42 29V181H306" stroke="#244653" stroke-width="1.6" fill="none"/>
    <polyline fill="none" stroke="#11655c" stroke-width="2.6" points="${points.map(p=>p.join(',')).join(' ')}"/>
    ${points.map(([a,b])=>`<circle cx="${a}" cy="${b}" r="3.2" fill="#11655c"/>`).join('')}
    ${worked?`<g class="gm-guide" stroke="#973613" stroke-width="2.1" fill="none"><path stroke-dasharray="5 3" d="M42 ${level}H${cross}V181"/><circle cx="${cross}" cy="${level}" r="5"/></g>`:''}
    <text x="163" y="224">${unit}</text></svg>
    ${worked?`<figcaption>${z?'總頻數的一半':'Half the total'} ${n/2} → ${z?'估計中位數':'estimated median'} ${median} ${z?'分鐘':'min'}</figcaption>`:''}</figure>`;
}

function gmGroupMaterial(q,lang,worked){
  const z=lang==='zh',m=q.model;
  const model=worked&&m.kind==='recover'?{...m,counts:m.counts.map(n=>n??Number(q.answer))}:m;
  const rows=gmWaitTable(model,lang,worked);
  if(['median','boundary'].includes(m.kind))return `<div class="gm-pair">${rows}${gmPolygon(m,lang,worked)}</div>`;
  if(m.kind==='compare'){
    const samples=[m.first,m.second].map((v,i)=>[i?'B':'A',v.join(', '),...(worked?[v.reduce((s,n)=>s+n,0),v[2]]:[])]);
    const heads=z?['樣本','時間（分鐘）']:['Sample','Waits (min)'];
    if(worked)heads.push(...(z?['總和','中位數']:['Sum','Median']));
    return '<div class="gm-compare">'+gmTable(z?'原始輪候時間':'Original waits',heads,samples)+rows+'</div>';
  }
  return rows;
}

function gmWeightedMaterial(q,lang,worked){
  const z=lang==='zh',m=q.model,groups=m.kind==='groups',stops=m.kind==='passengers';
  if(groups||stops){
    const caption=groups?(z?'每人的閱讀時間':'Reading time per pupil'):(z?'兩個巴士站的輪候時間':'Waiting times at two bus stops');
    const heads=z?[groups?'組別':'車站',groups?'學生人數':'乘客人數','平均時間（分鐘）']:[groups?'Group':'Stop',groups?'Pupils':'Passengers','Mean (min)'];
    if(worked&&stops)heads.push(z?'總時間（分鐘）':'Total (min)');
    return gmTable(caption,heads,m.means.map((v,i)=>[i?'B':'A',m.sizes[i],v,...(worked&&stops?[v*m.sizes[i]]:[])]));
  }
  const report=m.kind==='report',selection=m.kind==='selection',plans=m.kind==='weights';
  const labels=selection?(z?['筆試','面試']:['Written test','Interview']):(z?['小測','專題研習','考試']:['Quiz','Project','Exam']);
  const marks=selection?[m.written,worked?q.answer:'?']:m.marks;
  const heads=z?['項目','分數']:['Component','Mark'];
  if(plans)heads.push(...(z?['權數 A','權數 B']:['Weight A','Weight B']));
  else heads.push(z?'權數':'Weight');
  if(worked&&!plans)heads.push(report?(z?'加權分數':'Contribution'):(z?'乘積':'Product'));
  const rows=marks.map((v,i)=>{
    const row=[labels[i],v,m.weights[i]+(report?'%':'')];
    if(plans)row.push(m.next[i]);
    else if(worked)row.push(v*m.weights[i]/(report?100:1));
    return row;
  });
  return gmTable(selection?(z?'模擬甄選':'Sample selection rule'):(z?'各項滿分均為 100 分':'Each mark is out of 100'),heads,rows);
}

export function groupedDiagram(q,lang='en',worked=false){
  const content=q.model.counts?gmGroupMaterial(q,lang,worked):gmWeightedMaterial(q,lang,worked);
  return `<div class="gm-material" data-stage="${worked?'worked':'given'}">${content}</div>`;
}
