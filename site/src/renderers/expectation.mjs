export function expectationDiagram({model:{values,kind}},lang,worked=false){
 const z=lang==='zh',cards=values.map((n,i)=>kind===3&&i===3&&!worked?'x':n);
 const label=z?'每張卡的概率相同':'Equally likely cards';
 const marks=cards.map((n,i)=>`<g transform="translate(${6+78*i} 28)">
 <rect width="72" height="62" rx="7" fill="${i&&n===cards[i-1]?'#deeff5':'#f1f8fa'}" stroke="#245669"/>
 <text x="36" y="27" font-size="21" font-weight="700">${n}</text>
 <text x="36" y="50">${worked?n+' × ¼':'1/4'}</text></g>`).join('');
 return `<figure class="as-figure ev-figure" data-phase="${worked?'worked':'question'}"><svg viewBox="0 0 320 98" role="img" aria-label="${label} · ${cards.join(', ')}"><g fill="#15394a" font-size="14" text-anchor="middle"><text x="160" y="18">${label}</text>${marks}</g></svg></figure>`;
}
