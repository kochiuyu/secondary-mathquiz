export function mensurationDiagram(q,lang,worked=false){
 const {kind:n,a,k,x,cuts}=q.model,t=(en,zh)=>lang==='zh'?zh:en;
 const path=(d,fill='none',dash=false)=>`<path d="${d}" fill="${fill}" ${dash?'stroke-dasharray="4 3"':''}/>`;
 const label=(u,v,s)=>`<text x="${u}" y="${v}" text-anchor="middle" fill="#163749" stroke="none" font-size="13">${s}</text>`;
 const oval=(u,v,r,h)=>`<ellipse cx="${u}" cy="${v}" rx="${r}" ry="${h}" fill="#fff3d4"/>`;
 const mint='#c7ebe4',gold='#ffe2a0',blue='#deebfa';
 let art='',caption=t('Schematic · cm','示意圖 · cm');
 if(n===1||n===6){
  art=path('M75 121V53L172 20L263 88L166 121Z',mint)+path('M75 53L166 121L263 88L172 20Z',blue)+path('M75 121V53L166 121Z',gold)+path('M75 111H85V121')+label(57,92,3*a)+label(119,138,4*a)+label(224,124,6*a);
  if(worked)caption='B = ½ × '+3*a+' × '+4*a;
 }else if(n===2||n===7){
  art=path('M51 30V115A43 13 0 0 0 137 115V30Z',mint)+oval(94,30,43,13)+path('M94 30H137')+label(168,35,'r = '+3*a)+label(165,91,'h = '+4*a);
  if(worked&&n===7)art+=path('M200 51H302V102H200Z',blue)+oval(251,35,16,16)+oval(251,118,16,16)+label(251,81,'2πr × h');
 }else if(n===3||n===8){
  art=path('M160 14L58 109L196 130L262 91Z',mint)+path('M160 14L58 109L196 130Z',gold)+path('M58 109L124 70L262 91M160 14V100L127 119M160 100L194 105', 'none',true)+path('M160 14L127 119M160 90L170 92V101')+path('M160 56L235 42M145 64L92 42','none',true)+label(259,45,'h = '+4*a)+label(67,45,'s = '+5*a)+label(122,138,6*a);
 }else if(n===4||n===9||n===13||n===14){
  const cut=n>=13;
  art=path('M62 119L160 13L258 119',mint)+oval(160,119,98,13)+path('M160 13V119H258M160 110H169V119','none',true);
  if(cut)art+=path('M111 66L160 13L209 66','#fff',true)+oval(160,66,49,7);
  art+=label(88,51,'s = '+(cut?10:5)*a)+label(193,96,'h = '+(cut?8:4)*a)+label(287,124,'r = '+(cut?6:3)*a);
  if(cut)caption=t('Whole cone','原圓錐');
  if(worked&&n===9)caption='2πr → πrs';
 }else if(n===5||n===10){
  art=oval(160,72,59,59)+oval(160,72,59,13)+path('M101 72H219')+label(160,54,'d = '+6*a);
  if(worked)caption='r = '+3*a+' cm';
 }else if(n<=12){
  const box=(u,w)=>`<g transform="translate(${u} 124) scale(${w})">`+path('M0 0V-80H68V0Z',mint)+path('M0 -80L24 -100H92L68 -80Z',gold)+path('M68 0L92 -20V-100L68 -80Z',blue)+'</g>';
  art=box(58,1/k)+box(175,1)+label(67,72,n===11?'A = '+10*a:'h = ?')+label(220,77,n===11?'A = ?':'h = '+a*k);
  caption=n===11?'h₁ : h₂ = 1 : '+k:'V₁ : V₂ = 1 : '+k**3;
 }else if(n<=16){
  art=path('M104 68A56 56 0 0 1 216 68V124A56 12 0 0 1 104 124Z',mint)+oval(160,68,56,12)+path('M160 68H216')+label(254,71,'r = '+3*a)+label(253,112,n===15?'h = '+4*a:'h = ?');
  if(n===16)art='<g transform="translate(320 147) rotate(180)">'+art.split('<text')[0]+'</g>'+label(254,80,'r = '+3*a)+label(254,44,'h = ?');
 }else{
  const s=(x||cuts[0])*5;
  art=`<g transform="translate(80 26)">`+path('M0 0H148.5V105H0Z',mint)+path(`M${s} 0V105M${148.5-s} 0V105M0 ${s}H148.5M0 ${105-s}H148.5`,'none',true);
  for(const i of [0,148.5-s])for(const j of [0,105-s])art+=path(`M${i} ${j}h${s}v${s}h-${s}Z`,gold);
  art+='</g>'+label(154,20,'29.7')+label(253,80,'21')+label(60,34,'x');
  caption=t('Cut corners · fold on dashes','剪去四角 · 沿虛線摺起')+(cuts?' · x = '+cuts[0]:'');
 }
 return `<figure class="as-figure ms-figure" data-phase="${worked?'worked':'question'}"><svg viewBox="0 0 320 164" role="img" aria-label="${caption} · ${t('schematic','示意圖')}" stroke="#19536a" stroke-width="1.6" stroke-linejoin="round">${art}${label(160,156,caption)}</svg></figure>`;
}
