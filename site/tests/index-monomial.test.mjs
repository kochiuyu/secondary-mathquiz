import test from 'node:test';
import assert from 'node:assert/strict';
import {Q,InputError,mark as legacyMark} from '../src/math/exact.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {integerPower,INTEGER_POWER_LIMITS} from '../src/math/integer-powers.mjs';
import {parseIndexMonomial,parseIntegerPowerExpression,markIndexMonomial,INDEX_MONOMIAL_LIMITS,INDEX_MONOMIAL_CONTRACT_VERSION} from '../src/math/index-monomial.mjs';

const options={variables:['a','b'],domain:'nonzero-real'};
const parse=input=>parseIndexMonomial(input,options);
const gcd=(a,b)=>b?gcd(b,a%b):a<0n?-a:a;
function fraction(n,d=1n){n=BigInt(n);d=BigInt(d);if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return {n:n/g,d:d/g};}
const makeContract=(powers={a:-2,b:2},n='1',d='1',form='positive-indices')=>({type:'index-monomial',version:1,...options,coefficient:{n,d},powers,...(form?{form}:{})});
const status=(input,contract=makeContract(),lang='en')=>markIndexMonomial(contract,input,lang).status;
function sameFraction(actual,expected,label){assert.equal(actual.n,expected.n,label);assert.equal(actual.d,expected.d,label);}
function errorCode(fn,code){assert.throws(fn,e=>e instanceof InputError&&e.code===code);}

test('845 integer powers match an independent BigInt exponent oracle, including undefined zero cases',()=>{
 let count=0;
 for(let n=-6;n<=6;n++)for(let d=1;d<=5;d++)for(let k=-6;k<=6;k++){
  count++;const input=`(${n}/${d})^(${k})`;
  if(!n&&k<=0){errorCode(()=>integerPower(new Q(n,d),k),'invalid');errorCode(()=>parseIntegerPowerExpression(input),'invalid');continue;}
  const p=BigInt(Math.abs(k)),expected=k<0?fraction(BigInt(d)**p,BigInt(n)**p):fraction(BigInt(n)**p,BigInt(d)**p);
  sameFraction(integerPower(new Q(n,d),k),expected,input);sameFraction(parseIntegerPowerExpression(input),expected,input);
 }
 assert.equal(count,845);
});

test('2,000 monomials match independent rational coefficients and exponent-vector arithmetic',()=>{
 let state=101017;const next=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state;};
 const small=()=>next()%7-3;
 for(let i=0;i<2000;i++){
  const n=(next()%6+1)*(next()%2?-1:1),d=next()%5+1,p=small(),q=small(),r=small(),s=small();
  const input=`(${n}/${d})*a^(${p})*b^(${q})/(a^(${r})*b^(${s}))`,actual=parse(input),expected=fraction(n,d);
  sameFraction(actual.coefficient,expected,input);assert.deepEqual(actual.powers,{a:p-r,b:q-s},input);
  assert.equal(status(input,makeContract(actual.powers,String(expected.n),String(expected.d),null)),'correct',input);
  assert.equal(status(input,makeContract(actual.powers,String(-expected.n),String(expected.d),null)),'incorrect',input);
 }
});

test('power of a product and quotient multiplies every index and the exact coefficient',()=>{
 for(let p=-3;p<=3;p++)for(let q=-3;q<=3;q++)for(let k=-3;k<=3;k++){
  const actual=parse(`((2/3)*a^(${p})/b^(${q}))^(${k})`),m=BigInt(Math.abs(k));
  const expected=k<0?fraction(3n**m,2n**m):fraction(2n**m,3n**m);
  sameFraction(actual.coefficient,expected);assert.deepEqual(actual.powers,{a:p*k||0,b:-q*k||0});
 }
});

test('unary minus has lower precedence than a power; signed bases require brackets',()=>{
 for(const [input,value] of [['-2^4','-16'],['(-2)^4','16'],['-2^-3','-1/8'],['(-2)^-3','-1/8'],['(-2)^-2','1/4'],['-(2^0)','-1'],['2^-0','1'],['2^+3','8'],['2^(+3)','8']])assert.equal(parseIntegerPowerExpression(input).toString(),value,input);
 assert.equal(parse('-a^2').coefficient.toString(),'-1');assert.equal(parse('(-a)^2').coefficient.toString(),'1');
});

test('domains remain explicitly nonzero after cancellation, zero powers and zero coefficients',()=>{
 for(const input of ['a/a','a^0','(a/b)^0','0*a/b']){
  const actual=parse(input);assert.deepEqual(actual.variables,['a','b']);assert.equal(actual.domain,'nonzero-real');
  assert.deepEqual(actual.powers,{a:0,b:0});
 }
 assert.equal(parse('a/a').coefficient.toString(),'1');assert.equal(parse('0*a/b').coefficient.toString(),'0');
 assert.equal(status('a/a',makeContract({a:0,b:0},'1','1',null)),'correct');
 for(const domain of ['real','positive','integer',undefined])errorCode(()=>parseIndexMonomial('a/a',{variables:['a','b'],domain}),'unsupported');
});

test('undefined subexpressions are rejected before multiplication, cancellation or a zero outer power',()=>{
 for(const input of ['0^0','0^-1','(0*a)^0','(0/a)^-1','a/0','a/(0*b)','0*(1/0)','(0^-1)^0','(a/0)^0','(0^0)*a','0/0','(1/0)/(1/0)']){
  assert.equal(status(input),'invalid',input);errorCode(()=>parse(input),'invalid');
 }
 assert.equal(parseIntegerPowerExpression('0^3').toString(),'0');
});

test('equivalence is checked before the requested collected positive-index form',()=>{
 for(const input of ['b^2/a^2','(b^2)/(a^2)','+((b^2)/((+a)^2))','1*b^2/a^2','(b^2/a^2)*1'])assert.equal(status(input),'correct',input);
 for(const input of ['b^2*a^-2','(b/a)^2','(a/b)^-2','b*b/(a*a)','b^2/a/a','a^0*b^2/a^2','b^2/(a*a)','(-b)^2/a^2','(b^1)^2/a^2']){
  assert.equal(status(input),'wrong-form',input);assert.equal(status(input,makeContract({a:-2,b:2},'1','1',null)),'correct',input);
 }
 for(const input of ['b^3/a^2','-b^2/a^2','b^2/a','a^2/b^2','b^2*a^2'])assert.equal(status(input),'incorrect',input);
});

test('numerical coefficients must be reduced without forbidding factor order, signs or parentheses',()=>{
 const contract=makeContract({a:-2,b:2},'1','2');
 for(const input of ['b^2/(2*a^2)','(1/2)*b^2/a^2','0.5*b^2/a^2','b^2*a^-2/2'])assert.equal(status(input,contract),input.includes('a^-2')?'wrong-form':'correct',input);
 for(const input of ['2*b^2/(4*a^2)','(2/4)*b^2/a^2','(1/2)*(2/2)*b^2/a^2','b^2/(a^2*(2*1))','0.5*b^2/(1*a^2)'])assert.equal(status(input,contract),'wrong-form',input);
 assert.equal(status('(-1/2)*b^2/a^2',makeContract({a:-2,b:2},'-1','2')),'correct');
 assert.equal(status('b^2/(-2*a^2)',makeContract({a:-2,b:2},'-1','2')),'correct');
 assert.equal(status('b^2/a^2/(2/3)',makeContract({a:-2,b:2},'3','2')),'wrong-form');
});

test('like-variable factors and cross-fraction cancellation are not collected form',()=>{
 const contract=makeContract({a:3,b:0});
 for(const input of ['a^3','(+a)^3','((a))^3','1*a^3','a^3*1'])assert.equal(status(input,contract),'correct',input);
 for(const input of ['a*a^2','a^4/a','a^3*b/b','(a^1)^3','a^3*b^0'])assert.equal(status(input,contract),'wrong-form',input);
 assert.equal(status('1',makeContract({a:0,b:0})),'correct');assert.equal(status('a/a',makeContract({a:0,b:0})),'wrong-form');
});

test('all 2,401 permitted exponent pairs have an enterable collected positive-index answer',()=>{
 for(let a=-24;a<=24;a++)for(let b=-24;b<=24;b++){
  const numerator=['2'],denominator=['3'];
  for(const [name,k] of [['a',a],['b',b]])if(k)(k>0?numerator:denominator).push(name+(Math.abs(k)>1?'^'+Math.abs(k):''));
  const answer=`(${numerator.join('*')})/(${denominator.join('*')})`;
  assert.equal(status(answer,makeContract({a,b},'2','3')),'correct',answer);
 }
 const edge=makeContract({a:24,b:-24},'-999999999989','999999999999');
 assert.equal(status('(-999999999989*a^24)/(999999999999*b^24)',edge),'correct');
});

test('both declared variable sets work without treating x as a multiplication symbol',()=>{
 const c={...makeContract(),variables:['y','x'],powers:{x:-2,y:2}};
 assert.equal(status('y^2/x^2',c),'correct');assert.equal(status('y^2×x^-2',c),'wrong-form');
 assert.equal(status('2x^3/2', {...c,powers:{x:3,y:0}}),'wrong-form');
 assert.equal(parse('2ab').coefficient.toString(),'2');assert.deepEqual(parse('2ab').powers,{a:1,b:1});
 assert.equal(status('b^2xa^-2'),'unsupported');
});

test('normalisation supports fullwidth input and explicit Unicode operators, but rejects ambiguous superscripts',()=>{
 assert.equal(status('ｂ＾２／ａ＾２'),'correct');assert.equal(status('b^2 ÷ a^2'),'correct');
 assert.equal(status('b^2 · a^−2'),'wrong-form');
 for(const input of ['a²','a⁻²','a₂','2³a','a⁺²','a⁽²⁾','aᵃ','aⁿ','2ₐ'])assert.equal(status(input),'unsupported',input);
});

test('unsupported sums, rational/variable powers, functions and code are never evaluated',()=>{
 for(const input of ['a+b','a-b','a^(1/2)','a^b','a^2.0','a^25','a^(-25)','a^2^3','sqrt(a)','sin(a)','Math.random()','globalThis.alert(1)','<img src=x>','a;1','a=1','a|b','a&&b','NaN','Infinity','a^Infinity'])assert.ok(['unsupported','invalid'].includes(status(input)),input);
 let called=false;const object={toString(){called=true;throw Error('Do not execute input.');}};
 assert.equal(status(object),'unsupported');assert.equal(called,false);
 for(const input of ['a','x','a/a'])errorCode(()=>parseIntegerPowerExpression(input),'unsupported');
});

test('malformed operands, chained exponents and adjacent numerical literals do not invent values',()=>{
 for(const input of ['a^','a^()','a^(-)','a^--2','a^^2','a^2^2','a**b','a//b','a/','()','(a','a)','a(2+)','1..2','2 3','a2','a^2 3'])assert.ok(['invalid','unsupported'].includes(status(input)),input);
 assert.equal(status(''),'empty');assert.equal(status('  '),'empty');
});

test('character, token and combined recursive-depth bounds are enforced at their edges',()=>{
 assert.ok(Object.isFrozen(INDEX_MONOMIAL_LIMITS));assert.ok(Object.isFrozen(INTEGER_POWER_LIMITS));assert.equal(INDEX_MONOMIAL_CONTRACT_VERSION,1);
 assert.equal(parseIndexMonomial('a'+' '.repeat(159),options).powers.a,1);errorCode(()=>parse('a'+' '.repeat(160)),'unsupported');
 const eighty='a'+ '*1'.repeat(39)+'*';errorCode(()=>parse(eighty),'invalid');errorCode(()=>parse(eighty+'1'),'unsupported');
 assert.equal(parse('('.repeat(12)+'a'+')'.repeat(12)).powers.a,1);errorCode(()=>parse('('.repeat(13)+'a'+')'.repeat(13)),'unsupported');
 assert.equal(parse('+'.repeat(12)+'a').powers.a,1);errorCode(()=>parse('+'.repeat(13)+'a'),'unsupported');
 errorCode(()=>parse('('.repeat(12)+'+a'+')'.repeat(12)),'unsupported');errorCode(()=>parse('+'.repeat(12)+'a^(-1)'),'unsupported');
});

test('literal, vector and coefficient magnitude bounds apply before cancellation',()=>{
 assert.equal(parse('999999999999a').coefficient.toString(),'999999999999');errorCode(()=>parse('1000000000000a'),'unsupported');
 assert.equal(parse('(a^4)^6').powers.a,24);errorCode(()=>parse('(a^5)^5'),'unsupported');errorCode(()=>parse('(a^5)^5/a'),'unsupported');
 assert.equal(parse('((a^4)^6)/a^6').powers.a,18);errorCode(()=>parse('(a^4)^6*a'),'unsupported');
 assert.equal(integerPower(new Q(10n**10n),6).n,10n**60n);errorCode(()=>integerPower(new Q(10n**11n),6),'unsupported');
 errorCode(()=>parse('(999999999999)^6'),'unsupported');errorCode(()=>parse('(999999999999)^6/(999999999999)^6'),'unsupported');
 assert.equal(status('a^24',makeContract({a:24,b:0})),'correct');assert.equal(status('1/a^24',makeContract({a:-24,b:0})),'correct');
 assert.equal(integerPower(new Q(2),24).n,16777216n);
 for(const k of [25,-25,1.5,Infinity,NaN,'2',2n])errorCode(()=>integerPower(new Q(2),k),'unsupported');
 errorCode(()=>integerPower({n:2n,d:1n},2),'unsupported');
 const bad=new Q(2);bad.d=0n;errorCode(()=>integerPower(bad,2),'unsupported');
});

test('malformed, future and noncanonical contracts fail before reading the learner response',()=>{
 const good=makeContract();
 const bad=[null,[],{}, {...good,version:2},{...good,type:'number'},{...good,domain:'real'},{...good,form:'expanded'},{...good,extra:true},{...good,variables:[]},{...good,variables:['a','a']},{...good,variables:['a','b','x']},{...good,variables:['c']},{...good,coefficient:{n:'0',d:'1'}},{...good,coefficient:{n:'2',d:'2'}},{...good,coefficient:{n:'01',d:'1'}},{...good,coefficient:{n:'+1',d:'1'}},{...good,coefficient:{n:'1',d:'-1'}},{...good,coefficient:{n:'1',d:'0'}},{...good,coefficient:{n:'1',d:'1',extra:true}},{...good,powers:{a:-2}},{...good,powers:{a:-2,b:2,x:0}},{...good,powers:{a:1.5,b:2}},{...good,powers:{a:-25,b:2}},{...good,coefficient:{n:'1'+'0'.repeat(61),d:'1'}}];
 for(const c of bad)assert.equal(status('',c),'unsupported',JSON.stringify(c));
 assert.equal(status('',makeContract({a:1,b:0},'1000000000000','1')),'unsupported');
 for(const c of [{variables:['a']}, {variables:['a'],domain:'real'},{...options,extra:true}])errorCode(()=>parseIndexMonomial('a',c),'unsupported');
 assert.equal(status('b^2/a^2',JSON.parse(JSON.stringify(good))),'correct');
});

test('Chinese feedback separates unsupported syntax, invalid domains, value and form',()=>{
 for(const [input,expected] of [['b^2/a^2','correct'],['b^2*a^-2','wrong-form'],['b/a','incorrect'],['a/0','invalid'],['a+b','invalid'],['c','unsupported'],['','empty']]){
  const result=markIndexMonomial(makeContract(),input,'zh');assert.equal(result.status,expected,input);
  if(expected!=='correct')assert.match(result.message,/[\u3400-\u9fff]/);
 }
 assert.equal(markIndexMonomial(makeContract(),'b^2*a^-2','zh-Hant').message,markIndexMonomial(makeContract(),'b^2*a^-2','zh').message);
});

test('parsing returns fresh values; caller mutations do not alter future results or contract',()=>{
 const c=makeContract(),before=JSON.stringify(c),actual=parse('b^2/a^2');actual.coefficient.n=99n;actual.powers.a=9;actual.variables.push('x');
 assert.equal(status('b^2/a^2',c),'correct');assert.equal(JSON.stringify(c),before);assert.equal(parse('b^2/a^2').powers.a,-2);
});

test('legacy marking preserves historical syntax while the dispatcher accepts only the new contract',()=>{
 assert.equal(legacyMark({type:'number',answer:'1/8'},'2^-3').status,'unsupported');
 assert.equal(legacyMark({type:'expression',answer:'x*x'},'x^2').status,'correct');
 assert.equal(legacyMark(makeContract(),'b^2/a^2').status,'unsupported');
 assert.equal(markAnswer(makeContract(),'b^2/a^2').status,'correct');
});
