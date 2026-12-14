import {fcPoints,fcSlope,fcCrossing,fcSmoothReading} from '../math/frequency.mjs';

export function frequencyDiagram(q,lang,worked=false){
 const m=q.model,n=m.kind,t=(en,zh)=>lang==='zh'?zh:en;
 if(n===4||n===1){
  const lo=m.base+10*m.j,mid=lo+5;
  const axis='<path d="M40 70H340M40 60V80M340 60V80" stroke="#23475e" fill="none" stroke-width="2"/>';
  const label=(x,y,v)=>`<text x="${x}" y="${y}" style="text-anchor:middle;font-size:15px">${v}</text>`;
  const title=t('Height (cm)','高度（cm）');
  const mark=worked?label(190,54,n===4?mid:'f = '+m.f[m.j]):'';
  return `<figure class="as-figure fc-figure" data-phase="${worked?'worked':'question'}"><svg viewBox="0 0 380 118" role="img" aria-label="${title} · [${lo}, ${lo+10})">${axis}${label(190,24,title)}${label(40,100,lo)}${label(340,100,lo+10)}${mark}<circle cx="40" cy="70" r="5" fill="#12675c"/><circle cx="340" cy="70" r="5" stroke="#12675c" stroke-width="2" fill="white"/></svg></figure>`;
 }
 const convert=n===7||n===8;
 const draw=(cumulative,curve,blank,guides=[])=>{
  const pts=fcPoints(m,cumulative),min=pts[0][0],max=pts.at(-1)[0],top=cumulative?20:10;
  const X=x=>44+300*(x-min)/(max-min),Y=y=>206-170*y/top;
  const title=cumulative?t('Cumulative frequency','累積頻數'):t('Frequency','頻數');
  const label=(x,y,s)=>`<text x="${x}" y="${y}" fill="#143847" style="font-size:14px;text-anchor:middle">${s}</text>`;
  const path=(d,col,width=1,dash='')=>`<path d="${d}" stroke="${col}" stroke-width="${width}" fill="none" stroke-dasharray="${dash}"/>`;
  let art=label(192,21,title);
  for(let i=0;i<=top;i++){
   art+=path('M44 '+Y(i)+'H344',i%2?'#dce5ed':'#a4bbc7');
   if(i%2===0)art+=label(24,Y(i)+5,i);
  }
  for(let v=min;v<=max;v+=2)art+=path('M'+X(v)+' 36V206',v%10===min%10?'#9cb1c0':'#dce5ed');
  for(const [x] of pts)art+=label(X(x),225,x);
  art+=path('M44 36V206H344','#23475e',1.8)+label(191,246,t('Height (cm)','高度（cm）'));
  if(!blank){
   let d='M44 206';
   for(let i=1;i<pts.length;i++){
    const [x0,y0]=pts[i-1],[x,y]=pts[i];
    if(curve)d+='C'+X(x0+10/3)+' '+Y(y0+fcSlope(pts,i-1)/3)+' '+X(x-10/3)+' '+Y(y-fcSlope(pts,i)/3)+' '+X(x)+' '+Y(y);
    else d+='L'+X(x)+' '+Y(y);
   }
   art+=path(d,'#006961',2.8);
   for(const [x,y] of pts)art+=`<circle cx="${X(x)}" cy="${Y(y)}" r="3.6" fill="#143847"/>`;
   for(const [x,y] of guides)art+=path('M44 '+Y(y)+'H'+X(x)+'V206','#b33d14',2,'5 3');
  }
  const alt=title+' · '+t('Height (cm)','高度（cm）')+' · '+(blank?t('plotting grid','繪圖方格'):pts.map(p=>p.join(', ')).join(' / '));
  return `<svg viewBox="0 0 380 254" role="img" aria-label="${alt}">${art}</svg>`;
 };
 const blank=n<=8&&!worked,guides=[];
 if(worked){
  if(n>=13)for(const y of (m.level?[m.level]:n===16?[5,10,15,16]:[(n-12)*5]))guides.push([m.curve?fcSmoothReading(m,y):fcCrossing(m,y),y]);
  else if(n===11||n===12)guides.push(...fcPoints(m,true).slice(m.j,m.j+(n===11?2:1)));
  else if(m.j!==undefined)guides.push(fcPoints(m,false)[m.j+1]);
 }
 const src=convert?draw(!m.cumulative,false,false):'';
 return `<figure class="as-figure fc-figure${convert?' fc-pair':''}" data-phase="${worked?'worked':'question'}">${src}${draw(m.cumulative,m.curve,blank,guides)}</figure>`;
}
