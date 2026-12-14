const pyInk='#244657',pyGreen='#126957',pyFill='#d9efea',pyGold='#8a4c17';
const pyFix=n=>Number(n.toFixed(3));
const pyPoint=p=>p.map(pyFix).join(',');
function pyShape(points,fill='none',stroke=pyInk){
  return `<polygon points="${points.map(pyPoint).join(' ')}" stroke="${stroke}" fill="${fill}"/>`;
}
function pyLine(p,q,dashed=false){
  return `<path d="M${pyPoint(p)} L${pyPoint(q)}" fill="none" stroke="${pyGreen}"${dashed?' stroke-dasharray="5 4"':''}/>`;
}
function pyLabel(x,y,value,colour=pyInk){
  return `<text x="${pyFix(x)}" y="${pyFix(y+5)}" fill="${colour}" text-anchor="middle" stroke="none">${value}</text>`;
}
function pyMark(A,B,C,size=11){
  const along=p=>{
    const k=size/Math.hypot(p[0]-B[0],p[1]-B[1]);
    return p.map((x,i)=>(x-B[i])*k+B[i]);
  };
  const p=along(A),q=along(C),r=p.map((x,i)=>x+q[i]-B[i]);
  return `<polyline class="py-right" points="${[p,r,q].map(pyPoint).join(' ')}" stroke="${pyGold}" fill="none"/>`;
}
function pyFigure(body,caption,w=320,h=188){
  return `<figure class="py-figure"><svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption}" viewBox="0 0 ${w} ${h}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${body}</svg><figcaption>${caption}</figcaption></figure>`;
}

// Each arrangement uses the same four half-rectangles. The cyclic arrangement
// need not assume the area of the central gap or the length of a hypotenuse.
export function pyDissection(letters,lang,worked=false,leg=3,other=5){
  const [a,b,c]=letters,z=lang==='zh',s=142,u=s*leg/(leg+other),v=s-u;
  const box=(x,y,w,h,fill)=>pyShape([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],fill);
  const surround=box(0,0,s,s,pyFill)+pyLabel(u/2,-13,a)+pyLabel(u+v/2,-13,b);
  const gap=[[u,0],[s,u],[v,s],[0,v]];
  const left=surround+pyShape(gap,'white',pyGreen)+pyLabel(u+v/2-8,u/2+12,c,pyGreen)+
    pyLabel(s/2,s/2,worked?c+'²':'?',pyGreen)+pyLabel(-12,v/2,b)+pyLabel(-12,v+u/2,a);
  const right=surround+box(0,0,u,u,'white')+box(u,u,v,v,'white')+
    pyLine([u,0],[s,u])+pyLine([0,u],[u,s])+pyLabel(-12,u/2,a)+pyLabel(-12,u+v/2,b)+
    pyLabel(u/2,u/2,worked?a+'²':'?',pyGreen)+pyLabel(u+v/2,u+v/2,worked?b+'²':'?',pyGreen);
  return pyFigure(`<g transform="translate(23 27)">${left}</g><g transform="translate(207 27)">${right}</g>`,
    z?'左圖的四條斜邊圍成中央空白部分。右圖的空白部分在左上角和右下角。':'Four hypotenuses enclose the central gap on the left. On the right, the gaps occupy opposite corners.',360,178);
}
function pyAreas(m,z,worked){
  const {a,b,areas,missing}=m,k=214/(a+2*b),x=140-a*k/2,y=10+(a+b)*k;
  const point=(i,j)=>[x+i*k,y+j*k],label=(i,j,n)=>pyLabel(...point(i,j),n===missing&&!worked?'?':areas[n],n===missing?pyGold:pyInk);
  const O=point(0,0),A=point(a,0),B=point(0,-b);
  return pyFigure(pyShape([O,A,point(a,a),point(0,a)],pyFill)+pyShape([O,B,point(-b,-b),point(-b,0)],pyFill)+
    pyShape([A,B,point(b,-b-a),point(a+b,-a)],'#fcedd4')+pyMark(A,O,B,8)+
    label(a/2,a/2,0)+label(-b/2,-b/2,1)+label((a+b)/2,-(a+b)/2,2),
    z?'各正方形內的數值表示面積（cm²）。':'The numbers inside the squares are areas in cm².',280,Math.ceil((2*a+b)*k+20));
}
function pyEquationFigure(m,z,worked){
  const [a,b,c]=m.vertices,level=m.turn%2===1;
  const base=level?[[60,148],[132,52],[260,148]]:[[80,34],[80,154],[240,154]];
  const [A,B,C]=base.map(([x,y])=>[x,m.turn<2?y:188-y]);
  const sign=m.turn<2?1:-1;
  const labels=pyLabel(A[0]-14,A[1]+(level?10:-10)*sign,a)+
    pyLabel(B[0]-(level?0:14),B[1]+(level?-17:12)*sign,b)+pyLabel(C[0]+14,C[1]+10*sign,c);
  return pyFigure(pyShape([A,B,C],pyFill)+pyMark(A,B,C)+labels+(worked?`<path d="M${pyPoint(A)} L${pyPoint(C)}" stroke="${pyGreen}" stroke-width="4"/>`:''),
    worked?(z?`加粗的邊 ${a}${c} 是斜邊。`:`The bold edge ${a}${c} is the hypotenuse.`):(z?`直角標記在頂點 ${b}。`:`The right-angle mark is at ${b}.`));
}

// Recover the apex using the projection of the left side onto the base.
// A right-angle symbol in a converse problem appears only in a verified solution.
export function pyTriangle(a,b,c){
  const u=(a*a+c*c-b*b)/(2*c),scale=216/c;
  return [[52,144],[52+scale*u,144-scale*Math.sqrt(a*a-u*u)],[268,144]];
}
function pyTestSides(m,z,worked){
  const corner=m.kind==='corner',a=m.a,b=m.b,c=corner?m.d/100:m.c;
  const [A,B,C]=pyTriangle(a,b,c),[x,y]=B,[p,q,r]=m.vertices||'POQ';
  const right=Math.abs(a*a+b*b-c*c)<1e-8;
  const side=(P,Q,t)=>{
    const dx=Q[0]-P[0],dy=Q[1]-P[1],k=(corner?24:17)/Math.hypot(dx,dy);
    return pyLabel((P[0]+Q[0])/2+dy*k,(P[1]+Q[1])/2-dx*k,t);
  };
  let drawing=pyShape([A,B,C],'#f2f7fa')+side(A,B,corner?a+' m':a)+side(B,C,corner?b+' m':b)+pyLabel(160,164,corner?m.d+' cm':c);
  if(m.kind!=='rounding')drawing+=pyLabel(38,155,p)+pyLabel(x,y-18,q)+pyLabel(282,155,r);
  if(worked&&right)drawing+=pyMark(A,B,C);
  const caption=corner?(z?'P、Q 在兩條直邊上。先統一單位。':'P and Q lie on the two edges. Use one unit throughout.'):(z?'邊長以厘米為單位。用數值判斷。':'Side lengths in cm. Use the numbers to decide.');
  return pyFigure(drawing,caption);
}
function pyField(m,z,worked){
  const w=Math.min(204,116*m.b/m.a),h=w*m.a/m.b,x=170-w/2,y=92+h/2;
  const P=[x,y-h],Q=[x,y],R=[x+w,y];
  const diagonal=Math.sqrt(m.a*m.a+m.b*m.b);
  return pyFigure(pyShape([P,Q,R,[x+w,y-h]],'#f3f7f8')+pyLine(P,R,true)+pyMark(P,Q,R,9)+
    pyLabel(x-13,y-h-9,'P')+pyLabel(x-13,y+11,'Q')+pyLabel(x+w+13,y+11,'R')+
    pyLabel(x+w/2,y+20,m.b+' m')+pyLabel(x-34,y-h/2,worked?m.a+' m':m.a*100+' cm',pyGreen)+
    pyLabel(x+w/2+12,y-h/2-18,worked?diagonal+' m':'?',pyGreen),
    z?(worked?'虛線是捷徑。各長度以米為單位。':'示意圖。PQ 的數值以厘米為單位，虛線 PR 是捷徑。'):(worked?'The dashed shortcut and the two edges are in metres.':'Sketch. PQ is labelled in centimetres. The dashed line PR is the shortcut.'));
}
function pySupport(m,z,worked){
  const h=Math.sqrt(m.c*m.c-m.a*m.a),w=126*m.a/h;
  const x=160-w/2,A=[x,32],B=[x,158],C=[x+w,158];
  return pyFigure(pyShape([A,B,C],pyFill)+pyMark(A,B,C)+pyLabel(x,15,'A')+pyLabel(x-14,169,'B')+
    pyLabel(C[0]+13,169,'C')+pyLabel(x-23,95,worked?h:'?')+pyLabel(160,175,m.a)+pyLabel(182,83,m.c),
    z?'AB 是展板的高度，AC 是撐桿。長度以厘米為單位。':'AB is the display height. AC is the support. Lengths are in cm.');
}
function pyRoof(m,z,worked){
  const h=Math.sqrt(m.ab*m.ab-m.bd*m.bd),k=Math.min(120/h,242/(m.bd+m.dc)),x=160-(m.bd+m.dc)*k/2;
  const B=[x,149],C=[320-x,149],D=[x+m.bd*k,149],A=[D[0],149-h*k];
  const ac=Math.sqrt(h*h+m.dc*m.dc),mid=(p,q)=>(p+q)/2;
  return pyFigure(pyShape([A,B,D],pyFill,'none')+pyShape([A,D,C],'#fcedd4','none')+
    pyLine(A,B)+pyLine(B,C)+pyLine(C,A)+pyLine(A,D,true)+pyMark(B,D,A,9)+pyMark(A,D,C,9)+
    pyLabel(A[0],A[1]-16,'A')+pyLabel(x-14,155,'B')+pyLabel(C[0]+14,155,'C')+pyLabel(D[0],171,'D')+
    pyLabel(mid(x,D[0]),166,m.bd)+pyLabel(mid(C[0],D[0]),166,m.dc)+
    pyLabel(mid(x,D[0])-18,mid(A[1],149)-12,m.ab)+pyLabel(mid(C[0],D[0])+18,mid(A[1],149)-12,worked?ac:'?')+
    (worked?pyLabel(D[0]+14,126,h,pyGreen):''),z?'虛線 AD 為兩個三角形的共同高。長度以厘米為單位。':'Dashed AD is the shared height. Lengths are in cm.');
}
export function pyGridBorder(lang){
  let body='';
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    const x=85+30*i,y=20+30*j;
    const fill=i===4&&j===4?'#ffd59c':i===4||j===4?pyFill:'#ffffff';
    body+=pyShape([[x,y],[x+30,y],[x+30,y+30],[x,y+30]],fill);
    if(i===4&&j===4)body+=pyLabel(x+15,y+15,1);
  }
  return pyFigure(body,lang==='zh'?'由邊長 4 增至 5。數出新增的一排、一列和一個角格。':'From side 4 to side 5, count one new row, one new column and the corner once.');
}
function pyRecord(m,z,worked){
  const {a,b,c,k}=m,scale=m.kind==='multiple';
  const rows=scale?[[z?'原來':'Original',a,b,c],[z?'放大後':'Scaled',k*a,worked?k*b:'x',k*c]]:
    [[z?'算式':'Rule','m² − n²','2mn','m² + n²'],[z?'結果':'Values',...(worked?[m.m**2-m.n**2,2*m.m*m.n,m.m**2+m.n**2]:['?','?','?'])]];
  return `<table class="py-record"><caption>${z?'比較三個數':'Compare the three numbers'}</caption><thead><tr><th scope="col">${z?'步驟':'Step'}</th><th scope="col">a</th><th scope="col">b</th><th scope="col">c</th></tr></thead><tbody>${rows.map(([label,...values])=>`<tr><th scope="row">${label}</th>${values.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
export function pythagorasDiagram(q,lang,worked=false){
  const m=q.model,z=lang==='zh';
  switch(m.kind){
    case 'equation':return pyEquationFigure(m,z,worked);
    case 'squares':return pyAreas(m,z,worked);
    case 'proof':return pyDissection(m.letters,lang,worked);
    case 'locate':
    case 'corner':
    case 'rounding':return pyTestSides(m,z,worked);
    case 'shortcut':return pyField(m,z,worked);
    case 'display':return pySupport(m,z,worked);
    case 'truss':return pyRoof(m,z,worked);
    case 'multiple':
    case 'generate':return pyRecord(m,z,worked);
    case 'consecutive':return pyGridBorder(lang);
    default:throw Error('Unknown Pythagoras drawing.');
  }
}
