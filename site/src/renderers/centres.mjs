// Use the same Euclidean construction for the explorer, worked examples and print.
export function tcGeometry(shape='acute'){
 const A=shape==='right'?[0,98]:shape==='obtuse'?[55,54]:[65,122],B=[0,0],C=[174,0];
 const d=([x,y],[u,v])=>Math.hypot(x-u,y-v),a=d(B,C),b=d(C,A),c=d(A,B);
 const I=A.map((x,i)=>(a*x+b*B[i]+c*C[i])/(a+b+c));
 const O=[87,(c*c-174*A[0])/(2*A[1])];
 const G=A.map((x,i)=>(x+B[i]+C[i])/3),H=G.map((x,i)=>3*x-2*O[i]);
 return {A,B,C,I,O,G,H};
}
export function centresDiagram({model:m},lang,worked=false){
 const k=m.kind,z=lang==='zh',ink='#19394b',teal='#00736a',red='#a43518';
 const line=(p,q,color=ink,dash='')=>`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${color}" stroke-width="1.7" stroke-dasharray="${dash}"/>`;
 const label=([x,y],s,dx=0,dy=0)=>`<text x="${x+dx}" y="${y+dy+4}" text-anchor="middle" font-size="13" font-weight="600" fill="${ink}" stroke="white" stroke-width="3" paint-order="stroke">${s}</text>`;
 const dot=([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="${red}"/>`;
 const mix=(p,q,t=.5)=>p.map((v,i)=>v+t*(q[i]-v)),dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
 const toward=(p,q,n)=>mix(p,q,n/dist(p,q));
 const square=(p,q,r)=>{
  if(Math.min(dist(p,q),dist(p,r))<6)return '';
  const u=toward(p,q,6),v=toward(p,r,6),w=u.map((x,i)=>x+v[i]-p[i]);
  return line(u,w,red)+line(v,w,red);
 };
 const foot=(p,q,r)=>mix(q,r,((p[0]-q[0])*(r[0]-q[0])+(p[1]-q[1])*(r[1]-q[1]))/dist(q,r)**2);
 let art='',caption='';
 if(k<=2){
  const A=[160,29],P=[160,94],h=(m.r||32)*Math.PI/180;
  for(const s of [-1,1]){
   const B=[160+s*(123-A[1])*Math.tan(h),123],D=foot(P,A,B);
   art+=line(A,B)+line(P,D,teal)+square(D,A,P)+label(B,s<0?'B':'C',s*10,5)+label(D,s<0?'D':'E',s*12,-6);
  }
  art+=line(A,P,red,'5 3')+dot(P)+label(P,'P',0,13)+label(A,'A',0,-8);
  caption=worked||k===1?'∠BAP = ∠PAC':'PD = PE';
 }else if(k<=4){
  const a=m.a||8,w=Math.sqrt(10*a+25),scale=Math.min(88/w,114/a);
  const B=[160-a*scale,119],C=[160+a*scale,119],M=[160,119],P=[160,119-w*scale];
  art=line(B,C)+line(B,P,teal)+line(C,P,teal)+dot(P)+label(B,'B',-10,3)+label(C,'C',10,3)+label(P,'P',0,-11);
  if(k===3||worked)art+=line(P,M,red,'5 3')+square(M,C,P)+label(M,'M',0,12);
  caption=worked||k===4?'PB = PC':'BM = MC';
 }else{
  const name=({5:'I',6:'O',7:'I',8:'O',9:'G',10:'H'})[k],g=tcGeometry(m.shape),p=g[name];
  const radius=name==='I'?p[1]:name==='O'?dist(p,g.A):0;
  const ymin=Math.min(0,p[1]-(worked?radius:0)),ymax=Math.max(g.A[1],p[1]+(worked?radius:0));
  const scale=93/(ymax-ymin),map=([x,y])=>[160+(x-87)*scale,122-(y-ymin)*scale];
  const V=[g.A,g.B,g.C].map(map),P=map(p);
  if(worked&&radius)art+=`<circle cx="${P[0]}" cy="${P[1]}" r="${radius*scale}" stroke="${red}" stroke-width="1.6" fill="none"/>`;
  V.forEach((v,i)=>{
   const q=V[(i+1)%3],r=V[(i+2)%3],mid=mix(q,r);
   art+=line(q,r);
   if(!worked&&((k===8&&i===0)||([7,9,10].includes(k)&&i===2)))return;
   if(name==='O'){
    const t=dist(mid,P)<.01?[mid[0]+r[1]-q[1],mid[1]+q[0]-r[0]]:P;
    art+=line(toward(mid,t,-9),toward(mid,t,Math.max(22,dist(mid,P)+9)),teal,'5 3')+square(mid,q,t)+dot(mid);
    if(worked)art+=line(P,v,red);
   }else if(name==='G'){
    art+=line(v,mid,teal)+dot(mid);
    if(i===0)art+=label(mid,'M',0,12);
   }else if(name==='I'){
    art+=line(v,P,teal,'5 3');
    if(worked||i===0&&k===5){
     const f=foot(P,q,r);
     art+=line(P,f,red)+square(f,q,P);
    }
   }else{
    const f=foot(v,q,r);
    art+=line(v,f,teal)+line(f,P,teal,'4 3')+square(f,dist(f,q)>8?q:r,v);
    if(dist(f,q)+dist(f,r)>dist(q,r)+.01)art+=line(f,dist(f,q)<dist(f,r)?q:r,ink,'2 3');
   }
  });
  V.forEach((v,i)=>art+=label(v,i===1&&name==='H'&&m.shape==='right'?'B = H':'ABC'[i],i===0?0:i===1?-13:11,i===0?-8:8));
  art+=dot(P);
  if(!(name==='H'&&m.shape==='right'))art+=label(P,name,12,name==='G'?8:-8);
  caption=worked?({I:z?'內切圓':'Incircle',O:'OA = OB = OC',G:z?'三條中線':'Three medians',H:z?'三條高線':'Three altitudes'})[name]:'△ABC';
 }
 return `<figure class="as-figure tc-figure" data-phase="${worked?'worked':'question'}"><svg viewBox="0 0 320 164" role="img" aria-label="${caption} · ${z?'示意圖':'schematic'}">${art}${label([160,152],caption)}</svg></figure>`;
}
