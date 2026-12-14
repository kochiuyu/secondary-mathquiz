import {escape} from './math.mjs';

export function polynomialsDiagram({model},lang,worked=false){
 const {given,kind,rows}=model,cross=kind===11||kind===12;
 const table=kind===7||kind===10;
 const display=worked?rows:table&&kind===7?rows.map((r,i)=>r.map((v,j)=>i&&j?'':v)):[];
 const text=(x,y,v)=>`<text x="${x}" y="${y}">${escape(v)}</text>`;
 let art=text(160,21,given);
 display.forEach((row,i)=>row.forEach((v,j)=>{
  const width=cross?150:300/row.length,x=160+(j-(row.length-1)/2)*width,y=32+i*38;
  const w=cross?82:width-6;
  art+=`<rect x="${x-w/2}" y="${y}" width="${w}" height="32" rx="5" fill="${table&&i&&j?'#fff':'#e3f4f0'}" stroke="#476a74"/>`+text(x,y+22,v);
 }));
 if(cross&&worked)art+='<path d="M126 48L194 86M126 86L194 48" fill="none" stroke="#126455" stroke-width="2.5"/>';
 const desc=[given,...display.map(r=>r.join(' '))].join(' / ');
 return `<figure class="as-figure pl-figure" data-phase="${worked?'worked':'question'}"><svg viewBox="0 0 320 ${32+display.length*38}" role="img" aria-label="${escape(desc)}">${art}</svg></figure>`;
}
