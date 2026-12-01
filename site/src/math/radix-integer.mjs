// Exact positional integers for explicitly selected numeral-system tasks.
// The expected value is a canonical nonnegative denary integer string.
const radixDigits='0123456789ABCDEF';
const radixBases=[2,10,16];
const radixBound=2n**64n-1n;
export function parseRadixLiteral(input,base){
 if(!radixBases.includes(base))return {status:'unsupported'};
 const raw=String(input).trim();
 if(!raw)return {status:'empty'};
 if(raw.length>64)return {status:'unsupported'};
 let value=0n;
 for(const ch of raw){
  const d=radixDigits.indexOf(ch.toUpperCase());
  if(d<0||d>=base)return {status:'invalid'};
  value=value*BigInt(base)+BigInt(d);
  if(value>radixBound)return {status:'unsupported'};
 }
 return {status:'parsed',value};
}
export function formatRadixLiteral(value,base){
 if(typeof value!=='bigint'||value<0n||value>radixBound||!radixBases.includes(base))throw new Error('Unsupported radix value.');
 return value.toString(base).toUpperCase();
}
export function markRadixInteger(contract,input,lang='en'){
 const msg=(status,en,zh)=>({status,message:lang==='zh'?zh:en});
 if(contract?.version!==1||!radixBases.includes(contract.inputBase)||!radixBases.includes(contract.outputBase)||contract.inputBase===contract.outputBase||
    typeof contract.value!=='string'||!/^(?:0|[1-9][0-9]{0,19})$/.test(contract.value))return msg('unsupported','This answer format is not available.','此答案格式暫不支援。');
 const expected=parseRadixLiteral(contract.value,10);
 if(expected.status!=='parsed')return msg('unsupported','This answer format is not available.','此答案格式暫不支援。');
 const observed=parseRadixLiteral(input,contract.outputBase);
 if(observed.status==='empty')return msg('empty','Enter your answer.','請輸入答案。');
 if(observed.status==='unsupported')return msg('unsupported','Use a shorter, smaller whole-number answer.','請輸入較短、數值較小的非負整數答案。');
 if(observed.status==='invalid'){
  const b=contract.outputBase;
  return msg('invalid',b===2?'Use only binary digits 0 and 1. Do not include a base prefix.':b===16?'Use hexadecimal digits 0–9 and A–F. Do not include a base prefix.':'Use ordinary digits 0–9 without a sign, point or separators.',
    b===2?'只可用二進數字 0 和 1，不要加進制前綴。':b===16?'請用十六進數字 0 至 9 和 A 至 F，不要加進制前綴。':'請用數字 0 至 9，不要加符號、小數點或分隔符號。');
 }
 if(observed.value!==expected.value)return msg('incorrect','The value is different. Check each digit’s place value in the requested base.','數值不同。按所要求的進制，逐個檢查數字的位值。');
 return msg('correct','Your value is correct in the requested base.','答案在所要求的進制中數值正確。');
}
