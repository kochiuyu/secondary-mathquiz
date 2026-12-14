import {changedValues} from '../math/changes.mjs';
export function changesDiagram({model},lang,worked=false){
 const z=lang==='zh',before=model.values,after=changedValues(model);
 const rows=worked?[before,after,[...after].sort((a,b)=>a-b)]:[before];
 const names=z?['原數據','運算後','排序後']:['Start','New','Sorted'];
 const width=250/before.length,height=worked?127:47;
 const label=rows.map((r,i)=>names[i]+' '+r.join(', ')).join(' / ');
 const text=(x,y,val)=>`<text x="${x}" y="${y}" font-size="13" font-weight="600" text-anchor="middle" fill="#153344">${val}</text>`;
 const art=rows.map((r,i)=>{
  const y=i*40+6;
  return text(32,y+20,names[i])+r.map((val,j)=>{
   const x=66+j*width,mid=i===2&&Math.abs(j-(r.length-1)/2)<=0.5;
   return `<rect x="${x}" y="${y}" width="${width-3}" height="31" rx="4" stroke="${mid?'#a45218':'#54837f'}" fill="${mid?'#ffedc7':i?'#e3f4f0':'#f4f7fa'}"/>`+text(x+(width-3)/2,y+20,val);
  }).join('');
 }).join('');
 return `<figure class="as-figure dc-figure" data-phase="${worked?'worked':'question'}"><svg viewBox="0 0 320 ${height}" role="img" aria-label="${label}">${art}</svg></figure>`;
}
