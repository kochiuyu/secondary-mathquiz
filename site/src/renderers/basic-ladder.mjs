import {shortDivision} from '../math/basic-methods.mjs';
import {escape} from './math.mjs';

function bcLadderTable(numbers,operation,lang,worked,reverse=false){
  const z=lang==='zh',blank='____';
  const caption=worked?(z?'短除法示例':'One short-division method'):(z?'短除法記錄表（可自行加行）':'Short-division record (add rows as needed)');
  const {rows,bottom}=worked?shortDivision(numbers,operation,reverse):{rows:[],bottom:[]};
  const lines=worked?[...rows.map(r=>[r.divisor,...r.values]),[z?'末行':'Last row',...bottom]]:
    [[blank,...numbers],...Array.from({length:3},()=>[blank,...numbers.map(()=>blank)])];
  return `<table class="bc-ladder" data-ladder="${worked?'worked':'record'}"><caption>${caption}</caption><thead><tr><th scope="col">${z?'質數除數':'Prime divisor'}</th>${numbers.map((_,i)=>`<th scope="col">${z?`第 ${i+1} 欄`:`Column ${i+1}`}</th>`).join('')}</tr></thead><tbody>${lines.map(([divisor,...values])=>`<tr><th scope="row">${escape(divisor)}</th>${values.map(v=>`<td>${escape(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

export function basicLadderDiagram(q,lang,worked=false){
  return bcLadderTable(q.model.numbers,q.model.operation,lang,worked);
}
export function basicLadderResult(first,lang){
  if(!['2','3'].includes(String(first)))throw Error('Choose 2 or 3 as the first divisor.');
  const z=lang==='zh';
  return bcLadderTable([12,18,20],'lcm',lang,true,String(first)==='3')+
    `<p>${z?'兩條路徑的末行都是 1、3、5。左欄除數的乘積為 12，再乘以 1 × 3 × 5，得到最小公倍數 180。':'Both paths finish with 1, 3, 5. The left divisors multiply to 12. Multiplying by 1 × 3 × 5 gives the LCM, 180.'}</p>`;
}
export function basicLadderExplorer(first,lang){
  const z=lang==='zh';
  return `<section class="panel"><h2>${z?'先除以 2 還是 3？':'What changes if you divide by 3 first?'}</h2><p>${z?'用短除法求 12、18、20 的最小公倍數。試兩個不同的起步點，留意哪些數照寫。':'Find the LCM of 12, 18 and 20. Try both starting divisors and watch which entries carry down unchanged.'}</p>
    <label for="bc-first">${z?'第一個質數除數':'First prime divisor'}</label> <select id="bc-first">${[2,3].map(p=>`<option${Number(first)===p?' selected':''}>${p}</option>`).join('')}</select>
    <div id="bc-ladder-result" aria-live="polite">${basicLadderResult(first,lang)}</div></section>`;
}
