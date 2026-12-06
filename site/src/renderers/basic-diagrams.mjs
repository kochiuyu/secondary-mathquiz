import {escape} from './math.mjs';
// Only givens are pictured. A reverse power never reveals a factor count.
export function basicDiagram(q,lang='en'){
 const d=q.diagram,z=lang==='zh';if(d?.type!=='basic-model')return '';
 let values,caption;
 if(d.kind==='digits'){values=[...String(d.n)];caption=z?`給定數 ${d.n}；檢查能否被 ${d.divisor} 整除。`:`Given number ${d.n}; test divisibility by ${d.divisor}.`;
  const width=d.divisor===4?2:d.divisor===8?3:0;
  if(width&&values.length<width)caption+=z?` 此數不足 ${width} 位，檢查整個數即可。`:` This number has fewer than ${width} digits, so use the whole number.`;
 }
 else if(d.kind==='power'){values=d.exponent===null?[`${z?'底數':'Base'}: ${d.base}`,`${z?'值':'Value'}: ${d.value}`,`${z?'指數':'Exponent'}: ?`]:[`${z?'底數':'Base'}: ${d.base}`,`${z?'指數':'Exponent'}: ${d.exponent}`];caption=z?'底數與指數的角色不同。':'The base and exponent have different roles.';}
 else if(d.kind==='split'){values=[String(d.n),`${d.left} × ${d.right}`];caption=z?'這是一次分拆；仍須檢查每個因數是否為質數。':'This is one split; check whether every factor is prime.';}
 else {values=d.numbers.map(String);caption=z?`求全部 ${d.numbers.length} 個給定數的${d.operation==='GCD'?'最大公因數':'最小公倍數'}。`:`Find the ${d.operation} for all ${d.numbers.length} given numbers.`;}
 return `<figure class="basic-figure"><div class="basic-cards" role="group" aria-label="${escape(caption)}">${values.map(v=>`<span>${escape(v)}</span>`).join('')}</div><figcaption>${escape(caption)}</figcaption></figure>`;
}
