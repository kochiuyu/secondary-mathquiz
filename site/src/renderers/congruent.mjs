import {cgArc,cgStroke,cgLetter,cgPanel,cgPolar,cgConstructionFigure} from './triangle-constructions.mjs';

function cgPolygon(points,fill='#e1efec'){
  return `<polygon points="${points.map(p=>p.map(n=>Number(n.toFixed(2))).join(',')).join(' ')}" stroke="#263f4b" stroke-width="1.5" fill="${fill}"/>`;
}
function cgTicks(a,b,count){
  const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),tx=dx/len,ty=dy/len;
  return Array.from({length:count},(_,i)=>{
    const shift=4*(i-(count-1)/2),x=(a[0]+b[0])/2+shift*tx,y=(a[1]+b[1])/2+shift*ty;
    return cgStroke([x-4*ty,y+4*tx],[x+4*ty,y-4*tx]);
  }).join('');
}
function cgAngleMarks(points,i,count){
  const vertex=points[i],other=points.filter((_,j)=>i!==j);
  const dirs=other.map(p=>(Math.atan2(vertex[1]-p[1],p[0]-vertex[0])*180/Math.PI+360)%360).sort((a,b)=>a-b);
  if(dirs[1]-dirs[0]>180){const temp=dirs[0];dirs[0]=dirs[1];dirs[1]=temp+360;}
  return Array.from({length:count},(_,j)=>cgArc(vertex,10+3*j,dirs[0],dirs[1],'#315d65')).join('');
}
function cgLabels(points,letters){
  const centre=points[0].map((_,i)=>points.reduce((a,p)=>a+p[i],0)/points.length);
  return points.map((p,i)=>cgLetter(p,letters[i],p[0]<centre[0]?-9:9,p[1]<centre[1]?-6:13)).join('');
}
const cgRuleMarks={
  SSS:[[1,2,3],[0,0,0]],SAS:[[1,2,0],[0,1,0]],ASA:[[1,0,0],[1,2,0]],AAS:[[0,1,0],[1,2,0]],
  RHS:[[1,0,2],[0,0,0]],AAA:[[0,0,0],[1,2,3]]
};
function cgPairFigure(m,lang){
  const zh=lang==='zh',rule=m.rule||'SSS',rhs=rule==='RHS';
  const original=rhs?[[34,30],[34,96],[110,96]]:[[25,94],[111,94],[55,31]];
  const other=original.map(([x,y])=>rule==='AAA'?[257-(x-25)*.72,94+(y-94)*.72]:[282-x,y]);
  const groups=[original,other],letters=['ABC',m.match||'PQR'],[sides,angles]=cgRuleMarks[rule]||cgRuleMarks.SSS;
  const ink=groups.map((pts,k)=>{
    let s=cgPolygon(pts)+cgLabels(pts,letters[k]);
    for(let i=0;i<3;i++)s+=cgTicks(pts[i],pts[(i+1)%3],sides[i])+cgAngleMarks(pts,i,angles[i]);
    if(rhs){
      const [x,y]=pts[1],dx=k?-8:8;
      s+=cgStroke([x,y-8],[x+dx,y-8])+cgStroke([x+dx,y-8],[x+dx,y]);
    }
    return s;
  }).join('');
  const caption=zh?'相同的記號表示相等的對應部分。示意圖非按比例繪畫。':'Matching marks indicate equal parts. The sketches are not to scale.';
  const desc=m.match?(zh?`一、二、三劃分別在 AB、BC、CA 和 ${m.match[0]}${m.match[1]}、${m.match[1]}${m.match[2]}、${m.match[2]}${m.match[0]} 上。`:`One, two and three ticks mark AB, BC, CA and ${m.match[0]}${m.match[1]}, ${m.match[1]}${m.match[2]}, ${m.match[2]}${m.match[0]}, respectively.`):caption;
  return cgPanel(ink,caption,desc,'0 0 282 119');
}
export function cgAmbiguity(lang){
  const A=[33,111],scale=12,B=cgPolar(A,8*scale,30),offset=3*scale,C=[B[0]-offset,A[1]],D=[B[0]+offset,A[1]];
  const ink=cgStroke(A,[224,A[1]])+cgStroke(A,B)+cgStroke(B,C,'#316161')+cgStroke(B,D,'#316161')+cgArc(B,5*scale,199,339)+cgArc(A,20,0,30)+cgLetter(A,'A',-6,16)+cgLetter(B,'B',0,-9)+cgLetter(C,'C₁',-2,16)+cgLetter(D,'C₂',3,16);
  return cgPanel(ink,lang==='zh'?'同一圓弧與射線有兩個交點。兩種三角形的第三邊不同。':'The same compass arc meets the ray twice. The two triangles have different third sides.',null,'0 0 240 136');
}
function cgKiteFigure(m,lang){
  const A=[50,76],C=[190,76],B=[120,17],D=[120,m.rule==='RHS'?76:119],rhs=m.rule==='RHS';
  let ink=cgPolygon(rhs?[A,B,C]:[A,B,C,D])+cgStroke(B,D);
  if(['SSS','SAS','RHS'].includes(m.rule))ink+=cgTicks(A,B,1)+cgTicks(B,C,1);
  if(m.rule==='SSS')ink+=cgTicks(A,D,2)+cgTicks(D,C,2);
  if(['SAS','ASA'].includes(m.rule))ink+=cgAngleMarks([A,B,D],1,1)+cgAngleMarks([C,B,D],1,1);
  if(['ASA','AAS'].includes(m.rule))ink+=cgAngleMarks([A,D,B],1,2)+cgAngleMarks([C,D,B],1,2);
  if(m.rule==='AAS')ink+=cgAngleMarks([B,A,D],1,1)+cgAngleMarks([B,C,D],1,1);
  if(rhs)ink+=cgStroke([D[0]+8,D[1]],[D[0]+8,D[1]-8])+cgStroke([D[0]+8,D[1]-8],[D[0],D[1]-8])+cgStroke([D[0]-8,D[1]],[D[0]-8,D[1]-8])+cgStroke([D[0]-8,D[1]-8],[D[0],D[1]-8]);
  ink+=cgLetter(A,'A',-10,3)+cgLetter(C,'C',10,3)+cgLetter(B,'B',0,-5)+cgLetter(D,'D',0,15);
  return cgPanel(ink,lang==='zh'?'線段 BD 為兩個三角形共用。':'Segment BD belongs to both triangles.',null,'0 0 240 141');
}
function cgIsoFigure(m,lang){
  const [a,b,c]=m.letters,points=[[117,23],[55,97],[179,97]], [A,B,C]=points;
  const marks=m.equalAngles?cgAngleMarks(points,1,1)+cgAngleMarks(points,2,1):cgTicks(A,B,1)+cgTicks(A,C,1);
  const extension=m.external?cgStroke(B,[17,97])+cgArc(B,17,50,180,'#315d65'):'';
  return cgPanel(cgPolygon(points)+marks+extension+cgLetter(A,a,0,-6)+cgLetter(B,b,-5,15)+cgLetter(C,c,5,15),
    lang==='zh'?'圖中只標示已知的相等關係。':'Only the given equalities are marked.',null,'0 0 240 119');
}
export const cgTracePoints=[
  [[0,0],[4,0],[4,1],[1,1],[1,2],[0,2]],[[0,0],[4,0],[4,1],[2,1],[2,2],[0,2]],[[0,0],[3,0],[3,1],[1,1],[1,2],[0,2]]
];
function cgTraceFigure(m,lang){
  const labels=['K','R','S','T'];
  let ink='';
  for(const [i,label] of labels.entries()){
    const x=5+64*i,y=6,size=10,variant=i?m.order.indexOf(label):0;
    const pts=cgTracePoints[variant].map(([a,b])=>i?[m.reflect?2+b:4-b,a]:[a,1+b]);
    for(let j=0;j<=5;j++)ink+=cgStroke([x+j*size,y],[x+j*size,y+5*size],'#bbc9c8')+cgStroke([x,y+j*size],[x+5*size,y+j*size],'#bbc9c8');
    ink+=cgPolygon(pts.map(([a,b])=>[x+size*a,y+size*b]),'#d5e8e2')+cgLetter([x+25,y+66],label);
  }
  const description=['K','R','S','T'].map((s,i)=>s+' ('+cgTracePoints[i?m.order.indexOf(s):0].map(([a,b],j,pts)=>Math.hypot(a-pts[(j+1)%pts.length][0],b-pts[(j+1)%pts.length][1])).join(', ')+')').join(' · ');
  return cgPanel(ink,lang==='zh'?'各小圖使用相同大小的方格。':'All four grids use the same unit squares.',(lang==='zh'?'依次量度的邊長：':'Successive lengths in grid units: ')+description,'0 0 256 80');
}
function cgClosedFigure(m,lang){
  const {form,r,other,same}=m;let ink='';
  if(form==='semicircle'){
    const ratio=28/r;
    for(const [x,radius,flip] of [[70,r*ratio,false],[176,other*ratio,true]])ink+=`<path d="M ${x-radius} 59 A ${radius} ${radius} 0 0 ${flip?0:1} ${x+radius} 59 Z" fill="#d5e8e2" stroke="#263f4b" stroke-width="1.5"/>`;
  }else{
    const rect=(x,y,a,b)=>cgPolygon([[x,y],[x+a,y],[x+a,y+b],[x,y+b]]);
    ink=rect(40,44,(r+3)*8,r*8)+rect(155,22,other*8,(same?r+3:r+2)*8);
  }
  return cgPanel(ink,lang==='zh'?'比較兩個完整的區域。題目列出實際量值。':'Compare the complete regions. Use the measurements in the question.',null,'0 0 240 111');
}
export function congruentDiagram(q,lang='en',worked=false){
  const m=q.model;
  switch(m.kind){
    case 'pair':return cgPairFigure(m,lang);
    case 'condition':return m.rule==='SSA'?(worked?cgAmbiguity(lang):''):cgPairFigure(m,lang);
    case 'proof':return cgKiteFigure(m,lang);
    case 'isosceles':return cgIsoFigure(m,lang);
    case 'construction':return cgConstructionFigure(m.method,m.degrees,lang,worked);
    case 'traces':return cgTraceFigure(m,lang);
    case 'closed':return cgClosedFigure(m,lang);
    case 'investigate':return cgConstructionFigure('explore',m.degrees,lang,worked);
    default:return '';
  }
}
