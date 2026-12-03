import {estimationDecimal,estimationReceiptTotals} from '../math/estimation.mjs';

export function estimationReceipt(d,lang,worked=false){
 const zh=lang==='zh',prices=d.prices;
 const {down,up,lower,upper,total}=estimationReceiptTotals(prices);
 const cells=(a,b)=>worked?`<td>${a}</td><td>${b}</td>`:'<td></td><td></td>';
 const labels=zh?['貨品','售價','下捨入','上捨入']:['Item','Price','Round down','Round up'];
 const items=zh?['文件夾','一包標籤']:['Folder','Packet of labels'];
 return `<table class="ap-receipt" data-ap-receipt="${worked?'worked':'pupil'}"><caption>${zh?'文具售價（港元）':'Stationery prices (HK$)'}</caption><thead><tr>${labels.map(label=>`<th scope="col">${label}</th>`).join('')}</tr></thead><tbody>${prices.map((price,i)=>`<tr><th scope="row">${items[i]}</th><td>${estimationDecimal(price,2)}</td>${cells(down[i],up[i])}</tr>`).join('')}</tbody><tfoot><tr><th scope="row">${zh?'總額':'Total'}</th><td>${worked?estimationDecimal(total,2):''}</td>${cells(lower,upper)}</tr></tfoot></table>`;
}

export function estimationDiagram(d,lang='en'){
 const z=lang==='zh',lo=Math.floor(d.n/d.step)*d.step,hi=lo+d.step,mid=(lo+hi)/2,x=40+(d.n-lo)*400/d.step;
 return `<svg class="estimation-model" viewBox="0 0 480 120" role="img" aria-label="${z?'原值':'Original'} ${d.n}; ${z?'相鄰倍數':'neighbouring multiples'} ${lo}, ${hi}; ${z?'中點':'midpoint'} ${mid}. ${z?'尚未標示捨入結果。':'No rounded result is selected.'}"><path d="M40 65H440M40 56V74M240 56V74M440 56V74" fill="none" stroke="#176d65" stroke-width="2"/><circle cx="${x}" cy="65" r="5" fill="#c77e43"/><g fill="#173349" text-anchor="middle" font-size="18"><text x="40" y="100">${lo}</text><text x="240" y="100">${mid}</text><text x="440" y="100">${hi}</text><text x="240" y="25">${z?'原值':'Original'} ${d.n}</text></g></svg>`;
}
