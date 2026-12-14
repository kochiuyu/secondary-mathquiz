function simStage(n,square){
 const paths=[];
 function part(x,y,w,k){
  const d=w/(square?3:2),h=w*Math.sqrt(3)/2;
  if(k===0){
   paths.push(square?`M${x} ${y}h${w}v${w}h-${w}Z`:`M${x} ${y}h${w}l-${w/2} -${h}Z`);
  }else if(square){
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==1||j!==1)part(x+i*d,y+j*d,d,k-1);
  }else{
   part(x,y,d,k-1);part(x+d,y,d,k-1);part(x+d/2,y-h/2,d,k-1);
  }
 }
 if(square)part(99,6,122,n);else part(87,130,146,n);
 return '<path fill="#13645e" stroke="none" d="'+paths.join('')+'"/>';
}
export function similarDiagram({model:m},lang,worked=false){
 const {kind:k,a,b,x,y,n}=m,z=lang==='zh';
 const txt=(u,v,s)=>`<text x="${u}" y="${v}">${s}</text>`;
 const shape=(points,fill='#d5efeb')=>`<polygon points="${points.join(' ')}" fill="${fill}" stroke="#174660" stroke-width="2"/>`;
 const line=(u,v,r,s)=>`<path d="M${u} ${v}L${r} ${s}" stroke="#11564b" stroke-width="2"/>`;
 let art='',label=z?'示意圖':'Sketch';
 if(k>=13){
  const stage=k===13&&worked?n+1:n;
  label=(z?'階段 ':'Stage ')+stage;
  art=simStage(stage,k===16);
 }else if(k===9){
  const f=a/b,u=54+132*f,v=118-99*f;
  art=shape([[54,118],[186,118],[186,19]])+shape([[54,118],[u,118],[u,v]],'#f9dfa7')+
   txt(39,124,'A')+txt(198,130,'B')+txt(200,22,'C')+txt(u,136,'D')+txt(u-9,v-6,'E');
  label=worked?'AD ↔ AB   ·   DE ↔ BC':'DE ∥ BC';
 }else if(k>=10){
  const side=k===10?96:66,h=k===10?72:66;
  art=shape([[75-side/2,106],[75+side/2,106],[75+side/2,106-h],[75-side/2,106-h]]);
  if(k===11){
   const dx=72*Math.cos(x*Math.PI/180),dy=72*Math.sin(x*Math.PI/180);
   art+=shape([[173,106],[245,106],[245+dx,106-dy],[173+dx,106-dy]])+txt(216,99,x+'°');
  }else{
   const w=k===10?128:136,H=k===10?96:68;
   art+=shape([[235-w/2,118],[235+w/2,118],[235+w/2,118-H],[235-w/2,118-H]]);
   if(k===10)art+=line(27,106,123,34)+line(171,118,299,22);
  }
  label=k===10?`${4*a} cm     →     ${4*b} cm`:k===11?`90°     ·     ${x}°`:`${a} × ${a}     →     ${2*b} × ${b}`;
 }else{
  const rad=d=>d*Math.PI/180;
  function triangle(second){
   let u=1,h=.75;
   if(k===3||k===4){
    const r=Math.sin(rad(y))/Math.sin(rad(180-x-y));
    u=r*Math.cos(rad(x));h=r*Math.sin(rad(x));
   }else if(k===6){
    u=1-.75*Math.cos(rad(x));h=.75*Math.sin(rad(x));
   }else if(k===7){
    const r=Math.cos(rad(30))+(second?1:-1)*Math.sqrt(.75**2-.25);
    u=r*Math.cos(rad(30));h=r/2;
   }
   const w=Math.min(110/Math.max(1,u),92/h)*(m.factor?(second?Math.min(1,m.factor):Math.min(1,1/m.factor)):second?1:k===8?a/b:.82);
   const sign=second&&k!==8?-1:1,base=second?(k===8?178:291):25;
   const A=[base,118],B=[base+sign*w,118],C=[base+sign*w*u,118-h*w];
   let s=shape([A,B,C],second?'#fae4b6':'#d5efeb');
   if(k===8)return s+line(B[0]-7,118,B[0]-7,111)+line(B[0]-7,111,B[0],111);
   return s+txt(A[0]-sign*9,134,second?'P':'A')+txt(B[0]+sign*9,134,second?'Q':'B')+txt(C[0],C[1]-6,second?'R':'C');
  }
  art=triangle(false)+triangle(true);
  label=k===8?(z?'桿和塔的影子':'Pole and tower shadows'):k===7?(z?'兩種可能的形狀':'Two possible shapes'):
   worked?'A ↔ P   ·   B ↔ Q   ·   C ↔ R':(z?'示意圖，勿量度':'Sketch only. Do not measure.');
  if(k===7&&!worked)label=z?'示意圖，勿量度':'Sketch only. Do not measure.';
 }
 const alt=k===13?(z?'每角有較小的三角形，中央留空。':'Small triangles occupy the corners around an empty centre. ')+label:k>=13?((k===16?(z?'正方形':'Square'):(z?'三角形':'Triangle'))+' '+label):
  k===9?(z?'D 在 AB 上，E 在 AC 上，DE ∥ BC':'D on AB, E on AC, DE ∥ BC'):k<=7?'ABC / PQR · '+label:label;
 return `<figure class="as-figure st-figure" data-phase="${worked?'worked':'question'}"><svg viewBox="0 0 320 164" role="img" aria-label="${alt}">${art}${txt(160,157,label)}</svg></figure>`;
}
