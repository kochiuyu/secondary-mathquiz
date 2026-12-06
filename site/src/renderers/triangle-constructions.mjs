import {escape} from './math.mjs';

const cgInk='#253e4a',cgGuide='#6c777f',cgResult='#146456';
const cgFmt=n=>Number(n.toFixed(2));
export function cgStroke(a,b,colour=cgInk,dashed=false){
  return `<path d="M${a.map(cgFmt).join(' ')} L${b.map(cgFmt).join(' ')}" stroke="${colour}" stroke-width="1.6" fill="none" ${dashed?'stroke-dasharray="4 3"':''}/>`;
}
export function cgLetter(p,text,dx=0,dy=0){
  return `<text x="${cgFmt(p[0]+dx)}" y="${cgFmt(p[1]+dy)}" font-size="12" font-family="Arial,sans-serif" fill="${cgInk}" text-anchor="middle">${escape(text)}</text>`;
}
function cgDot(p,text,dx=0,dy=0){
  return `<circle cx="${cgFmt(p[0])}" cy="${cgFmt(p[1])}" r="2.2" fill="${cgInk}"/>`+cgLetter(p,text,dx,dy);
}
export function cgPanel(drawing,caption,description,box='0 0 240 146',workspace=false){
  return `<figure class="cg-diagram${workspace?' cg-workspace':''}"><svg viewBox="${box}" role="img" aria-label="${escape(description||caption)}" xmlns="http://www.w3.org/2000/svg">${drawing}</svg><figcaption>${escape(caption)}</figcaption></figure>`;
}
const cgRad=Math.PI/180;
export function cgPolar(p,r,a){return [p[0]+r*Math.cos(a*cgRad),p[1]-r*Math.sin(a*cgRad)];}
export function cgArc(p,r,start,end,colour=cgGuide,dashed=false){
  const a=cgPolar(p,r,start).map(cgFmt),b=cgPolar(p,r,end).map(cgFmt);
  return `<path d="M${a.join(' ')} A${cgFmt(r)} ${cgFmt(r)} 0 ${end-start>180?1:0} 0 ${b.join(' ')}" fill="none" stroke="${colour}" stroke-width="1.2" ${dashed?'stroke-dasharray="3 2"':''}/>`;
}
function cgArcAt(centre,target,span=13){
  const dx=target[0]-centre[0],dy=centre[1]-target[1],a=Math.atan2(dy,dx)/cgRad;
  return cgArc(centre,Math.hypot(dx,dy),a-span,a+span);
}
function cgMark90(p){
  return cgStroke([p[0],p[1]-6],[p[0]+6,p[1]-6],cgResult)+cgStroke([p[0]+6,p[1]-6],[p[0]+6,p[1]],cgResult);
}
function cgPerpAt(p,spacing){
  const [x,y]=p,E=[x-spacing,y],F=[x+spacing,y],X=[x,y-spacing*1.45];
  return cgArcAt(p,E,16)+cgArcAt(p,F,16)+cgArcAt(E,X,14)+cgArcAt(F,X,14);
}
function cgAngleGuide(o,degree,r=47){
  const e=cgPolar(o,r,0),f=cgPolar(o,r,degree),t=[e[0]+f[0]-o[0],e[1]+f[1]-o[1]];
  return cgArc(o,r,0,degree)+cgArcAt(e,t)+cgArcAt(f,t);
}
export function cgConstructionFigure(method,degrees,lang,worked=false){
  const zh=lang==='zh';let ink='';
  if(method==='median'){
    const A=[75,73],B=[165,73],height=Math.sqrt(59**2-45**2),X=[120,73-height],Y=[120,73+height];
    ink=cgStroke(A,B)+cgDot(A,'A',-8,14)+cgDot(B,'B',8,14);
    if(worked)ink+=[X,Y].map(p=>cgArcAt(A,p)+cgArcAt(B,p)).join('')+cgStroke([120,15],[120,134],cgResult)+cgMark90([120,73])+cgDot(X,'X',11,-3)+cgDot(Y,'Y',11,12)+cgDot([120,73],'M',-10,15);
  }else if(method==='bisect'){
    const O=[43,117],E=cgPolar(O,56,0),F=cgPolar(O,56,60),T=[E[0]+F[0]-O[0],E[1]+F[1]-O[1]];
    ink=cgStroke(O,cgPolar(O,151,0))+cgStroke(O,cgPolar(O,118,60))+cgDot(O,'O',-9,13);
    if(worked)ink+=cgAngleGuide(O,60,56)+cgStroke(O,cgPolar(O,158,30),cgResult)+cgDot(E,'E',4,14)+cgDot(F,'F',-9,-6)+cgDot(T,'T',4,-9);
  }else if(['onLine','offLine','parallel'].includes(method)){
    const parallel=method==='parallel',on=method==='onLine',x=113,y=parallel?111:80,P=[x,on?y:parallel?43:31],E=[x-39,y],F=[x+39,y],X=[x,on?38:y+22];
    ink=cgStroke([22,y],[215,y])+cgDot(P,'P',-10,-5);
    if(worked){
      ink+=cgArcAt(P,E,10)+cgArcAt(P,F,10)+cgArcAt(E,X,13)+cgArcAt(F,X,13)+cgStroke([x,18],[x,137],parallel?cgGuide:cgResult,parallel)+cgMark90([x,y])+cgDot(E,'E',-5,13)+cgDot(F,'F',5,13)+cgDot(X,'X',10,on?-6:8);
      if(parallel){
        const A=[x,P[1]-16],B=[x,P[1]+16],R=[x+29,P[1]];
        ink+=cgArcAt(P,A,18)+cgArcAt(P,B,18)+cgArcAt(A,R,16)+cgArcAt(B,R,16)+cgStroke([22,P[1]],[215,P[1]],cgResult)+cgMark90(P);
      }
    }
  }else if(method==='square'){
    const A=[78,106],B=[149,106],D=[78,35],C=[149,35];
    ink=cgStroke(A,B)+cgDot(A,'A',-8,14)+cgDot(B,'B',8,14);
    if(worked)ink+=cgStroke([49,106],A,cgGuide,true)+cgPerpAt(A,16)+cgStroke(A,D,cgResult)+cgArcAt(A,D,15)+cgArcAt(B,C)+cgArcAt(D,C)+cgStroke(B,C,cgResult)+cgStroke(C,D,cgResult)+cgMark90(A)+cgDot(C,'C',9,-5)+cgDot(D,'D',-9,-5);
  }else{
    const O=[method==='explore'?120:66,111],E=cgPolar(O,66,0);
    ink=cgStroke(O,cgPolar(O,100,0))+cgDot(O,'O',-9,14)+cgDot(E,'E',4,14);
    if(worked){
      if(method==='special'){
        if(degrees===60||degrees===30){
          const T=cgPolar(O,66,60);
          ink+=cgArcAt(O,T)+cgArcAt(E,T)+cgStroke(O,cgPolar(O,90,60),degrees===60?cgResult:cgGuide)+cgStroke(E,T,cgGuide,true)+cgDot(T,'T',0,-7);
        }else{
          ink+=cgStroke(cgPolar(O,35,180),O,cgGuide,true)+cgPerpAt(O,17)+cgStroke(O,cgPolar(O,92,90),degrees===90?cgResult:cgGuide)+cgMark90(O);
        }
        if(degrees===30||degrees===45)ink+=cgAngleGuide(O,2*degrees,35);
      }else{
        const bounds={15:[0,30],75:[60,90],105:[90,120],135:[90,180]}[degrees];
        for(const a of bounds)ink+=cgStroke(O,cgPolar(O,88,a),cgGuide,true);
        const [first,last]=bounds,r=33,A=cgPolar(O,r,first),B=cgPolar(O,r,last),T=[A[0]+B[0]-O[0],A[1]+B[1]-O[1]];
        ink+=cgArc(O,r,first,last)+cgArcAt(A,T)+cgArcAt(B,T);
      }
      ink+=cgStroke(O,cgPolar(O,96,degrees),cgResult)+cgArc(O,18,0,degrees,cgResult)+cgLetter(cgPolar(O,96,degrees),degrees+'°',degrees>90?-14:13,0);
    }
  }
  const caption=worked?(zh?'作圖示例。細弧顯示圓規的軌跡。':'Worked construction. Thin arcs show the compass traces.'):(zh?'作圖起點。可在印本上直接作圖，或把起始圖形畫在紙上。':'Starting figure. Draw directly on the printed figure or copy it onto paper.');
  const descriptions={
    median:zh?'A 在水平線段左端、B 在右端。':'A and B are the left and right endpoints of a horizontal segment.',
    square:zh?'已知水平底邊 AB，A 在左，B 在右。':'The given side AB is horizontal, with A on the left.',
    bisect:zh?'O 是頂點，一臂向右，另一臂向右上方。':'O is the vertex. One arm points right and one points up and right.',
    onLine:zh?'點 P 在水平直線上。':'Point P lies on the horizontal line.',
    offLine:zh?'點 P 在水平直線上方。':'Point P lies above the horizontal line.',
    parallel:zh?'點 P 在水平直線上方。':'Point P lies above the horizontal line.'
  };
  const description=descriptions[method]||(zh?'射線 OE 由 O 向右伸延。':'Ray OE extends to the right from O.');
  return cgPanel(ink,caption,description+' '+caption,'0 0 240 146',!worked);
}
