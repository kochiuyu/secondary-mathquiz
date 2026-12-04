import {escape,math} from './math.mjs';
export function equationFractionMath(text){
 const parts=/^\(x ([+−]) (\d+)\)\/(\d+) = \(x ([+−]) (\d+)\)\/(\d+)$/.exec(text);
 if(!parts)return '';
 const fraction=(sign,term,den)=>`<mfrac><mrow><mi>x</mi><mo>${sign}</mo><mn>${term}</mn></mrow><mn>${den}</mn></mfrac>`;
 return `<math xmlns="http://www.w3.org/1998/Math/MathML" aria-label="${escape(text)}"><mrow>${fraction(...parts.slice(1,4))}<mo>=</mo>${fraction(...parts.slice(4,7))}</mrow></math>`;
}

function shelfTable(q,zh,worked){
 const {lower,moved}=q.model,upper=lower+2*moved;
 const header=zh?['書架','移動前（本）','移動後（本）']:['Shelf','Before (books)','After (books)'];
 return `<table class="rp-worktable" data-shelf-transfer="${worked?'worked':'pupil'}"><caption>${zh?'兩層書架的書本數目':'Books on the two shelves'}</caption><thead><tr>${header.map(label=>'<th scope="col">'+label+'</th>').join('')}</tr></thead><tbody><tr><th scope="row">${zh?'上層':'Upper'}</th><td>${worked?'x = '+upper:'x'}</td><td>${worked?'x − '+moved+' = '+(lower+moved):'?'}</td></tr><tr><th scope="row">${zh?'下層':'Lower'}</th><td>${lower}</td><td>${worked?lower+' + '+moved+' = '+(lower+moved):'?'}</td></tr></tbody></table>`;
}

function perimeterFigure(q,zh,worked){
 const {extra,perimeter}=q.model;
 const width=worked?(Number(perimeter)-2*extra)/4:'x',length=worked?q.answer:'?';
 const w=(zh?'闊 ':'Width ')+width+' cm',l=(zh?'長 ':'Length ')+length+' cm';
 const caption=zh?`長比闊多 ${extra} 厘米。周界為 ${perimeter} 厘米。示意圖。`:`Length exceeds width by ${extra} cm. Perimeter is ${perimeter} cm. Diagram for reference.`;
 return `<figure class="eq-rectangle" data-perimeter="${worked?'worked':'pupil'}"><svg viewBox="0 0 350 135" aria-label="${escape(l+', '+w)}" role="img"><rect x="40" y="33" width="174" height="79" fill="none" stroke="currentColor" stroke-width="2"/><text x="127" y="23" text-anchor="middle">${escape(l)}</text><text x="277" y="78" text-anchor="middle">${escape(w)}</text></svg><figcaption>${escape(caption)}</figcaption></figure>`;
}

export function equationDiagram(q,lang='en',worked=false){
 const d=q.diagram,z=lang==='zh';
 if(d.type==='shelf-transfer')return shelfTable(q,z,worked);
 if(d.type==='perimeter-length')return perimeterFigure(q,z,worked);
 if(d.type==='fee-table')return `<div class="expression-table-wrap"><table class="expression-table"><caption>${z?'費用資料（固定費用只付一次）':'Cost information (fixed charge paid once)'}</caption><tbody><tr><th>${z?'固定費用':'Fixed charge'}</th><td>$${d.fixed}</td></tr><tr><th>${d.unit==='hour'?(z?'每小時':'Per hour'):(z?'每局':'Per game')}</th><td>$${d.rate}</td></tr><tr><th>${z?'總費用':'Total'}</th><td>$${escape(d.total)}</td></tr></tbody></table></div>`;
 if(d.type==='equation-steps'){
  // Keep inverse-operation guidance behind the hint/solution control in fresh checks.
  // Render only the equation's givens here; retained question snapshots stay unchanged.
  const lines=q.id==='EQ02'?[{en:`Original: ${q.math}`,zh:`原式：${q.math}`},{en:`The left side starts with x: multiply by ${q.model.a}, then add ${q.model.b}.`,zh:`左邊由 x 開始：乘以 ${q.model.a}，再加上 ${q.model.b}。`},{en:`The equation asserts that this equals ${q.model.c}.`,zh:`方程表示這個值等於 ${q.model.c}。`}]:d.lines;
  return `<ol class="equation-steps" aria-label="${z?'按次序閱讀的資料':'Information in reading order'}">${lines.map(line=>`<li>${escape(line[lang])}</li>`).join('')}</ol>`;
 }
 if(d.type==='equation-check')return `<div class="equation-panels"><section><h3>${z?'原左邊的代入式':'Original left side after substitution'}</h3>${math(d.left)}</section><section><h3>${z?'原右邊':'Original right side'}</h3>${math(d.right)}</section></div><p class="muted">${z?'先計算，再比較兩邊；這些面板不預先判定相等。':'Calculate, then compare both sides; these panels do not pre-judge equality.'}</p>`;
 return `<div class="equation-panels"><section><h3>${z?'原方程左邊':'Original left side'}</h3>${math(d.left)}</section><section><h3>${z?'原方程右邊':'Original right side'}</h3>${math(d.right)}</section></div><p class="muted">${z?'等號表示相同的值；兩邊須進行相同的有效運算。這不是以正負數當作實物重量的圖。':'Equality means the same value: apply the same valid operation to both sides. These are expression panels, not physical weights for signed quantities.'}</p>`;
}
