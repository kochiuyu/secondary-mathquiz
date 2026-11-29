import {parseSurd} from '../math/quadratic-surds.mjs';
const suEscape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Render only expressions accepted by the bounded parser. Preview preserves the
// entered expression rather than simplifying it and giving away a transformation.
export function surdMath(input){
 const text=String(input);if(!text.includes('sqrt'))return null;
 try{parseSurd(text);}catch{return null;}
 const normal=text.normalize('NFKC').replace(/[−–—]/g,'-').replace(/[×·]/g,'*').replace(/÷/g,'/');
 const tokens=normal.match(/sqrt|\d+(?:\.\d*)?|\.\d+|[+*/()\-]/g)||[];let pos=0;
 const row=body=>'<mrow>'+body+'</mrow>';
 function atom(){const v=tokens[pos++];if(v==='sqrt'){pos++;const child=sum();pos++;return '<msqrt>'+child+'</msqrt>';}
  if(v==='('){const child=sum();pos++;return row('<mo>(</mo>'+child+'<mo>)</mo>');}
  if(v==='+'||v==='-')return row('<mo>'+v+'</mo>'+atom());return '<mn>'+v+'</mn>';}
 function product(){let out=atom();while(tokens[pos]==='*'||tokens[pos]==='/'||tokens[pos]==='sqrt'||tokens[pos]==='('){const op=['*','/'].includes(tokens[pos])?tokens[pos++]:'*',right=atom();out=op==='/'?'<mfrac>'+out+right+'</mfrac>':row(out+'<mo>×</mo>'+right);}return out;}
 function sum(){let out=product();while(tokens[pos]==='+'||tokens[pos]==='-'){const op=tokens[pos++];out=row(out+'<mo>'+op+'</mo>'+product());}return out;}
 return `<math xmlns="http://www.w3.org/1998/Math/MathML" aria-label="${suEscape(text)}">${sum()}</math>`;
}
export function surdPreview(input,lang='en'){
 if(!String(input).trim())return '';
 try{parseSurd(input);}catch{return lang==='zh'?'預覽暫不可用；可使用 2*sqrt(3) 或 sqrt(2)+sqrt(3)。':'Preview unavailable; try 2*sqrt(3) or sqrt(2)+sqrt(3).';}
 return surdMath(input)||`<span>${suEscape(input)}</span>`;
}
