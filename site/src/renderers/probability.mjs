import {escape} from './math.mjs';

export function probabilityDiagram({model},lang,worked=false){
 const {kind,grid,hits}=model,z=lang==='zh',pairs=[7,9,12].includes(kind),blank=!worked&&(pairs||kind===8);
 const cols=Math.max(...grid.map(row=>row.length)),w=Math.min(66,308/(cols+Number(pairs))),h=32;
 const left=160-w*(cols+Number(pairs))/2,top=pairs?34:4;
 const labels=[],height=top+grid.length*h+4;
 function cell(x,y,value,header=false){
  const hit=!header&&worked&&hits.includes(value);
  const label=blank&&!header?'':value;
  return `<rect x="${x+1}" y="${y+1}" width="${w-2}" height="30" rx="4" fill="${hit?'#c5eee6':header?'#e5edf3':'white'}" stroke="${hit?'#126455':'#728c9b'}" stroke-width="${hit?2.4:1}"/><text x="${x+w/2}" y="${y+21}">${escape(label)}</text>`;
 }
 let art='';
 if(pairs)grid.forEach((_,i)=>{
  art+=cell(left+w*(i+1),2,String(i+1),true)+cell(left,top+i*h,String(i+1),true);
 });
 for(const [i,row] of grid.entries()){
  const x=pairs?left+w:kind===10?left:160-w*row.length/2;
  art+=row.map((value,j)=>cell(x+j*w,top+i*h,value,kind===10&&j===0)).join('');
  labels.push(row.join(' '));
 }
 const desc=blank?(pairs?(z?'空表，行是第一次，列是第二次':'Blank grid, rows first draw, columns second draw'):(z?'八個空格':'Eight empty cells')):labels.join(' / ')+(worked&&hits.length?' · '+(z?'標記 ':'Marked ')+hits.join(' '):'');
 return `<figure class="as-figure pb-figure" data-phase="${worked?'worked':'question'}"><svg viewBox="0 0 320 ${height}" role="img" aria-label="${escape(desc)}">${art}</svg></figure>`;
}
