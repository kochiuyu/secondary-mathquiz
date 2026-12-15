export function sectionDiagram({model},lang,worked=false){
 const {kind,a,b,x,y,p,q,m,n}=model,z=lang==='zh',distance=kind<=2,mid=kind===3||kind===4;
 if(kind>12){
  const {c,d,r,s}=model,pts=[['A',a,b],['B',x,y]];
  if(kind>=17)pts.push(['C',c,d]);
  if(kind===18)pts.push(['D',r,s]);
  const xs=pts.map(v=>v[1]),ys=pts.map(v=>v[2]),left=Math.min(...xs),right=Math.max(...xs),low=Math.min(...ys),high=Math.max(...ys);
  const scale=Math.min(208/(right-left),84/(high-low));
  const coords=pts.map(([id,i,j])=>[id,160+(i-(left+right)/2)*scale,72-(j-(low+high)/2)*scale]);
  const line=(i,j,dash='')=>`<line x1="${coords[i][1]}" y1="${coords[i][2]}" x2="${coords[j][1]}" y2="${coords[j][2]}" stroke="#176866" stroke-width="2" stroke-dasharray="${dash}"/>`;
  let art=line(0,1);
  if(kind===17)art+=line(0,2)+line(1,2);
  if(kind===18)art+=line(1,2)+line(2,3)+line(3,0)+(worked?line(0,2,'5 3')+line(1,3,'5 3'):'');
  if(kind<=16&&worked&&x!==a&&y!==b)art+=`<path d="M${coords[0][1]} ${coords[0][2]} H${coords[1][1]} V${coords[1][2]}" stroke="#a43518" fill="none" stroke-dasharray="4 3"/>`;
  for(const [id,i,j] of coords)art+=`<circle cx="${i}" cy="${j}" r="3" fill="#176866"/><text x="${i+(i<160?-11:11)}" y="${j+(j<72?-5:13)}" font-size="13" text-anchor="middle" fill="#153344">${id}</text>`;
  const caption=kind===18?'ABCD':kind===17?'△ABC':(z?'直線 AB':'Line AB');
  return `<figure class="as-figure sd-figure" data-phase="${worked?'worked':'question'}"><svg viewBox="0 0 320 164" role="img" aria-label="${caption}">${art}<text x="160" y="154" fill="#153344" text-anchor="middle" font-size="13">${caption}</text></svg></figure>`;
 }
 const name=mid?'M':'P',points=[['A',a,b],['B',x,y]];
 if(!distance)points.push([name,p,q]);
 const xs=points.map(d=>d[1]),ys=points.map(d=>d[2]),lo=Math.min(...xs),hi=Math.max(...xs),bottom=Math.min(...ys),top=Math.max(...ys);
 // Stretch each axis independently in a labelled schematic. This preserves division ratios.
 const X=v=>48+224*(v-lo)/(hi-lo),Y=v=>113-80*(v-bottom)/(top-bottom);
 const line=(i,j,k,l,dash='')=>`<line x1="${X(i)}" y1="${Y(j)}" x2="${X(k)}" y2="${Y(l)}" stroke="#176866" stroke-width="2" stroke-dasharray="${dash}"/>`;
 const label=(i,j,text)=>`<text x="${i}" y="${j}" text-anchor="middle" font-size="13" fill="#153344" stroke="white" stroke-width="3" paint-order="stroke">${text}</text>`;
 let art=line(a,b,x,y);
 if(distance){
  art+=line(a,b,x,b,'5 3')+line(x,b,x,y,'5 3');
  const h=X(x),v=Y(b),dx=8*Math.sign(a-x),dy=8*Math.sign(y-b);
  art+=`<path d="M${h+dx} ${v}v${dy}h${-dx}" fill="none" stroke="#9c391f"/>`;
  art+=label(160,v+(b<y?18:-10),worked?String(Math.abs(x-a)):'|Δx|')+label(h+Math.sign(x-a)*23,77,worked?String(Math.abs(y-b)):'|Δy|');
 }else if(kind>8)art+=m>n?line(x,y,p,q,'5 3'):line(a,b,p,q,'5 3');
 for(const [id,i,j] of points){
  const px=X(i),py=Y(j);
  art+=`<circle cx="${px}" cy="${py}" r="4" fill="${id===name?'#a43518':'#153344'}"/>`+label(px,py+(py>=76?18:-10),id);
 }
 const caption=distance?(z?'直角三角形':'Right triangle'):mid?'AM = MB':worked?'AP : PB = '+m+' : '+n:kind>8?(z?'外分':'External division'):(z?'內分':'Internal division');
 const order=points.sort((r,s)=>r[1]-s[1]).map(d=>d[0]).join(' → ');
 return `<figure class="as-figure sd-figure" data-phase="${worked?'worked':'question'}"><svg viewBox="0 0 320 164" role="img" aria-label="${order} · ${caption}">${art}${label(160,155,caption+(z?'（示意圖）':' · not to scale'))}</svg></figure>`;
}
