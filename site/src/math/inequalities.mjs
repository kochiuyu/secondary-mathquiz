// Standalone Unit 14 foundation. Not connected to learner tasks or legacy marking.
// Comparisons use exact real half-lines, never sampled points or decimal tolerance.
import {Q,InputError,scriptNotation} from './exact.mjs';

export const INEQUALITY_CONTRACT_VERSION=1;
export const INEQUALITY_LIMITS=Object.freeze({characters:160,tokens:80,depth:12,literalDigits:12});
const ineqRelations=Object.freeze(['<','<=','>','>=']);
const ineqReverse=Object.freeze({'<':'>','<=':'>=','>':'<','>=':'<='});
const ineqMessages={
 empty:['Enter an inequality, such as x < 3.','請輸入不等式，例如 x < 3。'],
 syntax:['Check the numbers, operators and brackets.','請檢查數字、運算符號及括號。'],
 relation:['Use exactly one inequality sign: <, <=, > or >=.','請只用一個不等號：<、<=、> 或 >=。'],
 scope:['Use x and affine expressions with numbers, +, -, *, / and brackets. Powers, roots, other variables and compound inequalities are not supported.','請使用 x 及一次式，可用數字、+、-、*、/ 和括號。不支援乘方、根式、其他變量或複合不等式。'],
 nonlinear:['Multiplying two expressions that contain x is outside this checker.','本批改器不支援兩個都含 x 的式子相乘。'],
 denominator:['Use a known nonzero constant divisor; a divisor containing x is unsupported.','除數須為已知的非零常數，不支援含 x 的除數。'],
 zero:['Division by zero is undefined.','不能以零作除數。'],
 size:['This expression exceeds the supported exact-arithmetic limits.','算式超出所支援的準確運算範圍。'],
 contract:['This question needs a supported real-inequality contract and version.','本題須使用支援的實數不等式答案規格及版本。'],
 ray:['Use one relation describing values on one side of a boundary. All-real or no-value answers are outside this answer contract.','請用一個不等式表示臨界值一側的所有符合條件的值。本答案規格不包括所有實數或無解的答案。'],
 form:['The allowed real values match. Isolate x and give an exact number, decimal or fraction as the boundary.','符合條件的實數範圍相同。請把 x 獨立放在一邊，另一邊填寫準確的數、小數或分數。'],
 boundary:['The exact boundary differs. Check the arithmetic without rounding.','準確的臨界值不同，請檢查運算，不要以近似值代替。'],
 direction:['Check which side of the boundary is allowed.','請檢查哪些值位於符合條件的一側。'],
 inclusion:['Check whether the boundary itself is included.','請檢查臨界值本身是否包括在內。']
};
class InequalityInputError extends InputError {
 constructor(key,code='unsupported'){super(ineqMessages[key][0],code);this.key=key;}
}
function ineqFail(key,code){throw new InequalityInputError(key,code);}
const ineqCopy=q=>new Q(q.n,q.d);
const ineqAffine=(constant,coefficient)=>({constant,coefficient});
function ineqNode(kind,fields,value,hasVariable=false){return {kind,...fields,value,hasVariable};}
function ineqTokens(input){
 if(typeof input!=='string')ineqFail('scope');
 if(input.length>INEQUALITY_LIMITS.characters)ineqFail('size');
 // NFKC would silently turn 2² into 22; reject exponent/subscript notation first.
 if(scriptNotation.test(input))ineqFail('scope');
 const text=input.normalize('NFKC').replace(/[−–—]/g,'-').replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/≤/g,'<=').replace(/≥/g,'>=').trim();
 if(!text)ineqFail('empty','empty');
 if(text.length>INEQUALITY_LIMITS.characters)ineqFail('size');
 let tokens=text.match(/<=|>=|[<>]|(?:\d+(?:\.\d*)?|\.\d+)|x|[+*/()\-]|\S/g)||[];
 if(tokens.length>INEQUALITY_LIMITS.tokens)ineqFail('size');
 for(const t of tokens)if(!/^(?:<=|>=|[<>]|\d+(?:\.\d*)?|\.\d+|x|[+*/()\-])$/.test(t))ineqFail('scope');
 if(tokens.filter(t=>ineqRelations.includes(t)).length!==1)ineqFail('relation',tokens.some(t=>ineqRelations.includes(t))?'unsupported':'invalid');
 let nesting=0;
 for(const t of tokens){if(t==='('&&++nesting>INEQUALITY_LIMITS.depth)ineqFail('size');if(t===')'&&--nesting<0)ineqFail('syntax','invalid');}
 if(nesting)ineqFail('syntax','invalid');
 // Permit harmless parentheses around the whole comparison while retaining
 // their contribution to the combined parenthesis/unary recursion limit.
 let outerDepth=0;
 while(tokens[0]==='('){
  let level=0,end=-1;for(let i=0;i<tokens.length;i++){if(tokens[i]==='(')level++;if(tokens[i]===')'&&--level===0){end=i;break;}}
  if(end!==tokens.length-1)break;tokens=tokens.slice(1,-1);outerDepth++;
 }
 return {tokens,outerDepth};
}
function ineqParse(input){
 const {tokens,outerDepth}=ineqTokens(input);let position=0,depth=outerDepth;
 const peek=()=>tokens[position],take=()=>tokens[position++];
 function guarded(fn){if(++depth>INEQUALITY_LIMITS.depth)ineqFail('size');try{return fn();}finally{depth--;}}
 function atom(){
  const token=take();
  if(token==='(')return guarded(()=>{const child=sum();if(take()!==')')ineqFail('syntax','invalid');return ineqNode('group',{child},child.value,child.hasVariable);});
  if(token==='x')return ineqNode('variable',{},ineqAffine(new Q(0),new Q(1)),true);
  if(token&&/^(?:\d|\.)/.test(token)){
   if(token.replace('.','').length>INEQUALITY_LIMITS.literalDigits)ineqFail('size');
   const [whole,fraction='']=token.split('.'),q=new Q(BigInt((whole||'0')+fraction),10n**BigInt(fraction.length));
   return ineqNode('number',{text:token,q},ineqAffine(q,new Q(0)));
  }
  ineqFail('syntax','invalid');
 }
 function unary(){
  if(peek()==='+'||peek()==='-')return guarded(()=>{const sign=take(),child=unary(),v=child.value;return ineqNode('unary',{sign,child},sign==='-'?ineqAffine(v.constant.neg(),v.coefficient.neg()):v,child.hasVariable);});
  return atom();
 }
 function product(){
  let left=unary();
  while(peek()==='*'||peek()==='/'||peek()==='x'||peek()==='('){
   const op=peek()==='*'||peek()==='/'?take():'*',right=unary(),a=left.value,b=right.value;let result;
   if(op==='/'){
    if(right.hasVariable)ineqFail('denominator');
    if(!b.constant.n)ineqFail('zero','invalid');
    result=ineqAffine(a.constant.div(b.constant),a.coefficient.div(b.constant));
   }else{
    if(left.hasVariable&&right.hasVariable)ineqFail('nonlinear');
    result=ineqAffine(a.constant.mul(b.constant),a.coefficient.mul(b.constant).add(b.coefficient.mul(a.constant)));
   }
   left=ineqNode('binary',{op,left,right},result,left.hasVariable||right.hasVariable);
  }
  return left;
 }
 function sum(){
  let left=product();
  while(peek()==='+'||peek()==='-'){
   const op=take(),right=product(),a=left.value,b=right.value;
   left=ineqNode('binary',{op,left,right},ineqAffine(a.constant.add(op==='-'?b.constant.neg():b.constant),a.coefficient.add(op==='-'?b.coefficient.neg():b.coefficient)),left.hasVariable||right.hasVariable);
  }
  return left;
 }
 const left=sum(),relation=take();if(!ineqRelations.includes(relation))ineqFail('relation','invalid');
 const right=sum();if(position!==tokens.length)ineqFail('syntax','invalid');
 const coefficient=left.value.coefficient.add(right.value.coefficient.neg()),constant=left.value.constant.add(right.value.constant.neg());
 if(!coefficient.n){
  const n=constant.n,truth=relation==='<'?n<0n:relation==='<='?n<=0n:relation==='>'?n>0n:n>=0n;
  return {left,right,result:{kind:truth?'all':'empty'}};
 }
 return {left,right,result:{kind:'ray',relation:coefficient.n<0n?ineqReverse[relation]:relation,boundary:constant.neg().div(coefficient)}};
}
function ineqUnwrap(node){while(node.kind==='group')node=node.child;return node;}
function ineqVariable(node){node=ineqUnwrap(node);return node.kind==='variable'||node.kind==='unary'&&node.sign==='+'&&ineqVariable(node.child);}
function ineqIntegerLiteral(node){
 node=ineqUnwrap(node);if(node.kind==='number')return /^\d+$/.test(node.text);
 return node.kind==='unary'&&ineqIntegerLiteral(node.child);
}
function ineqBoundaryLiteral(node){
 node=ineqUnwrap(node);
 if(node.kind==='number')return true;
 if(node.kind==='unary')return ineqBoundaryLiteral(node.child);
 return node.kind==='binary'&&node.op==='/'&&ineqIntegerLiteral(node.left)&&ineqIntegerLiteral(node.right);
}
function ineqSolved(tree){return ineqVariable(tree.left)&&ineqBoundaryLiteral(tree.right)||ineqVariable(tree.right)&&ineqBoundaryLiteral(tree.left);}
function ineqSame(a,b){return a.kind===b.kind&&(a.kind!=='ray'||a.relation===b.relation&&a.boundary.eq(b.boundary));}
function ineqCanonicalInteger(value,signed=false,zero=false){
 if(typeof value!=='string')return false;
 if(value.length>61+(signed&&value.startsWith('-')?1:0))return false;
 if(zero&&value==='0')return true;
 const magnitude=signed&&value.startsWith('-')?value.slice(1):value;
 return (/^[1-9]\d{0,59}$/.test(magnitude)||magnitude==='1'+'0'.repeat(60))&&(signed||!value.startsWith('-'));
}
function ineqExpected(contract){
 if(!contract||typeof contract!=='object'||Array.isArray(contract))ineqFail('contract');
 const required=['type','version','variable','domain','relation','boundary'];
 if(required.some(k=>!Object.hasOwn(contract,k))||Object.keys(contract).some(k=>![...required,'form'].includes(k)))ineqFail('contract');
 if(contract.type!=='linear-inequality'||contract.version!==INEQUALITY_CONTRACT_VERSION||contract.variable!=='x'||contract.domain!=='real'||!ineqRelations.includes(contract.relation)||contract.form!==undefined&&contract.form!=='solved')ineqFail('contract');
 const b=contract.boundary;
 if(!b||typeof b!=='object'||Array.isArray(b)||Object.keys(b).sort().join(',')!=='d,n'||!ineqCanonicalInteger(b.n,true,true)||!ineqCanonicalInteger(b.d))ineqFail('contract');
 const boundary=new Q(b.n,b.d);if(String(boundary.n)!==b.n||String(boundary.d)!==b.d)ineqFail('contract');
 return {kind:'ray',relation:contract.relation,boundary};
}

// All/empty are solver outcomes only. Version-1 learner contracts permit one ray.
export function parseLinearInequality(input){
 const r=ineqParse(input).result;return r.kind==='ray'?{kind:r.kind,relation:r.relation,boundary:ineqCopy(r.boundary)}:{kind:r.kind};
}
export function linearInequalitiesEquivalent(a,b){return ineqSame(parseLinearInequality(a),parseLinearInequality(b));}
export function markInequality(contract,input,lang='en'){
 const language=lang==='zh'?1:0,message=key=>ineqMessages[key][language];let expected;
 try{expected=ineqExpected(contract);}catch(e){if(!(e instanceof InputError))throw e;return {status:'unsupported',message:message('contract')};}
 try{
  const tree=ineqParse(input),actual=tree.result;
  if(actual.kind!=='ray')return {status:'unsupported',message:message('ray')};
  if(!actual.boundary.eq(expected.boundary))return {status:'incorrect',message:message('boundary')};
  if(actual.relation[0]!==expected.relation[0])return {status:'incorrect',message:message('direction')};
  if(actual.relation!==expected.relation)return {status:'incorrect',message:message('inclusion')};
  if(contract.form==='solved'&&!ineqSolved(tree))return {status:'wrong-form',message:message('form')};
  return {status:'correct'};
 }catch(e){if(!(e instanceof InputError))throw e;return {status:e.code,message:message(e.key||'size')};}
}
