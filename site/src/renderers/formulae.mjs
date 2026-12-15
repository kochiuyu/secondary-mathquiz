export function formulaeDiagram({model:{given,target,result}},lang,worked=false){
 const line=worked?result:target;
 const label=lang==='zh'?(worked?'化簡或變換後':'要求的形式'):(worked?'Result':'Target');
 return `<figure class="as-figure fm-figure" data-phase="${worked?'worked':'question'}">
 <svg viewBox="0 0 320 88" role="img" aria-label="${given} · ${label} · ${line}">
 <rect x="2" y="2" width="316" height="36" rx="7" fill="#edf5fa" stroke="#a3bfc9"/>
 <text x="160" y="25" text-anchor="middle" font-size="16" fill="#16384a">${given}</text>
 <path d="M160 39v10m-5 -4 5 5 5 -5" fill="none" stroke="#14665e" stroke-width="2"/>
 <rect x="2" y="52" width="316" height="34" rx="7" fill="#eaf7f1" stroke="#8eb7ae"/>
 <text x="160" y="74" text-anchor="middle" font-size="16" fill="#125349">${line}</text></svg></figure>`;
}
