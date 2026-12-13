export function quadDiagram({model:m},lang,worked=false){
 const {kind:k,x=65,a=7,b=10,show=0}=m,z=lang==='zh';
 const t=(en,zh)=>z?zh:en;
 const text=(u,v,s)=>`<text x="${u}" y="${v}">${s}</text>`;
 const stroke=(p,q,accent=false)=>`<path d="M${p}L${q}" fill="none" stroke="${accent?'#984409':'#17465a'}" stroke-width="${accent?2.5:2}"/>`;
 const poly=p=>`<polygon points="${p.join(' ')}" fill="#d9efea" stroke="#17465a" stroke-width="2"/>`;
 const mid=(p,q)=>p.map((v,i)=>(v+q[i])/2);
 const label=([u,v],name,dx,dy)=>text(u+dx,v+dy,name);
 let art='',caption=t('Sketch only','示意圖');
 if(k===14||k===15){
  const A=[86,25],B=[42,126],C=[242,126],D=mid(A,B),E=mid(A,C),F=[2*E[0]-D[0],E[1]];
  art=poly([A,B,C])+stroke(D,E,true)+label(A,'A',0,-5)+label(B,'B',-13,7)+label(C,'C',13,7)+label(D,'D',-14,5)+label(E,'E',6,-7);
  if(show){
   art+=stroke(E,F,true)+stroke(C,F)+label(F,'F',12,5);
   caption='DE = EF';
  }else caption=k===14&&!worked?'AD = DB   ·   AE = EC':'DE ∥ BC';
 }else if(k===16){
  const shift=Math.sqrt(b*b-a*a)*44/a;
  for(let j=0;j<3;j++){
   const y=31+44*j;
   art+=stroke([27,y],[294,y])+text(47,y-6,'ABC'[j])+text(195+(j-1)*shift,y-6,'DEF'[j]);
  }
  art+=stroke([57,31],[57,119],true)+stroke([183-shift,31],[183+shift,119],true);
  if(show){
   art+=stroke([183,31],[183,119])+text(176,24,'G')+text(183,137,'H');
  }
  caption=show?'GE = EH':worked?'DE = EF':'AD ∥ BE ∥ CF';
 }else if(k>=17){
  for(let i=0;i<2;i++){
   const u=17+157*i,w=k===18?(i?129:115):k===20?103:78,h=k===18?(i?53:67):78;
   const rad=(k===19&&i?x:90)*Math.PI/180,dx=k===20?16:h*Math.cos(rad),dy=h*Math.sin(rad);
   const A=[u,115],B=[u+w,115],C=[u+w+dx,115-dy],D=[u+dx,115-dy-(k===20?8:0)];
   art+=poly([A,B,C,D]);
   if(k===17||k===20)art+=stroke(A,C,true);
   if(k===20){
    const names=i?'PQRS':'ABCD';
    art+=label(A,names[0],0,17)+label(B,names[1],0,17)+label(C,names[2],0,-6)+label(D,names[3],0,-6);
   }
  }
  caption=k===19?`90°   ·   ${x}°`:k===20?`AC = PR = ${b} cm`:k===17?`${2*a} cm   ·   ${2*a} cm`:t('Compare the dimensions','比較長和闊');
 }else{
  const rad=x*Math.PI/180;
  let w=143,h=92,dx=38;
  if([2,5,8].includes(k)){dx=90*Math.cos(rad);h=90*Math.sin(rad);if(k===5)w=90;}
  if([4,11].includes(k))dx=0;
  if([6,13].includes(k)){dx=0;w=h;}
  if([3,9,12].includes(k)){
   const r=136,s=r*a/b,theta=(k===12?90:72)*Math.PI/180;
   const p=[r,0],q=[s*Math.cos(theta),s*Math.sin(theta)];
   const u=[(p[0]+q[0])/2,q[1]/2],v=[(p[0]-q[0])/2,-q[1]/2];
   const angle=Math.atan2(u[1],u[0]);
   w=Math.hypot(...u);dx=v[0]*Math.cos(angle)+v[1]*Math.sin(angle);h=v[0]*Math.sin(angle)-v[1]*Math.cos(angle);
   const scale=Math.min(98/h,211/(w+dx));w*=scale;h*=scale;dx*=scale;
  }
  const left=160-(w+dx)/2,base=77+h/2;
  const A=[left,base],B=[left+w,base],C=[left+w+dx,base-h],D=[left+dx,base-h],O=mid(A,C);
  art=poly([A,B,C,D])+label(A,'A',-13,8)+label(B,'B',13,8)+label(C,'C',12,-4)+label(D,'D',-12,-4);
  const both=[3,4,5,6,9,11,12,13].includes(k)||show===2;
  if(both||show===1||worked&&[1,7,10].includes(k))art+=stroke(A,C,true);
  if(both)art+=stroke(B,D)+label(O,'O',0,-11);
  if([2,5,8].includes(k))caption=`∠DAB = ${x}°`;
  if([4,11].includes(k))caption=worked?'AC = BD':caption;
  if([3,9].includes(k))caption=worked?'AO = OC   ·   BO = OD':caption;
  if(k===10)caption='AB ∥ CD';
  if([12,13].includes(k))caption='AC ⟂ BD';
  if(k===6&&worked)caption='∠BAC = 45°';
 }
 return `<figure class="as-figure qd-figure" data-phase="${worked?'worked':'question'}"><svg viewBox="0 0 320 164" role="img" aria-label="${k<14?'ABCD · ':k<=15?'△ABC · ':''}${caption}">${art}${text(160,157,caption)}</svg></figure>`;
}
