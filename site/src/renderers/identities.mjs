import {escape} from './math.mjs';

export function identitiesDiagram({model},lang,worked=false){
 const {given,kind,rows}=model;
 const table=[5,6,7,9,10,11].includes(kind);
 const display=worked?rows:table&&kind<9?rows.map((r,i)=>r.map((v,j)=>i&&j?'':v)):[];
 const text=(x,y,v)=>`<text x="${x}" y="${y}">${escape(v)}</text>`;
 let art=text(160,21,given);
 display.forEach((row,i)=>row.forEach((v,j)=>{
  const width=300/row.length,x=160+(j-(row.length-1)/2)*width,y=32+i*38;
  const fill=table&&i&&j?(i!==j&&worked?'#ffebbf':'#fff'):'#e3f4f0';
  art+=`<rect x="${x-width/2+3}" y="${y}" width="${width-6}" height="32" rx="5" fill="${fill}" stroke="#476a74"/>`+text(x,y+22,v);
 }));
 const desc=[given,...display.map(r=>r.join(' '))].join(' / ');
 return `<figure class="as-figure it-figure" data-phase="${worked?'worked':'question'}"><svg viewBox="0 0 320 ${32+display.length*38}" role="img" aria-label="${escape(desc)}">${art}</svg></figure>`;
}
