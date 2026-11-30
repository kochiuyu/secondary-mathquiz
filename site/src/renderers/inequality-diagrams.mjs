// Coordinates illustrate bounded exact rational data; answer checks never use pixels.
const liEscape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function inequalityLine(d,lang='en'){
 if(d?.type!=='inequality-line')return '';
 const b=Number(d.boundary.n)/Number(d.boundary.d),min=Math.floor(b)-2,max=Math.ceil(b)+2,pos=v=>35+(v-min)*370/(max-min),x=pos(b),left=['<','≤'].includes(d.relation),closed=['≤','≥'].includes(d.relation),z=lang==='zh';
 const exact=d.boundary.d==='1'?d.boundary.n:d.boundary.n+'/'+d.boundary.d;
 const description=z?`臨界值 ${exact}，${closed?'實心':'空心'}端點，射線向${left?'左':'右'}無限延伸。`:`Boundary ${exact}, ${closed?'filled':'open'} endpoint, ray extends ${left?'left':'right'} without bound.`;
 return `<span class="inequality-option"><svg class="inequality-line" viewBox="0 0 440 106" role="img" aria-label="${liEscape(description)}" data-boundary="${liEscape(exact)}" data-included="${closed}" data-direction="${left?'left':'right'}"><path d="M20 55H420M20 55l7 -4m-7 4l7 4M420 55l-7 -4m7 4l-7 4" fill="none" stroke="#173349" stroke-width="1.5"/>${Array.from({length:max-min+1},(_,i)=>{const v=min+i;return `<path d="M${pos(v)} 50v10" stroke="#173349"/><text x="${pos(v)}" y="82" text-anchor="middle">${v}</text>`;}).join('')}<path class="inequality-ray" d="M${x} 55H${left?20:420}l${left?9:-9} -7m${left?-9:9} 7l${left?9:-9} 7" fill="none" stroke="#176d65" stroke-width="4"/><circle class="inequality-endpoint" cx="${x}" cy="55" r="6" fill="${closed?'#176d65':'white'}" stroke="#176d65" stroke-width="3"/><text x="${x}" y="28" text-anchor="middle">${liEscape(exact)}</text></svg></span>`;
}
