// Standalone version-1 foundation; no learner task, router or bundle opts in yet.
import {Q,InputError} from './exact.mjs';
import {integerPower} from './integer-powers.mjs';

export const INDEX_MONOMIAL_CONTRACT_VERSION=1;
export const INDEX_MONOMIAL_LIMITS=Object.freeze({characters:160,tokens:80,depth:12,literalDigits:12,literalExponent:24,resultExponent:24,variables:2});
const ixMessages={
 empty:['Enter an answer.','請輸入答案。'],
 syntax:['Check the operators, integer exponents and brackets.','請檢查運算符號、整數指數和括號。'],
 scope:['Use the declared variables, numbers, products, quotients, brackets and integer powers from -24 to 24.','請使用題目指定的變量、數、乘除、括號，以及 -24 至 24 的整數指數。'],
 size:['This expression exceeds the supported exact-arithmetic limits.','這個式子超出本題支援的精確運算範圍。'],
 zero:['Division by zero, zero to the zero power and zero to a negative power are undefined.','除以零、零的零次方及零的負整數次方均沒有定義。'],
 contract:['This question needs a supported index-monomial contract with declared nonzero real variables.','本題需要支援的指數單項式答案格式，並須列明變量為非零實數。'],
 value:['The exact coefficient or a variable index differs. Check the applicable law.','精確係數或某個變量的指數不符。請檢查所用的指數定律。'],
 form:['The value matches. Collect each variable once, use positive indices and simplify the numerical coefficient.','兩式的值相同。請合併相同變量，以正整數指數表示，並化簡數字係數。']
};
class IndexInputError extends InputError {
 constructor(key,code='unsupported'){super(ixMessages[key][0],code);this.key=key;}
}
function ixFail(key,code){throw new IndexInputError(key,code);}
function ixObject(value){return value!==null&&typeof value==='object'&&!Array.isArray(value);}
function ixVariables(variables,domain){
 if(!Array.isArray(variables)||variables.length>INDEX_MONOMIAL_LIMITS.variables||new Set(variables).size!==variables.length||variables.some(v=>typeof v!=='string'||!['a','b','x','y'].includes(v))||domain!=='nonzero-real')ixFail('contract');
 return [...variables].sort();
}
const ixPowers=variables=>Object.fromEntries(variables.map(v=>[v,0]));
function ixValue(coefficient,powers,variables){return {coefficient,powers:coefficient.n?Object.fromEntries(variables.map(v=>[v,powers[v]||0])):ixPowers(variables)};}
function ixNode(kind,fields,value){return {kind,...fields,value};}
function ixNormalize(input){
 if(typeof input!=='string')ixFail('scope');
 if(input.length>INDEX_MONOMIAL_LIMITS.characters)ixFail('size');
 // Only ASCII/fullwidth notation and explicitly supported operators may be
 // normalised. Compatibility superscript letters/digits must not become factors.
 if(/[^\x20-\x7E\s\uFF01-\uFF5E−–—×·÷]/u.test(input))ixFail('scope');
 const text=input.normalize('NFKC').replace(/[−–—]/g,'-').replace(/[×·]/g,'*').replace(/÷/g,'/').trim();
 if(!text)ixFail('empty','empty');
 if(text.length>INDEX_MONOMIAL_LIMITS.characters)ixFail('size');
 return text;
}
function ixParse(input,variables){
 const text=ixNormalize(input),tokens=text.match(/(?:\d+(?:\.\d*)?|\.\d+)|[a-z]|[+*/()^\-]|\S/g)||[];
 if(tokens.length>INDEX_MONOMIAL_LIMITS.tokens)ixFail('size');
 for(const token of tokens)if(!/^(?:\d+(?:\.\d*)?|\.\d+|[+*/()^\-])$/.test(token)&&!variables.includes(token))ixFail('scope');
 let pos=0,depth=0;
 const peek=()=>tokens[pos],take=()=>tokens[pos++];
 function guard(fn){if(++depth>INDEX_MONOMIAL_LIMITS.depth)ixFail('size');try{return fn();}finally{depth--;}}
 function atom(){
  const token=take();
  if(token==='(')return guard(()=>{const child=product();if(take()!==')')ixFail('syntax','invalid');return ixNode('group',{child},child.value);});
  if(variables.includes(token))return ixNode('variable',{name:token},ixValue(new Q(1),{...ixPowers(variables),[token]:1},variables));
  if(token&&/^(?:\d|\.)/.test(token)){
   if(token.replace('.','').length>INDEX_MONOMIAL_LIMITS.literalDigits)ixFail('size');
   const [whole,fraction='']=token.split('.'),q=new Q(BigInt((whole||'0')+fraction),10n**BigInt(fraction.length));
   return ixNode('number',{text:token},ixValue(q,ixPowers(variables),variables));
  }
  ixFail('syntax','invalid');
 }
 function exponent(){
  const read=()=>{
   let sign=1;if(peek()==='+'||peek()==='-')sign=take()==='-'?-1:1;
   const token=take();if(!token||!/^\d+$/.test(token))ixFail('syntax','invalid');
   if(token.length>INDEX_MONOMIAL_LIMITS.literalDigits)ixFail('size');
   const k=sign*Number(token);if(Math.abs(k)>INDEX_MONOMIAL_LIMITS.literalExponent)ixFail('scope');return k;
  };
  if(peek()==='(')return guard(()=>{take();const k=read();if(take()!==')')ixFail('syntax','invalid');return k;});
  return read();
 }
 function power(){
  const child=atom();if(peek()!=='^')return child;
  take();const k=exponent(),powers=Object.fromEntries(variables.map(v=>[v,child.value.powers[v]*k]));
  if(Object.values(powers).some(p=>Math.abs(p)>INDEX_MONOMIAL_LIMITS.resultExponent))ixFail('size');
  const coefficient=integerPower(child.value.coefficient,k);
  return ixNode('power',{child,exponent:k},ixValue(coefficient,powers,variables));
 }
 function unary(){
  if(peek()==='+'||peek()==='-')return guard(()=>{const sign=take(),child=unary();return ixNode('unary',{sign,child},ixValue(sign==='-'?child.value.coefficient.neg():child.value.coefficient,{...child.value.powers},variables));});
  return power();
 }
 function product(){
  let left=unary();
  while(peek()==='*'||peek()==='/'||variables.includes(peek())||peek()==='('){
   const op=peek()==='*'||peek()==='/'?take():'*',right=unary(),a=left.value,b=right.value;
   if(op==='/'&&!b.coefficient.n)ixFail('zero','invalid');
   const powers=Object.fromEntries(variables.map(v=>[v,a.powers[v]+(op==='/'?-1:1)*b.powers[v]]));
   if(Object.values(powers).some(p=>Math.abs(p)>INDEX_MONOMIAL_LIMITS.resultExponent))ixFail('size');
   const coefficient=op==='/'?a.coefficient.div(b.coefficient):a.coefficient.mul(b.coefficient);
   left=ixNode('binary',{op,left,right},ixValue(coefficient,powers,variables));
  }
  return left;
 }
 const tree=product();if(pos!==tokens.length)ixFail('syntax','invalid');return tree;
}
function ixUnwrap(node){while(node.kind==='group'||node.kind==='unary')node=node.child;return node;}
function ixPositiveVariable(node){
 while(node.kind==='group'||node.kind==='unary'&&node.sign==='+')node=node.child;
 return node.kind==='variable'?node.name:null;
}
function ixConstant(node){
 node=ixUnwrap(node);
 return node.kind==='number'||node.kind==='power'&&ixConstant(node.child)||node.kind==='binary'&&ixConstant(node.left)&&ixConstant(node.right);
}
function ixIntegerLiteral(node){node=ixUnwrap(node);return node.kind==='number'&&/^\d+$/.test(node.text);}
function ixNumericForm(node){
 node=ixUnwrap(node);
 if(node.kind==='number')return true;
 if(node.kind!=='binary'||node.op!=='/'||!ixIntegerLiteral(node.left)||!ixIntegerLiteral(node.right))return false;
 const numerator=node.left.value.coefficient,denominator=node.right.value.coefficient,result=node.value.coefficient;
 // Signs/parentheses are harmless; an unreduced rational coefficient needs work.
 return denominator.n!==0n&&(numerator.n<0n?-numerator.n:numerator.n)===(result.n<0n?-result.n:result.n)&&(denominator.n<0n?-denominator.n:denominator.n)===result.d;
}
function ixCollectedPositive(tree,variables){
 const seen=new Set(),numbers={numerator:[],denominator:[]};let divisions=0,valid=true;
 function visit(node,side=1){
  if(!valid)return;
  node=ixUnwrap(node);
  if(ixConstant(node)){
   if(!ixNumericForm(node)){valid=false;return;}
   numbers[side===1?'numerator':'denominator'].push(node);return;
  }
  if(node.kind==='binary'){
   if(node.op==='/'){
    if(++divisions>1||side===-1){valid=false;return;}
    visit(node.left,side);visit(node.right,-side);
   }else {visit(node.left,side);visit(node.right,side);}
   return;
  }
  let name;
  if(node.kind==='variable')name=node.name;
  else if(node.kind==='power'&&node.exponent>0&&ixPositiveVariable(node.child))name=ixPositiveVariable(node.child);
  else {valid=false;return;}
  if(seen.has(name)||!variables.includes(name)){valid=false;return;}seen.add(name);
 }
 visit(tree);
 if(!valid||numbers.numerator.length>1||numbers.denominator.length>1)return false;
 if(numbers.denominator.length){
  const n=numbers.numerator[0],d=numbers.denominator[0];
  // A coefficient split across the main fraction must already be reduced integers.
  if(n&&!ixIntegerLiteral(n)||!ixIntegerLiteral(d))return false;
  const numerator=n?n.value.coefficient:new Q(1),denominator=d.value.coefficient,result=numerator.div(denominator);
  if((numerator.n<0n?-numerator.n:numerator.n)!==(result.n<0n?-result.n:result.n)||(denominator.n<0n?-denominator.n:denominator.n)!==result.d)return false;
 }
 return true;
}
function ixCanonicalInteger(text,signed=false){
 return typeof text==='string'&&text.length<=62&&(signed?/^-?[1-9]\d*$/:/^[1-9]\d*$/).test(text);
}
function ixExpected(contract){
 if(!ixObject(contract))ixFail('contract');
 const keys=['type','version','variables','domain','coefficient','powers'];
 if(keys.some(k=>!Object.hasOwn(contract,k))||Object.keys(contract).some(k=>![...keys,'form'].includes(k)))ixFail('contract');
 if(contract.type!=='index-monomial'||contract.version!==INDEX_MONOMIAL_CONTRACT_VERSION||contract.form!==undefined&&contract.form!=='positive-indices')ixFail('contract');
 const variables=ixVariables(contract.variables,contract.domain),c=contract.coefficient,p=contract.powers;
 if(!variables.length||!ixObject(c)||Object.keys(c).sort().join(',')!=='d,n'||!ixCanonicalInteger(c.n,true)||!ixCanonicalInteger(c.d)||!ixObject(p)||Object.keys(p).sort().join(',')!==variables.join(',')||variables.some(v=>!Number.isInteger(p[v])||Math.abs(p[v])>INDEX_MONOMIAL_LIMITS.resultExponent))ixFail('contract');
 const coefficient=new Q(c.n,c.d);if(String(coefficient.n)!==c.n||String(coefficient.d)!==c.d||c.n.replace('-','').length>INDEX_MONOMIAL_LIMITS.literalDigits||c.d.length>INDEX_MONOMIAL_LIMITS.literalDigits)ixFail('contract');
 return {variables,coefficient,powers:{...p}};
}
export function parseIndexMonomial(input,options){
 if(!ixObject(options)||Object.keys(options).sort().join(',')!=='domain,variables')ixFail('contract');
 const variables=ixVariables(options.variables,options.domain),value=ixParse(input,variables).value;
 return {coefficient:new Q(value.coefficient.n,value.coefficient.d),powers:{...value.powers},variables,domain:'nonzero-real'};
}
export function parseIntegerPowerExpression(input){const q=ixParse(input,[]).value.coefficient;return new Q(q.n,q.d);}
export function markIndexMonomial(contract,input,lang='en'){
 const message=key=>ixMessages[key][lang==='zh'||lang==='zh-Hant'?1:0];let expected;
 try{expected=ixExpected(contract);}catch(e){if(!(e instanceof InputError))throw e;return {status:'unsupported',message:message('contract')};}
 try{
  const tree=ixParse(input,expected.variables),actual=tree.value;
  if(!actual.coefficient.eq(expected.coefficient)||expected.variables.some(v=>actual.powers[v]!==expected.powers[v]))return {status:'incorrect',message:message('value')};
  if(contract.form==='positive-indices'&&!ixCollectedPositive(tree,expected.variables))return {status:'wrong-form',message:message('form')};
  return {status:'correct'};
 }catch(e){if(!(e instanceof InputError))throw e;return {status:e.code,message:message(e.key||(e.code==='invalid'?'zero':'size'))};}
}
