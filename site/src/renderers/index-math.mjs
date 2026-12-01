// This is a notation preview, not evaluation. The typed string remains the accessible name.
function ixEscape(x){return String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
export function indexMath(input){
 const original=String(input), source=original.normalize('NFKC').replace(/[−–—]/g,'-');
 const fallback=()=>'<span class="index-literal">'+ixEscape(original)+'</span>';
 if(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾₀-₉]/u.test(original)||!source.trim()||source.length>160||/[^0-9abxy .+()^*/×÷=\-]/.test(source))return fallback();
 const tokens=source.match(/\d+(?:\.\d*)?|\.\d+|\S/g)||[];
 if(tokens.length>80)return fallback();
 let pos=0;
 const atom=x=>/^\d|^\.\d/.test(x)?'<mn>'+x+'</mn>':/^[abxy]$/.test(x)?'<mi>'+x+'</mi>':'<mo>'+ixEscape(x==='-'?'−':x==='*'?'×':x)+'</mo>';
 function group(depth){
  if(depth>12)throw Error();
  const sequence=[];
  while(pos<tokens.length&&tokens[pos]!==')'){
   const value=tokens[pos++];
   if(value==='^')throw Error();
   let node;
   if(value==='('){
    const inner=group(depth+1);if(tokens[pos++]!==')'||!inner)throw Error();
    node='<mrow><mo>(</mo>'+inner+'<mo>)</mo></mrow>';
   }else node=atom(value);
   if(tokens[pos]==='^'){
    if(!(/^\d|^\.\d|^[abxy]$/.test(value)||value==='('))throw Error();
    pos++;const wrapped=tokens[pos]==='(';if(wrapped)pos++;
    const signed=['-','+'].includes(tokens[pos])?tokens[pos++]:null;
    const expo=tokens[pos++];if(!/^\d+$/.test(expo||'')||(wrapped&&tokens[pos++]!==')'))throw Error();
    node='<msup>'+node+'<mrow>'+(signed?atom(signed):'')+atom(expo)+'</mrow></msup>';
   }
   sequence.push(node);
  }
  return sequence.join('');
 }
 try{
  const inner=group(0);
  if(pos!==tokens.length)return fallback();
  return '<math xmlns="http://www.w3.org/1998/Math/MathML" aria-label="'+ixEscape(original)+'"><mrow>'+inner+'</mrow></math>';
 }catch{return fallback();}
}
