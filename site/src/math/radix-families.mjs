import {formatRadixLiteral} from './radix-integer.mjs';
const rxPair=(en,zh)=>({en,zh});
export const radixFamilies=[
 ['IX08','Convert binary to denary','二進數轉為十進數',2,10],
 ['IX09','Convert denary to binary','十進數轉為二進數',10,2],
].map(([id,en,zh,inputBase,outputBase])=>({id,title:rxPair(en,zh),objective:'JS-10-5',contract:'radix-integer',topic:'js-10',version:1,classification:'non-foundation',state:'implemented-author-draft',source:'EDB JS 2017 and explanatory notes 2020, Unit 10; examples are author drafts',inputBase,outputBase}));
const rxHexFamily={id:'IX10',title:rxPair('Convert hexadecimal and denary','十六進數與十進數互換'),objective:'JS-10-6',contract:'radix-integer',topic:'js-10',version:1,classification:'enrichment',state:'implemented-author-draft',source:'EDB JS 2017 and explanatory notes 2020, Unit 10; examples are author drafts'};
radixFamilies.push(rxHexFamily);
const rxValues=Array.from({length:254},(_,i)=>i+2);
const rxPools=Object.entries({
 zero:[0], 'one-bit':[1],
 boundary:rxValues.filter(n=>(n&(n-1))===0),
 'internal-zero':rxValues.filter(n=>n%2===1&&/10+1/.test(n.toString(2))),
 'trailing-zero':rxValues.filter(n=>n%2===0&&(n&(n-1))!==0),
 'all-ones':rxValues.filter(n=>/^1+$/.test(n.toString(2))),
});
export function generateRadixFamily(id,seed,version=1){
 if(version!==1)throw Error('This numeral-system family version is unavailable.');
 const f=radixFamilies.find(x=>x.id===id);
 if(!f||typeof seed!=='string'||seed.length>80)throw Error('Unknown numeral-system family or invalid seed.');
 let h=2166136261;for(const c of id+':'+seed)h=Math.imul(h^c.charCodeAt(0),16777619);
 if(id==='IX10')return generateHexFamily(seed,version,h);
 const [mode,pool]=rxPools[(h>>>0)%rxPools.length];
 const n=pool[((Math.imul(h,1664525)+1013904223)>>>0)%pool.length];
 const binary=id==='IX08',source=formatRadixLiteral(BigInt(n),f.inputBase),answer=formatRadixLiteral(BigInt(n),f.outputBase);
 const bits=n.toString(2),positions=[...bits].map((d,i)=>d+' × '+2**(bits.length-i-1)).join(' + ');
 let remaining=n,divisions=[];
 while(remaining>0){const q=Math.floor(remaining/2);divisions.push(remaining+' ÷ 2 = '+q+' r '+remaining%2);remaining=q;}
 const zhDivisions=divisions.map(s=>s.replace(' r ',' 餘 ')).join('；');
 return {id,seed,version,objective:f.objective,model:{mode,n},marks:3,lines:4,resourceState:'author-draft',manualReason:true,
  exposureKey:id+':'+mode,answer,math:source+'_'+f.inputBase,
  contract:{type:'radix-integer',version:1,inputBase:f.inputBase,outputBase:f.outputBase,value:String(n)},
  prompt:binary?rxPair('Write this binary number in denary (base 10).','把這個二進數寫成十進數（以 10 為底）。'):rxPair('Write this denary number in binary (base 2).','把這個十進數寫成二進數（以 2 為底）。'),
  hint:binary?rxPair('The places from right to left are worth 1, 2, 4, 8, and so on. A zero digit still holds its place.','由右至左，各位的位值是 1、2、4、8，如此類推。數字是 0 也要保留該位置。'):rxPair('Divide by 2 repeatedly and read the remainders from last to first. Or find which powers of 2 add up to the number.','反覆除以 2，再把餘數由最後一個到第一個順序讀出；也可以找出哪些 2 的次方相加等於原數。'),
  solution:binary?rxPair('In base 10: '+positions+' = '+n+'.','以十進制計算：'+positions+' = '+n+'。'):n===0?rxPair('Zero is written 0 in both bases.','零在兩種進制都寫作 0。'):rxPair(divisions.join('; ')+'. Read the remainders from last to first: '+answer+' (base 2).',zhDivisions+'。把餘數由下至上讀出，得二進數 '+answer+'。'),
  reasonRubric:rxPair('Review the powers of 2 or the order of the remainders manually. Automatic checking covers the final conversion only.','請人手檢查所用的 2 的次方或讀取餘數的次序。自動核對只檢查換算結果。')};
}

const rxHexPools=Object.entries({zero:[0],single:[10,11,12,13,14,15],boundary:[16,31,32,255], 'zero-ones':[48,64,80,96,112,128,144,160,176,192,208,224,240],mixed:[26,42,59,77,90,109,127,137,171,189,205,220,234,250]});
function generateHexFamily(seed,version,h){
 // makeItems appends a numeric slot and exposure retries keep that same slot.
 const slot=seed.match(/:(\d+)(?::retry-\d+)?$/);
 const fromHex=slot?Number(slot[1])%2===0:(h>>>0)%2===0;
 const [mode,pool]=rxHexPools[((h>>>0)>>>4)%rxHexPools.length];
 const n=pool[((Math.imul(h,1664525)+1013904223)>>>0)%pool.length];
 const inputBase=fromHex?16:10,outputBase=fromHex?10:16;
 const source=formatRadixLiteral(BigInt(n),inputBase),answer=formatRadixLiteral(BigInt(n),outputBase);
 const hi=Math.floor(n/16),lo=n%16,hex=n.toString(16).toUpperCase();
 const rule=fromHex
  ?rxPair('Use 16 for the second place from the right. Replace A through F with 10 through 15.','從右數第二位的位值是 16。把 A 至 F 分別換成 10 至 15 再計算。')
  :rxPair('Divide by 16. The quotient tells you the sixteens digit; the remainder tells you the ones digit.','把原數除以 16。商是第二位的數字，餘數是個位數字。');
 return {id:'IX10',seed,version,objective:'JS-10-6',model:{mode,n,inputBase,outputBase},marks:3,lines:4,resourceState:'author-draft',manualReason:true,
  exposureKey:'IX10:'+inputBase+':'+mode,answer,math:source+'_'+inputBase,
  contract:{type:'radix-integer',version:1,inputBase,outputBase,value:String(n)},
  prompt:fromHex?rxPair('Convert this hexadecimal number to denary (base 10).','把這個十六進數寫成十進數（以 10 為底）。'):rxPair('Convert this denary number to hexadecimal (base 16).','把這個十進數寫成十六進數（以 16 為底）。'),
  hint:rule,
  solution:fromHex
   ?rxPair(hi+' × 16 + '+lo+' = '+n+' in denary.',hi+' × 16 + '+lo+' = '+n+'，即所求的十進數。')
   :rxPair(n+' = '+hi+' × 16 + '+lo+'. The hexadecimal digits give '+hex+' (base 16).',n+' = '+hi+' × 16 + '+lo+'，所以所求的十六進數是 '+hex+'。'),
  reasonRubric:rxPair('Check the value of each digit in its position. Automatic checking covers only the conversion.','請人手檢查每個數字的位值。自動核對只檢查換算結果。')};
}
