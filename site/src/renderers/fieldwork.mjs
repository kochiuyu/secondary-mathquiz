import {escape} from './math.mjs';

export function fieldworkDiagram({model:m},lang,worked=false){
 const z=lang==='zh',t=(en,zh)=>z?zh:en;
 const head=[
  ['k',t('Short','短邊'),t('Long','長邊'),t('Area','面積')],
  ['s','h',t('Ends','頂底'),t('Sides','側面'),t('Total','總和')],
  ['y','PA²','PB²'],['x','y','u','v'],
  [t('Card','卡號'),t('A','甲'),t('B','乙')],['j','p',t('P(win)','獲獎概率')]
 ][m.kind-1];
 const rows=m.rows;
 const cell=(x,y,v)=>`<text x="${x}" y="${y}">${escape(String(v))}</text>`;
 let art='',top=4;
 const desc=[head.join(' ')];
 [head,...rows].forEach((row,i)=>{
  if(i)desc.push(worked?row.join(' '):String(row[0]));
  row.forEach((v,j)=>{
   const w=308/row.length,x=6+j*w,y=top+i*32;
   art+=`<rect x="${x}" y="${y}" width="${w}" height="32" fill="${!i||!j?'#def1ee':'white'}" stroke="#627b86"/>`;
   if(!i||!j||worked)art+=cell(x+w/2,y+22,v);
  });
 });
 return `<figure class="as-figure iv-figure fw-figure" data-phase="${worked?'worked':'question'}"><svg viewBox="0 0 320 ${top+32*(rows.length+1)+5}" role="img" aria-label="${escape(desc.join(' / '))}">${art}</svg></figure>`;
}
