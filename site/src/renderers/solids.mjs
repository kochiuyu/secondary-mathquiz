import {solidViews,solidPlatonic,solidRegularMeshes} from '../math/solids.mjs';
import {escape} from './math.mjs';

function solidPath(points,attributes='',close=false) {
  return `<path d="M ${points.map(p=>p.map(n=>Number(n.toFixed(2))).join(' ')).join(' L ')}${close?' Z':''}" ${attributes}/>`;
}
function solidFigure(label,content,viewBox='0 0 210 155') {
  return `<figure class="solid-figure"><svg viewBox="${viewBox}" role="img" aria-label="${escape(label)}" xmlns="http://www.w3.org/2000/svg">${content}</svg><figcaption>${escape(label)}</figcaption></figure>`;
}
const solidSideFill=['#e2efed','#c2ddd7','#edf4f4'];
const solidProject=([x,y,z])=>[105+x+0.56*y,125-z-0.42*y];
const solidPointAt=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const solidCentroid=points=>points[0].map((_,i)=>points.reduce((s,p)=>s+p[i],0)/points.length);
const solidDot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function solidMesh(points,faces,showHidden=true,project=solidProject,viewer=[0.56,-1,0.42]) {
  const centre=solidCentroid(points),edges=new Map(),visibleFaces=[];
  for(const face of faces){
    const pts=face.map(i=>points[i]),c=solidCentroid(pts);
    const a=pts[1].map((x,i)=>x-pts[0][i]),b=pts[2].map((x,i)=>x-pts[0][i]);
    const normal=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    const orientation=Math.sign(solidDot(normal,c.map((x,i)=>x-centre[i])));
    const visible=orientation*solidDot(normal,viewer)>0;
    if(visible)visibleFaces.push(solidPath(pts.map(project),`fill="${solidSideFill[visibleFaces.length%3]}" stroke="none"`,true));
    face.forEach((i,n)=>{const j=face[(n+1)%face.length],key=[Math.min(i,j),Math.max(i,j)].join(',');
      edges.set(key,{points:[points[i],points[j]],visible:visible||!!edges.get(key)?.visible});});
  }
  const lines=[...edges.values()].filter(e=>showHidden||e.visible).sort((a,b)=>Number(a.visible)-Number(b.visible)).map(e=>solidPath(e.points.map(project),e.visible?'class="solid-edge"':'class="solid-hidden"'));
  return visibleFaces.join('')+lines.join('');
}

function solidPolyDrawing(m) {
  const w=m.square||m.shape==='cube'?61:83,d=61,h=m.shape==='cube'?61:81;
  const base=[[-w/2,-d/2,0],[w/2,-d/2,0],[w/2,d/2,0],[-w/2,d/2,0]];
  const shift=m.oblique?38:0,apex=[shift,0,h],pyr=m.shape==='pyramid';
  const upper=base.map(([x,y])=>[x+shift,y,h]);
  let parts='';
  if(m.shape==='tetra'){
    // A regular tetrahedron with a horizontal equilateral base and the apex above its centroid.
    const a=94,r=a/Math.sqrt(3),z=a*Math.sqrt(2/3);
    const pts=[[-a/2,-r/2,0],[a/2,-r/2,0],[0,r,0],[0,0,z]];
    return solidMesh(pts,[[0,1,2],[0,1,3],[1,2,3],[2,0,3]]);
  }
  if(pyr)parts=solidMesh([...base,apex],[[0,1,2,3],[0,1,4],[1,2,4],[2,3,4],[3,0,4]]);
  else parts=solidMesh([...base,...upper],[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]);
  if(m.kind==='parallel'){
    for(const t of [.28,.68]){
      const ring=base.map((v,i)=>solidProject(solidPointAt(v,pyr?apex:upper[i],t)));
      parts+=solidPath(ring,'class="solid-section"',true);
    }
  }else if(m.cut==='cube-corner'){
    const corner=upper[1],pts=[upper[0],upper[2],base[1]].map(p=>solidProject(solidPointAt(corner,p,.5)));
    parts+=solidPath(pts,'class="solid-section"',true);
  }else if(m.kind==='classify'||m.kind==='sketch'){
    const foot=solidProject([0,0,0]),top=solidProject(apex);
    parts+=solidPath([foot,top],'class="solid-axis"')+`<circle cx="${foot[0]}" cy="${foot[1]}" r="2.5" fill="#1d635b"/>`;
    if(!m.oblique)parts+=solidPath([[foot[0]+9,foot[1]],[foot[0]+9,foot[1]-9],[foot[0],foot[1]-9]],'class="solid-mark"')+solidPath([foot,[foot[0]+14,foot[1]]],'class="solid-mark"');
  }
  return parts;
}
function solidRoundDrawing(m) {
  const x=100,y=119,h=82,r=48,ry=13,dx=m.oblique?35:0,topX=x+dx;
  const ellipse=(cx,cy,rx,depth,cls)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${depth}" class="${cls}"/>`;
  if(m.shape==='sphere'){
    const centre=77,R=56;
    let s=`<circle cx="${x}" cy="${centre}" r="${R}" fill="#edf4f4" class="solid-edge"/>`;
    if(m.kind==='cut'){
      // An orthographic projection of a horizontal circle on a sphere tilted towards the viewer.
      const offset=m.cut==='sphere-centre'?0:32,sin=.25,radius=Math.sqrt(R*R-offset*offset);
      s+=ellipse(x,centre-offset*Math.sqrt(1-sin*sin),radius,radius*sin,'solid-section');
    }
    return s+`<circle cx="${x}" cy="${centre}" r="2.5" fill="#233e49"/>`;
  }
  const cone=m.shape==='cone';
  // Tangency fixes the silhouette at the back of the ellipse, including for a low cone.
  const slope=dx*ry/(h*r), factor=1/Math.hypot(1,slope);
  const ty=cone?-(ry*ry)/h:ry*slope*factor,tx=cone?r*Math.sqrt(1-(ty/ry)**2):r*factor;
  const left=x-tx,right=x+tx,leftY=cone?y+ty:y-ty,rightY=y+ty;
  const back=`M ${left} ${leftY} A ${r} ${ry} 0 0 1 ${right} ${rightY}`;
  const arc=`A ${r} ${ry} 0 ${cone?1:0} 1 ${left} ${leftY}`;
  const sides=cone?`M ${left} ${leftY} L ${x} ${y-h} L ${right} ${rightY}`:`M ${left} ${leftY} L ${left+dx} ${leftY-h} L ${right+dx} ${rightY-h} L ${right} ${rightY}`;
  let s=`<path d="${sides} ${arc} Z" fill="#e2efed" class="solid-edge"/><path d="${back}" class="solid-hidden"/>`;
  if(!cone)s+=ellipse(topX,y-h,r,ry,'solid-top');
  if(m.kind==='parallel'){
    for(const t of [.28,.68])s+=ellipse(x+dx*t,y-h*t,cone?r*(1-t):r,cone?ry*(1-t):ry,'solid-section');
  }else if(m.kind==='cut'){
    const ends=[[x-r,y],[x+r,y]],cross=cone?[...ends,[x,y-h]]:[...ends,[x+r,y-h],[x-r,y-h]];
    s+=solidPath(cross,'class="solid-section"',true);
  }else if(m.kind==='sketch'||m.kind==='surfaces'){
    s+=solidPath([[x,y],[topX,y-h]],'class="solid-axis"')+solidPath([[x,y],[x+12,y],[x+8,y],[x+8,y-8],[x,y-8]],'class="solid-mark"');
  }
  return s;
}

function solidStackDrawing(plan) {
  const size=21,project=([x,y,z])=>[44+size*(x+.62*y),128-size*(z+.42*y)];
  const face=(pts,fill)=>solidPath(pts.map(project),`fill="${fill}" class="solid-cube-edge"`,true);
  let s='';
  for(let y=plan.length-1;y>=0;y--)for(let x=0;x<plan[y].length;x++)for(let z=0;z<plan[y][x];z++){
    if(!y||plan[y-1][x]<=z)s+=face([[x,y,z],[x+1,y,z],[x+1,y,z+1],[x,y,z+1]],'#e2efed');
    if(x+1===plan[y].length||plan[y][x+1]<=z)s+=face([[x+1,y,z],[x+1,y+1,z],[x+1,y+1,z+1],[x+1,y,z+1]],'#b4d4cb');
    if(z+1===plan[y][x])s+=face([[x,y,z+1],[x+1,y,z+1],[x+1,y+1,z+1],[x,y+1,z+1]],'#f0f6f5');
  }
  return s;
}

function solidPlanTable(plan,lang) {
  const zh=lang==='zh';
  return `<table class="solid-plan"><caption>${zh?'堆疊圖（每格的層數）':'Height plan (cubes per stack)'}</caption><thead><tr><td></td>${(zh?['左','中','右']:['Left','Middle','Right']).map(s=>`<th scope="col">${s}</th>`).join('')}</tr></thead><tbody>${[1,0].map(row=>`<tr><th scope="row">${row?(zh?'後排':'Back'):(zh?'前排':'Front')}</th>${plan[row].map(n=>`<td>${n}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function solidViewDrawing(views,side,lang) {
  const zh=lang==='zh',names={top:zh?'俯視圖（前緣在下）':'Top view (front at bottom)',front:zh?'前視圖（由左至右）':'Front view (left to right)',right:zh?'右視圖（由前至後）':'Right view (front to back)'};
  const rows=side==='top'?[...views.top].reverse():[3,2,1].map(level=>views[side].map(h=>h>=level?1:0));
  const cells=rows.map((row,y)=>row.map((cell,x)=>`<rect x="${3+20*x}" y="${3+20*y}" width="20" height="20" fill="${cell?'#9bc8bc':'white'}" stroke="${cell?'#274b45':'#bbc5c5'}"/>`).join('')).join('');
  const desc=side==='top'?(zh?'（1 為有積木，後排／前排）':' (1 = occupied, back / front)')+' '+rows.map(r=>r.join(' ')).join(' / '):' · '+views[side].join(', ');
  return `<figure class="solid-view"><svg viewBox="0 0 ${6+20*rows[0].length} ${6+20*rows.length}" role="img" aria-label="${escape(names[side]+desc)}">${cells}</svg><figcaption>${names[side]}</figcaption></figure>`;
}
export function solidRegularFigure(solid,lang) {
  const mesh=solidRegularMeshes[solid.name.en],radius=Math.hypot(...mesh.vertices[0]),scale=64/radius;
  const x=0.82,z=0.72,viewer=[x,-1,z];
  const right=[1,x,0],up=[-x*z,z,1+x*x];
  const project=p=>[105+scale*solidDot(right,p)/Math.hypot(...right),77-scale*solidDot(up,p)/Math.hypot(...up)];
  return solidFigure(solid.name[lang],solidMesh(mesh.vertices,mesh.faces,false,project,viewer));
}
function solidFaceFan(sides,lang) {
  const angle=180-360/sides, polygons=[];
  for(let copy=0;copy<3;copy++){
    let x=0,y=0;const points=[[x,y]];
    for(let i=0;i<sides-1;i++){
      const direction=(copy*angle+i*360/sides)*Math.PI/180;
      x+=26*Math.cos(direction); y-=26*Math.sin(direction); points.push([x,y]);
    }
    polygons.push(points);
  }
  const xs=polygons.flat().map(p=>p[0]),ys=polygons.flat().map(p=>p[1]);
  const bounds=[Math.min(...xs)-5,Math.min(...ys)-5,Math.max(...xs)-Math.min(...xs)+10,Math.max(...ys)-Math.min(...ys)+10];
  const drawing=polygons.map((p,i)=>solidPath(p,`class="solid-cube-edge" fill="${solidSideFill[i]}"`,true)).join('');
  return solidFigure(lang==='zh'?'三個相同的面平放，黑點標示共用的頂點。':'Three identical faces laid flat, with their shared vertex marked.',
    drawing+'<circle r="2.4" fill="#213b41"/>',bounds.join(' '));
}
export function solidDiagram(q,lang='en',worked=false) {
  const m=q.model,zh=lang==='zh';
  if(m.kind==='euler')return worked?solidRegularFigure(solidPlatonic.find(s=>s.name.en===m.name),lang):'';
  if(m.kind==='vertex')return solidFaceFan(m.sides,lang);
  if(m.kind==='sketch'&&!worked)return '';
  if(m.kind==='read-view'||m.kind==='match-plan'){
    const views=m.views||solidViews(m.plan);
    if(m.kind==='match-plan')return `<div class="solid-views">${['top','front','right'].map(s=>solidViewDrawing(views,s,lang)).join('')}</div>`;
    return `<div class="solid-towers">${solidFigure(zh?'從正面偏右的斜上方觀察':'Seen from above, in front and to the right',solidStackDrawing(m.plan),'30 40 112 96')}${solidPlanTable(m.plan,lang)}</div>${worked?solidViewDrawing(views,m.side,lang):''}`;
  }
  const round=['sphere','cone','cylinder'].includes(m.shape);
  const label=m.kind==='parallel'?(zh?'兩個有陰影的截面均平行於底面。':'Both shaded sections are parallel to the base.'):
    m.kind==='cut'?(zh?'陰影表示切面。':'The shading shows the cutting plane inside the solid.'):
    m.kind==='sketch'?(zh?'一個可行的畫法，虛線表示隱藏的部分或輔助線。':'One possible sketch. Dashes mark hidden parts or a guide line.'):
    m.kind==='classify'?(zh?'點標示底面中心。':'The dot marks the centre of the lower base.'):
    m.shape==='sphere'?(zh?'圓點表示球心。':'The dot marks the centre of the sphere.'):(zh?'從斜上方觀察的立體示意圖。':'An oblique view of the solid.');
  return solidFigure(label,round?solidRoundDrawing(m):solidPolyDrawing(m));
}
export function solidVertexTable(lang) {
  const zh=lang==='zh',head=zh?['正多面體','每面的邊數','每個頂點的面數','V','E','F']:['Solid','Sides per face','Faces at a vertex','V','E','F'];
  return `<table class="solid-plan"><caption>${zh?'五種凸正多面體':'The five convex regular polyhedra'}</caption><thead><tr>${head.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${solidPlatonic.map(p=>`<tr><th scope="row">${p.name[lang]}</th>${[p.sides,p.atVertex,p.V,p.E,p.F].map(n=>`<td>${n}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
