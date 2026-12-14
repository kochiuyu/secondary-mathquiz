import {escape} from './math.mjs';

// Each line is [a,b,c] for ax + by = c. Clip to the visible square.
export function seSegment([a,b,c],lo,hi){
 const pts=[];
 for(const k of [lo,hi]){
  if(b)pts.push([k,(c-a*k)/b]);
  if(a)pts.push([(c-b*k)/a,k]);
 }
 return pts.filter(([x,y],i)=>x>=lo&&x<=hi&&y>=lo&&y<=hi&&pts.findIndex(p=>p[0]===x&&p[1]===y)===i);
}
export function simultaneousDiagram({model:m},lang,worked=false){
 const text=(x,y,v)=>`<text x="${x}" y="${y}">${escape(String(v))}</text>`;
 const show=worked||!m.hidden,rows=[...m.given,...(worked?m.work||[]:[])];
 let art='',desc=rows.join(' / '),h=8;
 for(const [i,row] of rows.entries()){
  art+=`<rect x="26" y="${h}" width="268" height="25" fill="${i<m.given.length?'#e4f3f2':'#fff0ce'}" rx="5"/>`+text(160,h+18,row);
  h+=28;
 }
 if(m.lines&&(!m.hidden||worked||[3,4].includes(m.kind))){
  const lo=m.positive?0:-4,hi=lo+8,X=x=>80+20*(x-lo),Y=y=>h+20+20*(hi-y);
  const line=(a,b,c,d,color,w,dash='')=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${color}" stroke-width="${w}" stroke-dasharray="${dash||'none'}"/>`;
  for(let k=lo;k<=hi;k++){
   const col=k?'#a0b6bb':'#183748',w=k?1:2;
   art+=line(X(k),Y(lo),X(k),Y(hi),col,w)+line(X(lo),Y(k),X(hi),Y(k),col,w);
   if(k%2===0)art+=text(X(k),Y(lo)+20,k)+text(60,Y(k)+5,k);
  }
  art+=text(257,Y(0)+5,'x')+text(X(0),Y(hi)-5,'y');
  if(show){
   m.lines.forEach((l,i)=>{
    const [[a,b],[c,d]]=seSegment(l,lo,hi);
    art+=line(X(a),Y(b),X(c),Y(d),i?'#984112':'#00696e',3,i?'7 3':'');
   });
   if(worked)for(const [x,y] of m.points||[])art+=`<circle cx="${X(x)}" cy="${Y(y)}" r="4" fill="#14294a" stroke="white"/>`;
  }
  desc+=(lang==='zh'?'。每格一單位，兩軸範圍 ':' One unit per square. Both axes ')+lo+' … '+hi;
  if(show&&m.lines.length===2)desc+=lang==='zh'?'。第一式為實線，第二式為虛線。':' First solid, second dashed.';
  h+=210;
 }
 return `<figure class="as-figure se-figure" data-phase="${worked?'worked':'question'}"><svg viewBox="0 0 320 ${h}" role="img" aria-label="${escape(desc)}">${art}</svg></figure>`;
}
