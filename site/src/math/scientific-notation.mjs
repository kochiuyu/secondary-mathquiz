// Exact powers-of-ten forms. No calculator expression evaluation or floating arithmetic.
const sciDecimal=/^\+?(?:\d+(?:\.\d+)?|\.\d+)$/;
const sciExponent=/^[+-]?\d{1,3}$/;
const sciParts=/^([^×*]+)[×*]\s*10\s*\^\s*(.*)$/;
const sciNormalize=s=>String(s).replace(/[０-９＋－．＾＊]/gu,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).replace(/−/g,'-').trim();
const sciMessage=(status,en,zh,lang)=>({status,message:lang==='zh'?zh:en});
function sciPairValue(raw,exp=0){
 if(!sciDecimal.test(raw)||raw.length>52)return null;
 const [whole,fraction='']=raw.replace(/^\+/,'').split('.');
 const digits=(whole+fraction).replace(/^0+/,'');
 if(!digits)return {n:0n,scale:0};
 const clean=digits.replace(/0+$/,'');
 return {n:BigInt(clean),scale:exp-fraction.length+digits.length-clean.length};
}
function sciWrite(v){
 const d=String(v.n);
 if(v.n===0n)return '0';
 const at=d.length+v.scale;
 if(at<=0)return '0.'+'0'.repeat(-at)+d;
 if(at>=d.length)return d+'0'.repeat(at-d.length);
 return d.slice(0,at)+'.'+d.slice(at);
}
export function sciDecimalValue(coefficient,exponent){
 const v=sciPairValue(coefficient,exponent);
 if(!v||v.n===0n||!Number.isInteger(exponent)||Math.abs(exponent)>24)throw Error('Invalid scientific value.');
 return sciWrite(v);
}
export function compareSci(left,right){
 if([left[1],right[1]].some(e=>!Number.isInteger(e)||Math.abs(e)>24))throw Error('Invalid scientific exponent.');
 const a=sciPairValue(left[0],left[1]),b=sciPairValue(right[0],right[1]);
 if(!a||!b)throw Error('Expected two decimal coefficients.');
 const s=Math.min(a.scale,b.scale);
 const x=a.n*10n**BigInt(a.scale-s), y=b.n*10n**BigInt(b.scale-s);
 return x===y?0:x>y?1:-1;
}
export function splitSciDraft(input){
 const raw=String(input).trim();
 // Match supported width variants without rewriting either input field.
 const m=/^([^×*＊]+)[×*＊]\s*[1１][0０]\s*[\^＾]\s*(.*)$/u.exec(raw);
 if(m)return [m[1].trim(),m[2].trim()];
 return raw?null:['',''];
}
export function markScientificNotation(contract,input,lang='en'){
 const fn=(s,en,zh)=>sciMessage(s,en,zh,lang);
 if(contract?.version!==1||!['scientific','ordinary-decimal'].includes(contract.form)||
   typeof contract.coefficient!=='string'||!Number.isInteger(contract.exponent)||Math.abs(contract.exponent)>24){
  return fn('unsupported','This answer format is unavailable.','此答案格式暫不支援。');
 }
 const target=sciPairValue(contract.coefficient,contract.exponent);
 const mantissa=sciPairValue(contract.coefficient);
 if(!target||!mantissa||mantissa.n===0n||String(mantissa.n).length+mantissa.scale!==1)
  return fn('unsupported','This answer format is unavailable.','此答案格式暫不支援。');
 const raw=String(input);
 if(raw.length>160)return fn('unsupported','Use a shorter answer.','請輸入較短的答案。');
 const s=sciNormalize(raw);
 if(!s)return fn('empty','Enter your answer.','請輸入答案。');
 const parts=sciParts.exec(s);
 let value,normal=false;
 if(parts){
  const coeff=parts[1].trim(),e=parts[2].trim();
  if(!sciExponent.test(e)||(value=sciPairValue(coeff,Number(e)))===null)
   return fn('invalid','Enter a decimal coefficient and an integer exponent (negative, zero or positive).','請輸入小數系數及整數指數。');
  if(Math.abs(Number(e))>24)return fn('unsupported','Use an exponent from −24 to 24.','請使用 −24 至 24 的整數指數。');
  const k=sciPairValue(coeff);
  normal=k.n!==0n&&String(k.n).length+k.scale===1;
 }else{
  value=sciPairValue(s);
  if(!value)return fn(/[eE]/.test(s)?'unsupported':'invalid','Use an ordinary decimal or type the complete form, such as 4.2 × 10^-3. E notation is not used here.','請輸入普通十進數，或輸入完整形式，例如 4.2 × 10^-3。本課不使用 E 記法。');
 }
 if(value.n!==target.n||value.scale!==target.scale)
  return fn('incorrect','The value is different. Check the direction and number of place-value steps.','數值不同。檢查位值改變的方向及位數。');
 if(contract.form==='scientific'&&(!parts||!normal))
  return fn('wrong-form','The value matches. Use a coefficient of at least 1 and less than 10, multiplied by a power of 10.','數值相同。請用大於或等於 1 而小於 10 的系數，再乘以 10 的整數次方。');
 if(contract.form==='ordinary-decimal'&&parts)
  return fn('wrong-form','The value matches. Write it as an ordinary decimal, without a power of 10.','數值相同。請改寫成普通十進數，不要使用 10 的次方。');
 return fn('correct','Correct value and form.','數值及形式均正確。');
}
