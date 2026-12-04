import {linkedRatioTerms,planKeyValues} from '../math/ratio-applications.mjs';

export function ratioWorkTable(q,lang,worked=false){
 const zh=lang==='zh',m=q.model;
 let caption,headings,rows,plan='';
 if(q.diagram.type==='ratio-link'){
  caption=zh?'統一 B 的份數':'Match the two B terms';
  headings=[zh?'比較':'Comparison','A','B','C'];
  rows=[['A:B',m.left[0],m.left[1],'—'],['B:C','—',m.right[0],m.right[1]],
   ['A:B:C',...(worked?linkedRatioTerms(m):['','',''])]];
 }else{
  caption=zh?'公園平面圖的長度':'Lengths on the park plan';
  headings=[zh?'線段或小徑':'Feature',zh?'圖上（厘米）':'Plan (cm)',zh?'實際（米）':'Ground (m)'];
  const values=planKeyValues(m);
  rows=[[zh?'參考線':'Reference line',m.referenceCm,m.referenceMetres],
   [zh?'小徑':'Path',worked||m.mode==='ground'?values.plan:'',worked||m.mode==='plan'?values.ground:'']];
  const planCm=m.mode==='ground'?m.given:m.given*m.referenceCm/m.referenceMetres;
  const pixelsPerCm=145/Math.max(m.referenceCm,planCm);
  const referenceWidth=m.referenceCm*pixelsPerCm,pathLength=planCm*pixelsPerCm;
  const left=105-referenceWidth/2,right=105+referenceWidth/2;
  // Four equal legs. The diagonals use a 3:4:5 triangle, so the whole path
  // and the reference line keep their labelled length ratio at every zoom.
  const pathStart=310-.45*pathLength;
  const pathPoints=[[0,0],[.2,-.15],[.45,-.15],[.65,0],[.9,0]]
   .map(([x,y])=>(pathStart+x*pathLength).toFixed(3)+','+(58+y*pathLength).toFixed(3)).join(' ');
  plan=`<svg class="rp-plan" viewBox="0 0 420 80" role="img" aria-label="${zh?'公園示意圖，長度見下表。':'Schematic park plan. The table gives the labelled lengths.'}"><rect x="1" y="1" width="418" height="78" rx="5" fill="#f2f7f5" stroke="#9cb6ac"/><g fill="none" stroke="#235b55" stroke-width="3"><line data-rp-reference x1="${left}" x2="${right}" y1="51" y2="51"/><path d="M${left} 46v10M${right} 46v10"/><polyline data-rp-path points="${pathPoints}"/></g><g fill="#183a38" font-size="14" text-anchor="middle"><text x="105" y="23">${zh?'參考線':'Reference line'}</text><text x="310" y="23">${zh?'小徑':'Path'}</text></g></svg>`;
 }
 return plan+`<table class="rp-worktable" data-rp-table="${worked?'worked':'pupil'}"><caption>${caption}</caption><thead><tr>${headings.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([label,...cells])=>`<tr><th scope="row">${label}</th>${cells.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

export function ratioDiagram(d,lang='en'){
 const z=lang==='zh';
 if(d.kind==='parts'){
  const total=d.parts.reduce((a,b)=>a+b,0),unit=400/total;let x=40;
  const groups=d.parts.map((n,i)=>{const rects=Array.from({length:n},(_,j)=>`<rect x="${x+j*unit}" y="45" width="${unit}" height="32" fill="${['#d4eae4','#f5e3c4','#dce8f1'][i]}" stroke="#176d65"/>`).join(''),label=`<text x="${x+n*unit/2}" y="30">${'ABC'[i]}: ${n}</text>`;x+=n*unit;return label+rects;}).join('');
  return `<svg class="ratio-model" viewBox="0 0 480 110" role="img" aria-label="${z?'分配份數':'Ratio parts'}: ${d.parts.join(':')}. ${z?'未標出所求體積。':'The requested volume is not shown.'}"><g text-anchor="middle" font-size="18" fill="#173349">${groups}<text x="240" y="104">${z?'同一大小的份':'Equal-sized parts'}</text></g></svg>`;
 }
 if(d.kind==='table'){
  const labels={workers:['workers','人數'],input:['input','輸入'],output:['output','輸出']},label=s=>labels[s]?.[z?1:0]||s,height=50+d.rows.length*38;
  return `<svg class="ratio-model" viewBox="0 0 480 ${height}" role="img" aria-label="${label(d.left)} / ${label(d.right)}: ${d.rows.map(r=>r.join(' / ')).join('; ')}"><g fill="none" stroke="#8eaaa5"><rect x="60" y="4" width="360" height="${height-8}" rx="6"/><path d="M240 4V${height-4}M60 43H420"/>${d.rows.slice(1).map((_,i)=>`<path d="M60 ${81+i*38}H420"/>`).join('')}</g><g text-anchor="middle" fill="#173349" font-size="19"><text x="150" y="30">${label(d.left)}</text><text x="330" y="30">${label(d.right)}</text>${d.rows.map(([a,b],i)=>`<text x="150" y="${70+i*38}">${a}</text><text x="330" y="${70+i*38}">${b}</text>`).join('')}</g></svg>`;
 }
 return `<svg class="ratio-model" viewBox="0 0 480 150" role="img" aria-label="${z?'示意平面圖，不按螢幕比例；標示長度':'Schematic plan, not to screen scale; labelled length'} ${d.label}, 1:${d.scale}"><path d="M70 55H410V100H70Z" fill="#e0efeb" stroke="#176d65" stroke-width="2"/><path d="M70 30H410M70 23V37M410 23V37" fill="none" stroke="#173349"/><g text-anchor="middle" font-size="18" fill="#173349"><text x="240" y="22">${d.label}</text><text x="240" y="80">1:${d.scale}</text><text x="240" y="136">${z?'只用標示數值，不要量度':'Use labels; do not measure'}</text></g></svg>`;
}
