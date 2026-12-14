import {escape} from './math.mjs';

const arcInk='#153d52',arcBlue='#147267',arcEdge='#a64616',arcSoft='#c8e6df';
function arcPoint(x,y,r,angle){
  const t=angle*Math.PI/180;
  return [x+r*Math.sin(t),y-r*Math.cos(t)].map(v=>+v.toFixed(3)).join(' ');
}
const arcPath=(d,stroke=arcInk,width=2,fill='none',dash='')=>
  `<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="${fill}" stroke-linejoin="round"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
const arcLabel=(x,y,t,kind='')=>`<text x="${x}" y="${y}" class="${kind}">${escape(t)}</text>`;
const arcCircle=(x,y,r,fill='none')=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${arcInk}" stroke-width="1.6" fill="${fill}"/>`;
const arcCentre=(x,y)=>`<circle cx="${x}" cy="${y}" r="3.1" fill="${arcInk}"/>`;
const arcCurve=(x,y,r,a)=>`A ${r} ${r} 0 ${a>180?1:0} 1 ${arcPoint(x,y,r,a)}`;

// Start at twelve o’clock. Use the same sweep for the region, outer rim and angle mark.
function arcSlice(x,y,r,a,{n=0,inner=0,area=false,gap=false}={}){
  const p=(rho,t)=>arcPoint(x,y,rho,t),curve=rho=>`M ${p(rho,0)} ${arcCurve(x,y,rho,a)}`;
  const rest=inner?`L ${p(inner,a)} A ${inner} ${inner} 0 ${a>180?1:0} 0 ${p(inner,0)} Z`:`L ${x} ${y} Z`;
  let svg=arcPath(`M ${p(r,0)} A ${r} ${r} 0 1 0 ${p(r,180)} A ${r} ${r} 0 1 0 ${p(r,0)}`,'#70838d',1.4,'none','4 4');
  svg+=arcPath(curve(r)+' '+rest,arcInk,1.9,area?arcSoft:'#e9f3f7');
  if(n)for(let i=1;i<n;i++){
    const t=360*i/n;
    if(t!==a)svg+=arcPath(`M ${x} ${y} L ${p(r,t)}`,'#526873',1.1,'none','3 3');
  }
  if(inner)svg+=arcPath(curve(inner),arcBlue,3)+arcPath(`M ${p(inner,0)} L ${x} ${y} L ${p(inner,a)}`,arcInk,1.5,'none','3 3');
  if(!n){
    const v=inner?Math.min(13,inner*.7):r*.31;
    svg+=arcPath(gap?`M ${p(v,a)} A ${v} ${v} 0 0 1 ${p(v,0)}`:curve(v),arcEdge,2);
  }
  return svg+arcPath(curve(r),area?arcBlue:arcEdge,area?3:5)+arcCentre(x,y);
}
function arcPolygon(n,refine){
  const points=k=>Array.from({length:k},(_,i)=>arcPoint(76,77,64,360*i/k)).join(' L ');
  return arcCircle(76,77,64,'#fff4df')+
    (refine?arcPath('M '+points(2*n)+' Z',arcEdge,2,'#eebd7a'):'')+
    arcPath('M '+points(n)+' Z',arcBlue,2,arcSoft)+arcPath('M 76 77 V 13',arcInk,1.5)+arcCentre(76,77);
}
function arcComposite(m,worked){
  const bed=m.kind==='bed',height=bed?2*m.r:m.h,s=Math.min(98/height,256/(m.w+(bed?m.r:0)));
  const w=m.w*s,h=height*s,r=m.r*s,x=(320-w-(bed?r:0))/2,y=78-h/2,X=x+w,Y=y+h;
  const length=arcLabel(x+w/2,Y+19,m.w+' m');
  if(bed){
    const rim=`M ${X} ${y} A ${r} ${r} 0 0 1 ${X} ${Y}`;
    return arcPath(rim+` H ${x} V ${y} Z`,arcInk,worked?3:2,arcSoft)+
      arcPath(rim,arcEdge,3.5)+arcPath(`M ${X} ${y} V ${Y}`,arcInk,1.5,'none','5 4')+
      arcCentre(X,y+r)+length+arcLabel(X-30,y+r+5,2*m.r+' m');
  }
  const cut=`M ${X-r} ${y} A ${r} ${r} 0 0 0 ${X} ${y+r}`;
  return arcPath(cut+` V ${Y} H ${x} V ${y} Z`,arcInk,2,arcSoft)+
    arcPath(cut,arcEdge,3)+arcPath(`M ${X-r} ${y} H ${X} V ${y+r}`,arcInk,1.6,'none','4 3')+
    arcCentre(X,y)+length+arcLabel(x+28,83,m.h+' m')+arcLabel(X-r/2,20,'r = '+m.r+' m');
}
function arcPanel(lines){
  return lines.map((t,i)=>arcLabel(232,80+(i-(lines.length-1)/2)*30,t,i===0?'as-tag':'')).join('');
}
export function sectorDiagram(q,lang,worked=false){
  const m=q.model,z=lang==='zh',t=(en,zh)=>z?zh:en;
  let art='',label='',lines=[];
  if(m.kind==='bed'||m.kind==='cut'){
    art=arcComposite(m,worked);
    label=m.kind==='bed'?t('Rectangle joined to a semicircle along the dashed diameter.','長方形沿虛線所示的直徑連接半圓。'):
      t('A quarter disc is missing from the top right corner.','右上角切去四分之一圓。');
  }else if(['compareArea','compareArc'].includes(m.kind)){
    const area=m.kind==='compareArea';
    art=arcSlice(66,72,31,m.a,{area})+arcSlice(232,72,62,m.b,{area})+
      arcLabel(66,154,`A · ${m.r} cm · ${m.a}°`)+arcLabel(232,154,`B · ${m.r2} cm · ${m.b}°`);
    label=t('Two circles with radius and central angle shown beneath each.','兩圓下方分別標示半徑和圓心角。');
  }else if(['dissect','estimate','polygon'].includes(m.kind)){
    const grow=m.kind==='dissect'&&worked;
    art=arcPolygon(m.n,grow);
    lines=[t(`${m.n} sides`,`${m.n} 條邊`)];
    if(grow)lines.push(t('After one step','第一次加倍後'),t(`${m.n*2} sides`,`${m.n*2} 條邊`));
    else if(m.r)lines.push(`r = ${m.r} cm`,`A ≈ ${m.area} cm²`);
    else lines.push(t('Doublings','加倍次數'),m.steps);
    label=t('A regular polygon with every vertex on the circle.','正多邊形的所有頂點都在圓周上。');
  }else if(['radius','diameter','history','difference','inverse'].includes(m.kind)){
    const diameter=m.kind!=='radius',u=m.kind==='difference'?'mm':'cm';
    art=arcCircle(76,77,63,arcSoft)+arcPath(`M ${diameter?13:76} 77 H 139`,arcEdge,3)+arcCentre(76,77);
    lines=m.d?[t('Diameter','直徑'),`d = ${m.d} ${u}`,'C ≈ ?']:[`A = ${m.k}π cm²`,diameter?'d = ?':'r = ?'];
    if(worked&&m.k){
      const r=Math.sqrt(m.k);
      lines=[lines[0],`r = ${r} cm`,...(diameter?[`d = ${2*r} cm`]:[])];
    }
    label=diameter?t('A diameter crosses the centre.','直徑通過圓心。'):t('A radius joins the centre to the rim.','半徑連接圓心和圓周上的一點。');
  }else{
    const area=!['parts','angle','turn'].includes(m.kind);
    art=arcSlice(76,77,63,m.a,{area,n:m.n,inner:m.inner?63*m.inner/m.r:0,gap:m.kind==='remainder'});
    const angle=`${m.a}°`,radius=`r = ${m.r} cm`;
    if(m.kind==='angle')lines=[`r = ${m.r} m`,`ℓ = ${m.k}π m`,worked?angle:'θ = ?'];
    else if(m.kind==='parts')lines=[radius,t(`${m.m} of ${m.n} parts`,`${m.n} 份中的 ${m.m} 份`),...(worked?[angle]:[])];
    else if(m.kind==='formula')lines=[`d = ${m.r*2} cm`,angle,...(worked?[radius]:[])];
    else if(m.kind==='remainder')lines=[radius,t(`Gap ${m.gap}°`,`缺口 ${m.gap}°`),...(worked?[t('Left ','餘下 ')+angle]:[])];
    else if(m.kind==='reach')lines=[angle,`A = ${m.k}π m²`,worked?`r = ${q.answer} m`:'r = ?'];
    else if(m.kind==='sweep')lines=[angle,`R = ${m.r} cm`,`r = ${m.inner} cm`];
    else lines=[angle,radius];
    label=m.kind==='sweep'?t('The blade sweeps the strip between two concentric arcs.','雨刷掃過兩條同心圓弧之間的帶狀部分。'):
      area?t('The shaded region is the sector under consideration.','陰影部分是所考慮的扇形。'):t('The thick curve marks the selected arc.','粗線表示選取的弧。');
  }
  const alt=escape([label,...lines].join(' '));
  return `<figure class="as-figure" data-phase="${worked?'worked':'question'}"><svg viewBox="0 0 320 164" role="img" aria-label="${alt}"><title>${alt}</title>${art}${arcPanel(lines)}</svg></figure>`;
}
