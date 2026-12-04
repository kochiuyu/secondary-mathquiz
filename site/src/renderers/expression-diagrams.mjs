import {escape} from './math.mjs';
export function expressionNotation(text,id){
 const a='<mi>a</mi>',b='<mi>b</mi>',n='<mi>n</mi>',two='<mn>2</mn>',plus='<mo>+</mo>';
 const row=content=>'<mrow>'+content+'</mrow>';
 const bracket=content=>row('<mo>(</mo>'+content+'<mo>)</mo>');
 const fraction=(top,bottom)=>'<mfrac>'+top+bottom+'</mfrac>';
 const power=base=>'<msup>'+base+two+'</msup>';
 let body;
 if(id==='EX07'){
  const k=text.match(/[2-7]$/)?.[0]||text.match(/([2-7])\)$/)?.[1];
  const divisor='<mn>'+k+'</mn>';
  if(/^\(a \+ b\)\/[2-7]$/.test(text))body=fraction(row(a+plus+b),divisor);
  else if(/^a \+ b\/[2-7]$/.test(text))body=a+plus+fraction(b,divisor);
  else if(/^a\/\(b \+ [2-7]\)$/.test(text))body=fraction(a,row(b+plus+divisor));
  else if(text==='(a + b)²')body=power(bracket(a+plus+b));
  else if(text==='a² + b²')body=power(a)+plus+power(b);
  else if(text==='2(a + b)')body=two+bracket(a+plus+b);
 }else if(id==='EX05'){
  const triangular=/^aₙ = n\(n \+ 1\)\/2; n = (\d+)$/.exec(text);
  if(triangular)body='<msub>'+a+n+'</msub><mo>=</mo>'+fraction(row(n+bracket(n+plus+'<mn>1</mn>')),two)+'<mo>;</mo>'+n+'<mo>=</mo><mn>'+triangular[1]+'</mn>';
 }
 return body?`<math xmlns="http://www.w3.org/1998/Math/MathML" aria-label="${escape(text)}">${row(body)}</math>`:'';
}

function expressionBeads(d,lang){
 const zh=lang==='zh',counts=[1,2,3].map(x=>x*d.perColumn+2*d.perEnd);
 const caption=zh?`第 1、2、3 款圖案分別有 ${counts.join('、')} 粒珠。每增加一款，便多一行實心珠，兩端的空心珠數目維持不變。`:
  `Designs 1, 2 and 3 have ${counts[0]}, ${counts[1]} and ${counts[2]} beads. Each new design adds one filled column and keeps the same open beads at both ends.`;
 const column=(x,count,filled)=>Array.from({length:count},(_,r)=>{
  const y=54+(r-(count-1)/2)*15;
  return `<circle cx="${x}" cy="${y}" r="5" stroke="#243f49" stroke-width="1.7" fill="${filled?'#243f49':'white'}"/>`;
 }).join('');
 const designs=[1,2,3].map((size,i)=>{
  const center=68+142*i,first=center-(size+1)*10;
  const dots=Array.from({length:size},(_,j)=>column(first+(j+1)*20,d.perColumn,true)).join('');
  return `<g data-columns="${size}">${column(first,d.perEnd,false)}${dots}${column(first+(size+1)*20,d.perEnd,false)}<text x="${center}" y="119">x = ${size}</text></g>`;
 });
 return `<figure class="expression-figure" data-bead-pattern><svg viewBox="0 0 420 130" role="img" aria-label="${escape(caption)}">${designs.join('')}</svg><figcaption>${escape(caption)}</figcaption></figure>`;
}

export function expressionDiagram(q,lang='en',worked=false){
 const d=q.diagram,zh=lang==='zh';
 if(d.type==='bead-pattern')return expressionBeads(d,lang);
 if(d.type==='area-formula'){
  const triangle=d.shape==='triangle',description=triangle?(zh?'底為 b、垂直高度為 h 的三角形；高度垂足有直角記號。':'Triangle with base b and perpendicular height h; the height foot has a right-angle marker.'):(zh?'長為 b、闊為 h 的長方形。':'Rectangle of length b and width h.');
  const shape=triangle?'<path d="M55 155H355L225 35Z"/><path d="M225 35V155" stroke-dasharray="5 4"/><path d="M225 141H239V155"/>':'<path d="M65 40H350V155H65ZM65 141H79V155"/>';
  return `<figure class="expression-figure"><svg viewBox="0 0 420 205" role="img" aria-label="${escape(description)}"><g class="ink">${shape}</g><text x="205" y="185" style="font-size:23px">b</text><text x="${triangle?245:375}" y="100" style="font-size:23px">h</text></svg><figcaption>${escape(description)}</figcaption></figure>`;
 }
 if(d.type==='sequence-cards'){
  const description=worked?(zh?'其中一個可能的延伸為 '+q.answer+'。':'One possible continuation is '+q.answer+'.'):(zh?'已知四項依次為 '+d.terms.join('、')+'；下一項未知。':'The four given terms are '+d.terms.join(', ')+'. The next term is not supplied.');
  return `<figure class="expression-figure"><svg viewBox="0 0 480 100" role="img" aria-label="${escape(description)}">${[...d.terms,worked?q.answer:'?'].map((v,i)=>`<rect x="${8+i*95}" y="20" width="82" height="55" rx="9" fill="#eef5f2" stroke="#9abeb5"/><text x="${49+i*95}" y="55">${v}</text>`).join('')}</svg><figcaption>${escape(description)}</figcaption></figure>`;
 }
 if(d.type==='term-table')return `<div class="expression-table-wrap"><table class="expression-table"><caption>${zh?'分清位置與項值':'Distinguish position from term value'}</caption><thead><tr><th>${zh?'位置 n':'Position n'}</th><th>${zh?'項值 aₙ':'Term aₙ'}</th></tr></thead><tbody><tr><td>${d.n}</td><td>${worked?escape(q.answer):'?'}</td></tr></tbody></table></div>`;
 if(d.type==='input-output')return `<div class="machine-flow" role="group" aria-label="${zh?'輸入、處理、輸出':'Input, processing, output'}"><div><small>${zh?'輸入':'Input'}</small><strong>${d.input}</strong></div><span aria-hidden="true">→</span><div><small>${zh?'處理':'Processing'}</small><span>${escape(d.processing[lang])}</span></div><span aria-hidden="true">→</span><div><small>${zh?'輸出':'Output'}</small><strong>${worked?escape(q.answer):'?'}</strong></div></div>`;
 return '';
}
