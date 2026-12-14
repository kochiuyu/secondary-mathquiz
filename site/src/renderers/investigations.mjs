import {escape} from './math.mjs';

export function investigationsDiagram({model:m},lang,worked=false){
 const z=lang==='zh',t=(en,zh)=>z?zh:en,game=m.kind===3||m.kind===4;
 const head=game?['+',...m.rows.map((_,i)=>i+1)]:m.kind===1?[ 's','s²','(s − 2)²',t('Ring','框邊')]:
  m.kind===2?['s',t('Perim.','周界'),t('Ring','框邊'),t('Area','面積')]:['x','A ($)','B ($)'];
 const rows=m.rows.map((row,i)=>game?[i+1,...row]:row);
 const cell=(x,y,v)=>`<text x="${x}" y="${y}">${escape(String(v))}</text>`;
 let art='',top=4;
 const desc=[head.join(' ')];
 if(m.kind<=2){
  const n=m.n,size=116/n;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const edge=!i||!j||i===n-1||j===n-1;
   art+=`<rect x="${102+i*size}" y="${4+j*size}" width="${size}" height="${size}" stroke="#254754" fill="${edge?'#9ddacb':'white'}"/>`;
  }
  top=130;
  desc.unshift(t('One tile wide border, side ','框闊一塊，邊長 ')+n);
 }
 [head,...rows].forEach((row,i)=>{
  if(i)desc.push(worked?row.join(' '):String(row[0]));
  row.forEach((v,j)=>{
   const w=308/row.length,x=6+j*w,y=top+i*32;
   art+=`<rect x="${x}" y="${y}" width="${w}" height="32" fill="${!i||!j?'#def1ee':'white'}" stroke="#627b86"/>`;
   if(!i||!j||worked)art+=cell(x+w/2,y+22,v);
  });
 });
 return `<figure class="as-figure iv-figure" data-phase="${worked?'worked':'question'}"><svg viewBox="0 0 320 ${top+32*(rows.length+1)+5}" role="img" aria-label="${escape(desc.join(' / '))}">${art}</svg></figure>`;
}
