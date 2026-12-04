import {geometryScene,geometryTransform} from '../math/angle-geometry.mjs';
import {escape} from './math.mjs';
// The text stays upright when the rays rotate. Check each candidate label box
// against the projected drawing in SVG coordinates, where its font size is fixed.
function touchesBox([a,b],box){
 const dx=(b[0]-a[0])/2,dy=(b[1]-a[1])/2;
 const x=a[0]+dx-box.x,y=a[1]+dy-box.y;
 return Math.abs(x)<=box.w+Math.abs(dx)&&Math.abs(y)<=box.h+Math.abs(dy)&&
  Math.abs(dx*y-dy*x)<=box.h*Math.abs(dx)+box.w*Math.abs(dy);
}
function crossesSegment(from,to,[a,b]){
 const dx=to[0]-from[0],dy=to[1]-from[1],sx=b[0]-a[0],sy=b[1]-a[1];
 const det=dx*sy-dy*sx;
 if(Math.abs(det)<1e-7)return false;
 const ax=a[0]-from[0],ay=a[1]-from[1],t=(ax*sy-ay*sx)/det,u=(ax*dy-ay*dx)/det;
 return t>.001&&t<1&&u>=0&&u<=1;
}
function geometryLabels(lines,strokes){
 const placed=[];
 return (value,cls,candidates,vertex,vertices=[])=>{
  const w=2+Array.from(value).reduce((width,ch)=>width+(ch==='°'?9:/[il]/.test(ch)?6:/[mQ]/.test(ch)?18:14),0)/2;
  let best,penalty=Infinity;
  for(const [x,y] of candidates){
   if(x<35||x>445||y<29||y>301)continue;
   if(vertex&&lines.some(line=>crossesSegment(vertex,[x,y],line)))continue;
   const box={x,y,w,h:15.5};
   const conflict=placed.filter(p=>Math.abs(x-p.x)<w+p.w&&Math.abs(y-p.y)<box.h+p.h).length;
   // Keep a sector label associated with its own vertex when two arcs are close.
   const misplaced=vertex&&vertices.some(p=>Math.hypot(x-p[0],y-p[1])+1<Math.hypot(x-vertex[0],y-vertex[1]));
   const score=conflict*30+(misplaced?20:0)+strokes.reduce((n,line)=>n+Number(touchesBox(line,box)),0);
   if(score<penalty){best=box;penalty=score;}
   if(!score)break;
  }
  if(!best){const [x,y]=candidates[0];best={x:Math.max(35,Math.min(445,x)),y:Math.max(29,Math.min(301,y)),w,h:15.5};}
  placed.push(best);
  return `<text x="${best.x.toFixed(2)}" y="${(best.y+9).toFixed(2)}" class="${cls}">${escape(value)}</text>`;
 };
}
export function angleDiagram(question,lang='en',worked=false){
 const m=question.diagram.model,s=geometryScene(m,worked),z=lang==='zh',move=p=>geometryTransform(p,m.rotation,m.reflected),polar=(a,t,r)=>[a[0]+r*Math.cos(t*Math.PI/180),a[1]+r*Math.sin(t*Math.PI/180)];
 const cloud=[...s.segments.flatMap(x=>[x.from,x.to]),...s.labels.map(x=>x.point),...s.arcs.flatMap(a=>[polar(a.center,(a.start+a.end)/2,a.radius+20)])].map(move);
 const xs=cloud.map(p=>p[0]),ys=cloud.map(p=>p[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys),scale=Math.min(390/(maxX-minX||1),255/(maxY-minY||1));
 const project=p=>{const [x,y]=move(p);return [240+(x-(minX+maxX)/2)*scale,170-(y-(minY+maxY)/2)*scale];};
 const pos=p=>project(p).map(x=>x.toFixed(2)).join(' ');
 const lines=s.segments.map(segment=>[project(segment.from),project(segment.to)]),strokes=[...lines];
 const addStroke=points=>{for(let i=1;i<points.length;i++)strokes.push([project(points[i-1]),project(points[i])]);};
 const segments=s.segments.map(a=>`<path d="M${pos(a.from)}L${pos(a.to)}" class="geometry-line" ${a.dashed?'stroke-dasharray="6 5"':''}/>`).join('');
 const arcs=s.arcs.map(a=>{
  const steps=Math.ceil((a.end-a.start)/12);
  const points=Array.from({length:steps+1},(_,i)=>polar(a.center,a.start+(a.end-a.start)*i/steps,a.radius));
  addStroke(points);
  const r=(a.radius*scale).toFixed(2),large=a.end-a.start>180?1:0,sweep=m.reflected?1:0;
  return `<path d="M${pos(points[0])}A${r} ${r} 0 ${large} ${sweep} ${pos(points.at(-1))}" class="geometry-arc"/>`;
 }).join('');
 const marks=s.parallel.map(a=>[0,8].map(offset=>{
  const c=polar(a.point,a.angle,offset),back=polar(c,a.angle+180,9);
  const points=[polar(back,a.angle+90,5),c,polar(back,a.angle-90,5)];
  addStroke(points);return `<path d="M${points.map(pos).join('L')}" class="geometry-parallel"/>`;
 }).join('')).join('');
 const right=s.markers.map(points=>{addStroke(points);return `<path d="M${points.map(pos).join('L')}" class="geometry-arc"/>`;}).join('');
 const place=geometryLabels(lines,strokes);
 const vertices=s.arcs.map(a=>project(a.center));
 const angleText=s.arcs.map(a=>{
  const mid=(a.start+a.end)/2,step=Math.min(14,(a.end-a.start)/6),candidates=[];
  for(const gap of [18,11,25,-17,34,-23,43,54,68,82]){
   for(const offset of [0,-step,step])candidates.push(project(polar(a.center,mid+offset,a.radius+gap/scale)));
  }
  return place(a.label,'geometry-angle-label',candidates,project(a.center),vertices);
 }).join('');
 const pointText=s.labels.map(l=>{
  const anchor=project(l.point),candidates=[anchor];
  for(const radius of [6,12,19,26,34,43])for(let angle=0;angle<360;angle+=30)candidates.push(polar(anchor,angle,radius));
  return place(l.text,'geometry-point-label',candidates);
 }).join('');
 const captions={
  'triangle-proof':z?'p 是 ∠uAB，q 是 ∠CAv。A、B、C 的內角依次為 α、β、γ，外角 E 是 ∠ACD。':'On line uAv, p is ∠uAB and q is ∠CAv. The angles at A, B and C are α, β and γ. Exterior angle E is ∠ACD.',
  'crossing-deduction':z?'兩直線相交於 O，四角依次為 p、r、q、s。':'The lines cross at O. The four sectors in order are p, r, q and s.',
  'parallel-bend':worked?(z?'虛線是過 P 所作的平行射線。':'The dashed ray is the parallel drawn through P.'):(z?'箭咀標示 AU 和 BV 平行。x 位於 PA 和 PB 之間。':'Matching arrows mark AU and BV as parallel. The angle x lies between PA and PB.'),
  'triangle-classification':z?'B、C、D 依次在同一直線上。C 點的外角在 CA 與 CD 之間。':'B, C and D lie in that order on a straight line. The exterior angle at C is between CA and CD.'
 };
 const alternative=captions[m.kind]??(z?'角區域、點及直線以字母標示；完整的已知條件和所求角均見題目。只在已知或所作平行時標上平行記號，勿以外觀代替理由。':'Letters identify sectors, vertices and lines. The question gives the complete conditions and requested angle. Parallel marks appear only for a given or constructed parallel premise; appearance is not a reason.');
 return `<figure class="angle-figure" data-angle-model="${escape(m.kind)}" data-angle-phase="${worked?'worked':'pupil'}"><svg class="angle-geometry" viewBox="0 0 480 340" role="img" aria-label="${escape(alternative)}">${segments}${right}${marks}${arcs}${angleText}${pointText}</svg><figcaption>${alternative}</figcaption></figure>`;
}
