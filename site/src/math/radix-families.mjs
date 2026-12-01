import {formatRadixLiteral} from './radix-integer.mjs';
const rxPair=(en,zh)=>({en,zh});
export const radixFamilies=[
 ['IX08','Convert binary to denary','二進數轉為十進數',2,10],
 ['IX09','Convert denary to binary','十進數轉為二進數',10,2],
].map(([id,en,zh,inputBase,outputBase])=>({id,title:rxPair(en,zh),objective:'JS-10-5',contract:'radix-integer',topic:'js-10',version:1,classification:'non-foundation',state:'implemented-author-draft',source:'EDB JS 2017 and explanatory notes 2020, Unit 10; examples are author drafts',inputBase,outputBase}));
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
