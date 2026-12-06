import {coordinatePair} from '../math/coordinates.mjs';

const rcGrid = {cx:145, cy:137, step:22, limit:5};
const rcX = (x,tick) => rcGrid.cx + x / tick * rcGrid.step;
const rcY = (y,tick) => rcGrid.cy - y / tick * rcGrid.step;
const rcPixel = ([x,y],tick) => `${rcX(x,tick)},${rcY(y,tick)}`;

function rcPath(points, tick, style) {
  return `<polyline points="${points.map(p => rcPixel(p,tick)).join(' ')}" class="${style}"/>`;
}

function rcLabelOffset([x,y], tick, [dx,dy]) {
  if ((x/tick===rcGrid.limit && dx>0) || (x/tick===-rcGrid.limit && dx<0)) dx=-dx;
  if (y/tick===rcGrid.limit && dy<0) dy=13;
  if (y/tick===-rcGrid.limit && dy>0) dy=-7;
  return [dx,dy];
}

function rcMarker(point, label, tick, offset = [9,-7], image = false) {
  const [x,y] = point, px = rcX(x,tick), py = rcY(y,tick);
  const [dx,dy] = rcLabelOffset(point,tick,offset);
  const marker = image ? `<rect x="${px-3.5}" y="${py-3.5}" width="7" height="7" class="rc-image"/>` :
    `<circle cx="${px}" cy="${py}" r="3.8" class="rc-point"/>`;
  return `<g data-rc-label="${label}">${marker}<text x="${px+dx}" y="${py+dy}" class="rc-name">${label}</text></g>`;
}

function rcArrowHead(x, y, dx, dy) {
  const magnitude = Math.hypot(dx,dy);
  if (!magnitude) return '';
  const ux=dx/magnitude, uy=dy/magnitude;
  const wing = sign => `${x-8*ux+sign*3.5*uy},${y-8*uy-sign*3.5*ux}`;
  return `<polygon points="${x},${y} ${wing(1)} ${wing(-1)}" class="rc-arrow"/>`;
}

function rcWorkedMove(d,tick) {
  const [start,end] = d.inverse ? [d.image,d.original] : [d.original,d.image];
  if (d.kind === 'rotate') {
    const turns = d.inverse ? -d.turns : d.turns, radius = Math.hypot(...start)*rcGrid.step/tick;
    const steps = Math.abs(turns)%4 || 4, sign = Math.sign(turns);
    let [x,y] = start, arcs = '';
    for (let i=0; i<steps; i++) {
      const [u,v] = sign > 0 ? [-y,x] : [y,-x];
      const px=rcX(u,tick), py=rcY(v,tick);
      arcs += `<path class="rc-guide" d="M${rcX(x,tick)},${rcY(y,tick)} A${radius},${radius} 0 0 ${sign>0?0:1} ${px},${py}"/>`;
      // Put each arrowhead halfway around its arc, away from the labelled point.
      const mx=(x+u)/Math.SQRT2, my=(y+v)/Math.SQRT2;
      arcs += rcArrowHead(rcX(mx,tick),rcY(my,tick),-my*sign,-mx*sign);
      x=u; y=v;
    }
    return rcPath([start,[0,0],end],tick,'rc-radius') + arcs;
  }
  const path = d.kind === 'translate' ? [start,[end[0],start[1]],end] : [start,end];
  const line = rcPath(path,tick,'rc-guide');
  const last = [...path].reverse().find(p=>p[0]!==end[0] || p[1]!==end[1]);
  if (!last || d.kind === 'reflect') return line;
  return line + rcArrowHead(rcX((last[0]+end[0])/2,tick),rcY((last[1]+end[1])/2,tick),end[0]-last[0],last[1]-end[1]);
}

const rcSVGStyles = `<style>
.coordinate-plane .rc-gridlines{fill:none;stroke:#c2cfce;stroke-width:0.8}
.coordinate-plane .rc-axes{fill:none;stroke:#283f4e;stroke-width:1.7}
.coordinate-plane text{font:12px 'Segoe UI',sans-serif;text-anchor:middle;fill:#243d4e;stroke:none}
.coordinate-plane .rc-axis-name{font:italic bold 15px Georgia,serif}
.coordinate-plane .rc-name{font-weight:700;paint-order:stroke;stroke:white;stroke-width:3px;stroke-linejoin:round}
.rc-point,.rc-arrow{fill:#174b62}.rc-image{fill:white;stroke:#174b62;stroke-width:2}
.rc-shape{fill:#5ba7a5;fill-opacity:0.32;stroke:#175b62;stroke-width:2}
.rc-segment{fill:none;stroke:#176d65;stroke-width:2.5}
.rc-guide{fill:none;stroke:#8b481d;stroke-width:1.8;stroke-dasharray:3 3}
.rc-radius{fill:none;stroke:#6a7982;stroke-width:1.3}
.rc-mirror{fill:none;stroke:#805139;stroke-width:2.3;stroke-dasharray:9 4}
.rc-selection{fill:#00665c;stroke:white;stroke-width:1.5}
</style>`;

function rcGridMarks(tick) {
  const {cx,cy,limit} = rcGrid, left=rcX(-limit,1), right=rcX(limit,1), top=rcY(limit,1), bottom=rcY(-limit,1);
  let grid='', numbers='';
  for (let i=-limit; i<=limit; i++) {
    const x=rcX(i,1), y=rcY(i,1);
    grid += `M${x},${top}V${bottom} M${left},${y}H${right} `;
    numbers += `<text x="${x}" y="${bottom+16}">${i*tick}</text><text x="${left-14}" y="${y+4}">${i*tick}</text>`;
  }
  return `<path class="rc-gridlines" d="${grid}"/><path class="rc-axes" d="M${left-3},${cy}H${right+8}l-5,-3m5,3l-5,3 M${cx},${bottom+3}V${top-8}l-3,5m3,-5l3,5"/>
    <g class="rc-ticks">${numbers}</g><text x="${right+18}" y="${cy+4}" class="rc-axis-name">x</text><text x="${cx+11}" y="${top-9}" class="rc-axis-name">y</text>`;
}

function rcAltPosition(point,tick,z) {
  const [x,y]=point.map(n=>n/tick);
  const axis = (n,pos,neg,zero) => n === 0 ? zero : z ? `向${n>0?pos:neg} ${Math.abs(n)} 格` :
    `${Math.abs(n)} ${Math.abs(n)===1?'interval':'intervals'} ${n>0?pos:neg}`;
  const h=axis(x,z?'右':'right',z?'左':'left',z?'橫向位移為零':'no horizontal move');
  const v=axis(y,z?'上':'up',z?'下':'down',z?'鉛垂位移為零':'no vertical move');
  return z ? `由原點起，${h}，${v}。` : `From the origin, ${h}, ${v}.`;
}

function rcDirectedSegment(from, to, tick) {
  const middle = from.map((n,i) => (n+to[i])/2);
  return rcPath([from,to],tick,'rc-guide') + rcArrowHead(rcX(middle[0],tick),rcY(middle[1],tick),to[0]-from[0],from[1]-to[1]);
}

function rcSegmentLabels(a, b, names, tick, firstImage = false, secondImage = false) {
  const dx = b[0]-a[0], dy = b[1]-a[1];
  const offset = sign => [dx === 0 ? 10 : 10*Math.sign(dx)*sign, dy === 0 ? -8 : dy*sign > 0 ? -7 : 15];
  return rcMarker(a,names[0],tick,offset(-1),firstImage) + rcMarker(b,names[1],tick,offset(1),secondImage);
}

function rcTriangleBox(d, tick, worked) {
  const [a] = d.points, [k,l,m] = d.corners;
  const xmin = Math.min(a[0],l[0]), xmax = Math.max(a[0],l[0]), ymax = Math.max(a[1],l[1]);
  let ink = `<polygon points="${d.points.map(p=>rcPixel(p,tick)).join(' ')}" class="rc-shape"/>`;
  if (worked) ink += rcPath([a,k,l,m,a],tick,'rc-guide');
  const vertices = worked ? [...d.points,k,l,m] : d.points;
  return ink + vertices.map((p,i) => {
    const dx = p[0]===xmin ? -10 : p[0]===xmax ? 10 : p[0]===0 ? 8 : 0;
    const dy = p[1]===ymax ? -7 : p[1]===Math.min(a[1],l[1]) ? 15 : -6;
    return rcMarker(p,'ABCKLM'[i],tick,[dx,dy]);
  }).join('');
}

function rcReferenceMove(d,tick,worked) {
  const {reference,referenceImage,original,image,inverse} = d;
  let ink = rcDirectedSegment(reference,referenceImage,tick);
  if (worked) ink += inverse ? rcDirectedSegment(image,original,tick) : rcDirectedSegment(original,image,tick);
  ink += rcSegmentLabels(reference,referenceImage,['A','A′'],tick,false,true);
  return ink + (worked ? rcSegmentLabels(original,image,['B','B′'],tick,false,true)
    : rcMarker(inverse ? image : original,inverse ? 'B′' : 'B',tick,[10,-8],inverse));
}

function rcFigureContent(d,tick,worked) {
  if (d.kind==='enclosed-area') return rcTriangleBox(d,tick,worked);
  if (d.kind==='infer-translation') return rcReferenceMove(d,tick,worked);
  if (d.kind==='endpoint') {
    if (!worked) return rcMarker(d.a,'A',tick);
    return rcPath([d.a,d.b],tick,'rc-segment') + rcSegmentLabels(d.a,d.b,['A','B'],tick);
  }
  const p=d.point;
  if (d.kind==='plot' || d.kind==='read') {
    if (d.kind==='plot' && !worked) return '';
    const guides = worked ? rcPath([[0,0],[p[0],0],p],tick,'rc-guide') : '';
    return guides + rcMarker(p,'P',tick);
  }
  if (d.kind==='area' || d.kind==='length') {
    let visual = d.kind === 'area' ? `<polygon points="${d.points.map(p=>rcPixel(p,tick)).join(' ')}" class="rc-shape"/>` : rcPath(d.points,tick,'rc-segment');
    if (worked) for (const guide of d.guides || []) visual += rcPath(guide,tick,'rc-guide');
    const centre = d.points.reduce(([x,y], [a,b])=>[x+a/d.points.length,y+b/d.points.length],[0,0]);
    return visual + d.points.map((p,i) => rcMarker(p,'ABCDEF'[i],tick,[
      p[0] < centre[0] ? -8 : 8, p[1] < centre[1] ? 13 : -6
    ])).join('');
  }
  const original=d.original, image=d.image, given=d.inverse?image:original;
  let visual='';
  if (d.mirror) {
    const {axis,k}=d.mirror;
    visual=rcPath(axis==='x'?[[k,-5],[k,5]]:[[-5,k],[5,k]],tick,'rc-mirror');
  }
  if (!worked) return visual + rcMarker(given,d.inverse?'P′':'P',tick,[9,-7],d.inverse);
  visual += rcWorkedMove(d,tick);
  const fixed = original[0]===image[0] && original[1]===image[1];
  return visual + (fixed ? rcMarker(original,'P = P′',tick,[0,-8]) :
    rcMarker(original,'P',tick,[original[0]<=image[0]?-9:9,-7]) + rcMarker(image,'P′',tick,[original[0]<=image[0]?9:-9,13],true));
}

export function coordinateDiagram(d,lang='en',worked=false) {
  const z=lang==='zh', tick=d.tick || 1;
  const scale = z ? `每格代表 ${tick} 個單位。` : `Each grid interval is ${tick} ${tick===1?'unit':'units'}.`;
  const captions = {
    endpoint: worked ? (z?'線段連接起點 A 和所求端點 B。':'The segment joins the given A to the required endpoint B.') : (z?'A 是已知端點。從 A 出發標示 B。':'A is the given endpoint. Start at A to plot B.'),
    'enclosed-area': worked ? (z?'虛線顯示外接長方形 AKLM。三角形 ABC 外有三個直角三角形。':'The dashed rectangle AKLM encloses ABC and three right triangles outside it.') : (z?'陰影部分是三角形 ABC。可在圖上加輔助線。':'The shaded garden is triangle ABC. You can add construction lines to the grid.'),
    'infer-translation': worked ? (d.inverse ? (z?'沿箭咀由 A 至 A′，再由 B′ 反向還原至 B。':'The arrows show A to A′ and the reverse move from B′ to B.') : (z?'兩個箭咀表示由 A 至 A′ 和由 B 至 B′ 的相同位移。':'The two arrows show the same displacement from A to A′ and from B to B′.')) : (z?'箭咀表示由 A 至 A′ 的已知位移。':'The arrow shows the given displacement from A to A′.'),
    read: z?'找出 P 的橫向和鉛垂位置。':'Locate P horizontally and vertically.',
    plot: z?'在格線交點標示 P。':'Mark P at a grid intersection.',
    length: z?'線段連接 A 和 B。':'The segment joins A and B.',
    area: z?'陰影表示所求面積。':'Find the area of the shaded region.',
    translate: z?'沿水平和鉛垂方向追蹤位移。':'Follow the horizontal and vertical moves.',
    reflect: z?'長虛線表示反射軸。':'Long dashes show the mirror line.',
    rotate: z?'旋轉中心是兩條軸的交點 O。':'The centre of rotation O is where the axes cross.'
  };
  const caption = scale + ' ' + captions[d.kind];
  const readAlt = d.kind==='read' ? ' P: '+rcAltPosition(d.point,tick,z) : '';
  const named = (names,points) => ' ' + points.map((p,i)=>names[i]+coordinatePair(p)).join(', ') + '.';
  let description = '';
  if (d.kind==='endpoint') description = worked ? named(['A','B'],[d.a,d.b]) : named(['A'],[d.a]);
  if (d.kind==='enclosed-area') description = named('ABC',d.points) + (worked ? named('KLM',d.corners) : '');
  if (d.kind==='infer-translation') {
    description = named(['A','A′'],[d.reference,d.referenceImage]) + (worked ? named(['B','B′'],[d.original,d.image])
      : named([d.inverse?'B′':'B'],[d.inverse?d.image:d.original]));
  }
  const workedAlt = worked && ['translate','reflect','rotate'].includes(d.kind) ? ` P${coordinatePair(d.original)}, P′${coordinatePair(d.image)}.` : '';
  return `<figure class="coordinate-figure" data-kind="${d.kind}" data-phase="${worked?'worked':'question'}"><svg class="coordinate-plane" viewBox="0 0 285 270" role="img" aria-label="${caption}${readAlt}${workedAlt}${description}" xmlns="http://www.w3.org/2000/svg">${rcSVGStyles}${rcGridMarks(tick)}${d.kind==='rotate' ? `<text x="${rcGrid.cx-10}" y="${rcGrid.cy+14}" class="rc-name">O</text>` : ''}${rcFigureContent(d,tick,worked)}</svg><figcaption>${caption}</figcaption></figure>`;
}

function rcDraftPoint(raw,tick) {
  const m = /^\((-?\d+(?:\.\d+)?), (-?\d+(?:\.\d+)?)\)$/.exec(raw);
  if (!m) return null;
  const point = m.slice(1).map(Number);
  return point.every(n=>Number.isInteger(n/tick) && Math.abs(n/tick)<=rcGrid.limit) ? point : null;
}

export function coordinatePlotControl(q,raw,lang) {
  const z=lang==='zh', tick=q.diagram.tick, point=rcDraftPoint(raw,tick);
  const label = q.diagram.kind==='endpoint' ? 'B' : 'P';
  const place = z ? '已標示 '+label : label+' plotted at';
  const status = point ? `${place} ${coordinatePair(point)}` : (z?'尚未標點。方向鍵從原點開始。':'No point placed. Arrow keys start at the origin.');
  const [dx,dy]=rcLabelOffset(point || [0,0],tick,label==='B'?[-9,14]:[9,-8]);
  const marker = `<g data-rc-selection ${point?'':'visibility="hidden"'} transform="translate(${rcPixel(point || [0,0],tick)})"><circle r="5" class="rc-selection"/><text x="${dx}" y="${dy}" class="rc-name">${label}</text></g>`;
  const figure = coordinateDiagram(q.diagram,lang).replace('</svg>',marker+'</svg>');
  const controls = [
    ['left','←',z?'向左':'Left'], ['right','→',z?'向右':'Right'], ['up','↑',z?'向上':'Up'], ['down','↓',z?'向下':'Down'],
    ['origin','O',z?'標示原點':'Place at origin']
  ];
  return `<fieldset class="rc-plot" data-tick="${tick}" data-label="${label}"><legend>${z?'在方格上作答':'Plot your answer'}</legend>
    <p id="rc-plot-help">${z?'點選交點，或把焦點移到方格後用方向鍵逐格移動。Home 鍵可標示原點。':`Choose an intersection, or focus the grid and use arrow keys to move one interval. Home places ${label} at the origin.`}</p>
    <div class="rc-plot-surface" data-rc-surface tabindex="0" role="group" aria-label="${z?'標點方格':'Point plotting grid'}" aria-describedby="rc-plot-help rc-plot-status">${figure}</div>
    <div class="rc-plot-buttons">${controls.map(([action,icon,label])=>`<button type="button" class="secondary" data-rc-move="${action}"><span aria-hidden="true">${icon}</span> ${label}</button>`).join('')}</div>
    <p id="rc-plot-status" aria-live="polite" data-prefix="${place}">${status}</p><input type="hidden" name="answer" value="${point?coordinatePair(point):''}"></fieldset>`;
}

export function handleCoordinatePlot(event) {
  const box=event.target.closest('.rc-plot');
  if (!box) return;
  const surface=box.querySelector('[data-rc-surface]'), svg=surface.querySelector('svg'), tick=Number(box.dataset.tick);
  const field=box.querySelector('[name="answer"]'), current=rcDraftPoint(field.value,tick) || [0,0];
  const keys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Home:'origin'};
  let action, point;
  if (event.type==='keydown') {
    if (event.target!==surface || !Object.hasOwn(keys,event.key)) return;
    event.preventDefault();
    action=keys[event.key];
  } else if (event.target.closest('[data-rc-move]')) {
    action=event.target.closest('[data-rc-move]').dataset.rcMove;
  } else if (svg.contains(event.target)) {
    const matrix=svg.getScreenCTM();
    if (!matrix) return;
    const pixel=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
    const i=Math.round((pixel.x-rcGrid.cx)/rcGrid.step), j=Math.round((rcGrid.cy-pixel.y)/rcGrid.step);
    if (Math.abs(i)>rcGrid.limit || Math.abs(j)>rcGrid.limit) return;
    point=[i*tick,j*tick];
  } else return;
  if (!point) {
    const directions={left:[-1,0],right:[1,0],up:[0,1],down:[0,-1]};
    point=action==='origin'?[0,0]:current.map((n,i)=>n+directions[action][i]*tick);
    if (point.some(n=>Math.abs(n/tick)>rcGrid.limit)) return;
  }
  const marker=svg.querySelector('[data-rc-selection]'), status=box.querySelector('#rc-plot-status');
  marker.removeAttribute('visibility');
  marker.setAttribute('transform',`translate(${rcPixel(point,tick)})`);
  const [dx,dy]=rcLabelOffset(point,tick,box.dataset.label==='B'?[-9,14]:[9,-8]);
  marker.querySelector('text').setAttribute('x',dx);
  marker.querySelector('text').setAttribute('y',dy);
  field.value=coordinatePair(point);
  status.textContent=status.dataset.prefix+' '+field.value;
  field.dispatchEvent(new Event('input',{bubbles:true}));
}
