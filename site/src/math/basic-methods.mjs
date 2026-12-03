const bcRaisedDigits='⁰¹²³⁴⁵⁶⁷⁸⁹';
const bcMethodText=(en,zh)=>({en,zh});

function bcIsPrime(n){
  if(n<2)return false;
  for(let p=2;p*p<=n;p++)if(n%p===0)return false;
  return true;
}

export function markPrimeProduct(contract,input,lang='en'){
  const reply=(status,en,zh)=>({status,message:lang==='zh'?zh:en});
  const raw=String(input??'').trim();
  if(!raw)return reply('empty','Enter your product of prime factors.','請輸入質因數的乘積。');
  if(raw.length>160)return reply('unsupported','Use a shorter product.','請使用較短的乘積。');
  const text=raw.replace(/[０-９]/gu,d=>String(d.charCodeAt(0)-0xff10)).replace(/＾/gu,'^');
  const terms=text.split(/[×*xX·⋅＊ｘ]/u),seen=new Set();
  let product=1n,allPrime=true,collected=true;
  for(const term of terms){
    const match=/^([1-9]\d{0,4})(?:\s*\^\s*([1-9]\d?)|([⁰¹²³⁴⁵⁶⁷⁸⁹]{1,2}))?$/.exec(term.trim());
    const power=match?.[3]?[...match[3]].map(d=>bcRaisedDigits.indexOf(d)).join(''):match?.[2]??'1';
    if(!match||!/^[1-9]\d?$/.test(power))return reply('invalid','Separate positive factors with × or *. Use a positive exponent, such as 3^2 or 3².','請用 × 或 * 分隔正整數因數。指數須為正整數，例如 3^2 或 3²。');
    const base=Number(match[1]),exponent=Number(power);
    product*=BigInt(base)**BigInt(exponent);
    allPrime=allPrime&&bcIsPrime(base);
    if(seen.has(base))collected=false;
    seen.add(base);
  }
  if(product!==BigInt(contract.target))return reply('incorrect','Multiply your factors and compare the result with the given integer.','把各因數相乘，核對乘積是否等於原數。');
  if(!allPrime)return reply('wrong-form','The product has the right value. Split every composite factor into primes and omit 1.','乘積正確。請把所有合成數繼續分解為質因數，並略去 1。');
  if(!collected)return reply('wrong-form','The prime factors are correct. Collect equal factors into one power for each prime.','各質因數正確。請用乘方合併相同的質因數，使每個質數只作底數一次。');
  return reply('correct','The prime factors and their exponents give the stated integer.','各質因數及指數都正確，乘積等於原數。');
}

// A GCD row divides all columns. An LCM row divides at least two, carrying the others.
export function shortDivision(numbers,operation,largestFirst=false){
  let current=[...numbers];
  const rows=[];
  const primes=[];
  for(let p=2;p<=Math.max(...numbers);p++)if(bcIsPrime(p)&&numbers.some(n=>n%p===0))primes.push(p);
  if(largestFirst)primes.reverse();
  while(true){
    const divisor=primes.find(p=>current.filter(n=>n%p===0).length>=(operation==='gcd'?current.length:2));
    if(!divisor)break;
    rows.push({divisor,values:current});
    current=current.map(n=>n%divisor===0?n/divisor:n);
  }
  const factors=rows.map(row=>row.divisor);
  if(operation==='lcm')factors.push(...current);
  const result=factors.reduce((a,b)=>a*b,1);
  return {rows,bottom:current,factors,result};
}

const bcFactorTargets=[
  [2,3,5,7,11,13,17,19],
  [4,8,9,16,25,27,32,49,64,81,121,125],
  [6,10,14,15,21,22,30,33,35,42,55,66,70,105],
  [12,18,20,24,28,36,40,45,48,54,60,72,75,84,90,108,120,126,150,168,180,196,200,225,252,300,360,420]
];

function bcLadderInputs(pick,shuffle){
  const [p,q,r]=shuffle([2,3,5,7]);
  return shuffle(pick([
    [p*q,p*p*q],[p,p],[1,p*q],[p,q],
    [p*q,p*r,q*r],[p*p*q,p*q,p*r],[p,q,r],[1,p*q,p*r],[p*q,p*q,p*q],
    [p*p,q*q,p*q*r],[p*q,q*r,p*q*r]
  ]));
}

export function basicMethodQuestion(id,pick,shuffle,factorText){
  if(id==='BC09'){
    const n=pick(pick(bcFactorTargets));
    return {model:{kind:'write-primes',n},math:String(n),answer:factorText(n),contract:{type:'prime-product',target:n},
      prompt:bcMethodText(`Write the prime factorisation of ${n}. Use a power for each repeated prime. You may put the factors in any order.`,`把 ${n} 分解為質因數，相同的質因數須用乘方表示。質因數的次序可自行選擇。`),
      hint:bcMethodText('Try a small prime divisor. Continue until every factor is prime. If the given integer is prime, it is already its own prime factorisation.','先試用較小的質數作除數，直至所有因數都是質數。如原數是質數，它本身就是其質因數分解。'),
      solution:bcIsPrime(n)?bcMethodText(`${n} has exactly two positive divisors, 1 and itself. Its prime factorisation is ${n}.`,`${n} 只有 1 和它本身兩個正因數，所以它本身就是其質因數分解。`):bcMethodText(`${n} = ${factorText(n)}. The bases are prime and the exponent on each base counts its occurrences.`,`${n} = ${factorText(n)}。每個底數均是質數，其指數表示該質因數出現的次數。`),
      diagram:null};
  }
  const operation=id==='BC10'?'gcd':'lcm',gcd=operation==='gcd',numbers=bcLadderInputs(pick,shuffle);
  const {rows,bottom,factors,result}=shortDivision(numbers,operation);
  const label=gcd?'greatest common divisor':'least common multiple',zhLabel=gcd?'最大公因數':'最小公倍數';
  const factorLine=(factors.length?factors:[1]).join(' × ');
  const productLine=factors.length>1?`${factorLine} = ${result}`:String(result);
  return {model:{kind:'short-division',operation,numbers},math:'',answer:String(result),contract:{type:'number',answer:String(result),form:'number-literal'},
    diagram:{type:'short-division'},manualReason:true,
    prompt:bcMethodText(`Use short division to find the ${label} of ${numbers.join(', ')}. Record your rows and explain where you stop.`, `用短除法求 ${numbers.join('、')} 的${zhLabel}。記下每步的除數及各欄的數，並解釋何時停止。`),
    hint:gcd?bcMethodText('Choose a prime that divides every entry in the current row. Stop when the row has no common prime divisor.','選一個能整除當行每個數的質數。該行各數沒有共同質因數時便可停止。'):
      bcMethodText('Choose a prime that divides at least two entries. Divide those entries and copy the others. Stop when no two entries share a prime factor.','選一個能整除當行至少兩個數的質數。可整除的數寫商，其餘照寫。直至任意兩個數都沒有共同質因數便可停止。'),
    solution:gcd?
      (rows.length?bcMethodText(`The last row is ${bottom.join(', ')}. It has no prime divisor common to every entry. The product of the divisors on the left gives ${productLine}.`,`末行為 ${bottom.join('、')}，各數沒有共同質因數。把左欄除數相乘，得 ${productLine}。`):
        bcMethodText('There is no prime divisor shared by every starting number. The greatest common divisor is 1.','原來各數沒有共同質因數，所以最大公因數是 1。')):
      bcMethodText(`The last row is ${bottom.join(', ')}. No pair shares a prime factor. Multiply the left divisors and the bottom entries to get ${factorLine} = ${result}.`,`末行為 ${bottom.join('、')}，任意兩數均互質。把左欄除數和末行各數相乘，得 ${factorLine} = ${result}。`),
    reasonRubric:gcd?bcMethodText('Check that every chosen divisor divides every entry, each quotient is correct, and the last row has no common prime divisor. Accept any valid order.','核對每個除數能否整除當行所有數、各商是否正確，以及末行是否沒有共同質因數。接受任何正確的除數次序。'):
      bcMethodText('Check the quotients and carried entries, the stopping rule and the product. Accept another valid prime order or a ladder continued correctly to all ones.','核對各商、照寫的數、停止條件及最後的乘積。接受其他正確的質數次序，或正確地除至末行全為 1 的做法。')};
}
