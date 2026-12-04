// src/math/exact.mjs
// Exact, bounded arithmetic. Learner input is parsed as data, never executed.
const abs = n => n < 0n ? -n : n;
function gcd(a,b) { a=abs(a); b=abs(b); while(b) [a,b]=[b,a%b]; return a || 1n; }
class InputError extends Error { constructor(message,code='invalid') { super(message); this.code=code; } }
class Q {
  constructor(n,d=1n) {
    n=BigInt(n); d=BigInt(d);
    if(!d) throw new InputError('Division by zero.');
    if(d<0n) {n=-n;d=-d;} const g=gcd(n,d);this.n=n/g;this.d=d/g;
    if(abs(this.n)>10n**60n || this.d>10n**60n) throw new InputError('The expression is too large.','unsupported');
  }
  add(b){return new Q(this.n*b.d+b.n*this.d,this.d*b.d);}
  neg(){return new Q(-this.n,this.d);}
  mul(b){return new Q(this.n*b.n,this.d*b.d);}
  div(b){return new Q(this.n*b.d,this.d*b.n);}
  eq(b){return this.n===b.n&&this.d===b.d;}
  toString(){return this.d===1n?String(this.n):`${this.n}/${this.d}`;}
}
const zero=()=>new Q(0), one=()=>new Q(1);
const poly=q=>[q,zero(),zero()];
function add(a,b){return a.map((v,i)=>v.add(b[i]));}
function neg(a){return a.map(v=>v.neg());}
function mul(a,b){
  const c=Array.from({length:5},zero);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)c[i+j]=c[i+j].add(a[i].mul(b[j]));
  if(c[3].n||c[4].n)throw new InputError('Only polynomials up to degree 2 are supported.','unsupported');
  return c.slice(0,3);
}
const scriptNotation=/[¹²³\u2070-\u209F]/u;
function normalize(s){
  // Convert raised digits before Unicode folding can turn 2² into 22.
  const powers=String(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/gu,digits=>'^'+digits.normalize('NFKC'));
  if(scriptNotation.test(powers))throw new InputError('Use ^ for powers and ordinary digits for numbers.','unsupported');
  return powers.normalize('NFKC').replace(/[−–﹣]/g,'-').replace(/[×·]/g,'*').replace(/÷/g,'/').trim();
}
function parse(text){
  const s=normalize(text);
  if(!s)throw new InputError('Enter an answer.','empty');
  if(s.length>160)throw new InputError('Use at most 160 characters.','unsupported');
  const tokens=s.match(/(?:\d+(?:\.\d*)?|\.\d+)|x|[+*/()^\-]|\S/g)||[];
  if(tokens.length>80)throw new InputError('The expression is too complex.','unsupported');
  for(const t of tokens)if(!/^(?:\d+(?:\.\d*)?|\.\d+|x|[+*/()^\-])$/.test(t))throw new InputError('Use numbers, x, +, −, ×, /, brackets or powers 0–2.','unsupported');
  let i=0,depth=0;
  const peek=()=>tokens[i];
  const take=()=>tokens[i++];
  function atom(){
    if(++depth>12)throw new InputError('Too many nested brackets.','unsupported');
    const t=take();let a;
    if(t==='('){a=sum();if(take()!==')')throw new InputError('Close each bracket.');}
    else if(t==='x')a=[zero(),one(),zero()];
    else if(t&&/^(\d|\.)/.test(t)){
      if(t.replace('.','').length>12)throw new InputError('Use numbers with at most 12 digits.','unsupported');
      const [n,f='']=t.split('.');a=poly(new Q(BigInt((n||'0')+f),10n**BigInt(f.length)));
    }else throw new InputError('Check the expression near '+(t||'the end')+'.');
    if(peek()==='^'){take();const k=take();if(!['0','1','2'].includes(k))throw new InputError('Only powers 0, 1 and 2 are supported.','unsupported');if(k==='0'&&(a[1].n||a[2].n))throw new InputError('Variable zero powers need explicit domain handling.','unsupported');if(k==='0'&&!a[0].n&&!a[1].n&&!a[2].n)throw new InputError('Zero to the zero power is undefined.');a=k==='0'?poly(one()):k==='2'?mul(a,a):a;}
    depth--;return a;
  }
  function unary(){if(peek()==='+'){take();return unary();}if(peek()==='-'){take();if(++depth>12)throw new InputError('Too many signs.','unsupported');const v=neg(unary());depth--;return v;}return atom();}
  function product(){
    let a=unary();
    while(peek()==='*'||peek()==='/'||peek()==='x'||peek()==='('){
      const op=(peek()==='x'||peek()==='(')?'*':take();const b=unary();
      if(op==='/'){
        if(b[1].n||b[2].n)throw new InputError('Variable denominators require a different answer checker.','unsupported');
        a=a.map(v=>v.div(b[0]));
      }else a=mul(a,b);
    }
    return a;
  }
  function sum(){let a=product();while(peek()==='+'||peek()==='-'){const op=take(),b=product();a=add(a,op==='-'?neg(b):b);}return a;}
  const result=sum();if(i!==tokens.length)throw new InputError('Check the expression near '+peek()+'.');return result;
}
function scalar(s){if(normalize(s).includes('x'))throw new InputError('Enter a numerical value, not a variable expression.','unsupported');const p=parse(s);if(p[1].n||p[2].n)throw new InputError('Enter a number, fraction or exact decimal.','unsupported');return p[0];}
function equivalent(a,b){const x=parse(a),y=parse(b);return x.every((q,i)=>q.eq(y[i]));}
function mark(contract,input){
  try{
    if(contract.type==='choice')return {status:input?input===contract.answer?'correct':'incorrect':'empty'};
    if(contract.type==='manual')return {status:String(input).trim()?'manual':'empty'};
    let text=normalize(input);
    if(contract.type==='number'){
      text=text.replace(/^x\s*=\s*/,'');if(contract.unit==='degree')text=text.replace(/°$/,'');
      if(contract.unit==='percent')text=text.replace(/%$/,'').trim();
      if(!scalar(text).eq(scalar(contract.answer)))return {status:'incorrect'};
      if(contract.form==='number-literal'&&!/^(?:[+-]?(?:\d+(?:\.\d*)?|\.\d+)|[+-]?\d+\s*\/\s*[+-]?\d+)$/.test(text.trim()))return {status:'wrong-form'};
      if(Number.isInteger(contract.decimalPlaces)){
        const literal=text.match(/^[+-]?(?:\d+)(?:\.(\d+))?$/);
        if(!literal||(literal[1]?.length||0)!==contract.decimalPlaces)return {status:'wrong-form'};
      }
      return {status:'correct'};
    }
    if(contract.type==='expression'){
      if(!equivalent(text,contract.answer))return {status:'incorrect'};
      if(contract.form==='expanded'&&/[()]/.test(text))return {status:'wrong-form'};
      return {status:'correct'};
    }
    if(contract.type==='set'){
      const parts=text.replace(/^\{|\}$/g,'').split(/[,;]/).map(v=>v.trim());
      if(parts.some(v=>!v))throw new InputError('List every solution, separated by commas.');
      if(parts.length>8)throw new InputError('Too many solutions.','unsupported');
      const values=parts.map(v=>scalar(v).toString());const expected=contract.answers.map(v=>scalar(v).toString());
      return {status:values.length===expected.length&&new Set(values).size===values.length&&expected.every(v=>values.includes(v))?'correct':'incorrect'};
    }
    return {status:'unsupported',message:'This answer contract is not supported.'};
  }catch(e){if(e instanceof InputError)return {status:e.code,message:e.message};throw e;}
}

// src/math/inequalities.mjs
// Standalone Unit 14 foundation. Not connected to learner tasks or legacy marking.
// Comparisons use exact real half-lines, never sampled points or decimal tolerance.

const INEQUALITY_CONTRACT_VERSION=1;
const INEQUALITY_LIMITS=Object.freeze({characters:160,tokens:80,depth:12,literalDigits:12});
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
function parseLinearInequality(input){
 const r=ineqParse(input).result;return r.kind==='ray'?{kind:r.kind,relation:r.relation,boundary:ineqCopy(r.boundary)}:{kind:r.kind};
}
function linearInequalitiesEquivalent(a,b){return ineqSame(parseLinearInequality(a),parseLinearInequality(b));}
function markInequality(contract,input,lang='en'){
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

// src/math/inequality-solving.mjs

const liSolvePair=(en,zh)=>({en,zh});
const liSolveReverse={'<':'>','<=':'>=','>':'<','>=':'<='};
const liSolveSymbol=s=>s.replace('<=','≤').replace('>=','≥');
const liSolveJSON=q=>({n:String(q.n),d:String(q.d)});
const inequalitySolvingFamilies=[
 ['LI05','Solve a linear inequality','解一元一次不等式'],
 ['LI06','Solve with brackets or terms on both sides','解含括號或兩邊均有未知數的不等式']
].map(([id,en,zh])=>({id,title:liSolvePair(en,zh),objective:'JS-14-3',contract:'linear-inequality',topic:'js-14',version:1,state:'implemented-author-draft',source:'EDB JS 2017; explanatory notes 2020, Unit 14 foundation; independent review pending'}));
function inequalitySolvingExposureKey(id,m){
 return id+':'+JSON.stringify({kind:m.kind,sign:Math.sign(Number(m.coefficient.n)),relation:m.relation,boundaryKind:m.boundary.n==='0'?'zero':m.boundary.d==='1'?'integer':'fraction'});
}
function generateInequalitySolving(id,seed,version=1){
 if(version!==1)throw Error('This inequality solving version is unavailable.');
 if(!inequalitySolvingFamilies.some(f=>f.id===id))throw Error('Unknown inequality solving family.');
 if(typeof seed!=='string'||seed.length>80)throw Error('Invalid seed.');
 let state=2166136261;for(const ch of id+':'+seed)state=Math.imul(state^ch.charCodeAt(0),16777619);
 const random=()=>{state+=0x6d2b79f5;let v=state;v=Math.imul(v^v>>>15,v|1);v^=v+Math.imul(v^v>>>7,v|61);return ((v^v>>>14)>>>0)/4294967296;};
 const int=(a,b)=>a+Math.floor(random()*(b-a+1)),nonzero=()=>int(1,4)*(int(0,1)?1:-1),rational=()=>new Q(nonzero(),int(1,2));
 const relation=['<','<=','>','>='][int(0,3)],boundary=new Q(int(-9,9),int(1,3)),a=rational(),b=new Q(int(-4,4),int(1,2));
 const kind=id==='LI05'?'simple':int(0,1)?'bracket':'both-sides';
 let c=new Q(0),d,coefficient=a,constant=b,expression;
 const term=(v,suffix='')=>`(${v})${suffix}`;
 if(kind==='bracket'){
  constant=a.mul(b);d=a.mul(boundary).add(constant);expression=`${term(a)}(x + ${term(b)}) ${liSolveSymbol(relation)} ${d}`;
 }else{
  if(kind==='both-sides'){c=a.add(rational());coefficient=a.add(c.neg());}
  d=coefficient.mul(boundary).add(b);expression=`${term(a,'x')} + ${term(b)} ${liSolveSymbol(relation)} ${kind==='both-sides'?term(c,'x')+' + ':''}${term(d)}`;
 }
 const solvedRelation=coefficient.n<0n?liSolveReverse[relation]:relation,answer=`x ${solvedRelation} ${boundary}`,difference=d.add(constant.neg());
 const model={kind,relation,a:liSolveJSON(a),b:liSolveJSON(b),c:liSolveJSON(c),d:liSolveJSON(d),coefficient:liSolveJSON(coefficient),constant:liSolveJSON(constant),boundary:liSolveJSON(boundary)};
 const included=solvedRelation.includes('='),left=solvedRelation.startsWith('<');
 const q={id,seed,version,objective:'JS-14-3',marks:4,lines:6,resourceState:'author-draft',manualReason:true,model,math:expression,answer,
  contract:{type:'linear-inequality',version:1,variable:'x',domain:'real',relation:solvedRelation,boundary:liSolveJSON(boundary),form:'solved'},
  prompt:liSolvePair('Solve for all real x. Isolate x, give the exact boundary, then draw the answer on a number line on paper and explain the sign.','求所有符合條件的實數 x。把 x 獨立放在一邊，寫出準確的臨界值，再在紙上用數線表示答案，並解釋不等號方向。'),
  hint:liSolvePair('Expand any brackets, collect x terms on one side and constants on the other. Check the sign before dividing.','先展開括號，把含 x 的項移到同一邊，常數移到另一邊；除之前先看除數的正負。'),
  solution:liSolvePair(`${kind==='bracket'?'Expand the bracket, then collect':'Collect'}: (${coefficient})x ${liSolveSymbol(relation)} ${difference}. Divide by ${coefficient}; ${coefficient.n<0n?'reverse':'retain'} the sign. ${liSolveSymbol(answer)}. Use a ${included?'filled':'open'} endpoint at ${boundary}, with the ray extending ${left?'left':'right'} without bound. A sample substitution checks only that value.`,`${kind==='bracket'?'展開括號後整理':'整理同類項'}：(${coefficient})x ${liSolveSymbol(relation)} ${difference}。兩邊同除 ${coefficient}，${coefficient.n<0n?'反轉':'保持'}不等號方向，得 ${liSolveSymbol(answer)}。在 ${boundary} 處畫${included?'實心':'空心'}端點，射線向${left?'左':'右'}方無限延伸。代入一個數，只能檢查該數是否符合條件。`),
  reasonRubric:liSolvePair('Manual review: check expansion/collection, the sign of the nonzero divisor, direction and endpoint inclusion. Review the separate paper sketch for an equal scale, exact labelled endpoint and unbounded arrow. Only the typed real inequality is checked automatically; keep the drawing separately.','人手評閱：檢查展開及整理、非零除數的正負、不等號方向及是否包括端點。另檢查紙上數線是否等距、準確標示端點並以箭頭表示無限延伸。系統只核對輸入的實數不等式；繪圖請另行保存。')};
 q.exposureKey=inequalitySolvingExposureKey(id,model);return q;
}

// src/math/inequality-contexts.mjs

const liContextPair=(en,zh)=>({en,zh});
const liContextJSON=q=>({n:String(q.n),d:String(q.d)});
const liContextSymbol=s=>s.replace('<=','≤').replace('>=','≥');
const liContextReverse={'<':'>','<=':'>=','>':'<','>=':'<='};
const liContextToggle={'<':'<=','<=':'<','>':'>=','>=':'>'};
function rationalFloor(value){const q=new Q(value.n,value.d),truncated=q.n/q.d;return q.n<0n&&q.n%q.d?truncated-1n:truncated;}
function rationalCeiling(value){const q=new Q(value.n,value.d);return -rationalFloor(q.neg());}
// A count is nonnegative and integral. A negative maximum means no feasible count.
function inequalityCountExtreme(boundary,relation){
 if(!['<','<=','>','>='].includes(relation))throw Error('Unsupported count relation.');
 const q=new Q(boundary.n,boundary.d),minimum=relation.startsWith('>');
 let count=relation==='<'?rationalCeiling(q)-1n:relation==='<='?rationalFloor(q):relation==='>'?rationalFloor(q)+1n:rationalCeiling(q);
 if(minimum&&count<0n)count=0n;
 return {kind:minimum?'minimum':'maximum',count:!minimum&&count<0n?null:String(count)};
}
const inequalityContextFamilies=[
 ['LI07','Translate a contextual limit into a model','把情境中的限制寫成不等式','choice'],
 ['LI08','Find a limiting feasible whole-number count','求符合限制的整數數量','number']
].map(([id,en,zh,contract])=>({id,title:liContextPair(en,zh),objective:'JS-14-4',contract,topic:'js-14',version:1,state:'implemented-author-draft',source:'EDB JS 2017; explanatory notes 2020, Unit 14 foundation; independent review pending'}));
function inequalityContextExposureKey(id,m){return id+':'+JSON.stringify({kind:m.kind,relation:m.relation,boundaryKind:m.boundary.d==='1'?'integer':'fraction',zeroCount:m.extreme.count==='0'});}
function liContextCompare(a,b,relation){const n=a.n*b.d-b.n*a.d;return relation==='<'?n<0n:relation==='<='?n<=0n:relation==='>'?n>0n:n>=0n;}
function generateInequalityContext(id,seed,version=1){
 if(version!==1)throw Error('This inequality context version is unavailable.');
 if(!inequalityContextFamilies.some(f=>f.id===id))throw Error('Unknown inequality context family.');
 if(typeof seed!=='string'||seed.length>80)throw Error('Invalid seed.');
 let state=2166136261;for(const ch of id+':'+seed)state=Math.imul(state^ch.charCodeAt(0),16777619);
 const random=()=>{state+=0x6d2b79f5;let v=state;v=Math.imul(v^v>>>15,v|1);v^=v+Math.imul(v^v>>>7,v|61);return((v^v>>>14)>>>0)/4294967296;};
 const int=(a,b)=>a+Math.floor(random()*(b-a+1)),kind=['budget','target','remaining'][int(0,2)],inclusive=!!int(0,1);
 const rate=kind==='budget'?new Q(int(1,8),int(1,2)):new Q(2*int(1,4)),base=kind==='remaining'?rate.mul(new Q(12)).add(new Q(8)):new Q(int(1,12));
 let boundary=new Q(int(0,10)*2+int(0,1),2);
 if(kind!=='target'&&!inclusive&&!boundary.n)boundary=new Q(1,2);
 if(kind==='target'&&int(0,4)===0)boundary=new Q(-1).div(rate); // Existing stock already exceeds the target by one card.
 const coefficient=kind==='remaining'?rate.neg():rate,limit=base.add(coefficient.mul(boundary));
 const relation=kind==='budget'?(inclusive?'<=':'<'):(inclusive?'>=':'>'),solvedRelation=coefficient.n<0n?liContextReverse[relation]:relation,extreme=inequalityCountExtreme(boundary,solvedRelation);
 if(extreme.count===null)throw Error('Generated context has no feasible count.');
 const count=BigInt(extreme.count),neighbor=extreme.kind==='maximum'?count+1n:count-1n;
 const total=n=>base.add(coefficient.mul(new Q(n))),valid=n=>n>=0n&&liContextCompare(total(n),limit,relation);
 if(!valid(count)||valid(neighbor))throw Error('Generated count is not limiting.');
 const model={kind,relation,solvedRelation,base:liContextJSON(base),rate:liContextJSON(rate),coefficient:liContextJSON(coefficient),limit:liContextJSON(limit),boundary:liContextJSON(boundary),extreme,neighbor:String(neighbor),total:liContextJSON(total(count)),neighborTotal:liContextJSON(total(neighbor))};
 const amount=kind==='budget'?liContextPair('HK dollars','港元'):liContextPair('cards','張卡片'),countUnit=kind==='target'?liContextPair('packs','包'):liContextPair('items','件');
 const phrase=kind==='budget'?(inclusive?liContextPair('at most','最多'):liContextPair('strictly less than','少於')):(inclusive?liContextPair('at least','至少'):liContextPair('strictly more than','多於'));
 const story=kind==='budget'?liContextPair(`A fictional activity charges a fixed HK$${base} plus HK$${rate} per item. Total spending must be ${phrase.en} HK$${limit}. Let n be the nonnegative whole number of items bought.`,`某虛構活動收固定費 HK$${base}，每件另收 HK$${rate}。總支出須${phrase.zh} HK$${limit}。設 n 為購買件數，且 n 為非負整數。`):kind==='target'?liContextPair(`A fictional classroom already has ${base} cards. Each new pack adds ${rate} cards. The final total must be ${phrase.en} ${limit} cards. Let n be the nonnegative whole number of new packs.`,`某虛構課室已有 ${base} 張卡片，每包新卡增加 ${rate} 張。最後總數須${phrase.zh} ${limit} 張。設 n 為新增包數，且 n 為非負整數。`):liContextPair(`A fictional store has ${base} cards. Each item uses ${rate} cards. After making the items, the remaining stock must be ${phrase.en} ${limit} cards. Let n be the nonnegative whole number of items made.`,`某虛構小店有 ${base} 張卡片，每製作一件物品需用 ${rate} 張。製作後餘下的卡片須${phrase.zh} ${limit} 張。設 n 為製作件數，且 n 為非負整數。`);
 const expression=(r=relation,a=rate)=>`${base} ${kind==='remaining'?'−':'+'} (${a})n ${liContextSymbol(r)} ${limit}`,equation=expression();
 const q={id,seed,version,objective:'JS-14-4',marks:id==='LI07'?3:4,lines:6,resourceState:'author-draft',manualReason:true,model,
  math:id==='LI07'?'n':equation,
  prompt:liContextPair(story.en+' '+(id==='LI07'?'Choose the direct translation of the stated limit, before solving or simplifying for whole-number counts. Explain the quantity, unit and sign.':`What is the ${extreme.kind==='maximum'?'greatest feasible':'least sufficient'} number of ${countUnit.en}? Check that count and the adjacent count.`),story.zh+(id==='LI07'?'在解題或按整數條件化簡之前，選出直接對應文字限制的模型，並說明數量、單位及不等號。':`求${extreme.kind==='maximum'?'最多可行':'最少足夠'}的${countUnit.zh==='包'?'包數':'件數'}，並檢查該數量及相鄰數量。`)),
  hint:liContextPair('Define n and its unit first. Track the fixed amount, change per count, strict/inclusive limit and nonnegative whole-number domain. Use exact floor/ceiling logic, not nearest rounding.','先定義 n 及單位，再辨認原有數量、每單位的變化、是否容許等於限制，以及非負整數條件。須按準確界限取整，不能四捨五入。'),
  reasonRubric:liContextPair('Manual review: justify the unknown, units, fixed/per-count quantities, sign and inclusion. For a limiting count, verify it in the original model and reject the adjacent count by the original constraint or the stated nonnegative domain. Correct selection/count credit does not certify the modelling explanation.','人手評閱：說明未知數、單位、原有數量、每單位變化、不等號及是否容許相等。求極限數量時，須代入原模型驗證，並指出相鄰數量違反原限制或非負條件。選項或數量正確，不代表建模理由已獲核實。')};
 const neighborExplanation=neighbor<0n?liContextPair('The adjacent count −1 is outside the stated nonnegative domain.','相鄰數量 −1 不符合題目所定的非負條件。'):liContextPair(`At ${neighbor}, the total/remaining amount is ${total(neighbor)} ${amount.en}, which fails the original limit.`,`數量為 ${neighbor} 時，總量／餘額為 ${total(neighbor)} ${amount.zh}，不符合原限制。`);
 q.solution=liContextPair(`Direct model: ${equation}, with n a nonnegative whole count. The real boundary condition is n ${liContextSymbol(solvedRelation)} ${boundary}. The ${extreme.kind} feasible count is ${count}. At ${count}, the total/remaining amount is ${total(count)} ${amount.en} and the original condition holds. ${neighborExplanation.en} A fractional boundary does not permit a fractional item/pack.`,`直接模型：${equation}，n 為非負整數。實數的臨界條件是 n ${liContextSymbol(solvedRelation)} ${boundary}；符合情境的${extreme.kind==='maximum'?'最大':'最小'}整數數量是 ${count}。數量為 ${count} 時，總量／餘額為 ${total(count)} ${amount.zh}，符合原條件。${neighborExplanation.zh}臨界值是分數，也不代表可以購買或製作分數件／包。`);
 if(id==='LI07'){
  q.answer='model';q.contract={type:'choice',answer:'model'};
  q.options=[['model',equation],['direction',expression(liContextReverse[relation])],['inclusion',expression(liContextToggle[relation])],['rate',expression(relation,rate.add(new Q(1)))]].map(([id,text])=>({id,label:liContextPair(text,text)}));
  for(let i=q.options.length-1;i>0;i--){const j=int(0,i);[q.options[i],q.options[j]]=[q.options[j],q.options[i]];}
 }else{q.answer=String(count);q.contract={type:'number',answer:q.answer,form:'number-literal'};q.answerUnit=countUnit;}
 q.exposureKey=inequalityContextExposureKey(id,model);return q;
}

// src/math/inequality-concepts.mjs

const liPair=(en,zh)=>({en,zh});
const liRelations=[['lt','<'],['le','≤'],['gt','>'],['ge','≥']];
const liReverse={lt:'gt',le:'ge',gt:'lt',ge:'le'};
const liSymbol=id=>liRelations.find(r=>r[0]===id)[1];
const liJSON=q=>({n:String(q.n),d:String(q.d)});
const inequalityConceptFamilies=[
 ['LI01','Translate an inequality phrase','把文字條件寫成不等式','JS-14-1'],
 ['LI02','Read an inequality on a number line','在數線上表示不等式','JS-14-1'],
 ['LI03','Check an allowed value','判斷某個數是否符合條件','JS-14-1'],
 ['LI04','Reason about order-preserving steps','判斷運算對大小關係的影響','JS-14-2']
].map(([id,en,zh,objective])=>({id,title:liPair(en,zh),objective,contract:'choice',topic:'js-14',version:1,state:'implemented-author-draft',source:'EDB JS 2017; explanatory notes 2020, Unit 14 foundation; independent review pending'}));
function liRandom(seed){let s=2166136261;for(const c of seed)s=Math.imul(s^c.charCodeAt(0),16777619);return()=>{s+=0x6d2b79f5;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function inequalityConceptExposureKey(id,m){
 const semantic=id==='LI01'?{relation:m.relation,phrase:m.phrase}:id==='LI02'?{relation:m.relation,boundaryKind:m.boundary.n==='0'?'zero':m.boundary.d==='1'?'integer':'fraction'}:id==='LI03'?{relation:m.relation,category:m.category}:{kind:m.kind,relation:m.relation,sign:m.k===undefined?undefined:Math.sign(m.k)};
 return id+':'+JSON.stringify(semantic);
}
function generateInequalityConcept(id,seed,version=1){
 if(version!==1)throw Error('This inequality concept version is unavailable.');
 if(typeof seed!=='string'||seed.length>80)throw Error('Invalid seed.');
 const f=inequalityConceptFamilies.find(f=>f.id===id);if(!f)throw Error('Unknown inequality concept family.');
 const rnd=liRandom(id+':'+seed),int=(a,b)=>Math.floor(rnd()*(b-a+1))+a,pick=a=>a[int(0,a.length-1)],shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=int(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;};
 const relation=pick(liRelations)[0],symbol=liSymbol(relation),b=new Q(int(-12,12),int(1,4)),bs=b.toString();
 const q={id,seed,version,objective:f.objective,marks:3,lines:4,resourceState:'author-draft',manualReason:true};
 q.model={relation,boundary:liJSON(b)};
 if(id==='LI01'){
  const phrases={lt:[liPair('less than','小於')],le:[liPair('at most','至多'),liPair('not more than','不多於')],gt:[liPair('greater than','大於')],ge:[liPair('at least','至少'),liPair('not less than','不少於')]};
  const phrase=int(0,phrases[relation].length-1),p=phrases[relation][phrase];q.model.phrase=phrase;q.math='x';q.answer=relation;
  q.prompt=liPair(`The real number x is ${p.en} ${bs}. Choose the matching inequality and explain whether the boundary is allowed.`,`實數 x ${p.zh} ${bs}。選出相應的不等式，並說明是否包括臨界值。`);
  q.options=shuffle(liRelations.map(([id,s])=>({id,label:liPair(`x ${s} ${bs}`,`x ${s} ${bs}`)})));
  q.hint=liPair('Separate the direction of the comparison from whether equality is allowed.','先判斷大小方向，再判斷是否容許相等。');
  q.solution=liPair(`x ${symbol} ${bs}. ${['le','ge'].includes(relation)?'Equality is allowed: the boundary itself satisfies the condition.':'Equality is excluded: the boundary itself does not satisfy the condition.'}`,`x ${symbol} ${bs}。${['le','ge'].includes(relation)?'容許相等，因此臨界值符合條件。':'不容許相等，因此臨界值不符合條件。'}`);
 }else if(id==='LI02'){
  q.math=`x ${symbol} ${bs}`;q.answer=relation;
  q.prompt=liPair('Here x may be any real number. Choose the number line showing all allowed values. Explain the endpoint and the direction of the ray.','x 可以是任何實數。選出表示所有符合條件的數的數線，並解釋端點及射線的方向。');
  q.options=shuffle(liRelations.map(([id,s])=>{const left=['lt','le'].includes(id),closed=['le','ge'].includes(id);return {id,label:liPair(`At ${bs}: ${closed?'filled':'open'} endpoint; ray extends ${left?'left':'right'} without bound.`,`在 ${bs} 處用${closed?'實心':'空心'}端點；射線向${left?'左':'右'}方無限延伸。`),diagram:{type:'inequality-line',boundary:liJSON(b),relation:s}};}));
  q.hint=liPair('A filled endpoint includes equality. Greater values lie to the right. The arrow continues beyond the displayed window.','實心端點表示包括相等的情況。較大的數在右方；箭頭表示超出圖中範圍後仍繼續延伸。');
  q.solution=liPair(`Use a ${['le','ge'].includes(relation)?'filled':'open'} endpoint at ${bs} and a ray to the ${['lt','le'].includes(relation)?'left':'right'}. Every real number on that ray is allowed, including numbers between the labelled ticks.`,`在 ${bs} 處畫${['le','ge'].includes(relation)?'實心':'空心'}端點，射線向${['lt','le'].includes(relation)?'左':'右'}方延伸。射線上的每個實數都符合條件，也包括刻度之間的數。`);
 }else if(id==='LI03'){
  const category=pick(['endpoint','inside','outside']),delta=new Q(1,int(1,4)),left=['lt','le'].includes(relation),candidate=category==='endpoint'?b:b.add((category==='inside')===left?delta.neg():delta);
  const cmp=candidate.n*b.d-b.n*candidate.d,allowed=relation==='lt'?cmp<0n:relation==='le'?cmp<=0n:relation==='gt'?cmp>0n:cmp>=0n;
  Object.assign(q.model,{category,candidate:liJSON(candidate)});q.math=`x ${symbol} ${bs}`;q.answer=allowed?'yes':'no';
  q.prompt=liPair(`Does x = ${candidate} satisfy this inequality over the real numbers? Give an exact comparison.`,`在實數範圍內，x = ${candidate} 是否符合這個不等式？用準確的大小比較說明。`);
  q.options=shuffle([{id:'yes',label:liPair('Yes','是')},{id:'no',label:liPair('No','否')}]);
  q.hint=liPair('Substitute the candidate and compare exact fractions. Check equality separately if the candidate is the boundary.','代入這個數，準確比較分數的大小。若代入的是臨界值，要留意是否容許相等。');
  q.solution=liPair(`${candidate} is ${cmp<0n?'less than':cmp>0n?'greater than':'equal to'} ${bs}, so the displayed condition is ${allowed?'true':'false'}. This checks one value; it does not list every allowed value.`,`${candidate} ${cmp<0n?'小於':cmp>0n?'大於':'等於'} ${bs}，因此所示條件${allowed?'成立':'不成立'}。這只檢查了一個數，並沒有列出所有符合條件的數。`);
 }else{
  const kind=pick(['add','subtract','multiply','divide','swap','chain','unknown','zero-product','zero-divisor']);q.model.kind=kind;q.math=`a ${symbol} b`;
  let lhs='a',rhs='b',answer=relation,operation,explanation;
  if(kind==='add'||kind==='subtract'){
   const k=int(1,6);q.model.k=k;const sign=kind==='add'?'+':'−';lhs=`a ${sign} ${k}`;rhs=`b ${sign} ${k}`;
   operation=liPair(`${kind==='add'?'Add':'Subtract'} ${k} ${kind==='add'?'to':'from'} both sides.`,`兩邊同時${kind==='add'?'加上':'減去'} ${k}。`);
   explanation=liPair('Adding or subtracting the same number translates both positions equally, so the order and inclusion of equality are unchanged.','兩邊同加或同減一個數，相當於在數線上平移相同距離；大小方向及是否容許相等均不變。');
  }else if(kind==='multiply'||kind==='divide'){
   const k=pick([-4,-3,-2,-1,1,2,3,4]);q.model.k=k;lhs=kind==='multiply'?`(${k})a`:`a/(${k})`;rhs=kind==='multiply'?`(${k})b`:`b/(${k})`;answer=k<0?liReverse[relation]:relation;
   operation=liPair(`${kind==='multiply'?'Multiply':'Divide'} both sides by ${k}.`,`兩邊同時${kind==='multiply'?'乘以':'除以'} ${k}。`);
   explanation=liPair(`The common factor/divisor is ${k<0?'negative, so reverse':'positive, so retain'} the direction. Equality remains ${['le','ge'].includes(relation)?'allowed':'excluded'}.`,`共同的乘數／除數是${k<0?'負數，因此要反轉':'正數，因此保持'}不等號方向；${['le','ge'].includes(relation)?'仍容許相等。':'仍不容許相等。'}`);
  }else if(kind==='swap'){
   lhs='b';rhs='a';answer=liReverse[relation];operation=liPair('Write b on the left and a on the right.','改寫成 b 在左、a 在右。');explanation=liPair('The same comparison read in the opposite order uses the reversed sign. No multiplication is involved.','把同一個大小關係由另一方向讀出，要反轉不等號；這一步沒有做乘法。');
  }else if(kind==='chain'){
   q.math=`a ${symbol} b, b ${symbol} c`;lhs='a';rhs='c';operation=liPair('Combine these two comparisons.','根據這兩個大小關係判斷 a 與 c 的關係。');explanation=liPair('Following the two comparisons in the same direction gives this comparison between a and c. Equality is possible only when the premises allow it.','沿同一大小方向連接兩個比較，便得到 a 與 c 的關係。只有原來條件容許相等時，才可能出現相等。');
  }else if(kind==='unknown'){
   answer='unknown';operation=liPair('Multiply both sides by an arbitrary real k whose sign is unknown. What can you conclude about ka and kb without extra information?','兩邊同乘一個正負未明的任意實數 k。在沒有其他資料時，能怎樣判斷 ka 與 kb 的大小關係？');
   q.options=[{id:'same',label:liPair('Always keep the same inequality sign','必定保持原來的不等號')},{id:'reverse',label:liPair('Always reverse the inequality sign','必定反轉不等號')},{id:'unknown',label:liPair('The sign of k is needed; k = 0 also gives equality','需要知道 k 的正負；k = 0 時兩邊相等')}];
   explanation=liPair('For k = 1 the original direction remains; for k = −1 it reverses; for k = 0 both products are zero. Hence no single one of the four inequality signs is an equivalent condition for every k.','k = 1 時保留原方向；k = −1 時反轉方向；k = 0 時兩邊乘積都是零。因此，不能選定一個不等號，對所有 k 都表示等價的條件。');
  }else if(kind==='zero-product'){
   answer='equal';operation=liPair('Multiply both sides by zero. What happens to the comparison information?','兩邊同乘零，原來的大小關係資料會怎樣？');q.options=[{id:'equal',label:liPair('Both sides become 0; the original order cannot be recovered','兩邊都變成 0，無法據此還原原來的大小關係')},{id:'reverse',label:liPair('Zero reverses the original order','零會反轉原來的大小關係')},{id:'undefined',label:liPair('Multiplication by zero is undefined','乘以零沒有定義')}];
   explanation=liPair('Both products equal zero. Multiplication by zero is defined, but it erases order information and is not a reversible equivalence step.','兩邊的乘積均為零。乘以零有定義，卻會失去原來的大小關係資料，不能用作可逆的等價步驟。');
  }else{
   answer='undefined';operation=liPair('Can you divide both sides by zero?','可以把兩邊同除以零嗎？');q.options=[{id:'same',label:liPair('Yes, keep the sign','可以，保留不等號')},{id:'reverse',label:liPair('Yes, reverse the sign','可以，反轉不等號')},{id:'undefined',label:liPair('No; division by zero is undefined','不可以，除以零沒有定義')}];explanation=liPair('Division by zero is undefined, so it cannot produce a valid equivalent comparison.','除以零沒有定義，因此不能得到有效的等價大小關係。');
  }
  q.answer=answer;q.prompt=liPair(`${operation.en} Choose the equivalent comparison, or the stated limitation. Explain your choice.`,`${operation.zh} 選出等價的大小關係或正確的限制，並解釋。`);
  if(kind==='chain')q.prompt=liPair('From these two premises, choose the strongest comparison guaranteed between a and c. Explain why equality is or is not possible.','根據這兩個條件，選出 a 與 c 之間必定成立、且最明確的大小關係，並解釋是否可能相等。');
  if(!q.options)q.options=liRelations.map(([id,s])=>({id,label:liPair(`${lhs} ${s} ${rhs}`,`${lhs} ${s} ${rhs}`)}));q.options=shuffle(q.options);
  q.hint=liPair('Identify the operation and the sign of any multiplier or divisor before deciding the inequality sign.','先辨認運算及乘數或除數的正負，再決定不等號方向。');
  const chosen=q.options.find(o=>o.id===answer);q.solution=liPair(`${chosen.label.en}. ${explanation.en}`,`${chosen.label.zh}。${explanation.zh}`);
 }
 q.reasonRubric=liPair('Review the explanation manually: identify the comparison, boundary inclusion or operation sign, and justify the chosen direction. A correct selection alone does not verify the reasoning.','理由須由人手評閱：辨認大小關係、是否包括臨界值或運算所涉的正負，並說明方向的依據。選對答案並不代表理由已獲驗證。');
 q.contract={type:'choice',answer:q.answer};q.exposureKey=inequalityConceptExposureKey(id,q.model);return q;
}

// src/math/quadratic-surds.mjs
// Opt-in exact quadratic surds. No decimal tolerance and no learner-code execution.
// Connected through the opt-in shared marker; historical exact contracts remain separate.

const SURD_CONTRACT_VERSION=1;
const surdLimits=Object.freeze({characters:160,tokens:80,depth:12,terms:8,radicand:1000000,rootComponent:10000});
const surdMessages={
 empty:['Enter an answer.','請輸入答案。'],
 syntax:['Check the numbers, operators and brackets. Use sqrt(2) for a square root.','請檢查數字、運算符號及括號。平方根可輸入為 sqrt(2)。'],
 syntaxScope:['Use numbers, +, -, *, /, brackets and sqrt(...). Variables, powers and nested roots are not supported here.','請使用數字、+、-、*、/、括號及 sqrt(...)。這裏不支援變數、乘方或巢狀根式。'],
 size:['This expression exceeds the supported exact-arithmetic limits.','這個算式超出了精確運算的支援範圍。'],
 negativeRoot:['A real square root needs a nonnegative radicand.','在實數範圍內，被開方數不能是負數。'],
 zeroDivisor:['Division by zero is undefined.','除數不能是零。'],
 divisorScope:['Use a nonzero single-term divisor; binomial denominators are outside this checker.','除數須為非零的單項式；這個檢查器不處理二項式分母。'],
 contract:['This exact-surd question needs a supported contract and version.','這道精確根式題的答案設定或版本不受支援。'],
 form:['The value is correct. Simplify the surds, collect like terms and use reduced coefficients with rational denominators.','數值正確。請化簡根式、合併同類根式，並把係數約至最簡及使用有理數分母。']
};
class SurdInputError extends InputError {
 constructor(key,code='unsupported'){super(surdMessages[key][0],code);this.key=key;}
}
function surdFail(key,code){throw new SurdInputError(key,code);}
function surdGcd(a,b){while(b)[a,b]=[b,a%b];return a;}
function surdSquareParts(n){
 if(!Number.isSafeInteger(n)||n<1||n>surdLimits.radicand)surdFail('size');
 let outside=1,inside=1;
 for(let p=2;p*p<=n;p++){
  let exponent=0;while(n%p===0){n/=p;exponent++;}
  outside*=p**Math.floor(exponent/2);if(exponent%2)inside*=p;
 }
 if(n>1)inside*=n;
 return {outside,inside};
}
function surdProductParts(a,b){
 // a and b are already squarefree, so their gcd is exactly the extracted factor.
 const outside=surdGcd(a,b),inside=(a/outside)*(b/outside);
 if(inside>surdLimits.radicand)surdFail('size');
 return {outside,inside};
}
function surdCopyQ(q){if(!(q instanceof Q))surdFail('size');return new Q(q.n,q.d);}
function surdCanonicalInteger(text,signed=false){
 if(typeof text!=='string')return false;
 const magnitude=signed&&text.startsWith('-')?text.slice(1):text;
 return (/^[1-9]\d{0,59}$/.test(magnitude)||magnitude==='1'+'0'.repeat(60))&&(signed||!text.startsWith('-'));
}

class QuadraticSurd {
 #terms;
 constructor(entries=[]){
  if(!Array.isArray(entries)||entries.length>64)surdFail('size');
  const terms=new Map();
  for(const entry of entries){
   if(!Array.isArray(entry)||entry.length!==2)surdFail('size');
   const [d,coefficient]=entry,{outside,inside}=surdSquareParts(d);
   const c=surdCopyQ(coefficient).mul(new Q(outside)).add(terms.get(inside)||new Q(0));
   if(c.n)terms.set(inside,c);else terms.delete(inside);
  }
  if(terms.size>surdLimits.terms)surdFail('size');
  this.#terms=new Map([...terms].sort(([a],[b])=>a-b));
 }
 static rational(q){return new QuadraticSurd([[1,surdCopyQ(q)]]);}
 static root(q){
  q=surdCopyQ(q);
  if(q.n<0n)surdFail('negativeRoot','invalid');
  if(q.n>BigInt(surdLimits.rootComponent)||q.d>BigInt(surdLimits.rootComponent)||q.n*q.d>BigInt(surdLimits.radicand))surdFail('size');
  if(!q.n)return new QuadraticSurd();
  const {outside,inside}=surdSquareParts(Number(q.n*q.d));
  return new QuadraticSurd([[inside,new Q(BigInt(outside),q.d)]]);
 }
 entries(){return [...this.#terms].map(([d,c])=>[d,surdCopyQ(c)]);}
 rationalValue(){if(!this.#terms.size)return new Q(0);return this.#terms.size===1&&this.#terms.has(1)?surdCopyQ(this.#terms.get(1)):null;}
 add(other){return new QuadraticSurd([...this.entries(),...other.entries()]);}
 neg(){return new QuadraticSurd(this.entries().map(([d,c])=>[d,c.neg()]));}
 mul(other){
  const entries=[];
  for(const [d,c] of this.#terms)for(const [e,k] of other.#terms){
   const {outside,inside}=surdProductParts(d,e);entries.push([inside,c.mul(k).mul(new Q(outside))]);
  }
  return new QuadraticSurd(entries);
 }
 div(other){
  if(!other.#terms.size)surdFail('zeroDivisor','invalid');
  if(other.#terms.size!==1)surdFail('divisorScope');
  const [[e,k]]=other.#terms;
  const entries=[];
  for(const [d,c] of this.#terms){
   const {outside,inside}=surdProductParts(d,e);
   entries.push([inside,c.mul(new Q(outside)).div(k.mul(new Q(e)))]);
  }
  return new QuadraticSurd(entries);
 }
 eq(other){return this.#terms.size===other.#terms.size&&[...this.#terms].every(([d,c])=>other.#terms.has(d)&&c.eq(other.#terms.get(d)));}
 toJSON(){return [...this.#terms].map(([radicand,c])=>({radicand,n:String(c.n),d:String(c.d)}));}
 static fromJSON(data){
  if(!Array.isArray(data)||data.length>surdLimits.terms)surdFail('contract');
  let previous=0;const entries=[];
  for(const term of data){
   if(!term||Object.keys(term).sort().join(',')!=='d,n,radicand'||!Number.isSafeInteger(term.radicand)||term.radicand<=previous||term.radicand>surdLimits.radicand||!surdCanonicalInteger(term.n,true)||!surdCanonicalInteger(term.d))surdFail('contract');
   if(surdSquareParts(term.radicand).outside!==1)surdFail('contract');
   const c=new Q(term.n,term.d);if(String(c.n)!==term.n||String(c.d)!==term.d)surdFail('contract');
   entries.push([term.radicand,c]);previous=term.radicand;
  }
  return new QuadraticSurd(entries);
 }
}

function surdLiteral(text){
 if(text.replace('.','').length>12)surdFail('size');
 const [whole,fraction='']=text.split('.');return new Q(BigInt((whole||'0')+fraction),10n**BigInt(fraction.length));
}
function surdParseTree(input){
 const raw=String(input);if(raw.length>surdLimits.characters)surdFail('size');
 if(scriptNotation.test(raw))surdFail('syntaxScope');
 const text=raw.normalize('NFKC').replace(/[−–﹣]/g,'-').replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/√/g,'sqrt').trim();
 if(!text)surdFail('empty','empty');
 if(text.length>surdLimits.characters)surdFail('size');
 const tokens=text.match(/sqrt|(?:\d+(?:\.\d*)?|\.\d+)|[+*/()\-]|\S/g)||[];
 if(tokens.length>surdLimits.tokens)surdFail('size');
 for(const token of tokens)if(!/^(?:sqrt|\d+(?:\.\d*)?|\.\d+|[+*/()\-])$/.test(token))surdFail('syntaxScope');
 let position=0,depth=0,inRoot=false;
 const peek=()=>tokens[position],take=()=>tokens[position++];
 function guarded(make){if(++depth>surdLimits.depth)surdFail('size');const node=make();depth--;return node;}
 function atom(){
  const token=take();
  if(token==='(')return guarded(()=>{const child=sum();if(take()!==')')surdFail('syntax','invalid');return {kind:'group',child,value:child.value};});
  if(token==='sqrt'){
   if(inRoot)surdFail('syntaxScope');
   if(take()!=='(')surdFail('syntax','invalid');
   return guarded(()=>{
    inRoot=true;const child=sum();inRoot=false;
    if(take()!==')')surdFail('syntax','invalid');
    const rational=child.value.rationalValue();if(rational===null)surdFail('syntaxScope');
    return {kind:'root',child,value:QuadraticSurd.root(rational)};
   });
  }
  if(token&&/^(?:\d|\.)/.test(token)){const q=surdLiteral(token);return {kind:'literal',q,value:QuadraticSurd.rational(q)};}
  surdFail('syntax','invalid');
 }
 function unary(){
  if(peek()==='+'||peek()==='-')return guarded(()=>{const sign=take(),child=unary();return {kind:'unary',sign,child,value:sign==='-'?child.value.neg():child.value};});
  return atom();
 }
 function product(){
  let left=unary();
  while(peek()==='*'||peek()==='/'||implicitProduct()){
   const op=peek()==='*'||peek()==='/'?take():'*',right=unary();
   left={kind:'binary',op,left,right,value:op==='*'?left.value.mul(right.value):left.value.div(right.value)};
  }
  return left;
 }
 function implicitProduct(){return peek()==='('||peek()==='sqrt';}
 function sum(){
  let left=product();
  while(peek()==='+'||peek()==='-'){
   const op=take(),right=product();left={kind:'binary',op,left,right,value:left.value.add(op==='-'?right.value.neg():right.value)};
  }
  return left;
 }
 const tree=sum();if(position!==tokens.length)surdFail('syntax','invalid');return tree;
}
function surdUnwrap(node){while(node.kind==='group')node=node.child;return node;}
function surdRationalAtom(node){
 node=surdUnwrap(node);
 if(node.kind==='literal')return node.q;
 if(node.kind==='unary'){const q=surdRationalAtom(node.child);return q&&(node.sign==='-'?q.neg():q);}
 if(node.kind==='binary'&&node.op==='/'){
  const a=surdUnwrap(node.left),b=surdUnwrap(node.right),n=surdRationalAtom(a),d=surdRationalAtom(b);
  if(!n||!d||n.d!==1n||d.d!==1n||d.n<=1n||a.kind==='binary'||b.kind==='binary')return null;
  const q=n.div(d);return q.n===n.n&&q.d===d.n?q:null;
 }
 return null;
}
function surdSimpleTerm(node){
 node=surdUnwrap(node);
 if(node.kind==='unary'){const term=surdSimpleTerm(node.child);return term&&{d:term.d,c:node.sign==='-'?term.c.neg():term.c};}
 const rational=surdRationalAtom(node);if(rational)return {d:1,c:rational};
 if(node.kind==='root'){
  const child=surdUnwrap(node.child);
  if(child.kind!=='literal'||child.q.d!==1n||child.q.n<=1n)return null;
  const d=Number(child.q.n);return surdSquareParts(d).outside===1?{d,c:new Q(1)}:null;
 }
 if(node.kind==='binary'&&node.op==='*'){
  const a=surdRationalAtom(node.left),b=surdRationalAtom(node.right);
  const radical=a?surdSimpleTerm(node.right):b?surdSimpleTerm(node.left):null;
  if(!radical||radical.d===1||!radical.c.eq(new Q(1)))return null;
  return {d:radical.d,c:a||b};
 }
 if(node.kind==='binary'&&node.op==='/'){
  const term=surdSimpleTerm(node.left),denominator=surdUnwrap(node.right);
  if(!term||term.d===1||term.c.d!==1n||denominator.kind!=='literal'||denominator.q.d!==1n||denominator.q.n<=1n)return null;
  const c=term.c.div(denominator.q);return c.n===term.c.n&&c.d===denominator.q.n?{d:term.d,c}:null;
 }
 return null;
}
function surdTreeIsSimplest(tree){
 const terms=[];
 function visit(node,sign=1){
  node=surdUnwrap(node);
  if(node.kind==='unary')return visit(node.child,node.sign==='-'?-sign:sign);
  if(node.kind==='binary'&&(node.op==='+'||node.op==='-'))return visit(node.left,sign)&&visit(node.right,node.op==='-'?-sign:sign);
  const term=surdSimpleTerm(node);if(!term)return false;
  terms.push({d:term.d,c:sign===-1?term.c.neg():term.c});return true;
 }
 if(!visit(tree))return false;
 if(terms.length===1&&!terms[0].c.n)return terms[0].d===1;
 const seen=new Set();return terms.every(({d,c})=>{if(!c.n||seen.has(d))return false;seen.add(d);return true;});
}
function parseSurd(input){return surdParseTree(input).value;}
function surdsEquivalent(a,b){return parseSurd(a).eq(parseSurd(b));}
function markSurd(contract,input,lang='en'){
 const language=lang==='zh'?1:0;
 const resultError=e=>({status:e instanceof InputError?e.code:'unsupported',message:surdMessages[e.key||'size'][language]});
 let expected;
 try{
  if(!contract||contract.type!=='quadratic-surd'||contract.version!==SURD_CONTRACT_VERSION||typeof contract.answer!=='string'||(contract.form!==undefined&&contract.form!=='simplest'))surdFail('contract');
  expected=parseSurd(contract.answer);
  if(contract.canonical!==undefined&&!QuadraticSurd.fromJSON(contract.canonical).eq(expected))surdFail('contract');
 }catch{return {status:'unsupported',message:surdMessages.contract[language]};}
 try{
  const tree=surdParseTree(input);
  if(!tree.value.eq(expected))return {status:'incorrect'};
  if(contract.form==='simplest'&&!surdTreeIsSimplest(tree))return {status:'wrong-form',message:surdMessages.form[language]};
  return {status:'correct'};
 }catch(e){if(!(e instanceof InputError))throw e;return resultError(e);}
}

// src/math/integer-powers.mjs
// Standalone exact Unit 10 helper; legacy number/polynomial parsing is unchanged.

const INTEGER_POWER_LIMITS=Object.freeze({exponent:24,magnitudeDigits:60});
const powerMagnitude=10n**60n;
function powerError(message,code='unsupported'){throw new InputError(message,code);}
function powerProduct(a,b){
 const x=a<0n?-a:a,y=b<0n?-b:b;
 if(y&&x>powerMagnitude/y)powerError('The power exceeds the supported exact-arithmetic limits.');
 return a*b;
}
function integerPower(value,exponent){
 if(!(value instanceof Q)||!Number.isInteger(exponent)||Math.abs(exponent)>INTEGER_POWER_LIMITS.exponent)powerError('Use an exact rational base and an integer exponent from -24 to 24.');
 // Revalidate mutable Q fields at this public boundary.
 if(typeof value.n!=='bigint'||typeof value.d!=='bigint'||value.d<=0n)powerError('Use a valid exact rational base.');
 const base=new Q(value.n,value.d);
 if(!base.n&&exponent===0)powerError('Zero to the zero power is undefined.','invalid');
 if(!base.n&&exponent<0)powerError('Zero to a negative power is undefined.','invalid');
 let numerator=1n,denominator=1n;
 const n=exponent<0?base.d:base.n,d=exponent<0?base.n:base.d;
 for(let i=0;i<Math.abs(exponent);i++){
  numerator=powerProduct(numerator,n);denominator=powerProduct(denominator,d);
 }
 return new Q(numerator,denominator);
}

// src/math/index-monomial.mjs
// Standalone version-1 foundation; no learner task, router or bundle opts in yet.


const INDEX_MONOMIAL_CONTRACT_VERSION=1;
const INDEX_MONOMIAL_LIMITS=Object.freeze({characters:160,tokens:80,depth:12,literalDigits:12,literalExponent:24,resultExponent:24,variables:2});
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
function parseIndexMonomial(input,options){
 if(!ixObject(options)||Object.keys(options).sort().join(',')!=='domain,variables')ixFail('contract');
 const variables=ixVariables(options.variables,options.domain),value=ixParse(input,variables).value;
 return {coefficient:new Q(value.coefficient.n,value.coefficient.d),powers:{...value.powers},variables,domain:'nonzero-real'};
}
function parseIntegerPowerExpression(input){const q=ixParse(input,[]).value.coefficient;return new Q(q.n,q.d);}
function markIndexMonomial(contract,input,lang='en'){
 const message=key=>ixMessages[key][lang==='zh'||lang==='zh-Hant'?1:0];let expected;
 try{expected=ixExpected(contract);}catch(e){if(!(e instanceof InputError))throw e;return {status:'unsupported',message:message('contract')};}
 try{
  const tree=ixParse(input,expected.variables),actual=tree.value;
  if(!actual.coefficient.eq(expected.coefficient)||expected.variables.some(v=>actual.powers[v]!==expected.powers[v]))return {status:'incorrect',message:message('value')};
  if(contract.form==='positive-indices'&&!ixCollectedPositive(tree,expected.variables))return {status:'wrong-form',message:message('form')};
  return {status:'correct'};
 }catch(e){if(!(e instanceof InputError))throw e;return {status:e.code,message:message(e.key||(e.code==='invalid'?'zero':'size'))};}
}

// src/math/index-families.mjs



const ixPair=(en,zh=en)=>({en,zh});
const indexFamilies=[
 ['IX01','Choose a positive-index law','選用正整數指數定律','JS-10-1','choice'],
 ['IX02','Evaluate a signed power','計算含正負號的乘方','JS-10-1','number'],
 ['IX03','Use zero and negative indices','運用零指數及負整數指數','JS-10-2','mixed'],
 ['IX04','Collect terms using positive indices','以正整數指數化簡','JS-10-3','index-monomial'],
].map(([id,en,zh,objective,contract])=>({id,title:ixPair(en,zh),objective,contract,topic:'js-10',version:1,classification:'foundation',state:'implemented-author-draft',source:'EDB JS 2017 and explanatory notes 2020, Unit 10; examples are author drafts'}));
const ixPatterns={
 IX01:['same-base-product','same-base-quotient','power-of-power','same-index-product','same-index-quotient'],
 IX02:['bracket-even','bracket-odd','leading-even','leading-odd'],
 IX03:['zero-index','negative-index','negative-base-even','negative-base-odd','zero-to-zero','zero-to-negative','zero-to-positive'],
 IX04:['reciprocal-cancel','power-of-quotient','coefficient-quotient','zero-index'],
};
const ixNotationOptions=(values,order)=>order(values.map(([id,v])=>({id,label:ixPair(v),notation:'index'})));
const ixString=(v,k)=>k===1?v:v+'^'+k;
const ixVectorText=(c,powers)=>{
 const num=[],den=[];
 if(c.n!==1n||Object.values(powers).every(p=>p<=0))num.push(String(c.n));
 if(c.d!==1n)den.push(String(c.d));
 for (const [v,p] of Object.entries(powers))if(p!==0)(p>0?num:den).push(ixString(v,Math.abs(p)));
 const top=num.join(' × ')||'1',bottom=den.join(' × ');
 return !bottom?top:top+'/'+(den.length>1?'('+bottom+')':bottom);
};
function generateIndexFamily(id,seed,version=1){
 if(version!==1)throw new Error('This index family version is unavailable.');
 if(!ixPatterns[id]||typeof seed!=='string'||seed.length>80)throw new Error('Unknown index family or invalid seed.');
 let h=2166136261;for(const c of id+':'+seed)h=Math.imul(h^c.charCodeAt(0),16777619);
 const rand=()=>{h+=0x6d2b79f5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
 const pick=x=>x[Math.floor(rand()*x.length)],shuffle=x=>{for(let i=x.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;};
 const mode=pick(ixPatterns[id]),a=pick([2,3,4,5,6]),n=pick([2,3]),m=n===2?3:2;
 const q={id,seed,version,objective:indexFamilies.find(f=>f.id===id).objective,model:{mode},marks:3,lines:4,resourceState:'author-draft',manualReason:true,exposureKey:id+':'+mode};
 const ixExact=(value)=>{
  q.answer=value.toString();q.contract={type:'number',answer:q.answer,form:'number-literal'};
 };
 if(id==='IX01'){
  const law={
   'same-base-product':['a^'+n+' × a^'+m,'a^'+(n+m),'a^'+(n*m),'a^'+(n+m+2),'The base is the same: add the indices.','底數相同，指數相加。'],
   'same-base-quotient':['a^'+(n+m)+' ÷ a^'+m,'a^'+n,'a^'+(n+m+m),'a^'+(n+1),'For a nonzero common base, subtract the divisor’s index.','共同底數不為零時，用被除式的指數減去除式的指數。'],
   'power-of-power':['(a^'+n+')^'+m,'a^'+(n*m),'a^'+(n+m),'a^'+(n*m+1),'Each group has the same number of factors: multiply the indices.','每組有相同數目的因數，指數相乘。'],
   'same-index-product':['a^'+n+' × b^'+n,'(a × b)^'+n,'(a × b)^'+(2*n),'(a + b)^'+n,'The index is shared: regroup each pair of factors.','指數相同，可以把每對因數重新分組。'],
   'same-index-quotient':['a^'+n+' ÷ b^'+n,'(a ÷ b)^'+n,'(a ÷ b)^'+(2*n),'(b ÷ a)^'+n,'The index is shared: divide the bases first; the divisor must be nonzero.','指數相同，可以先把底數相除；除數不可為零。'],
  }[mode];
  q.math=law[0];q.answer='law';q.contract={type:'choice',answer:q.answer};q.options=ixNotationOptions([['law',law[1]],['other-law',law[2]],['changed',law[3]]],shuffle);
  q.model.exponents=[n,m];q.prompt=ixPair('Assume a and b are nonzero. Choose the expression that is equivalent for every allowed value, and explain the law.','假設 a 和 b 都不為零。選出對所有容許數值都等價的算式，並解釋所用定律。');
  q.hint=ixPair('Is the base shared, is the index shared, or is one power raised to another?','底數相同、指數相同，還是一個乘方再乘方？');
  q.solution=ixPair(law[1]+'. '+law[4],law[1]+'。'+law[5]);
 }else if(id==='IX02'){
  const k=mode.endsWith('even')?pick([2,4]):pick([3,5]),grouped=mode.startsWith('bracket');
  q.model.base=a;q.model.exponent=k;
  q.math=(grouped?'(-'+a+')':'-'+a)+'^'+k;
  ixExact(grouped?integerPower(new Q(-a),k):integerPower(new Q(a),k).neg());
  q.prompt=ixPair('Evaluate the expression. Explain what the brackets or the leading minus sign mean.','計算下列算式，並解釋括號或前置負號的作用。');
  q.hint=ixPair('Decide whether the negative sign belongs to the repeated factor.','先判斷負號是否屬於重複相乘的因數。');
  q.solution=ixPair(q.answer+'. '+(grouped?'The negative sign is part of the base. An even number of negative factors gives a positive product; an odd number gives a negative product.':'First raise the positive base to its power, then take the negative of that result.'),q.answer+'。'+(grouped?'負號是底數的一部分。偶數個負因數相乘結果為正；奇數個則為負。':'先計算正底數的乘方，再取結果的相反數。'));
 }else if(id==='IX03'){
  const zeroBase=mode.startsWith('zero-to-'),base=zeroBase?0:mode.startsWith('negative-base')?-a:a;
  const k=mode==='zero-index'||mode==='zero-to-zero'?0:mode==='zero-to-positive'?n:mode.endsWith('even')?-2:mode.endsWith('odd')?-3:-n;
  q.model.base=base;q.model.exponent=k;q.math=(base<0?'('+base+')':String(base))+'^'+k;
  if(zeroBase){
   q.answer=k>0?'zero':'undefined';q.contract={type:'choice',answer:q.answer};
   q.options=shuffle([['zero',ixPair('0')],['one',ixPair('1')],['undefined',ixPair('Undefined in this lesson','本課中沒有定義')]].map(([id,label])=>({id,label})));
   q.prompt=ixPair('What is the value of this power, if it is defined here? Explain why.','這個乘方在本課中有定義嗎？如有，求其值，並解釋。');
  }else{
   ixExact(integerPower(new Q(base),k));
   q.prompt=ixPair('Give the exact value as a number or fraction, and explain the index rule.','以數或分數寫出準確值，並解釋指數定律。');
  }
  q.hint=ixPair('The zero-index and negative-index rules require a nonzero base.','零指數及負指數定律要求底數不為零。');
  q.solution=zeroBase?(k>0?ixPair('0. Multiplying one or more zero factors gives zero.','0。若相乘的因數全是零，積便是零。'):ixPair('Undefined here. The zero and reciprocal rules cannot be applied to a zero base.','本課中沒有定義。零底數不可套用零指數及倒數的規則。')):k===0?ixPair('1. Dividing a nonzero power by itself gives 1.','1。非零乘方除以自身得 1。'):ixPair(q.answer+'. Use the reciprocal of the positive-index power; keep the sign of the base within the brackets.',q.answer+'。取相應正指數乘方的倒數；括號內底數的正負號要保留。');
 }else{
  q.math={
   'reciprocal-cancel':'a^-'+n+' × b^'+(m+1)+' ÷ b',
   'power-of-quotient':'(a/b)^-'+n,
   'coefficient-quotient':'('+a+' × a^-'+n+')/(2 × b^-'+m+')',
   'zero-index':'(a/b)^0 × a^-'+m,
  }[mode];
  q.model.exponents=[n,m];
  const out=parseIndexMonomial(q.math,{variables:['a','b'],domain:'nonzero-real'});
  q.answer=ixVectorText(out.coefficient,out.powers);
  q.contract={type:'index-monomial',version:1,variables:['a','b'],domain:'nonzero-real',coefficient:{n:String(out.coefficient.n),d:String(out.coefficient.d)},powers:out.powers,form:'positive-indices'};
  q.prompt=ixPair('Assume a ≠ 0 and b ≠ 0. Simplify using collected positive indices. Explain one step and why the restriction matters.','已知 a ≠ 0 及 b ≠ 0。化簡算式，合併同一變量並只用正整數指數。說明其中一步及限制條件的重要性。');
  q.hint=ixPair('Collect the indices of each variable before moving factors with negative indices across the fraction line.','先按變量合併指數，再把含負指數的因式移到分數線的另一邊。');
  q.solution=ixPair(q.answer+'. The collected indices before rewriting are a: '+out.powers.a+', b: '+out.powers.b+'. Zero-index factors are 1 only because the bases are nonzero.',q.answer+'。改寫前合併得 a 的指數為 '+out.powers.a+'，b 的指數為 '+out.powers.b+'。底數不為零，所以零指數因式才等於 1。');
 }
 q.reasonRubric=ixPair('Check the named law, the grouping or nonzero condition, and the stated reasoning manually. Automatic credit checks the answer only.','人手評閱所用定律、分組或非零條件，以及推理過程。自動評分只核對答案。');
 return q;
}

// src/math/scientific-notation.mjs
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
function sciDecimalValue(coefficient,exponent){
 const v=sciPairValue(coefficient,exponent);
 if(!v||v.n===0n||!Number.isInteger(exponent)||Math.abs(exponent)>24)throw Error('Invalid scientific value.');
 return sciWrite(v);
}
function compareSci(left,right){
 if([left[1],right[1]].some(e=>!Number.isInteger(e)||Math.abs(e)>24))throw Error('Invalid scientific exponent.');
 const a=sciPairValue(left[0],left[1]),b=sciPairValue(right[0],right[1]);
 if(!a||!b)throw Error('Expected two decimal coefficients.');
 const s=Math.min(a.scale,b.scale);
 const x=a.n*10n**BigInt(a.scale-s), y=b.n*10n**BigInt(b.scale-s);
 return x===y?0:x>y?1:-1;
}
function splitSciDraft(input){
 const m=sciParts.exec(String(input).trim());
 if(m)return [m[1].trim(),m[2].trim()];
 return !String(input).trim()?['','']:null;
}
function markScientificNotation(contract,input,lang='en'){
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
   return fn('invalid','Enter a decimal coefficient and a whole-number exponent.','請輸入小數系數及整數指數。');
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

// src/math/scientific-families.mjs

const sciLang=(en,zh=en)=>({en,zh});
const scientificFamilies=[
 ['IX05','Write scientific notation','寫成科學記數法','scientific-notation'],
 ['IX06','Write an ordinary decimal','寫成普通十進數','scientific-notation'],
 ['IX07','Compare measurements in the same unit','比較同一單位的量度結果','choice'],
].map(([id,en,zh,contract])=>({id,title:sciLang(en,zh),objective:'JS-10-4',contract,topic:'js-10',version:1,classification:'foundation',state:'implemented-author-draft',source:'EDB JS 2017 and explanatory notes 2020, Unit 10; examples are author drafts'}));
const sciModes={
 IX05:['large','small','zero-index','internal-zero'],
 IX06:['large','small','zero-index','internal-zero'],
 IX07:['unlike-positive','unlike-negative','same-index','equal'],
};
function generateScientificFamily(id,seed,version=1){
 if(version!==1)throw Error('This scientific-notation family version is unavailable.');
 if(!sciModes[id]||typeof seed!=='string'||seed.length>80)throw Error('Unknown scientific-notation family or invalid seed.');
 let h=2166136261;for(const c of id+':'+seed)h=Math.imul(h^c.charCodeAt(0),16777619);
 const next=()=>{h=(Math.imul(h,1664525)+1013904223)>>>0;return h>>>16;};
 const pick=a=>a[next()%a.length];
 const mode=pick(sciModes[id]);
 const q={id,seed,version,objective:'JS-10-4',model:{mode},marks:3,lines:4,resourceState:'author-draft',manualReason:true,exposureKey:id+':'+mode};
 q.reasonRubric=sciLang('Review the place-value explanation and the stated units manually. Automatic checking covers the final answer only.','按位值解釋及所用單位作人手評閱。自動核對只檢查最終答案。');
 const expr=(c,e)=>c+' × 10^'+e;
 if(id!=='IX07'){
  const c=mode==='internal-zero'?pick(['1.04','2.07','5.003','8.05']):pick(['1','1.25','2.85','3.6','4.2','7.56','9.99']);
  const e=mode==='zero-index'?0:mode==='large'?pick([3,4,6,8,10,12]):mode==='small'?pick([-3,-4,-6,-8,-10,-12]):pick([-5,-3,3,5]);
  const ordinary=sciDecimalValue(c,e), sci=expr(c,e);
  q.model={mode,coefficient:c,exponent:e};
  q.contract={type:'scientific-notation',version:1,form:id==='IX05'?'scientific':'ordinary-decimal',coefficient:c,exponent:e};
  q.answer=id==='IX05'?sci:ordinary;
  q.math=id==='IX05'?ordinary:sci;
  q.prompt=id==='IX05'?sciLang('Write this positive number in scientific notation.','用科學記數法表示這個正數。'):sciLang('Write this number as an ordinary decimal (no power of 10).','用普通十進數表示，不要使用 10 的次方。');
  q.hint=sciLang('Use the place value of the first nonzero digit. Keep internal zeros and do not round.','留意第一個非零數字的位值，保留中間的零，不要捨入。');
  q.solution=sciLang(ordinary+' = '+sci+'. A factor of 10 shifts each digit to a place worth ten times as much; a factor of 1/10 shifts it the other way.',ordinary+' = '+sci+'。每乘以 10，各數字的位值增為十倍；每除以 10，則變為原來的十分之一。');
 }else{
  const a=pick(['1.08','2.1','4.8','6.03','9.81']);
  const b=mode==='equal'?a:pick(['1.2','2.9','3.02','6.8','8.4']);
  const n=mode==='unlike-positive'?pick([3,5,7]):mode==='unlike-negative'?pick([-4,-6,-8]):pick([-5,0,4]);
  const m=mode.startsWith('unlike')?n+pick([-1,1]):n;
  const cmp=compareSci([a,n],[b,m]);
  q.model={mode,a,n,b,m};
  q.answer=cmp>0?'x-longer':cmp<0?'y-longer':'equal';
  q.contract={type:'choice',answer:q.answer};
  q.options=[{id:'x-longer',label:sciLang('x is longer','x 較長')},{id:'y-longer',label:sciLang('y is longer','y 較長')},{id:'equal',label:sciLang('They are equal','兩者一樣長')}];
  const rotation=next()%3;q.options=[...q.options.slice(rotation),...q.options.slice(0,rotation)];
  q.math='x = '+expr(a,n)+'     y = '+expr(b,m);
  q.prompt=sciLang('Two fictional sensors record lengths x and y, both in metres. Compare their lengths.','兩個虛構感應器錄得長度 x 和 y，單位都是米。比較這兩個長度。');
  q.hint=sciLang('For positive numbers in scientific notation, compare the exponents first. If they are equal, compare coefficients.','比較用科學記數法表示的正數時，先比較指數；若指數相同，再比較系數。');
  q.solution=sciLang('x = '+sciDecimalValue(a,n)+' m and y = '+sciDecimalValue(b,m)+' m. '+(cmp>0?'x is longer.':cmp<0?'y is longer.':'The lengths are equal.'),'x = '+sciDecimalValue(a,n)+' 米，y = '+sciDecimalValue(b,m)+' 米。'+(cmp>0?'x 較長。':cmp<0?'y 較長。':'兩者一樣長。'));
 }
 return q;
}

// src/math/radix-integer.mjs
// Exact positional integers for explicitly selected numeral-system tasks.
// The expected value is a canonical nonnegative denary integer string.
const radixDigits='0123456789ABCDEF';
const radixBases=[2,10,16];
const radixBound=2n**64n-1n;
function parseRadixLiteral(input,base){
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
function formatRadixLiteral(value,base){
 if(typeof value!=='bigint'||value<0n||value>radixBound||!radixBases.includes(base))throw new Error('Unsupported radix value.');
 return value.toString(base).toUpperCase();
}
function markRadixInteger(contract,input,lang='en'){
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

// src/math/radix-families.mjs

const rxPair=(en,zh)=>({en,zh});
const radixFamilies=[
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
function generateRadixFamily(id,seed,version=1){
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

// src/math/marking.mjs











// New contracts opt in here; legacy parsers and stored snapshots remain unchanged.
function markAnswer(contract,input,lang='en'){
 if (contract?.type === 'linked-ratio') return markLinkedRatio(contract,input,lang);
 if (contract?.type === 'prime-product') return markPrimeProduct(contract,input,lang);
 if (contract?.type === 'median-candidates' || contract?.type === 'mean-counterexample') return markCentralWaits(contract,input,lang);
 if (contract?.type === 'mode-list') return markCentralModes(contract,input,lang);
 if (contract?.type === 'frequency-table' || contract?.type === 'class-plan') return markFrequencyTable(contract,input,lang);
 if (contract?.type === 'ordered-pair') return markCoordinatePair(contract,input,lang);
 return contract?.type==='radix-integer'?markRadixInteger(contract,input,lang):contract?.type==='scientific-notation'?markScientificNotation(contract,input,lang):contract?.type==='index-monomial'?markIndexMonomial(contract,input,lang):contract?.type==='linear-inequality'?markInequality(contract,input,lang):contract?.type==='quadratic-surd'?markSurd(contract,input,lang):mark(contract,input);
}

// src/math/surds.mjs


const suPair=(en,zh)=>({en,zh});
const surdFamilies=[
 ['RI05','Simplify a quadratic surd','化簡二次根式'],
 ['RI06','Collect like surds','合併同類根式'],
 ['RI07','Multiply quadratic surds','二次根式的乘法'],
 ['RI08','Divide and rationalise a single surd denominator','根式除法與單項分母有理化']
].map(([id,en,zh])=>({id,title:suPair(en,zh),objective:'JS-4-3',contract:'quadratic-surd',topic:'js-4',classification:'non-foundation',version:1,state:'implemented-author-draft',source:'EDB JS 2017; explanatory notes 2020, Unit 4 non-foundation; independent review pending'}));
function surdAnswerText(value){
 const terms=value.entries();if(!terms.length)return '0';
 return terms.map(([d,c],i)=>{
  const negative=c.n<0n,n=negative?-c.n:c.n,den=c.d;
  const term=d===1?`${n}${den===1n?'':'/'+den}`:`${n===1n?'':n+'*'}sqrt(${d})${den===1n?'':'/'+den}`;
  return (negative?'-':i?'+':'')+term;
 }).join('');
}
function surdExposureKey(id,m){
 // A change in coefficients or radicands alone is not a new conceptual model.
 return id+':'+m.kind;
}
function generateSurd(id,seed,version=1){
 if(version!==1)throw Error('This surd-question version is unavailable.');
 if(typeof seed!=='string'||seed.length>80)throw Error('Invalid seed.');
 if(!surdFamilies.some(f=>f.id===id))throw Error('Unknown surd family.');
 let state=2166136261;for(const c of id+':'+seed)state=Math.imul(state^c.charCodeAt(0),16777619);
 const next=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 const int=(a,b)=>a+Math.floor(next()*(b-a+1)),pick=a=>a[int(0,a.length-1)];
 const d=pick([2,3,5,6,7]),k=int(2,3),a=pick([-3,-2,-1,1,2,3]),b=pick([-3,-2,-1,1,2,3]);
 const root=n=>QuadraticSurd.root(new Q(n)),rational=n=>QuadraticSurd.rational(new Q(n));
 let model,math,value,method;
 if(id==='RI05'){
  const kind=pick(['integer-radicand','rational-radicand','rational-coefficient']);
  const den=kind==='rational-radicand'?pick([2,3,5]):1,cd=kind==='rational-coefficient'?pick([2,3]):1;
  const n=k*k*d,c=new Q(a,cd),radicand=new Q(n,den);value=QuadraticSurd.root(radicand).mul(QuadraticSurd.rational(c));
  model={kind,n,den,coefficient:String(c.n),coefficientDen:String(c.d)};
  math=`(${c})*sqrt(${radicand})`;
  method=suPair('Extract square factors. For a rational radicand p/q, use sqrt(p*q)/q (q > 0), then reduce the rational coefficient.','先提出平方因數。若被開方數為 p/q，可用 sqrt(p*q)/q（q > 0），再約簡有理數係數。');
 }else if(id==='RI06'){
  const kind=pick(['like','unlike','cancellation','rational-result']),e=pick([2,3,5,6,7].filter(x=>x!==d));
  if(kind==='cancellation'){
   math=`${a}*sqrt(${k*k*d})-${a*k}*sqrt(${d})`;value=new QuadraticSurd();
  }else if(kind==='rational-result'){
   math=`${a}*sqrt(${k*k})+${b}*sqrt(${(k+1)*(k+1)})`;value=rational(a*k+b*(k+1));
  }else{
   math=`${a}*sqrt(${k*k*d})+${b}*sqrt(${d})${kind==='unlike'?'+sqrt('+e+')':''}`;
   value=root(d).mul(rational(a*k+b));if(kind==='unlike')value=value.add(root(e));
  }
  model={kind,d,e,k,a,b};
  method=suPair('Simplify each root first. Add coefficients only when the remaining squarefree radicands match; unlike surds stay separate. Cancellation may give zero.','先化簡每個根式；只有被開方數相同的同類根式才可合併係數。不同類的根式保留，互相抵消可得零。');
 }else if(id==='RI07'){
  const kind=pick(['rational-product','unlike-product','rational-coefficients']);
  const e=kind==='rational-product'?d:pick([2,3,5,6,7].filter(x=>x!==d)),den=kind==='rational-coefficients'?pick([2,3]):1;
  math=`(${a}/${den})*sqrt(${d})*(${b})*sqrt(${e})`;
  value=root(d).mul(root(e)).mul(QuadraticSurd.rational(new Q(a*b,den)));
  model={kind,d,e,a,b,den};
  method=suPair('Multiply the rational coefficients and the nonnegative radicands separately, then extract square factors. In particular, sqrt(d)*sqrt(d) = d.','分別相乘有理數係數和非負的被開方數，再提出平方因數。特別是 sqrt(d)*sqrt(d) = d。');
 }else{
  const kind=pick(['rationalise','rational-quotient','mixed']);
  const e=kind==='rational-quotient'?d:pick([2,3,5,6,7].filter(x=>x!==d));
  const divisorCoefficient=kind==='mixed'?1:b;
  const numerator=kind==='rationalise'?rational(a):root(d).mul(rational(a)),divisor=root(e).mul(rational(divisorCoefficient));
  value=numerator.div(divisor);math=`(${a}${kind==='rationalise'?'':'*sqrt('+d+')'})/(${kind==='mixed'?'':b+'*'}sqrt(${e}))`;
  if(kind==='mixed'){math=`(${math})+sqrt(${d})`;value=value.add(root(d));}
  model={kind,d,e,a,b:divisorCoefficient};
  method=suPair('The single-term divisor is nonzero. Multiply numerator and denominator by its radical, simplify, then collect any like terms. Binomial denominators are outside this lesson.','除數是非零的單項根式。分子和分母同乘分母的根式，再化簡並合併同類項。本課不包括二項式分母。');
 }
 const answer=surdAnswerText(value);
 return {id,seed,version,objective:'JS-4-3',classification:'non-foundation',marks:3,lines:5,resourceState:'author-draft',manualReason:true,model,math,answer,
  prompt:suPair('Give the exact value in simplest form. Collect like surds, use reduced coefficients and leave no surd in a denominator. Explain your steps.','求最簡根式的準確值。合併同類根式、約簡係數，並把分母有理化。說明你的步驟。'),
  hint:method,solution:suPair(`${method.en} Answer: ${answer}.`,`${method.zh} 答案：${answer}。`),
  reasonRubric:suPair('Check each equality and sign, square-factor extraction and any rationalisation. Automatic checking verifies the final value and requested form; the explanation requires manual review.','檢查每一步等式、正負號、平方因數的提出及分母有理化。自動批改只檢查答案的值和指定形式，解說須另作人手評閱。'),
  contract:{type:'quadratic-surd',version:SURD_CONTRACT_VERSION,answer,canonical:value.toJSON(),form:'simplest'},exposureKey:surdExposureKey(id,model)};
}

// src/math/construction.mjs
const coText=(en,zh)=>({en,zh});
const constructionFamilies=[{id:'RI09',title:coText('Construct exact lengths (optional)','構作準確長度（選修）'),objective:'JS-4-4',contract:'manual',topic:'js-4',classification:'enrichment',optional:true,version:1,state:'implemented-author-draft',source:'EDB JS 2017; explanatory notes 2020, Unit 4 optional enrichment; independent review pending'}];
function generateConstruction(id,seed,version=1){
 if(version!==1)throw Error('This construction-activity version is unavailable.');
 if(id!=='RI09')throw Error('Unknown construction family.');
 if(typeof seed!=='string'||seed.length>80)throw Error('Invalid seed.');
 return {id,seed,version,objective:'JS-4-4',classification:'enrichment',optional:true,resourceState:'author-draft',marks:5,lines:6,manualReason:true,
  model:{kind:'unit-segment-construction',unit:['A','B'],targets:['1/2','sqrt(2)','1+sqrt(2)'],tools:['unmarked-straightedge','compass'],triangle:{A:[0,0],B:[1,0],C:[1,1]},midpoint:'M',extension:'P'},
  math:'sqrt(2)',answer:'A labelled construction with steps and justification.',contract:{type:'manual'},
  prompt:coText('Optional investigation; all marks require manual review. Given AB = 1, use an unmarked straightedge and compass to construct lengths 1/2, sqrt(2) and 1+sqrt(2). Label your drawing, record the construction steps and justify each length. A measured decimal or sketch alone is insufficient.','選修探究，全部分數均須人手評閱。已知 AB = 1，用無刻度直尺和圓規構作長度 1/2、sqrt(2) 及 1+sqrt(2)。在圖上加上標記，記錄構作步驟並論證每個長度。只有量度所得的小數或草圖並不足夠。'),
  hint:coText('Bisect AB for the rational length. For sqrt(2), construct a right triangle with two unit legs. Transfer its diagonal with a compass to extend the unit segment. Explain how you construct the perpendicular.','平分 AB 可得有理數長度。要構作 sqrt(2)，可先構作兩條直角邊均為單位長度的直角三角形，再用圓規把斜邊長度移到單位線段的延長線上。須交代垂線的構作方法。'),
  solution:coText('One method: (1) Circles of radius AB centred at A and B meet above and below AB; join their intersections. This perpendicular bisector meets AB at M, so AM = 1/2. (2) Extend AB. A circle centred at B through A marks X = A and Y on opposite sides of B. Circles centred at X and Y, both of radius XY, have two intersections; their joining line is perpendicular at B. Mark C on it with BC = AB = 1. Pythagoras gives AC^2 = 1^2+1^2 = 2, so AC = sqrt(2). (3) A circle centred at B with radius AC meets ray AB beyond B at P. Then AP = AB+BP = 1+sqrt(2). Measuring the illustration is not a proof.','一個方法：(1) 以 A、B 為圓心、AB 為半徑畫圓，連接 AB 上下兩交點。此垂直平分線與 AB 交於 M，故 AM = 1/2。(2) 延長 AB；以 B 為圓心、BA 為半徑畫圓，在 B 兩側取得 X = A 及 Y。再以 X、Y 為圓心、XY 為半徑畫圓，連接兩交點，構作過 B 的垂線。在垂線上取 C，使 BC = AB = 1。由畢氏定理，AC^2 = 1^2+1^2 = 2，故 AC = sqrt(2)。(3) 以 B 為圓心、AC 為半徑畫圓，與射線 AB 在 B 以外交於 P，則 AP = AB+BP = 1+sqrt(2)。量度示意圖不等於證明。'),
  reasonRubric:coText('Review the unit/tool assumptions, midpoint construction, perpendicular and unit-leg construction, Pythagoras justification, and compass transfer/addition. A decimal, picture or self-review alone does not verify the construction. Retain the drawing separately when working online.','評閱單位長度及工具假設、中點構作、垂線與單位直角邊的構作、畢氏定理的論證，以及圓規移長與長度相加。只有小數、圖片或自我覆核均不能核實構作。網上作答時，請另行保存繪圖。'),
  diagram:{type:'construction-model',phase:'unit'},exposureKey:'RI09:unit-segment-construction-v1'};
}

// src/math/fixtures.mjs
// Disposable development fixtures. These are not published curriculum fixtureFamilies.
const FIXTURE_VERSION=2;
const fixtureFamilies=[
 {id:'signed',title:{en:'Signed numbers',zh:'有向數'},objective:'JS-2-2',topic:'js-2',contract:'number'},
 {id:'expression',title:{en:'Expand an expression',zh:'展開代數式'},objective:'JS-11-2',topic:'js-11',contract:'expression'},
 {id:'equation',title:{en:'Solve a linear equation',zh:'解一元一次方程'},objective:'JS-8-1',topic:'js-8',contract:'number'},
 {id:'angle',title:{en:'Angles on a line',zh:'直線上的角'},objective:'JS-19-1',topic:'js-19',contract:'number'},
 {id:'choice',title:{en:'Compare signed values',zh:'比較有向數'},objective:'JS-2-1',topic:'js-2',contract:'choice'},
 {id:'fraction',title:{en:'Exact fractions',zh:'分數的準確值'},objective:'JS-1-6',topic:'js-1',contract:'number'}
];
function hash(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
function seededRandom(seed){let a=hash(seed);return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function generateFixture(id,seed,version=FIXTURE_VERSION){
 if(![1,FIXTURE_VERSION].includes(version))throw new Error('This question version is unavailable. Keep the original prototype to reopen it.');
 if(typeof seed!=='string'||seed.length>80)throw new Error('Invalid seed.');
 const family=fixtureFamilies.find(f=>f.id===id);if(!family)throw new Error('Unknown question family.');
 const r=seededRandom(id+':'+seed),int=(a,b)=>Math.floor(r()*(b-a+1))+a;
 const q={id,seed,version,objective:family.objective,marks:2,lines:3};
 const B=(en,zh)=>({en,zh});
 if(id==='signed'){
  const a=int(-12,8),b=int(-9,9);Object.assign(q,{math:`${a} + (${b})`,answer:String(a+b),contract:{type:'number',answer:String(a+b)},
   prompt:B('Calculate.','計算。'),hint:B('Start at the first number; adding a negative number moves left.','從第一個數開始；加負數即向左移。'),solution:B(`${a} + (${b}) = ${a+b}.`,`${a} + (${b}) = ${a+b}。`),diagram:{type:'line',a,b}});
 }else if(id==='expression'){
  const a=int(2,7),b=int(1,7),c=int(1,5);const ans=`${a}x+${a*b+c}`;
  Object.assign(q,{math:`${a}(x + ${b}) + ${c}`,answer:ans,contract:{type:'expression',answer:ans,form:'expanded'},prompt:B('Expand the brackets and simplify.','展開括號並化簡。'),hint:B('Multiply every term inside the bracket by the number outside.','以括號外的數乘括號內的每一項。'),solution:B(`${a}(x + ${b}) + ${c} = ${a}x + ${a*b} + ${c} = ${ans}.`,`${a}(x + ${b}) + ${c} = ${a}x + ${a*b} + ${c} = ${ans}。`)});
 }else if(id==='equation'){
  const a=int(2,8),x=int(-6,9),b=int(-9,9),c=a*x+b;
  Object.assign(q,{math:`${a}x ${b<0?'−':'+'} ${Math.abs(b)} = ${c}`,answer:String(x),contract:{type:'number',answer:String(x)},prompt:B('Find x.','求 x。'),hint:B('Undo the constant term on both sides, then divide by the coefficient.','在等號兩邊消去常數項，再除以 x 的係數。'),solution:B(`${a}x = ${c-b}; x = ${x}. Check: ${a} × (${x}) + (${b}) = ${c}.`,`${a}x = ${c-b}；x = ${x}。驗算：${a} × (${x}) + (${b}) = ${c}。`),diagram:{type:'balance',a,b,c}});
 }else if(id==='angle'){
  const a=int(3,15)*10,x=180-a;
  Object.assign(q,{math:`${a}° + x = 180°`,answer:String(x),contract:{type:'number',answer:String(x),unit:'degree'},prompt:B('Find x. Then explain the angle relationship.','求 x，並解釋所用的角的關係。'),hint:B('Adjacent angles on a straight line add to 180°.','直線上的鄰角之和為 180°。'),solution:B(`x = 180° − ${a}° = ${x}°. Adjacent angles on a straight line sum to 180°.`, `x = 180° − ${a}° = ${x}°。直線上的鄰角之和為 180°。`),diagram:{type:'angle',a},manualReason:true});
 }else if(id==='choice'){
  const a=-int(2,18),b=a+int(1,5),options=[{id:'a',label:String(a)},{id:'b',label:String(b)}];if(r()>.5)options.reverse();
  Object.assign(q,{math:`${a}, ${b}`,answer:'b',contract:{type:'choice',answer:'b'},options,prompt:B('Choose the greater number.','選出較大的數。'),hint:B('On a number line, the greater number is further to the right.','在數線上，較大的數在較右的位置。'),solution:B(`${b} > ${a}.`,`${b} > ${a}。`)});
 }else if(id==='fraction'){
  const a=int(1,7),b=int(2,9),c=int(1,5);const answer=`${a+b*c}/${b}`;
  Object.assign(q,{math:`${a}/${b} + ${c}`,answer,contract:{type:'number',answer},prompt:B('Give an exact answer as a number or fraction.','以數或分數寫出準確答案。'),hint:B('Write the integer with the same denominator as the fraction.','把整數改寫為同分母的分數。'),solution:B(`${a}/${b} + ${c} = (${a} + ${b*c})/${b} = ${answer}.`,`${a}/${b} + ${c} = (${a} + ${b*c})/${b} = ${answer}。`)});
 }
 if(version>=2&&q.contract.type==='number')q.contract.form='number-literal';
 return q;
}
function makeFixtureItems(ids,seed,count=6){
 if(!Array.isArray(ids)||!ids.length||count<1||count>12||!Number.isInteger(count))throw new Error('Choose 1–12 questions and at least one set.');
 return Array.from({length:count},(_,i)=>generateFixture(ids[i%ids.length],`${seed}:${i}`));
}


// src/math/signed-applications.mjs

const snWords=(en,zh)=>({en,zh});
const snTickNames='ABCDEFGHI';

function directedExposureKey(id,model){
 if(id==='SN09')return id+':'+JSON.stringify([model.initial,model.first,model.second]);
 if(id==='SN08')return id+':'+JSON.stringify([model.form,scalar(model.a).toString(),model.b,scalar(model.c).toString(),scalar(model.d).toString()]);
 return id+':'+JSON.stringify(model);
}

function directedMethodQuestion(id,int,pick){
 if(id==='SN07'){
  const denominator=pick([1,2,4]),offset=int(-4,4),value=new Q(offset,denominator).toString();
  const step=new Q(1,denominator).toString(),distance=Math.abs(offset),letter=snTickNames[offset+4];
  const direction=offset<0?'left':'right',side=offset<0?'左':'右';
  return {model:{kind:'placement',denominator,offset},math:'',answer:letter,contract:{type:'choice',answer:letter},
   options:[...snTickNames].map(id=>({id,label:id})),diagram:{type:'signed-placement'},
   prompt:snWords(`Mark ${value} on the number line. Each interval represents ${step} unit.`,`在數線上標出 ${value}。每一小格代表 ${step} 個單位。`),
   hint:snWords('Find zero. Use the sign for the direction and the scale for the number of intervals.','先找出零，再按正負號決定方向，按刻度計算相隔的小格數。'),
   solution:offset===0?snWords('Point E is the origin, so mark E for 0.','E 點是原點，所以 0 應標在 E 點。'):
    snWords(`From zero, count ${distance} ${distance===1?'interval':'intervals'} to the ${direction}. The point for ${value} is ${letter}.`,`從零向${side}數 ${distance} 小格，${value} 就在 ${letter} 點。`)};
 }
 if(id==='SN08'){
  const denominator=pick([2,4]),asDecimal=pick([true,false]),show=n=>asDecimal?String(n/denominator):new Q(n,denominator).toString();
  const a=show(int(-12,12)),b=pick([-4,-3,-2,2,3,4]),c=show(int(-10,-1)),d=show(int(-8,8));
  const form=pick(['subtract-product','divide-sum']),multiply=form==='subtract-product';
  const A=scalar(a),B=new Q(b),C=scalar(c),D=scalar(d);
  const inner=C.add(multiply?D:D.neg()),bracket=multiply?B.mul(inner):A.add(inner);
  const result=multiply?A.add(bracket.neg()):bracket.div(B),answer=result.toString();
  const innerText=`(${c} ${multiply?'+':'−'} (${d}))`;
  const expression=multiply?`${a} − [(${b}) × ${innerText}]`:`[${a} + ${innerText}] ÷ (${b})`;
  const last=multiply?`${a} − (${bracket}) = ${answer}`:`(${bracket}) ÷ (${b}) = ${answer}`;
  return {model:{kind:'nested-directed',form,a,b,c,d},math:expression,answer,contract:{type:'number',answer,form:'number-literal'},
   prompt:snWords('Evaluate the expression. Work from the innermost brackets and give an exact answer.','計算下列算式。從最內層括號開始，寫出準確答案。'),
   hint:snWords('Evaluate the operation in round brackets first. Replace it with its value, keep its sign, then evaluate the square brackets.','先算圓括號內的運算。代入所得數值時保留正負號，再算方括號。'),
   solution:snWords(`The inner brackets give ${innerText} = ${inner}. The square brackets give ${multiply?`(${b}) × (${inner})`:`${a} + (${inner})`} = ${bracket}. Finally, ${last}.`,`內層圓括號得 ${innerText} = ${inner}。方括號得 ${multiply?`(${b}) × (${inner})`:`${a} + (${inner})`} = ${bracket}。最後計算 ${last}。`)};
 }
 const initial=int(-3,3),first=pick([-4,-3,-2,-1,1,2,3,4]),second=pick([-4,-3,-2,-1,1,2,3,4]);
 const middle=initial+first,change=first+second,final=initial+change,asked=pick(['final','initial','change']);
 const answer=String({final,initial,change}[asked]),trip=n=>(n>0?'up ':'down ')+Math.abs(n)+(Math.abs(n)===1?' floor':' floors');
 const zhTrip=n=>(n>0?'上升':'下降')+Math.abs(n)+'層';
 const reference='Ground is floor 0. Every floor above or below it is numbered consecutively with a positive or negative number respectively.';
 const zhReference='地面是 0 樓。地面以上用正數、以下用負數表示樓層，每相鄰兩層相差一層。';
 const request=asked==='final'?snWords(`A lift starts at floor ${initial}. It goes ${trip(first)}, then ${trip(second)}. Which floor does it reach?`,`升降機從 ${initial} 樓出發，先${zhTrip(first)}，再${zhTrip(second)}。它最後到達哪一層？`):
  asked==='initial'?snWords(`A lift goes ${trip(first)}, then ${trip(second)}, and finishes at floor ${final}. Which floor did it start on?`,`升降機先${zhTrip(first)}，再${zhTrip(second)}，最後到達 ${final} 樓。它從哪一層出發？`):
  snWords(`A lift starts at floor ${initial}. It goes ${trip(first)}, then ${trip(second)}. What is its overall directed change in floors?`,`升降機從 ${initial} 樓出發，先${zhTrip(first)}，再${zhTrip(second)}。整段行程的樓層有向變化是多少？`);
 return {model:{kind:'lift',initial,first,second,asked},math:'',answer,contract:{type:'number',answer,form:'number-literal'},manualReason:true,
  prompt:snWords(reference+' '+request.en+' Explain your signs.',zhReference+request.zh+' 解釋所用的正負號。'),
  hint:snWords('Upward travel is positive and downward travel is negative. Combine the two moves. Starting floor + overall change = final floor.','向上為正、向下為負。先合併兩次移動，再運用「起始樓層 + 總變化 = 最終樓層」。'),
  solution:snWords(`The two moves give (${first}) + (${second}) = ${change} floors. ${asked==='initial'?`The start is ${final} − (${change}) = ${initial}.`:`The lift visits floors ${initial}, ${middle}, ${final} in that order.`} ${asked==='change'?`The overall change is ${change} floors.`:asked==='final'?`It finishes on floor ${final}.`:`Check: ${initial} + (${change}) = ${final}.`}`,
   `兩次移動合計為（${first}）+（${second}）= ${change} 層。${asked==='initial'?`起始樓層是 ${final} −（${change}）= ${initial}。檢驗：${initial} +（${change}）= ${final}。`:`升降機依次經過 ${initial} 樓、${middle} 樓和 ${final} 樓。${asked==='change'?`總變化是 ${change} 層。`:`最後到達 ${final} 樓。`}`}`),
  reasonRubric:snWords('Review the directions of both moves and the relationship between the starting floor, change and final floor. Accept an equivalent diagram or inverse calculation.','核對兩次移動的方向，以及起始樓層、總變化和最終樓層的關係。接受等價的圖示或逆運算。')};
}

// src/math/signed.mjs


const curriculumFamilies=[
 {id:'SN01',title:{en:'Signed quantities and zero',zh:'有向數與零'},objective:'JS-2-1',topic:'js-2',contract:'number'},
 {id:'SN02',title:{en:'Compare directed numbers',zh:'比較有向數'},objective:'JS-2-1',topic:'js-2',contract:'choice'},
 {id:'SN03',title:{en:'Movement, addition and subtraction',zh:'移動、加法與減法'},objective:'JS-2-2',topic:'js-2',contract:'number'},
 {id:'SN04',title:{en:'Multiplication and division signs',zh:'乘除的符號規律'},objective:'JS-2-2',topic:'js-2',contract:'number'},
 {id:'SN05',title:{en:'Mixed operations with rational values',zh:'有理數的混合運算'},objective:'JS-2-2',topic:'js-2',contract:'number'},
 {id:'SN06',title:{en:'Find the directed change',zh:'求有向變化'},objective:'JS-2-3',topic:'js-2',contract:'number'},
 {id:'SN07',title:{en:'Plot a directed number',zh:'在數線上標示有向數'},objective:'JS-2-1',topic:'js-2',contract:'choice'},
 {id:'SN08',title:{en:'Evaluate nested signed operations',zh:'含多重括號的有向數運算'},objective:'JS-2-2',topic:'js-2',contract:'number'},
 {id:'SN09',title:{en:'Trace a lift journey',zh:'追蹤升降機的行程'},objective:'JS-2-3',topic:'js-2',contract:'number'}
].map(f=>({...f,classification:'foundation',version:1,state:'implemented-author-draft',source:'EDB JS 2017; explanatory notes 2020; independent review pending'}));
const sb=(en,zh)=>({en,zh});
function signedRandom(seed){let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h+=0x6d2b79f5;let v=h;v=Math.imul(v^v>>>15,v|1);v^=v+Math.imul(v^v>>>7,v|61);return((v^v>>>14)>>>0)/4294967296;};}
function generateCurriculum(id,seed,version=1){
 if(version!==1)throw Error('This curriculum question version is unavailable.');
 if(typeof seed!=='string'||seed.length>80)throw Error('Invalid seed.');
 const family=curriculumFamilies.find(f=>f.id===id);if(!family)throw Error('Unknown curriculum family.');
 const rnd=signedRandom(id+':'+seed),int=(a,b)=>Math.floor(rnd()*(b-a+1))+a,pick=a=>a[int(0,a.length-1)];
 const q={id,seed,version,objective:family.objective,marks:id==='SN05'||id==='SN06'?2:1,lines:id==='SN05'||id==='SN06'?4:3,resourceState:'author-draft'};
 if(['SN07','SN08','SN09'].includes(id)){
  const task=directedMethodQuestion(id,int,pick);
  return validateSigned({...q,...task,marks:id==='SN07'?1:2,lines:id==='SN07'?2:4,exposureKey:directedExposureKey(id,task.model)});
 }
 let answer;
 if(id==='SN01'){
  const magnitude=int(0,20),direction=magnitude?pick([-1,1]):0;answer=String(magnitude*direction);q.model={kind:'reference',magnitude,direction};
  q.math=magnitude?`0 °C; ${direction<0?'↓':'↑'} ${magnitude} °C`:'0 °C';
  q.prompt=magnitude?sb(`The temperature is ${magnitude} °C ${direction<0?'below':'above'} 0 °C. Write its directed number in °C.`,`氣溫比 0 °C ${direction<0?'低':'高'} ${magnitude} °C。以有向數表示氣溫（單位：°C）。`):sb('The temperature is exactly 0 °C. Write its directed number in °C.','氣溫剛好是 0 °C。以有向數表示氣溫（單位：°C）。');
  q.hint=sb('Zero is the reference. Below is negative; above is positive. Zero itself is neither.','以零為基準，低於零用負數，高於零用正數；零本身既不是正數，也不是負數。');
  q.solution=sb(`${magnitude===0?'At the reference, the value is zero.':direction<0?'Below zero means a negative value.':'Above zero means a positive value.'} The temperature is ${answer} °C.`,`${magnitude===0?'剛好在基準上，數值為零。':direction<0?'低於零，所以用負數表示。':'高於零，所以用正數表示。'}氣溫是 ${answer} °C。`);
  q.answerUnit=sb('°C','°C');q.diagram={type:'signed-line',values:['0'],minimum:-22,maximum:22,tick:5,description:sb('Reference zero on an equally spaced scale; use the temperature description to find the value.','等距數線上標示基準零；請按氣溫描述找出數值。')};
 }else if(id==='SN02'){
  const denominator=pick([1,2,4]),gap=int(1,8),n=int(-12*denominator,12*denominator-gap),left=new Q(n,denominator).toString(),right=new Q(n+gap,denominator).toString();
  const swap=rnd()<.5,a=swap?right:left,b=swap?left:right;answer=swap?'left':'right';q.model={kind:'comparison',a,b};q.math=`${a}, ${b}`;
  q.options=[{id:'left',label:a},{id:'right',label:b}];if(rnd()<.5)q.options.reverse();
  q.prompt=sb('Choose the greater number.','選出較大的數。');q.hint=sb('On a number line, the number further right is greater. Compare values, not just their unsigned digits.','在數線上，越右的數越大；不要只比較不帶正負號的數字。');
  q.solution=sb(`${right} > ${left}. The greater value lies further right on a number line.`,`${right} > ${left}。較大的數在數線上位於較右方。`);
  q.diagram={type:'signed-line',values:[a,b],description:sb('Both numbers are plotted on the same equally spaced number line.','兩個數標示在同一條等距數線上。')};
 }else if(id==='SN03'){
  const a=int(-12,12),b=int(-12,12),operation=pick(['add','subtract']),delta=operation==='add'?b:-b;answer=String(a+delta);q.model={kind:'movement',a,b,operation};q.math=`${a} ${operation==='add'?'+':'−'} (${b})`;
  q.prompt=sb('Calculate the final value.','計算最終數值。');q.hint=sb('Adding moves by the signed operand. Subtracting adds its opposite; subtracting a negative moves right.','加法按有向數移動；減去一個數即加上其相反數，減去負數會向右移。');
  q.solution=sb(`${q.math} = ${a} + (${delta}) = ${answer}. ${delta===0?'No movement.':`Move ${Math.abs(delta)} units ${delta>0?'right':'left'} from ${a}.`}`,`${q.math} = ${a} + (${delta}) = ${answer}。${delta===0?'位置不變。':`由 ${a} 向${delta>0?'右':'左'}移 ${Math.abs(delta)} 個單位。`}`);
  q.diagram={type:'signed-line',values:[String(a)],bounds:[a,a+delta],movement:{start:a,delta},description:sb(`Start at ${a}; ${operation==='add'?'add':'subtract'} ${b}. Tick spacing is uniform; the endpoint value is unlabelled.`,`由 ${a} 出發，${operation==='add'?'加上':'減去'} ${b}；刻度等距，終點數值未標示。`)};
 }else if(id==='SN04'){
  const operation=pick(['multiply','divide']);let a,b;
  if(operation==='divide'){b=pick([-9,-8,-7,-6,-5,-4,-3,-2,-1,1,2,3,4,5,6,7,8,9]);const quotient=int(-9,9);a=b*quotient;answer=String(quotient);}else{a=int(-9,9);b=int(-9,9);answer=String(a*b);}
  q.model={kind:'product',a,b,operation};q.math=`(${a}) ${operation==='divide'?'÷':'×'} (${b})`;q.prompt=sb('Calculate. Use an inverse or sign pattern to check.','計算，並用逆運算或符號規律檢驗。');
  q.hint=sb('For nonzero values, equal signs give a positive product/quotient and different signs give a negative one. A zero factor/dividend gives zero; never divide by zero.','非零數相乘或相除，同號得正、異號得負。因數或被除數為零時，結果為零；不能除以零。');
  q.solution=operation==='divide'?sb(`${q.math} = ${answer}. Check: (${b}) × (${answer}) = ${a}.`,`${q.math} = ${answer}。檢驗：（${b}）×（${answer}）= ${a}。`):sb(`${q.math} = ${answer}. ${a===0||b===0?'A factor is zero.':a*b>0?'The nonzero factors have the same sign.':'The nonzero factors have different signs.'}`,`${q.math} = ${answer}。${a===0||b===0?'其中一個因數為零。':a*b>0?'兩個非零因數同號。':'兩個非零因數異號。'}`);
 }else if(id==='SN05'){
  const a=int(-9,9),b=int(-9,9),c=int(-9,9),d=pick([-4,-3,-2,2,3,4]);answer=new Q(a+b*c,d).toString();q.model={kind:'mixed',a,b,c,d};q.math=`[${a} + (${b}) × (${c})] ÷ (${d})`;
  q.prompt=sb('Calculate. Give an exact final value.','計算，寫出準確的最終數值。');q.hint=sb('Multiply inside the brackets first, then add, then divide the whole bracket result.','先計算括號內的乘法，再相加，最後把整個括號的結果相除。');
  q.solution=sb(`(${b}) × (${c}) = ${b*c}; ${a} + (${b*c}) = ${a+b*c}; (${a+b*c}) ÷ (${d}) = ${answer}.`,`（${b}）×（${c}）= ${b*c}；${a} +（${b*c}）= ${a+b*c}；（${a+b*c}）÷（${d}）= ${answer}。`);
 }else{
  const initial=int(-15,15);let final=int(-15,14);if(final>=initial)final++;const delta=final-initial;answer=String(delta);q.model={kind:'change',initial,final};q.math=`${initial} °C → ${final} °C`;
  q.prompt=sb(`The temperature changes from ${initial} °C to ${final} °C. Find the directed change in °C.`,`氣溫由 ${initial} °C 變為 ${final} °C。求氣溫的有向變化（單位：°C）。`);
  q.hint=sb('Change = final − initial. Check that initial + change = final.','變化 = 最後數值 − 最初數值；可用「最初數值 + 變化 = 最後數值」檢驗。');
  q.solution=sb(`Change = ${final} − (${initial}) = ${answer} °C: a ${delta>0?'rise':'fall'} of ${Math.abs(delta)} °C. Check: ${initial} + (${delta}) = ${final}.`,`變化 = ${final} −（${initial}）= ${answer} °C，即${delta>0?'上升':'下降'} ${Math.abs(delta)} °C。檢驗：${initial} +（${delta}）= ${final}。`);
  q.answerUnit=sb('°C change','°C（變化）');q.manualReason=true;q.reasonRubric=sb('State final minus initial and interpret the sign as rise/fall. The automatic result check does not verify your explanation.','說明「最後減最初」，並按正負號解釋上升或下降。自動核對數值並不會核實解釋。');
  q.diagram={type:'signed-line',values:[String(initial),String(final)],description:sb(`Initial temperature ${initial} °C; final temperature ${final} °C. Find their directed difference.`,`最初氣溫 ${initial} °C，最後氣溫 ${final} °C；求兩者的有向差。`)};
 }
 q.answer=answer;q.contract={type:id==='SN02'?'choice':'number',answer,...(id==='SN02'?{}:{form:'number-literal'})};
 // Semantic inputs, rather than answer or wording, define retained exposure.
 q.exposureKey=id+':'+JSON.stringify(q.model);
 validateSigned(q);return q;
}
function validateSigned(q){
 const m=q.model;if(!m||!curriculumFamilies.some(f=>f.id===q.id))throw Error('Invalid signed-number model.');
 let expected;
 if(q.id==='SN01'){if(m.magnitude<0||m.magnitude>20||![0,-1,1].includes(m.direction)||(m.magnitude===0)!==(m.direction===0))throw Error('Invalid reference.');expected=String(m.magnitude*m.direction);}
 if(q.id==='SN02'){const a=scalar(m.a),b=scalar(m.b);if(a.eq(b))throw Error('Comparison values must differ.');expected=a.n*b.d>b.n*a.d?'left':'right';if(new Set(q.options.map(o=>o.id)).size!==2||new Set(q.options.map(o=>scalar(o.label).toString())).size!==2)throw Error('Duplicate choices.');}
 if(q.id==='SN03')expected=String(m.a+(m.operation==='add'?m.b:-m.b));
 if(q.id==='SN04'){if(m.operation==='divide'&&m.b===0)throw Error('Zero divisor.');expected=m.operation==='divide'?new Q(m.a,m.b).toString():String(m.a*m.b);}
 if(q.id==='SN05'){if(m.d===0)throw Error('Zero divisor.');expected=new Q(m.a+m.b*m.c,m.d).toString();}
 if(q.id==='SN06')expected=String(m.final-m.initial);
 if(q.id==='SN07'){
  if(![1,2,4].includes(m.denominator)||!Number.isInteger(m.offset)||Math.abs(m.offset)>4)throw Error('Invalid number-line scale or position.');
  expected=snTickNames[m.offset+4];
 }
 if(q.id==='SN08'){
  const a=scalar(m.a),b=new Q(m.b),c=scalar(m.c),d=scalar(m.d);
  expected=(m.form==='subtract-product'?a.add(b.mul(c.add(d)).neg()):a.add(c).add(d.neg()).div(b)).toString();
 }
 if(q.id==='SN09'){
  const sum=m.first+m.second;
  expected=String({final:m.initial+sum,initial:m.initial,change:sum}[m.asked]);
 }
 if(q.answer!==expected||q.contract.answer!==expected)throw Error('Signed-number answer mismatch.');return q;
}

// src/math/signed-feedback.mjs

function signedFeedback(q,input){
 if(!q.id.startsWith('SN'))return null;
 if(q.id==='SN02')return {en:'Compare the two positions on the same number line. Further right means greater, including for negative values.',zh:'在同一條數線上比較位置；越右的數越大，負數也一樣。'};
 if(q.id==='SN07'&&input!==q.answer)return {en:'Find zero at E. Count equal intervals toward the signed value using the scale shown.',zh:'先找 E 點的零，再按刻度向有向數所在的一側數相同的小格。'};
 let value;try{value=scalar(input);}catch{return null;}const m=q.model;
 if(q.id==='SN01'&&value.eq(new Q(-Number(q.answer)))&&Number(q.answer)!==0)return {en:'That value uses the opposite side of the reference. Check whether the temperature is above or below 0 °C.',zh:'這個數值位於基準的另一側。請檢查氣溫是高於還是低於 0 °C。'};
 if(q.id==='SN03'&&m.operation==='subtract'&&m.b<0&&value.eq(new Q(m.a+m.b)))return {en:'This result adds the negative operand. The question subtracts it: add its opposite instead.',zh:'這個結果是加上該負數，但題目要求減去它；請改為加上它的相反數。'};
 if(q.id==='SN04'&&Number(q.answer)!==0&&value.eq(new Q(-Number(q.answer))))return {en:'Check the sign using an inverse multiplication or the sign pattern before changing the magnitude.',zh:'先用逆向乘法或符號規律檢查正負號，再檢查數值大小。'};
 if(q.id==='SN05'&&value.eq(new Q((m.a+m.b)*m.c,m.d))&&!value.eq(scalar(q.answer)))return {en:'This matches adding before multiplying. Inside the brackets, complete the multiplication first.',zh:'這與先相加再相乘的結果相同；括號內應先算乘法。'};
 if(q.id==='SN06'&&value.eq(new Q(m.final))&&!value.eq(scalar(q.answer)))return {en:'That is the final temperature. The question asks for the change: final minus initial.',zh:'這是最後氣溫；題目要求的是變化，即最後數值減最初數值。'};
 return null;
}

// src/math/expression-patterns.mjs

const exWords=(en,zh)=>({en,zh});

function setExpressionChoices(q,options,correct,int){
 for(let i=options.length-1;i>0;i--){
  const j=int(0,i);
  [options[i],options[j]]=[options[j],options[i]];
 }
 q.options=options;
 q.answer=correct;
 q.contract={type:'choice',answer:correct};
}

function groupedReading(q,int,pick){
 const group=pick(['fractions','powers']);
 const k=int(2,7);
 const entries=group==='fractions'?[
  ['shared',`(a + b)/${k}`,exWords(`The sum of a and b, divided by ${k}`,`a 與 b 的和除以 ${k}`),
   exWords(`Add a and b first. The fraction bar divides their whole sum by ${k}.`,`先把 a 與 b 相加。分數線表示把整個和除以 ${k}。`)],
  ['last',`a + b/${k}`,exWords(`The sum of a and the quotient of b by ${k}`,`a 加上 b 除以 ${k} 所得的商`),
   exWords(`Divide b by ${k}, then add a. Only b is above the fraction bar.`,`先把 b 除以 ${k}，再加 a。分數線上方只有 b。`)],
  ['divisor',`a/(b + ${k})`,exWords(`a divided by the sum of b and ${k}`,`a 除以 b 與 ${k} 的和`),
   exWords(`The denominator is the whole sum b + ${k}. Divide a by that sum.`,`分母是整個和 b + ${k}。把 a 除以這個和。`)]
 ]:[
  ['whole-square','(a + b)²',exWords('The square of the sum of a and b','a 與 b 的和的平方'),
   exWords('Add first, then square. For a = 2 and b = 3, the result is 5² = 25.','先求和，再平方。若 a = 2、b = 3，便得 5² = 25。')],
  ['two-squares','a² + b²',exWords('The sum of the squares of a and b','a 的平方與 b 的平方的和'),
   exWords('Square each quantity, then add. For a = 2 and b = 3, the result is 4 + 9 = 13.','先把兩個量各自平方，再相加。若 a = 2、b = 3，便得 4 + 9 = 13。')],
  ['twice','2(a + b)',exWords('Twice the sum of a and b','a 與 b 的和的兩倍'),
   exWords('Double the whole sum. For a = 2 and b = 3, the result is 2 × 5 = 10.','把整個和乘以 2。若 a = 2、b = 3，便得 2 × 5 = 10。')]
 ];
 const [reading,notation,,solution]=pick(entries);
 q.model=group==='fractions'?{kind:'grouped-reading',reading,k}:{kind:'grouped-reading',reading};
 q.math=notation;
 q.prompt=exWords('The letters a and b stand for positive numbers. Which phrase reads this expression correctly?','a 和 b 代表正數。哪個片語能準確表達這個代數式？');
 q.hint=group==='fractions'?exWords('Look at everything above and below the fraction bar.','留意分數線上方及下方各包括哪些量。'):exWords('Find the operation applied to the whole expression last.','找出整個代數式最後進行的運算。');
 q.solution=solution;
 setExpressionChoices(q,entries.map(([id,,label])=>({id,label})),reading,int);
}

function beadPattern(q,int){
 const perColumn=int(2,5),perEnd=int(1,3);
 q.model={kind:'bead-pattern',perColumn,perEnd};
 q.math='';
 q.diagram={type:'bead-pattern',perColumn,perEnd};
 q.prompt=exWords(
  `Design x has x columns of ${perColumn} filled beads and ${perEnd} open bead${perEnd===1?'':'s'} at each end. Write an expression in x for the total number of beads.`,
  `第 x 款圖案有 x 直行實心珠，每行 ${perColumn} 粒，左右兩端各有 ${perEnd} 粒空心珠。用 x 寫出珠的總數。`);
 q.answer=`${perColumn}x+${2*perEnd}`;
 q.contract={type:'expression',answer:q.answer};
 q.hint=exWords('Count the filled columns first. How many open beads stay in place when a column is added?','先數實心珠的直行。每多加一行，仍有多少粒空心珠留在兩端？');
 q.solution=exWords(
  `The filled columns contribute ${perColumn}x beads. The two ends contribute ${perEnd} + ${perEnd} = ${2*perEnd} beads, giving ${perColumn}x + ${2*perEnd} in total. At x = 3 this gives ${3*perColumn+2*perEnd}.`,
  `x 直行共有 ${perColumn}x 粒實心珠，兩端共有 ${perEnd} + ${perEnd} = ${2*perEnd} 粒空心珠，總數為 ${perColumn}x + ${2*perEnd}。代入 x = 3，得 ${3*perColumn+2*perEnd} 粒。`);
}

function squareInputResults(halves){
 const input=new Q(halves,2);
 const square=input.mul(input).toString();
 return {input:input.toString(),square,position:halves>0&&halves%2===0,side:halves>0};
}

function squareContexts(q,int,pick){
 const kind=pick(['position','length','zero','negative']);
 const halves=kind==='position'?2*int(1,9):kind==='length'?2*int(0,8)+1:kind==='negative'?-int(1,10):0;
 const {input,square,position,side}=squareInputResults(halves);
 q.model={kind:'square-contexts',halves};
 q.math='x²';
 q.prompt=exWords(
  `Try x = ${input} in two settings. In the sequence 1, 4, 9, …, x is the position counted from 1. For a square of positive side length, x is its side in cm. Which results are possible?`,
  `在兩種情況下試用 x = ${input}。在數列 1、4、9、…… 中，x 是從 1 開始計的項數位置；在邊長為正數的正方形中，x 是以厘米計的邊長。哪些結果成立？`);
 const both=value=>exWords(`Term ${value} and area ${value} cm²`,`項值為 ${value}，面積為 ${value} 平方厘米`);
 const area=value=>exWords(`Area ${value} cm² only`,`只可求得面積 ${value} 平方厘米`);
 const options=[{id:'both',label:both(square)},{id:'area',label:area(square)},{id:'neither',label:exWords('Neither setting accepts this input','兩種情況都不能使用這個輸入值')}];
 if(side&&String(halves)!==square)options.push({id:'double',label:(position?both:area)(String(halves))});
 q.hint=exWords('Decide where the input is allowed first. Then multiply the input by itself wherever it can be used.','先判斷哪些情況容許這個輸入值，再在適用的情況下把輸入值自乘。');
 if(position)q.solution=exWords(`${input} is a positive whole number. It can be a position or a side length. ${input} × ${input} = ${square}, so the term is ${square} and the area is ${square} cm².`,`${input} 是正整數，可表示項的位置或正方形的邊長。${input} × ${input} = ${square}，所以項值是 ${square}，面積是 ${square} 平方厘米。`);
 else if(side)q.solution=exWords(`${input} is a positive length between two whole numbers. It can be a side length in cm. Its square is (${input}) × (${input}) = ${square}, so the area is ${square} cm². Sequence positions must be whole numbers.`,`${input} 是介乎兩個整數之間的正數，可以作為以厘米計的邊長。自乘得 (${input}) × (${input}) = ${square}，面積是 ${square} 平方厘米。項的位置必須是正整數。`);
 else q.solution=exWords(`Positions start at 1 and each square here has a positive side length. The input ${input} satisfies neither condition.`,`項的位置由 1 開始，而題中正方形的邊長必須為正數。${input} 並不符合這兩個條件。`);
 setExpressionChoices(q,options,position?'both':side?'area':'neither',int);
}

// src/math/expressions.mjs

const eb=(en,zh)=>({en,zh});
const expressionFamilies=[
 {id:'EX01',title:eb('Words to an expression','由文字寫出代數式'),objective:'JS-7-1',contract:'expression'},
 {id:'EX02',title:eb('Read an expression in words','以文字理解代數式'),objective:'JS-7-2',contract:'choice'},
 {id:'EX03',title:eb('Write a formula with two quantities','用兩個量寫公式'),objective:'JS-7-1',contract:'manual'},
 {id:'EX04',title:eb('Propose and explain a sequence pattern','提出並解釋數列規律'),objective:'JS-7-3',contract:'manual'},
 {id:'EX05',title:eb('Evaluate a supplied general term','由已知通項求指定項'),objective:'JS-7-3',contract:'number'},
 {id:'EX06',title:eb('Follow an input–output rule','依輸入輸出規則計算'),objective:'JS-7-4',contract:'number'},
 {id:'EX07',title:eb('Read a fraction bar or a square','讀懂分數線或平方的意思'),objective:'JS-7-2',contract:'choice'},
 {id:'EX08',title:eb('Write a rule for a growing bead pattern','寫出珠飾圖案的規則'),objective:'JS-7-1',contract:'expression'},
 {id:'EX09',title:eb('Use the square rule in two settings','在兩種情況下運用平方規則'),objective:'JS-7-4',contract:'choice'}
].map(f=>({...f,topic:'js-7',version:f.id==='EX05'?2:1,state:'implemented-author-draft',source:'EDB JS 2017; explanatory notes 2020; independent review pending'}));
function expressionRandom(seed){let state=2166136261;for(const c of seed)state=Math.imul(state^c.charCodeAt(0),16777619);return()=>{state+=0x6d2b79f5;let t=state;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function sequenceValue(rule,n){if(!Number.isInteger(n)||n<1||n>20)throw Error('Unsupported sequence index.');const rules={odd:()=>2*n-1,even:()=>2*n,square:()=>n*n,triangular:()=>n*(n+1)/2};if(!rules[rule])throw Error('Unknown sequence rule.');return rules[rule]();}
function sequenceFormula(rule){return {odd:'2n − 1',even:'2n',square:'n²',triangular:'n(n + 1)/2'}[rule];}
function expressionExposureKey(id,model){
 // Changing one negative input to another repeats the same decision in both settings.
 const observed=id==='EX09'&&model.halves<0?{kind:model.kind,input:'negative'}:model;
 return id+':'+JSON.stringify(observed);
}
function generateExpression(id,seed,version=id==='EX05'?2:1){
 if(version!==1&&!(id==='EX05'&&version===2))throw Error('This expression-family version is unavailable.');
 if(typeof seed!=='string'||seed.length>80)throw Error('Invalid seed.');
 const family=expressionFamilies.find(f=>f.id===id);if(!family)throw Error('Unknown expression family.');
 const random=expressionRandom(id+':'+seed),int=(a,b)=>Math.floor(random()*(b-a+1))+a,pick=a=>a[int(0,a.length-1)];
 const q={id,seed,version,objective:family.objective,marks:family.contract==='manual'?3:1,lines:family.contract==='manual'?5:3,resourceState:'author-draft'};
 if(id==='EX01'){
  const a=int(2,9),b=int(1,12),mode=pick(['scale-sum','less-than','subtract-from']);q.model={kind:'words',a,b,mode};q.math='x';
  const templates={
   'scale-sum':{answer:`${a}*(x+${b})`,prompt:eb(`Write an expression for ${a} times the sum of x and ${b}.`,`以代數式表示「x 與 ${b} 的和的 ${a} 倍」。`),solution:eb(`First form x + ${b}, then multiply the whole sum by ${a}: ${a}(x + ${b}). Equivalent expressions are accepted; expansion is not required.`,`先寫 x + ${b}，再把整個和乘以 ${a}，得 ${a}(x + ${b})。可用等價代數式，不必展開。`)},
   'less-than':{answer:`${a}*x-${b}`,prompt:eb(`Write an expression for ${b} less than ${a} times x.`,`以代數式表示「x 的 ${a} 倍減去 ${b}」。`),solution:eb(`${a} times x is ${a}x. Subtract ${b} from it: ${a}x − ${b}.`, `x 的 ${a} 倍是 ${a}x，再減去 ${b}，得 ${a}x − ${b}。`)},
   'subtract-from':{answer:`${b}-${a}*x`,prompt:eb(`Subtract ${a} times x from ${b}. Write an expression.`,`以代數式表示「${b} 減去 x 的 ${a} 倍」。`),solution:eb(`The starting quantity is ${b}; subtract ${a}x from it: ${b} − ${a}x.`,`起初的量是 ${b}，從它減去 ${a}x，得 ${b} − ${a}x。`)}}
  Object.assign(q,templates[mode]);q.contract={type:'expression',answer:q.answer};q.hint=eb('Identify what is being multiplied or subtracted as a whole. Preserve the order and grouping.','先找出整個被乘或被減的量，保留運算次序和分組。');
 }else if(id==='EX02'){
  const mode=pick(['grouped','two-variables']),a=int(2,6),b=int(1,9);q.model=mode==='grouped'?{kind:'reading',mode,a,b}:{kind:'reading',mode};q.math=mode==='grouped'?`${a}(x + ${b})`:'bh';q.answer='meaning';
  q.prompt=eb('Choose the phrase that describes the expression.','選出能表達此代數式的文字片語。');
  q.options=mode==='grouped'?[
   {id:'meaning',label:eb(`${a} times the sum of x and ${b}`,`x 與 ${b} 的和的 ${a} 倍`)},
   {id:'outside-add',label:eb(`The sum of ${a} times x and ${b}`,`x 的 ${a} 倍與 ${b} 的和`)},
   {id:'inside-subtract',label:eb(`${a} times the difference x minus ${b}`,`x 減去 ${b} 所得差的 ${a} 倍`)}
  ]:[{id:'meaning',label:eb('The product of b and h','b 與 h 的積')},{id:'sum',label:eb('The sum of b and h','b 與 h 的和')},{id:'quotient',label:eb('b divided by h','b 除以 h')}];
  for(let i=q.options.length-1;i>0;i--){const j=int(0,i);[q.options[i],q.options[j]]=[q.options[j],q.options[i]];}
  q.contract={type:'choice',answer:q.answer};q.hint=eb('Read the operation and its grouping. Adjacent variable letters represent multiplication, not a two-digit number.','先讀運算及分組；相鄰的變量字母表示相乘，不是兩位數。');
  q.solution=mode==='grouped'?eb(`The brackets group x + ${b}; the factor ${a} multiplies this entire sum.`,`括號把 x + ${b} 分為一組；${a} 乘以整個和。`):eb('bh means b × h, the product of b and h.','bh 即 b × h，是 b 與 h 的積。');
 }else if(id==='EX03'){
  const shape=pick(['triangle','rectangle']);q.model={kind:'area-formula',shape};q.math='A = ?';q.answer=shape==='triangle'?'b*h/2':'b*h';q.contract={type:'manual'};q.manualReason=true;
  q.prompt=shape==='triangle'?eb('A triangle has base b and perpendicular height h, both positive lengths. Complete A = __ and explain the factor 1/2.','三角形的底為 b、垂直高度為 h，兩者均為正長度。完成 A = __，並解釋因數 1/2。'):eb('A rectangle has length b and width h, both positive lengths. Complete its area formula A = __ and explain the roles of b and h.','長方形的長為 b、闊為 h，兩者均為正長度。完成面積公式 A = __，並解釋 b、h 的作用。');
  q.hint=shape==='triangle'?eb('Compare two identical triangles with a parallelogram of base b and height h.','把兩個相同三角形與底為 b、高為 h 的平行四邊形比較。'):eb('Area combines the two perpendicular lengths by multiplication.','面積由兩條互相垂直的長度相乘而得。');
  q.solution=shape==='triangle'?eb('A = bh/2. Two congruent copies form a parallelogram of area bh, so each triangle has half that area. Equivalent formulas such as hb/2 or 0.5bh are valid.','A = bh/2。兩個全等三角形可拼成面積為 bh 的平行四邊形，因此一個三角形佔其一半。hb/2、0.5bh 等等價公式亦可。'):eb('A = bh. Multiply length b by width h; the area has square units. hb is an equivalent formula.','A = bh，把長 b 乘以闊 h；面積使用平方單位。hb 是等價公式。');
  q.reasonRubric=eb('Manual review of the whole response: variables have the stated meanings; the formula models area; the explanation justifies multiplication and, for a triangle, halving. Accept equivalent valid formulas.','整份作答需人工評閱：變量意思正確、公式能表示面積，並能解釋相乘及三角形面積的一半因數。接受合理的等價公式。');
  q.diagram={type:'area-formula',shape};
 }else if(id==='EX04'){
  const rule=pick(['odd','even','square','triangular']),start=int(1,4),terms=Array.from({length:4},(_,i)=>sequenceValue(rule,start+i));q.model={kind:'open-sequence',rule,start,terms};q.math=terms.join(', ')+', ?';q.answer=String(sequenceValue(rule,start+4));q.contract={type:'manual'};q.manualReason=true;q.nonUnique=true;
  const names={odd:eb('consecutive odd numbers','連續奇數'),even:eb('consecutive even numbers','連續偶數'),square:eb('consecutive square numbers','連續正方形數'),triangular:eb('consecutive triangular numbers','連續三角形數')};
  q.prompt=eb('Suggest one possible next term. Explain a rule that fits all four given terms. Is that continuation forced by the four terms alone?','提出一個可能的下一項，並解釋符合所有四個已知項的規律。只憑這四項，延伸結果是否唯一？');
  q.hint=eb('Look for a familiar number pattern or consecutive differences, but explain your chosen rule. A finite prefix does not force one continuation.','可觀察熟悉的數列或相鄰項的差，但要解釋所選規律。有限的已知項不能唯一確定延伸。');
  q.solution=eb(`One possible next term is ${q.answer}, continuing ${names[rule].en}. A different clearly explained rule fitting every given term may give a different continuation. The prefix alone does not force a unique next term.`,`一個可能的下一項是 ${q.answer}，按${names[rule].zh}延伸。若另一個清楚的規律符合所有已知項，也可以有不同的下一項；只憑有限項不能確定唯一延伸。`);
  q.reasonRubric=eb('Manual review: the rule must fit all four given terms and the proposed next term. Acknowledge non-uniqueness. A different consistent rule is not wrong merely because it differs from the model. No algebraic recurrence is required.','人工評閱：規律須符合所有四個已知項及所提下一項，並指出延伸並非唯一。其他一致的規律不會只因不同於參考例子而算錯；不要求代數遞推式。');q.diagram={type:'sequence-cards',terms};
 }else if(id==='EX05'){
  const rule=pick(['odd','even','square','triangular']),n=int(1,12);q.model={kind:'general-term',rule,n};q.answer=String(sequenceValue(rule,n));q.math=`aₙ = ${sequenceFormula(rule)}; n = ${n}`;q.contract={type:'number',answer:q.answer,form:'number-literal'};
  q.prompt=eb(`The general term is supplied. Find a${n}, the term at position ${n}.`,`已給定數列通項。求第 ${n} 項 a${n}。`);q.hint=eb('Replace every n in the supplied rule by the requested position. The index and the term value are different roles.','把規則中的每個 n 都換成指定項的位置；項的位置和項的值作用不同。');
  q.solution=eb(`Use n = ${n} in ${sequenceFormula(rule)} to obtain ${q.answer}. The explicit general term determines this value; it is not a guess from a prefix.`,`把 n = ${n} 代入 ${sequenceFormula(rule)}，得 ${q.answer}。這個值由已知通項決定，不是僅憑前幾項猜測。`);q.diagram={type:'term-table',n};
  if(version===2){
   const subscript=String(n).replace(/\d/g,digit=>'₀₁₂₃₄₅₆₇₈₉'[Number(digit)]);
   const substitution={odd:`2 × ${n} − 1`,even:`2 × ${n}`,square:`${n} × ${n}`,triangular:`${n} × (${n} + 1) / 2`}[rule];
   q.prompt=eb(`Use the given general term to find a${subscript}, the term at position ${n}.`,`根據已知通項，求第 ${n} 項 a${subscript}。`);
   q.solution=eb(`Replace each n with ${n}. Then a${subscript} = ${substitution} = ${q.answer}.`,`把每個 n 換成 ${n}，得 a${subscript} = ${substitution} = ${q.answer}。`);
  }
 }else if(id==='EX07'){
  groupedReading(q,int,pick);
 }else if(id==='EX08'){
  beadPattern(q,int);
 }else if(id==='EX09'){
  squareContexts(q,int,pick);
 }else{
  const rule=pick(['affine','square-plus']),a=int(2,6),b=int(-4,4),input=int(-5,5);q.model=rule==='affine'?{kind:'machine',rule,a,b,input}:{kind:'machine',rule,b,input};q.answer=String((rule==='affine'?a*input:input*input)+b);q.contract={type:'number',answer:q.answer,form:'number-literal'};
  const processing=rule==='affine'?eb(`multiply by ${a}, then ${b<0?'subtract':'add'} ${Math.abs(b)}`,`先乘以 ${a}，再${b<0?'減去':'加上'} ${Math.abs(b)}`):eb(`square the whole input, then ${b<0?'subtract':'add'} ${Math.abs(b)}`,`先把整個輸入值平方，再${b<0?'減去':'加上'} ${Math.abs(b)}`);
  q.math=`${rule==='affine'?a+'x':'x²'} ${b<0?'−':'+'} ${Math.abs(b)}; x = (${input})`;q.prompt=eb(`A machine follows this rule: ${processing.en}. Find the output for input ${input}.`,`機器按規則處理：${processing.zh}。輸入 ${input} 時，求輸出。`);
  q.hint=eb('Follow the stated processing order. Put a negative input in brackets before squaring.','按指定次序處理；負的輸入值在平方前須放入括號。');
  q.solution=eb(`For input ${input}, the first operation gives ${rule==='affine'?a*input:input*input}; applying the remaining ${b<0?'subtraction':'addition'} gives ${q.answer}. The same input under the same rule gives the same output.`,`輸入 ${input}，第一步得 ${rule==='affine'?a*input:input*input}；再${b<0?'減去':'加上'} ${Math.abs(b)}，得 ${q.answer}。相同輸入按同一規則會得到相同輸出。`);
  q.diagram={type:'input-output',input,processing};
 }
 q.exposureKey=expressionExposureKey(id,q.model);return q;
}

// src/math/equation-models.mjs

const equationWords=(en,zh)=>({en,zh});
const equationTerm=n=>n===1?'x':n===-1?'−x':String(n).replace('-','−')+'x';
const equationOffset=n=>n===0?'':n<0?' − '+Math.abs(n):' + '+n;
const equationInteger=n=>String(n).replace('-','−');

function bothSidesQuestion(q,int,pick){
 const coefficients=[-5,-4,-3,-2,-1,1,2,3,4,5];
 const a=pick(coefficients.filter(n=>Math.abs(n)>1)),d=pick(coefficients.filter(n=>n!==a));
 const b=pick([-5,-4,-3,-2,-1,1,2,3,4,5]),c=int(-8,8);
 const root=new Q(int(-16,16),pick([1,2,3,4])),constant=a*b+c;
 const e=new Q(a-d).mul(root).add(new Q(constant)),step=new Q(a-d).mul(root);
 const left=equationInteger(a)+'(x'+equationOffset(b)+')'+equationOffset(c);
 const right=equationTerm(d)+(e.n===0n?'':e.n<0n?' − '+e.neg():' + '+e);
 const expanded=equationTerm(a)+equationOffset(constant)+' = '+right;
 const value=new Q(d).mul(root).add(e);
 q.model={kind:'both-sides',a,b,c,d,e:e.toString()};
 q.math=left+' = '+right;q.answer=root.toString();
 q.prompt=equationWords('Solve for x. Substitute your answer into both sides of the original equation.','求 x，並把答案代入原方程兩邊檢驗。');
 q.hint=equationWords('Expand the bracket. Collect the x terms on one side and the constants on the other.','先展開括號，再把含 x 的項和常數項分別集中在等號兩邊。');
 q.solution=equationWords(`Expanding gives ${expanded}. Collecting terms gives ${equationTerm(a-d)} = ${step}, so x = ${root}. Substitution in the original equation gives ${value} on each side.`,`展開得 ${expanded}。移項並合併同類項，得 ${equationTerm(a-d)} = ${step}，所以 x = ${root}。代回原方程，兩邊均為 ${value}。`);
 q.contract={type:'number',answer:q.answer,form:'number-literal'};
 q.diagram={type:'equation-balance',left,right};
}

function fractionEquation(q,pick){
 // The distinct coefficients 1/a and 1/b guarantee a unique root.
 const [a,b,multiple]=pick([[2,3,6],[3,2,6],[2,5,10],[5,2,10],[4,6,12],[6,4,12],[3,5,15],[5,3,15]]);
 const s=pick([-7,-5,-4,-3,-2,-1,1,2,3,4,5,7]),t=pick([-8,-6,-4,-3,-2,-1,1,2,3,4,6,8].filter(n=>n!==s));
 const u=multiple/a,v=multiple/b,root=new Q(v*t-u*s,u-v),common=root.add(new Q(s)).div(new Q(a));
 const left='(x'+equationOffset(s)+')',right='(x'+equationOffset(t)+')';
 const cleared=(u===1?'':u)+left+' = '+(v===1?'':v)+right;
 q.model={kind:'constant-denominators',a,b,s,t};
 q.math=left+'/'+a+' = '+right+'/'+b;
 q.prompt=equationWords('Solve the equation and check your value in the original fractions.','解方程，並把所得數值代入原來的兩個分式檢驗。');
 q.answer=root.toString();
 q.hint=equationWords('Find a common multiple of the denominators. Multiply each complete side by it, keeping each numerator together.','找出兩個分母的公倍數。兩邊同乘這個數，並把每個分子視為一個整體。');
 q.solution=equationWords(`Multiply both sides by ${multiple} to obtain ${cleared}. Expanding and collecting gives ${equationTerm(u-v)} = ${v*t-u*s}, so x = ${root}. Both original fractions then equal ${common}.`,`兩邊同乘 ${multiple}，得 ${cleared}。展開並合併同類項，得 ${equationTerm(u-v)} = ${v*t-u*s}，所以 x = ${root}。代回後，兩個分式的值均為 ${common}。`);
 q.contract={type:'number',answer:q.answer,form:'number-literal'};
}

function shelfEquation(q,int){
 const moved=int(2,9),lower=int(3,18);
 const upper=lower+2*moved;
 q.model={kind:'shelf-transfer',lower,moved};
 q.math='';q.answer=`x - ${moved} = ${lower} + ${moved}`;
 q.prompt=equationWords(`The lower shelf has ${lower} books. After ${moved} books move from the upper shelf to the lower shelf, the shelves hold equal numbers. Let x be the original number on the upper shelf. Write an equation and explain what each side counts.`,`下層書架原有 ${lower} 本書。從上層移 ${moved} 本到下層後，兩層的書本數目相同。設上層原有 x 本書。列出方程，並解釋兩邊各代表甚麼。`);
 q.hint=equationWords('Track the books leaving one shelf and arriving on the other. Compare the two counts after the move.','留意哪一層的書減少、哪一層的書增加。比較移動後兩層的數目。');
 q.solution=equationWords(`After the move the upper shelf has x − ${moved} books and the lower shelf has ${lower} + ${moved}. One model is x − ${moved} = ${lower} + ${moved}. It gives x = ${upper}. Both shelves then have ${lower+moved} books.`,`移動後，上層有 x − ${moved} 本，下層有 ${lower} + ${moved} 本。可列方程 x − ${moved} = ${lower} + ${moved}，得上層原有 ${upper} 本。移動後兩層各有 ${lower+moved} 本。`);
 q.manualReason=true;q.contract={type:'manual'};
 q.reasonRubric=equationWords('Credit an equation that represents the transfer and an explanation of both counts. Accept reversed sides or an equivalent rearrangement supported by the pupil’s reasoning.','評閱方程是否反映書本的轉移，並檢查對兩個數量的解釋。接受左右互換或合理說明的等價方程。');
 q.diagram={type:'shelf-transfer'};
}

function perimeterEquation(q,int){
 const width=new Q(int(5,21),2),extra=int(2,8),length=width.add(new Q(extra));
 const perimeter=width.add(length).mul(new Q(2)).toString();
 q.model={kind:'perimeter-length',extra,perimeter};
 q.math='';q.answer=length.toString();q.answerUnit=equationWords('cm','厘米');
 q.prompt=equationWords(`A rectangle has perimeter ${perimeter} cm. Its length is ${extra} cm greater than its width. Let x be its width in cm. Form an equation and find the length. Check the perimeter.`,`一個長方形的周界為 ${perimeter} 厘米，長比闊多 ${extra} 厘米。設闊為 x 厘米。列方程求長，並檢驗周界。`);
 q.hint=equationWords('Count two widths and two lengths. After finding x, use the difference to find the requested length.','周界包含兩條闊邊和兩條長邊。求出 x 後，利用長和闊的差求所問的長。');
 q.solution=equationWords(`The four sides give 2x + 2(x + ${extra}) = ${perimeter}. Hence 4x = ${Number(perimeter)-2*extra} and the width is ${width} cm. The length is ${width} + ${extra} = ${length} cm. Check: 2 × (${width} + ${length}) = ${perimeter} cm.`,`四條邊給出 2x + 2(x + ${extra}) = ${perimeter}，所以 4x = ${Number(perimeter)-2*extra}，闊為 ${width} 厘米。長為 ${width} + ${extra} = ${length} 厘米。檢驗：2 × (${width} + ${length}) = ${perimeter} 厘米。`);
 q.manualReason=true;q.contract={type:'number',answer:q.answer,form:'number-literal'};
 q.reasonRubric=equationWords('Look for two lengths and two widths in the model, the length in centimetres, and a check against the stated perimeter.','檢查方程有否計入兩條長邊和兩條闊邊、答案是否以厘米表示長，以及有否代回原周界檢驗。');
 q.diagram={type:'perimeter-length'};
}

// src/math/equations.mjs


const equationFamilies=[
 {id:'EQ01',title:{en:'Test a proposed solution',zh:'檢驗所提的解'},objective:'JS-8-1',contract:'choice'},
 {id:'EQ02',title:{en:'Undo an operation chain',zh:'逆轉運算鏈'},objective:'JS-8-1',contract:'number'},
 {id:'EQ03',title:{en:'Repair an invalid bracket step',zh:'修正錯誤的括號步驟'},objective:'JS-8-1',contract:'choice'},
 {id:'EQ04',title:{en:'Unknowns on both sides',zh:'兩邊均有未知數'},objective:'JS-8-1',contract:'number'},
 {id:'EQ05',title:{en:'Form a contextual equation',zh:'從情境建立方程'},objective:'JS-8-2',contract:'choice'},
 {id:'EQ06',title:{en:'Solve and interpret a model',zh:'解模型並解釋結果'},objective:'JS-8-3',contract:'number'},
 {id:'EQ07',title:{en:'Clear constant denominators',zh:'消去常數分母'},objective:'JS-8-1',contract:'number'},
 {id:'EQ08',title:{en:'Write a book-transfer equation',zh:'為書本調動列方程'},objective:'JS-8-2',contract:'manual'},
 {id:'EQ09',title:{en:'From perimeter to length',zh:'由周界求長'},objective:'JS-8-3',contract:'number'}
].map(f=>({...f,topic:'js-8',version:f.id==='EQ04'?2:1,state:'implemented-author-draft',source:'EDB JS 2017; explanatory notes 2020; independent review pending'}));
const qb=(en,zh)=>({en,zh});
function equationRandom(seed){let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h+=0x6d2b79f5;let v=h;v=Math.imul(v^v>>>15,v|1);v^=v+Math.imul(v^v>>>7,v|61);return((v^v>>>14)>>>0)/4294967296;};}
const affineText=(a,b)=>`(${a})x ${b<0?'−':'+'} ${Math.abs(b)}`;
function generateEquation(id,seed,version=id==='EQ04'?2:1){
 if(version!==1&&!(id==='EQ04'&&version===2))throw Error('This equation question version is unavailable.');
 if(typeof seed!=='string'||seed.length>80)throw Error('Invalid seed.');
 const family=equationFamilies.find(f=>f.id===id);if(!family)throw Error('Unknown equation family.');
 const rnd=equationRandom(id+':'+seed),int=(a,b)=>Math.floor(rnd()*(b-a+1))+a,pick=a=>a[int(0,a.length-1)],nonzero=()=>pick([-6,-5,-4,-3,-2,-1,1,2,3,4,5,6]);
 const q={id,seed,version,objective:family.objective,marks:[2,2,3,2,2,3,2,3,3][Number(id.slice(2))-1],lines:5,resourceState:'author-draft'};
 const shuffle=options=>{for(let i=options.length-1;i>0;i--){const j=int(0,i);[options[i],options[j]]=[options[j],options[i]];}return options;};
 if(id==='EQ04'&&version===2)bothSidesQuestion(q,int,pick);
 else if(id==='EQ07')fractionEquation(q,pick);
 else if(id==='EQ08')shelfEquation(q,int);
 else if(id==='EQ09')perimeterEquation(q,int);
 else if(id==='EQ01'||id==='EQ02'){
  const a=nonzero(),b=int(-12,12),root=new Q(int(-20,20),pick([1,2,3,4])),c=new Q(a).mul(root).add(new Q(b)).toString();
  q.math=`${affineText(a,b)} = ${c}`;
  if(id==='EQ01'){
   const candidate=(rnd()<.5?root:root.add(new Q(pick([-2,-1,1,2]),2))).toString(),left=new Q(a).mul(scalar(candidate)).add(new Q(b));
   q.model={kind:'candidate',a,b,c,candidate};q.answer=left.eq(scalar(c))?'yes':'no';q.options=shuffle([{id:'yes',label:qb('Yes, it is a solution','是，它是方程的解')},{id:'no',label:qb('No, it is not a solution','不是，它不是方程的解')}]);
   q.prompt=qb(`Does x = ${candidate} solve this original equation? Compare both sides and explain.`,`x = ${candidate} 是否為這個原方程的解？比較兩邊並解釋。`);
   q.hint=qb('Substitute the proposed value into the original left side, then compare with the original right side.','把所提的數值代入原方程左邊，再與原方程右邊比較。');
   q.solution=qb(`At x = ${candidate}, the left side is (${a})×(${candidate})+(${b}) = ${left}; the right side is ${c}. They ${q.answer==='yes'?'are equal, so this is':'are not equal, so this is not'} a solution.`,`當 x = ${candidate}，左邊為 (${a})×(${candidate})+(${b}) = ${left}；右邊為 ${c}。兩邊${q.answer==='yes'?'相等，所以這是':'不相等，所以這不是'}方程的解。`);
   q.manualReason=true;q.reasonRubric=qb('Manually review substitution into the original equation and an explicit comparison of both side values. A correct selection alone does not verify this explanation.','人工評閱：須代入原方程，並明確比較兩邊的值。選項正確不代表解釋已獲核實。');
   q.diagram={type:'equation-check',candidate,left:`(${a})×(${candidate})+(${b})`,right:c};
  }else{
   q.model={kind:'affine',a,b,c};q.answer=root.toString();q.prompt=qb('Solve the equation. Enter the value of x.','解方程，輸入 x 的值。');
   const remainder=scalar(c).add(new Q(-b)).toString();
   q.hint=qb('Subtract the constant from both sides, then divide both sides by the nonzero coefficient.','兩邊同減常數項，再同除以非零的系數。');
   q.solution=qb(`Subtract ${b} from both sides: (${a})x = ${remainder}. Divide both sides by ${a}: x = ${root}. Check in the original: (${a})×(${root})+(${b}) = ${c}.`,`兩邊同減 ${b}，得 (${a})x = ${remainder}；再同除以 ${a}，得 x = ${root}。代回原式檢驗：(${a})×(${root})+(${b}) = ${c}。`);
   q.diagram={type:'equation-steps',lines:[qb(`Original: ${q.math}`,`原式：${q.math}`),qb(`Apply the same subtraction (−${b}) to both sides.`,`兩邊進行相同的減法（減 ${b}）。`),qb(`Then divide both sides by ${a}.`,`再把兩邊同除以 ${a}。`)]};
  }
 }else if(id==='EQ03'){
  const a=int(2,6),b=int(1,6),c=pick([-12,-10,-8,-6,-4,-2,2,4,6,8,10,12]);q.model={kind:'repair',a,b,c};q.math=`${a}(x − ${b}) = ${c}`;q.answer='distributed';
  const correct=`${a}x − ${a*b} = ${c}`,wrong=`${a}x − ${b} = ${c}`;
  q.options=shuffle([{id:'distributed',label:correct},{id:'unchanged',label:wrong},{id:'wrong-sign',label:`${a}x + ${a*b} = ${c}`}]);
  q.prompt=qb(`A learner replaces the original equation by ${wrong}. Choose a correct replacement for that line and explain the error.`,`某同學把原方程改寫為 ${wrong}。選出可正確取代該行的式子，並解釋錯誤。`);
  q.hint=qb('The factor outside the brackets multiplies every term inside, including the signed constant.','括號外的因數須乘以括號內每一項，包括帶正負號的常數項。');
  q.solution=qb(`Use ${correct}. The factor ${a} multiplies both x and −${b}; the proposed line multiplied only x. The original equation has exactly one solution, x = ${new Q(c,a).add(new Q(b))}.`,`應為 ${correct}。因數 ${a} 須同時乘以 x 和 −${b}；所提的步驟只乘了 x。原方程只有一個解，x = ${new Q(c,a).add(new Q(b))}。`);
  q.manualReason=true;q.reasonRubric=qb('Manually review an explanation that the factor multiplies every term, including the negative constant. The selected line is checked separately.','人工評閱解釋：因數須乘以每一項，包括負的常數項。所選式子與解釋分開核對。');
  q.diagram={type:'equation-steps',lines:[qb(`Original: ${q.math}`,`原式：${q.math}`),qb(`Proposed line (not valid): ${wrong}`,`所提步驟（不成立）：${wrong}`)]};
 }else if(id==='EQ04'){
  const a=nonzero(),d=pick([-5,-4,-3,-2,-1,0,1,2,3,4,5].filter(x=>x!==a)),b=int(-6,6),c=int(-12,12),root=new Q(int(-18,18),pick([1,2,3,4])),e=new Q(a-d).mul(root).add(new Q(a*b+c)).toString();
  q.model={kind:'both-sides',a,b,c,d,e};q.math=`${a}(x + (${b})) + (${c}) = (${d})x + (${e})`;q.answer=root.toString();
  q.prompt=qb('Solve the equation. Keep both original sides available for checking.','解方程，並保留原方程兩邊以供檢驗。');
  q.hint=qb('Expand the bracket, subtract the same variable term on both sides, then isolate x. The collected coefficient is nonzero.','先展開括號，再把兩邊同減相同的未知數項，然後求 x。合併後的系數不為零。');
  const constant=a*b+c,right=scalar(e).add(new Q(-constant)),check=new Q(d).mul(root).add(scalar(e));
  q.solution=qb(`Expand to (${a})x+(${constant}) = (${d})x+(${e}). Subtract (${d})x and ${constant} from both sides: (${a-d})x = ${right}. Thus x = ${root}. In the original equation both sides equal ${check}.`,`展開得 (${a})x+(${constant}) = (${d})x+(${e})。兩邊同減 (${d})x 和 ${constant}，得 (${a-d})x = ${right}，所以 x = ${root}。代回原方程，兩邊均等於 ${check}。`);
  q.diagram={type:'equation-balance',left:`${a}(x+(${b}))+(${c})`,right:`(${d})x+(${e})`};
 }else{
  const fixed=int(2,15),rate=id==='EQ06'?2*int(1,5):int(2,8),root=id==='EQ06'?new Q(int(1,24),2):new Q(int(2,12)),total=new Q(rate).mul(root).add(new Q(fixed)).toString();
  q.model={kind:id==='EQ05'?'model-choice':'rental',fixed,rate,total};q.math=id==='EQ05'?'x = ?':'x = ?';q.diagram={type:'fee-table',fixed,rate,total,unit:id==='EQ06'?'hour':'game'};
  if(id==='EQ05'){
   q.answer='fixed-plus-rate';q.options=shuffle([{id:'fixed-plus-rate',label:`${rate}x + ${fixed} = ${total}`},{id:'fixed-repeated',label:`(${rate} + ${fixed})x = ${total}`},{id:'swapped',label:`${fixed}x + ${rate} = ${total}`}]);
   // Equal fixed/rate would make the swapped option identical. Use a distinct missing-fixed option instead.
   if(fixed===rate)q.options.find(o=>o.id==='swapped').label=`${rate}x = ${total}`;
   q.prompt=qb(`Entry costs $${fixed} once and each game costs $${rate}. The total is $${total}. Let x be the number of games. Choose an equation and explain the two costs.`,`入場費一次 $${fixed}，每局遊戲 $${rate}，總費用 $${total}。設遊戲局數為 x。選出方程，並解釋兩種費用。`);
   q.hint=qb('The fixed fee is paid once. The per-game charge is paid x times.','固定費用只付一次；每局費用須付 x 次。');
   q.solution=qb(`The repeated cost is ${rate}x and the one-time cost is ${fixed}, so ${rate}x+${fixed}=${total}. The fixed fee is not repeated.`,`重複費用為 ${rate}x，加上一次的固定費用 ${fixed}，得 ${rate}x+${fixed}=${total}。固定費用不會按局數重複。`);
   q.reasonRubric=qb('Manually review the definition of x, the rate multiplied by x, the fixed fee paid once, and the total on the other side.','人工評閱：說清 x 的定義、每局費用乘以 x、固定費用只付一次，以及另一邊的總費用。');
  }else{
   q.answer=root.toString();q.answerUnit=qb('hours','小時');q.prompt=qb(`A rental costs $${fixed} once plus $${rate} per hour. Half-hours are allowed and charged proportionally. The total is $${total}. Let x be the rental time in hours. Find x; write your equation and explain why the time is allowed.`,`租用費為一次 $${fixed}，另加每小時 $${rate}。可按半小時租用，費用按比例計算。總費用 $${total}。設租用時間為 x 小時。求 x，寫出方程並解釋時間是否符合規定。`);
   q.hint=qb('Remove the one-time charge before dividing by the hourly rate. Check the half-hour condition and original total.','先扣去一次費用，再除以每小時費用；檢查半小時的規定和原來總費用。');
   const remainder=scalar(total).add(new Q(-fixed));
   q.solution=qb(`Let x be hours: ${fixed}+${rate}x=${total}. Then ${rate}x=${remainder}, so x=${root} hours. This is a positive multiple of half an hour. Check: ${fixed}+${rate}×(${root})=${total}.`,`設時間為 x 小時：${fixed}+${rate}x=${total}，得 ${rate}x=${remainder}，所以 x=${root} 小時。這是半小時的正整數倍，符合規定。檢驗：${fixed}+${rate}×(${root})=${total}。`);
   q.reasonRubric=qb('Manually review a defined unknown in hours, an equivalent fixed-plus-rate equation, substitution into the total, and the positive half-hour interpretation. Automatic final-value correctness does not verify these parts.','人工評閱：以小時定義未知數、等價的固定費用加按時費用方程、代回總費用，以及正的半小時倍數之解釋。最終數值自動核對正確，不代表這些部分已獲核實。');
  }
  q.manualReason=true;
 }
 q.contract??=q.options?{type:'choice',answer:q.answer}:{type:'number',answer:q.answer,form:'number-literal'};
 q.exposureKey=id+':'+JSON.stringify(q.model);return q;
}

// src/math/angle-geometry.mjs
const geometrySector=(phi,index)=>({start:[phi,90,phi+180,270][index],end:[90,phi+180,270,phi+360][index]});
const geometrySectorSize=(phi,index)=>index%2===0?90-phi:90+phi;
function geometryTriangle(B,C){
 const cot=d=>1/Math.tan(d*Math.PI/180),height=200/(cot(B)+cot(C));
 return {A:[-100+height*cot(B),-65+height],B:[-100,-65],C:[100,-65],D:[170,-65]};
}
function geometryTransform(point,rotation=0,reflected=false){const t=rotation*Math.PI/180,x=point[0]*(reflected?-1:1),y=point[1];return [x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)];}
function geometryScene(model,worked=false){
 const segments=[],arcs=[],labels=[],parallel=[],markers=[];
 const ray=(center,angle,length=95)=>[center[0]+length*Math.cos(angle*Math.PI/180),center[1]+length*Math.sin(angle*Math.PI/180)];
 const line=(center,angle,length=100,dashed=false)=>segments.push({from:ray(center,angle+180,length),to:ray(center,angle,length),dashed});
 const arc=(center,start,end,label,radius=30)=>arcs.push({center,start,end,label,radius});
 const label=(point,text)=>labels.push({point,text});
 if(model.kind==='crossing-deduction'){
  const O=[0,0],tilt=model.tilt;
  line(O,0,105);line(O,tilt,105);
  arc(O,0,tilt,'p');arc(O,tilt,180,'r');arc(O,180,180+tilt,'q');arc(O,180+tilt,360,'s');
  label(ray(O,(tilt+180)/2,15),'O');
 }else if(model.kind==='parallel-bend'){
  const P=[0,0],{a,b}=model,A=ray(P,180-a,134),B=ray(P,180+b,134);
  for(const [vertex,name,end] of [[A,'A','U'],[B,'B','V']]){
   line(vertex,0,82);
   label([vertex[0]-11,vertex[1]+(name==='A'?16:-18)],name);
   label([vertex[0]+92,vertex[1]],end);
   parallel.push({point:ray(vertex,0,64),angle:0});
   segments.push({from:vertex,to:P});
  }
  label([P[0]+17,4],'P');
  arc(A,360-a,360,`${a}°`,32);
  arc(B,0,b,`${b}°`,32);
  if(worked){
   segments.push({from:P,to:ray(P,180,115),dashed:true});
   parallel.push({point:ray(P,180,83),angle:0});
   arc(P,180-a,180,`${a}°`,31);
   arc(P,180,180+b,`${b}°`,31);
  }else arc(P,180-a,180+b,'x',34);
 }else if(model.kind==='local-angles'){
  const O=[0,0],{mode,a,b=0}=model;
  let directions;
  if(mode==='vertical'){directions=[0,a,180,180+a];arc(O,0,a,`${a}°`);arc(O,180,180+a,'x');}
  else if(mode==='point'){directions=[0,a,a+b];arc(O,0,a,`${a}°`);arc(O,a,a+b,`${b}°`);arc(O,a+b,360,'x',38);}
  else{const total=mode==='complementary'?90:180;directions=[0,a,total];arc(O,0,a,`${a}°`);arc(O,a,total,'x');if(total===90)markers.push([[16,0],[16,16],[0,16]]);}
  for(const angle of directions)segments.push({from:O,to:ray(O,angle,105)});label([-10,-14],'O');
 }else if(['angle-pair','parallel-property','parallel-test'].includes(model.kind)){
  const A=[0,65],B=[0,-65];line(A,model.phiA,100);line(B,model.phiB,100);line([0,0],90,155);
  label([-15,73],'A');label([-15,-57],'B');label(ray(A,model.phiA,114),'l');label(ray(B,model.phiB,114),'m');label([12,151],'t');
  const p=geometrySector(model.phiA,model.p),q=geometrySector(model.vertical?model.phiA:model.phiB,model.q);
  arc(A,p.start,p.end,'P',27);arc(model.vertical?A:B,q.start,q.end,'Q',39);
  if(model.parallelGiven){parallel.push({point:ray(A,model.phiA,65),angle:model.phiA},{point:ray(B,model.phiB,65),angle:model.phiB});}
 }else{
  const {A,B,C,D}=geometryTriangle(model.B,model.C),aStart=180+model.B,aEnd=360-model.C;
  segments.push({from:A,to:B},{from:B,to:C},{from:C,to:A});label([A[0],A[1]+19],'A');label([B[0]-14,B[1]-14],'B');label([C[0]+13,C[1]-15],'C');
  if(model.kind==='triangle-classification'){
   segments.push({from:C,to:D});label([D[0]+9,D[1]-13],'D');
   arc(A,aStart,aEnd,`${model.A}°`,27);
   arc(C,0,180-model.C,`${180-model.C}°`,38);
   if(worked){arc(B,0,model.B,`${model.B}°`,30);arc(C,180-model.C,180,`${model.C}°`,29);}
   return {segments,arcs,labels,parallel,markers};
  }
  const proof=model.kind==='triangle-proof';arc(A,aStart,aEnd,proof?'α':`${model.A}°`,28);arc(B,0,model.B,proof?'β':`${model.B}°`,30);
  if(proof||model.target==='exterior'){segments.push({from:C,to:D});label([D[0]+9,D[1]-10],'D');arc(C,0,180-model.C,proof?'E':'x',35);if(proof)arc(C,180-model.C,180,'γ',23);}
  else arc(C,180-model.C,180,'x',30);
  if(proof){line(A,0,135,true);label([A[0]-143,A[1]],'u');label([A[0]+143,A[1]],'v');arc(A,180,aStart,'p',40);arc(A,aEnd,360,'q',40);parallel.push({point:[A[0]+90,A[1]],angle:0},{point:[35,B[1]],angle:0});}
 }
 return {segments,arcs,labels,parallel,markers};
}

// src/math/angles.mjs

const angleFamilies=[
 {id:'GE01',title:{en:'Use local angle relationships',zh:'使用基本角關係'},objective:'JS-19-1',contract:'number'},
 {id:'GE02',title:{en:'Name an angle pair',zh:'辨認角對'},objective:'JS-19-2',contract:'choice'},
 {id:'GE03',title:{en:'Use given parallel lines',zh:'運用已知平行線'},objective:'JS-19-4',contract:'number'},
 {id:'GE04',title:{en:'Test a parallel-line claim',zh:'檢驗平行線的結論'},objective:'JS-19-3',contract:'choice'},
 {id:'GE05',title:{en:'Triangle interior and exterior angles',zh:'三角形內角與外角'},objective:'JS-19-5',contract:'number'},
 {id:'GE06',title:{en:'Explain the triangle angle rules',zh:'解釋三角形角定理'},objective:'JS-19-5',contract:'manual'},
 {id:'GE07',title:{en:'Derive an angle rule from straight angles',zh:'由平角推導角的性質'},objective:'JS-19-1',contract:'choice'},
 {id:'GE08',title:{en:'Find the angle at a bend between parallels',zh:'求兩平行線之間折線的夾角'},objective:'JS-19-4',contract:'number'},
 {id:'GE09',title:{en:'Classify a triangle from an exterior angle',zh:'由外角推斷三角形的類別'},objective:'JS-19-5',contract:'choice'}
].map(f=>({...f,topic:'js-19',version:1,state:'implemented-author-draft',source:'EDB JS 2017; explanatory notes 2020; independent review pending'}));
const gb=(en,zh)=>({en,zh});
const anglePairNames={corresponding:gb('corresponding angles','同位角'),alternate:gb('alternate interior angles','內錯角'),same:gb('same-side interior angles','同旁內角')};
function angleRandom(seed){let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h+=0x6d2b79f5;let v=h;v=Math.imul(v^v>>>15,v|1);v^=v+Math.imul(v^v>>>7,v|61);return((v^v>>>14)>>>0)/4294967296;};}
function anglePosition(index,intersection,reflected){const inside=intersection==='A'?index>=2:index<2,right=([0,3].includes(index))!==reflected;return gb(`at ${intersection}, ${inside?'inside':'outside'} the two-intersection region and on the ${right?'right':'left'} of directed t`,`在 ${intersection}，位於兩交點之間區域的${inside?'內側':'外側'}，且在有方向的 t 的${right?'右':'左'}方`);}
function angleExposureKey(id,model){
 if(id==='GE07')return id+':'+model.mode;
 if(id==='GE06')return 'GE06:triangle-angle-proof:v1';
 if(id==='GE02')return id+':'+JSON.stringify({pair:model.pair,p:model.p,q:model.q});
 const {rotation,reflected,...semantic}=model;if(model.vertical)delete semantic.phiB;
 return id+':'+JSON.stringify(semantic);
}
function generateAngle(id,seed,version=1){
 if(version!==1)throw Error('This geometry question version is unavailable.');if(typeof seed!=='string'||seed.length>80)throw Error('Invalid seed.');const family=angleFamilies.find(f=>f.id===id);if(!family)throw Error('Unknown angle family.');
 const rnd=angleRandom(id+':'+seed),int=(a,b)=>Math.floor(rnd()*(b-a+1))+a,pick=a=>a[int(0,a.length-1)],shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=int(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;};
 const q={id,seed,version,objective:family.objective,marks:[2,1,2,3,2,4,3,3,3][Number(id.slice(2))-1],lines:id==='GE06'?6:5,resourceState:'author-draft'},rotation=30*int(0,11),reflected=rnd()<.5;
 if(id==='GE01'){
  const mode=pick(['straight','point','vertical','complementary','supplementary']),a=mode==='complementary'?int(20,70):mode==='point'?int(45,130):int(30,150),b=mode==='point'?int(45,130):0;const answer=mode==='vertical'?a:mode==='point'?360-a-b:mode==='complementary'?90-a:180-a;
  q.model={kind:'local-angles',mode,a,b,rotation,reflected};q.answer=String(answer);q.math='x = ?';
  const relation={straight:gb('Two adjacent angles lie on one straight line.','兩個鄰角在同一直線上。'),point:gb('Three consecutive sectors make one complete turn around O.','O 點周圍三個連續角合起來是一周角。'),vertical:gb('Two straight lines cross at O; the marked sectors are vertically opposite.','兩直線相交於 O，所標示的是對頂角。'),complementary:gb('The marked adjacent sectors fill a right angle.','所標示的鄰角合起來是一個直角。'),supplementary:gb('The two marked adjacent angles are stated to be supplementary.','已知兩個標示的鄰角互為補角。')}[mode];
  q.prompt=gb(`${relation.en} The known angle${mode==='point'?'s are':' is'} ${a}°${mode==='point'?` and ${b}°`:''}. Find x in degrees and give a reason.`,`${relation.zh}已知角為 ${a}°${mode==='point'?` 和 ${b}°`:''}。求 x（度），並給理由。`);
  const rule=mode==='vertical'?gb('Vertically opposite angles are equal.','對頂角相等。'):mode==='point'?gb('Angles making a full turn sum to 360°.','一周角合共 360°。'):mode==='complementary'?gb('Complementary angles sum to 90°.','餘角之和為 90°。'):gb('The stated straight/supplementary angle total is 180°.','已知平角或補角的總和為 180°。');
  q.hint=gb('Identify the given relationship before choosing an equality or a total.','先辨認已知角關係，再選擇相等或角的總和。');q.solution=gb(`${rule.en} Hence x=${answer}°.`,`${rule.zh}所以 x=${answer}°。`);q.manualReason=true;q.reasonRubric=gb('Name the applicable given relation and show the equality/subtraction. Numerical correctness alone does not verify this reason.','須說明適用的已知角關係，並展示相等或減法；數值正確不代表理由已獲核實。');
 }else if(['GE02','GE03','GE04'].includes(id)){
  const pair=id==='GE04'?pick(['corresponding','alternate','same','vertical']):id==='GE03'?pick(['corresponding','alternate','same','two-step']):pick(['corresponding','alternate','same']);
  let p,qIndex;if(pair==='corresponding'){p=id==='GE02'?int(0,3):0;qIndex=p;}else if(pair==='alternate'){p=pick([2,3]);qIndex=p===2?0:1;}else if(pair==='same'){p=pick([2,3]);qIndex=p===2?1:0;}else if(pair==='two-step'){p=0;qIndex=1;}else{p=0;qIndex=2;}
  let phiA,phiB;
  if(id==='GE02'){phiA=int(-30,30);phiB=phiA+pick([-12,-8,8,12]);}
  else if(id==='GE03'){phiA=int(10,70);phiB=phiA;}
  else{phiA=int(-50,50);phiB=pair==='vertical'?phiA+pick([0,0,-9,9]):rnd()<.5?phiA:phiA+pick([-9,-1,1,9]);}
  const vertical=pair==='vertical',a=geometrySectorSize(phiA,p),b=geometrySectorSize(vertical?phiA:phiB,qIndex),positionP=anglePosition(p,'A',reflected),positionQ=anglePosition(qIndex,vertical?'A':'B',reflected);
  q.model={kind:id==='GE02'?'angle-pair':id==='GE03'?'parallel-property':'parallel-test',pair,p,q:qIndex,phiA,phiB,vertical,parallelGiven:id==='GE03',rotation,reflected};
  const positions=gb(`A transversal t meets l at A and m at B. Direct t from B towards A. P is ${positionP.en}; Q is ${positionQ.en}.`,`截線 t 與 l、m 分別相交於 A、B，t 的方向由 B 指向 A。P ${positionP.zh}；Q ${positionQ.zh}。`);
  if(id==='GE02'){
   q.answer=pair;q.options=shuffle(Object.entries(anglePairNames).map(([id,label])=>({id,label})));q.math='P, Q';q.prompt=gb(`${positions.en} Name the pair. Parallelism is not given; the sketch is not a premise about equality.`,`${positions.zh}辨認角對。未有給定平行；不可從草圖外觀推斷角相等。`);q.hint=gb('Use intersection, inside/outside and side of the directed transversal.','按交點、內外位置及截線的哪一方來辨認。');q.solution=gb(`P and Q are ${anglePairNames[pair].en}. This names their positions; without parallelism it does not establish equality or a 180° sum.`,`P、Q 是${anglePairNames[pair].zh}。這只表示位置；未有平行條件，不可因此判定相等或和為 180°。`);
  }else if(id==='GE03'){
   q.answer=String(b);q.math=`P = ${a}°; Q = x`;q.prompt=gb(`${positions.en} Given l ∥ m and P=${a}°, find Q=x and give a reason.`,`${positions.zh}已知 l ∥ m，P=${a}°。求 Q=x，並給理由。`);
   q.hint=gb('Use the stated parallel premise together with the marked pair positions.','須同時使用已知平行條件及所標示的角對位置。');
   const reason=pair==='two-step'?gb('First use the corresponding angle at B, then its adjacent straight-line angle.','先用 B 的同位角，再用其鄰接平角。'):pair==='same'?gb('Same-side interior angles between parallel lines sum to 180°.','平行線的同旁內角之和為 180°。'):gb(`${anglePairNames[pair].en} between parallel lines are equal.`,`平行線的${anglePairNames[pair].zh}相等。`);
   q.solution=gb(`${reason.en} Thus Q=${b}°.`,`${reason.zh}所以 Q=${b}°。`);q.manualReason=true;q.reasonRubric=gb('Name l ∥ m, identify the angle pair and any local straight-angle step. Review the written chain separately from the final number.','須指出 l ∥ m、角對，以及適用的鄰接平角步驟；書面推理與最終數值分開評閱。');
  }else{
   q.answer=vertical?'insufficient':phiA===phiB?'yes':'no';q.math=`P = ${a}°; Q = ${b}°`;q.options=shuffle([{id:'yes',label:gb('Yes, they must be parallel','是，必定平行')},{id:'no',label:gb('No, the stated angle data rule out parallelism','否，已知角資料排除了平行')},{id:'insufficient',label:gb('The data are insufficient to decide','資料不足，未能判定')}]);
   q.prompt=gb(`${positions.en} P=${a}° and Q=${b}°. ${vertical?'These are vertically opposite angles at A, with no angle data at B.':`The marked pair is ${anglePairNames[pair].en}.`} Must l and m be parallel? Explain using only these givens; appearance is not a premise.`,`${positions.zh}P=${a}°，Q=${b}°。${vertical?'這是 A 的對頂角，B 並無角度資料。':`所標示的是${anglePairNames[pair].zh}。`}l、m 是否必定平行？只用已知條件解釋，不可以外觀作依據。`);
   q.hint=gb('A parallel test needs a relationship linking the two different intersections, not just a local equality at one intersection.','判定平行須有連起兩個不同交點的角關係，不能只憑同一交點的局部相等。');
   const qualifies=pair==='same'?a+b===180:a===b;
   q.solution=vertical?gb('Insufficient: vertically opposite angles are equal regardless of the direction of m. No relationship with an angle at B is given.','資料不足：不論 m 的方向如何，對頂角本來都相等；未有給定與 B 的角之間的關係。'):gb(`${a}${pair==='same'?`+${b}=${a+b}`:` and ${b}`} ${qualifies?'satisfy':'do not satisfy'} the ${pair==='same'?'180° same-side interior condition':'equal-angle condition for this pair'}. Therefore ${qualifies?'l ∥ m':'l and m cannot be parallel under these givens'}.`,`${pair==='same'?`${a}+${b}=${a+b}`:`${a} 與 ${b}`} ${qualifies?'符合':'不符合'}${pair==='same'?'同旁內角和為 180°':'這類角對相等'}的條件，所以${qualifies?' l ∥ m':'在這些已知條件下 l、m 不平行'}。`);q.manualReason=true;q.reasonRubric=gb('Identify the stated relationship and its parallel test, or explain why local vertical equality gives no information about the second line.','指出已知角關係和相應的平行判定條件，或解釋為何局部對頂角相等不能提供另一條線的資料。');
  }
 }else if(id==='GE07'){
  const mode=pick(['opposite','turn']);
  q.model={kind:'crossing-deduction',mode,tilt:int(48,73),rotation,reflected};
  q.math='p, r, q, s';
  const around=gb('Two straight lines cross at O. The four angles in order around O are p, r, q and s.','兩直線相交於 O。沿 O 點一周，四個角依次為 p、r、q、s。');
  const equations=(id,en,zh)=>({id,label:gb(en,zh)});
  q.options=shuffle([
   equations('shared','p + r = 180° and r + q = 180°','p + r = 180° 及 r + q = 180°'),
   equations('halves','p + r = 180° and q + s = 180°','p + r = 180° 及 q + s = 180°'),
   equations('opposites','p + q = 180° and r + s = 180°','p + q = 180° 及 r + s = 180°'),
   equations('quarters','p + r = 90° and r + q = 90°','p + r = 90° 及 r + q = 90°')
  ]);
  if(mode==='opposite'){
   q.answer='shared';
   q.prompt=gb(around.en+' Which pair of straight-angle equations lets you subtract the same angle r to prove p = q? Explain the subtraction.',around.zh+' 哪兩條平角等式可讓你減去同一個角 r，從而證明 p = q？請解釋這一步。');
   q.hint=gb('Find the straight angle containing p and r, then the one containing r and q.','先找出包含 p 和 r 的平角，再找出包含 r 和 q 的平角。');
   q.solution=gb('p + r = 180° and r + q = 180°. Subtracting r from both totals gives p = 180° − r = q. This proves that vertically opposite angles are equal.','p + r = 180°，且 r + q = 180°。兩式同減 r，得 p = 180° − r = q，故對頂角相等。');
   q.reasonRubric=gb('Identify both straight angles and the common angle subtracted.','指出兩個平角和兩式中減去的同一個角。');
  }else{
   q.answer='halves';
   q.prompt=gb(around.en+' Which pair of equations counts every angle exactly once to show that the four angles total 360°? Explain how you combine the equations.',around.zh+' 哪兩條等式把每個角恰好計算一次，從而說明四角之和為 360°？請解釋如何合併兩式。');
   q.hint=gb('Choose two straight angles on opposite sides of a single line.','選取同一直線兩旁的兩個平角。');
   q.solution=gb('p + r = 180° and q + s = 180°. Adding the two equations counts each sector once, so p + r + q + s = 360°.','p + r = 180°，且 q + s = 180°。兩式相加，每個角恰好計算一次，故 p + r + q + s = 360°。');
   q.reasonRubric=gb('Show that the two straight angles fill a turn and share no sector.','指出這兩個平角合成一周角，每個角區域只計算一次。');
  }
  q.manualReason=true;
 }else if(id==='GE08'){
  const a=int(28,60),b=int(28,60);
  q.model={kind:'parallel-bend',a,b,rotation,reflected};
  q.answer=String(a+b);
  q.math='∠APB = ?';
  q.prompt=gb(`A and B lie on parallel lines. Rays AU and BV point in the same direction. P lies between the lines. Given ∠UAP = ${a}° and ∠PBV = ${b}°, find the smaller angle APB. Show how drawing a parallel through P helps.`,`A、B 分別在兩條平行線上，射線 AU 和 BV 指向同一方向。P 在兩線之間。已知 ∠UAP = ${a}°、∠PBV = ${b}°，求較小的 ∠APB。請畫出過 P 的平行線，並說明理由。`);
  q.hint=gb('Draw a ray through P parallel to AU, pointing in the opposite direction. Which two angles does it make inside ∠APB?','過 P 作一條與 AU 平行而方向相反的射線。它把 ∠APB 分成哪兩個角？');
  q.solution=gb(`Draw a ray from P parallel to AU, pointing in the opposite direction. Along AP, alternate interior angles give ${a}°. Along BP, they give ${b}°. The ray splits ∠APB, so ∠APB = ${a}° + ${b}° = ${a+b}°.`,`過 P 作一條與 AU 平行而方向相反的射線。以 AP 為截線，由內錯角相等得 ${a}°；以 BP 為截線，同理得 ${b}°。這條射線把 ∠APB 分成兩角，故 ∠APB = ${a}° + ${b}° = ${a+b}°。`);
  q.manualReason=true;
  q.reasonRubric=gb('State the constructed parallel, identify the two pairs of alternate interior angles, and add the two parts at P.','交代所作的平行線，指出兩對內錯角，並把 P 點的兩個角相加。');
 }else if(id==='GE09'){
  const largest=pick([int(64,88),89,90,91,int(92,112)]);
  const remaining=180-largest;
  const other=int(Math.max(28,remaining-largest+1),Math.min(largest-1,remaining-28));
  const [A,B,C]=shuffle([largest,other,remaining-other]),exterior=180-C;
  const classification=largest<90?'acute':largest===90?'right':'obtuse';
  const names={acute:gb('Acute-angled triangle','銳角三角形'),right:gb('Right-angled triangle','直角三角形'),obtuse:gb('Obtuse-angled triangle','鈍角三角形')};
  q.model={kind:'triangle-classification',A,B,C,rotation,reflected};
  q.math=`∠BAC = ${A}°, ∠ACD = ${exterior}°`;
  q.prompt=gb(`In triangle ABC, BC extends beyond C to D. The exterior angle ACD is ${exterior}° and ∠BAC is ${A}°. Classify triangle ABC by its interior angles. Show how you find the missing angles.`,`在三角形 ABC 中，BC 越過 C 延長至 D。外角 ACD 為 ${exterior}°，∠BAC 為 ${A}°。按內角把三角形 ABC 分類，並寫出求其餘內角的步驟。`);
  q.options=shuffle(Object.entries(names).map(([id,label])=>({id,label})));
  q.answer=classification;
  q.hint=gb('The exterior angle equals A + B. The interior angle at C forms a straight angle with the exterior angle.','外角等於內對角 A 與 B 的和。C 的內角與該外角合成一個平角。');
  const conclusion=classification==='acute'?gb('Every interior angle is less than 90°, so the triangle is acute-angled.','每個內角都小於 90°，所以這是銳角三角形。'):classification==='right'?gb('The largest interior angle is 90°, so the triangle is right-angled.','最大內角等於 90°，所以這是直角三角形。'):gb(`The largest interior angle is ${largest}°, so the triangle is obtuse-angled.`,`最大內角為 ${largest}°，所以這是鈍角三角形。`);
  q.solution=gb(`∠ABC = ${exterior}° − ${A}° = ${B}°. ∠ACB = 180° − ${exterior}° = ${C}°. ${conclusion.en}`,`∠ABC = ${exterior}° − ${A}° = ${B}°。∠ACB = 180° − ${exterior}° = ${C}°。${conclusion.zh}`);
  q.manualReason=true;
  q.reasonRubric=gb('Check the two recovered interior angles and the comparison of the largest interior angle with 90°.','核對兩個求得的內角，以及最大內角與 90° 的比較。');
 }else{
  let A,B,C;do{B=int(20,130);C=int(20,130);A=180-B-C;}while(A<20||A>140);const proof=id==='GE06',target=proof?'proof':pick(['interior','exterior']);
  q.model={kind:proof?'triangle-proof':'triangle-angles',A,B,C,target,rotation,reflected};q.math=proof?'α + β + γ = ?':`A = ${A}°; B = ${B}°`;
  if(!proof){q.answer=String(target==='interior'?C:A+B);q.prompt=gb(`In triangle ABC, A=${A}° and B=${B}°. ${target==='interior'?'Find the interior angle C=x.':'BC is extended beyond C to D. Find the exterior angle ACD=x.'} Give a reason.`,`在三角形 ABC，A=${A}°，B=${B}°。${target==='interior'?'求內角 C=x。':'BC 越過 C 延長至 D，求外角 ACD=x。'}並給理由。`);q.hint=gb('Identify whether x is inside the triangle or between AC and the extended ray CD.','先辨認 x 是三角形內角，還是 AC 與延長射線 CD 之間的外角。');q.solution=gb(`${target==='interior'?`A+B+C=180°, so C=180−${A}−${B}=${C}°.`:`ACD=A+B=${A}+${B}=${A+B}°; equivalently ACD+C=180°.`}`,`${target==='interior'?`A+B+C=180°，所以 C=180−${A}−${B}=${C}°。`:`外角 ACD=A+B=${A}+${B}=${A+B}°；亦可用 ACD+C=180°。`}`);q.reasonRubric=gb('Identify the requested sector and use the triangle interior sum or exterior-angle theorem with the two remote interior angles.','指出所求角區域，並使用三角形內角和，或外角等於兩個不相鄰內角之和的定理。');}
  else{q.answer='p=β; q=γ; p+α+q=180°; E+γ=180°; therefore E=α+β.';q.contract={type:'manual'};q.prompt=gb('In triangle ABC, the constructed line uAv is parallel to BC. The marked angles at A on that line are p and q; the triangle angles are α, β, γ. Use alternate interior and straight angles to prove α+β+γ=180°. Then, with BC extended to D, prove the exterior angle E at C equals α+β.','在三角形 ABC，已作 uAv ∥ BC。A 點直線上的兩個標示角為 p、q；三角形內角為 α、β、γ。請用內錯角及平角證明 α+β+γ=180°，再在 BC 延長至 D 時證明 C 的外角 E=α+β。');q.hint=gb('Match p with β and q with γ using the constructed parallel lines. Do not use the triangle-sum theorem to prove itself.','先利用所作平行線把 p 與 β、q 與 γ 配對；不要用三角形內角和定理來證明它自己。');q.solution=gb('Because uAv ∥ BC, p=β and q=γ by alternate interior angles. Along the straight line at A, p+α+q=180°. Substitute to obtain α+β+γ=180°. Also E+γ=180° along BCD, so E=α+β. This is a deductive proof, not a measurement of this particular drawing.','因 uAv ∥ BC，內錯角相等，故 p=β、q=γ。在 A 的平角上，p+α+q=180°，代入得 α+β+γ=180°。又因 BCD 為直線，E+γ=180°，所以 E=α+β。這是演繹證明，不是量度某幅圖的結果。');q.reasonRubric=gb('Manual review of the entire proof: cite the constructed parallel premise, match both alternate pairs, use the straight angle at A, and derive the exterior claim using E+γ=180°. Do not accept a numerical answer or circular use of triangle-sum as a proof of the general statement.','整份證明需人工評閱：引用所作的平行條件、配對兩組內錯角、使用 A 的平角，再由 E+γ=180° 推出外角結果。單一數值或以內角和定理循環證明本身，不能構成一般命題的證明。');}
  q.manualReason=true;
 }
 if(!q.contract)q.contract=q.options?{type:'choice',answer:q.answer}:{type:'number',answer:q.answer,unit:'degree',form:'number-literal'};
 q.diagram={type:'angle-geometry',model:q.model};q.exposureKey=angleExposureKey(id,q.model);return q;
}

// src/math/basic-methods.mjs
const bcRaisedDigits='⁰¹²³⁴⁵⁶⁷⁸⁹';
const bcMethodText=(en,zh)=>({en,zh});

function bcIsPrime(n){
  if(n<2)return false;
  for(let p=2;p*p<=n;p++)if(n%p===0)return false;
  return true;
}

function markPrimeProduct(contract,input,lang='en'){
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
function shortDivision(numbers,operation,largestFirst=false){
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

function basicMethodQuestion(id,pick,shuffle,factorText){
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

// src/math/basic.mjs


const bcText=(en,zh)=>({en,zh});
const basicFamilies=[
 ['BC01','Recognise a divisibility test','運用整除性判別方法','JS-1-1','choice'],
 ['BC02','Read and evaluate a power','理解及計算乘方','JS-1-2','number'],
 ['BC03','Recognise prime factorisation','辨認質因數分解','JS-1-3','choice'],
 ['BC04','Find a greatest common divisor','求最大公因數','JS-1-4','number'],
 ['BC05','Find a least common multiple','求最小公倍數','JS-1-4','number'],
 ['BC06','Work through nested brackets','處理多重括號','JS-1-5','number'],
 ['BC07','Calculate with exact fractions','分數的準確運算','JS-1-6','number'],
 ['BC08','Connect decimals and fractions','小數與分數的混合運算','JS-1-6','number'],
 ['BC09','Write a prime factorisation','寫出質因數分解','JS-1-3','prime-product'],
 ['BC10','Use short division to find a GCD','用短除法求最大公因數','JS-1-4','number'],
 ['BC11','Use short division to find an LCM','用短除法求最小公倍數','JS-1-4','number']
].map(([id,en,zh,objective,contract])=>({id,title:bcText(en,zh),objective,contract,topic:'js-1',classification:'foundation',version:1,state:'implemented-author-draft',source:'EDB JS 2017; explanatory notes 2020, Unit 1; independent review pending'}));
function basicRandom(seed){let state=2166136261;for(const c of seed)state=Math.imul(state^c.charCodeAt(0),16777619);return()=>{state+=0x6d2b79f5;let t=state;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function basicGcd(a,b){while(b)[a,b]=[b,a%b];return a;}
function basicPrimePowers(n){if(!Number.isInteger(n)||n<1||n>100000)throw Error('Positive bounded integer required.');const out=[];for(let p=2;p*p<=n;p++){let e=0;while(n%p===0){e++;n/=p;}if(e)out.push([p,e]);}if(n>1)out.push([n,1]);return out;}
const bcSup=n=>String(n).split('').map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join('');
const basicFactorText=n=>n===1?'1':basicPrimePowers(n).map(([p,e])=>String(p)+(e>1?bcSup(e):'')).join(' × ');
function basicDecimal(n,places){const digits=String(n).padStart(places+1,'0');return digits.slice(0,-places)+'.'+digits.slice(-places);}
function basicExposureKey(id,model){
 if(id==='BC10'||id==='BC11'){
  const kind=id==='BC10'?'gcd':'lcm';
  return basicExposureKey(kind==='gcd'?'BC04':'BC05',{kind,numbers:model.numbers});
 }
 if(id==='BC09'){
  const powers=new Map(basicPrimePowers(model.n)),e2=powers.get(2)||0,e3=powers.get(3)||0,e5=powers.get(5)||0;
  if((e2===2||e2===3)&&e3<=2&&e5<=1&&2**e2*3**e3*5**e5===model.n)
   return basicExposureKey('BC03',{kind:'prime-factorisation',powers:[e2,e3,e5]});
 }
 const semantic=['BC04','BC05'].includes(id)?{kind:model.kind,numbers:[...model.numbers].sort((a,b)=>a-b)}:model;
 return id+':'+JSON.stringify(semantic);
}
function generateBasic(id,seed,version=1){
 if(version!==1)throw Error('This basic-computation question version is unavailable.');if(typeof seed!=='string'||seed.length>80)throw Error('Invalid seed.');
 const family=basicFamilies.find(f=>f.id===id);if(!family)throw Error('Unknown basic-computation family.');
 const rnd=basicRandom(id+':'+seed),int=(a,b)=>Math.floor(rnd()*(b-a+1))+a,pick=a=>a[int(0,a.length-1)];
 const shuffle=items=>{for(let i=items.length-1;i>0;i--){const j=int(0,i);[items[i],items[j]]=[items[j],items[i]];}return items;};
 const q={id,seed,version,objective:family.objective,marks:id==='BC02'?1:2,lines:5,resourceState:'author-draft'};
 if(['BC09','BC10','BC11'].includes(id)){
  const method=basicMethodQuestion(id,pick,shuffle,basicFactorText);
  return {...q,...method,marks:id==='BC09'?1:2,lines:id==='BC09'?3:5,exposureKey:basicExposureKey(id,method.model)};
 }
 if(id==='BC01'){
  const divisor=pick([4,6,8,9]),n=int(1,9999),tail=n%(divisor===8?1000:100),digits=[...String(n)].map(Number),sum=digits.reduce((a,b)=>a+b,0);
  q.model={kind:'divisibility',n,divisor};q.answer=n%divisor===0?'yes':'no';q.math=String(n);
  q.options=shuffle([{id:'yes',label:bcText('Yes, divisible','可以整除')},{id:'no',label:bcText('No, not divisible','不能整除')}]);
  q.prompt=bcText(`Is ${n} divisible by ${divisor}? State the digit test you used. You do not need to prove why the test works.`,`${n} 能否被 ${divisor} 整除？說明所用的判別方法；不須證明該方法為何成立。`);
  const test=divisor===4?bcText(`The number formed by the last two digits is ${tail}; test whether it is divisible by 4.`,`末兩位數組成的數是 ${tail}；檢查它能否被 4 整除。`):divisor===8?bcText(`The number formed by the last three digits is ${tail}; test whether it is divisible by 8.`,`末三位數組成的數是 ${tail}；檢查它能否被 8 整除。`):divisor===9?bcText(`The digit sum is ${sum}; test whether it is divisible by 9.`,`各位數字之和是 ${sum}；檢查它能否被 9 整除。`):bcText(`The number ${n%2===0?'is':'is not'} even and its digit sum ${sum} ${sum%3===0?'is':'is not'} divisible by 3. Both conditions are needed.`,`這個數${n%2===0?'是':'不是'}偶數，而各位數字之和 ${sum}${sum%3===0?'能':'不能'}被 3 整除；兩個條件必須同時成立。`);
  q.hint=bcText('For 4 use the last two digits; for 8 use the last three; for 9 use the digit sum; for 6 check both 2 and 3.','4 看末兩位，8 看末三位，9 看各位數字之和；6 須同時通過 2 和 3 的判別。');
  q.solution=bcText(`${test.en} Therefore ${n} is ${q.answer==='yes'?'':'not '}divisible by ${divisor}.`,`${test.zh}因此 ${n}${q.answer==='yes'?'能':'不能'}被 ${divisor} 整除。`);
  q.manualReason=true;q.reasonRubric=bcText('Review the stated test and its application to this number. A proof of the general divisibility rule is not required.','評閱所述的判別方法及其在此數的應用；不要求證明一般的整除性規則。');q.diagram={type:'basic-model',kind:'digits',n,divisor};
 }else if(id==='BC02'){
  const mode=pick(['value','exponent']),base=int(mode==='value'?1:2,6),exponent=int(1,4),value=base**exponent;
  q.model=mode==='value'?{kind:'power',mode,base,exponent}:{kind:'power',mode,base,value};q.answer=String(mode==='value'?value:exponent);
  q.math=mode==='value'?`${base}^${exponent}`:`${base}^? = ${value}`;
  q.prompt=mode==='value'?bcText('Evaluate the given power. Enter its final numerical value.','計算這個乘方，輸入最終數值。'):bcText(`Write ${value} as a power with base ${base}. Enter the positive integer exponent.`,`把 ${value} 寫成以 ${base} 為底數的乘方，輸入正整數指數。`);
  q.hint=bcText('The exponent counts equal factors; it does not mean multiply the base by the exponent.','指數表示相同因子的個數，並非把底數乘以指數。');
  q.solution=bcText(`${base}^${exponent} = ${Array(exponent).fill(base).join(' × ')} = ${value}. The base is ${base}; there are ${exponent} equal factors.`,`${base}${bcSup(exponent)} = ${Array(exponent).fill(base).join(' × ')} = ${value}。底數是 ${base}，相同因子共有 ${exponent} 個。`);
  q.diagram={type:'basic-model',kind:'power',base,exponent:mode==='value'?exponent:null,value:mode==='exponent'?value:null};
 }else if(id==='BC03'){
  const powers=[int(2,3),int(0,2),int(0,1)],n=2**powers[0]*3**powers[1]*5**powers[2];q.model={kind:'prime-factorisation',powers};q.math=String(n);q.answer='prime';
  const rest=n/4,partial='4'+(rest>1?' × '+basicFactorText(rest):'');
  q.options=shuffle([{id:'prime',label:basicFactorText(n)},{id:'composite',label:partial},{id:'unit',label:'1 × '+basicFactorText(n)},{id:'wrong-power',label:basicFactorText(n*2)}]);
  q.prompt=bcText(`Choose the prime factorisation of ${n}. Explain why the factors qualify and the product is correct.`,`選出 ${n} 的質因數分解，並解釋因子為何符合要求及乘積為何正確。`);
  q.hint=bcText('Every base must be prime. A product containing 1 or a composite factor is not a prime factorisation, even if its value matches.','每個底數都須是質數；即使乘積相同，含有 1 或合成因子的式子也不是質因數分解。');
  q.solution=bcText(`${n} = ${basicFactorText(n)}. Every base is prime and the product is ${n}. The factor 4 is composite; 1 is neither prime nor composite.`,`${n} = ${basicFactorText(n)}。每個底數都是質數，乘積為 ${n}。4 是合成數；1 既不是質數，也不是合成數。`);
  q.manualReason=true;q.reasonRubric=bcText('Review that all bases are prime and multiplication reconstructs the original number. Accept prime factors in a different order.','檢查所有底數均為質數，且乘積等於原數；接受不同排列次序的質因數。');q.diagram={type:'basic-model',kind:'split',n,left:2,right:n/2};
 }else if(id==='BC04'||id==='BC05'){
  const pool=[1,2,3,4,5,6,8,9,10,12,15,18,20,24,27,30,36,40,45,60,72,90,120],numbers=Array.from({length:pick([2,3])},()=>pick(pool)),isGcd=id==='BC04';
  const result=isGcd?numbers.reduce(basicGcd):numbers.reduce((a,b)=>a/basicGcd(a,b)*b);q.model={kind:isGcd?'gcd':'lcm',numbers};q.answer=String(result);q.math=numbers.join(', ');
  q.prompt=bcText(`Find the ${isGcd?'greatest common divisor (GCD, also HCF)':'least common multiple (LCM)'} of all ${numbers.length} numbers. Use prime factorisation and explain your choice of factors.`,`求這 ${numbers.length} 個數的${isGcd?'最大公因數（GCD，亦稱 HCF）':'最小公倍數（LCM）'}。用質因數分解，並解釋因子的選擇。`);
  q.hint=isGcd?bcText('A common divisor must divide every input: use the smallest exponent of each prime across all inputs, including zero when absent.','公因數須能整除每個數：每個質因數取所有輸入中的最小指數，缺少時指數為 0。'):bcText('A common multiple must contain each input: use the largest exponent needed for each prime across all inputs.','公倍數須包含每個輸入的全部質因數：每個質因數取所有輸入中所需的最大指數。');
  const factors=numbers.map(n=>`${n} = ${basicFactorText(n)}`).join('; ');
  q.solution=bcText(`${factors}. ${isGcd?'Use only factors shared by every input, at their smallest exponents':'Use every required prime, at its largest exponent'}. ${isGcd?'GCD':'LCM'} = ${result}${result>1?' = '+basicFactorText(result):''}.`,`${factors}。${isGcd?'只用每個數共有的質因數，各取最小指數':'用所有需要的質因數，各取最大指數'}。${isGcd?'最大公因數':'最小公倍數'} = ${result}${result>1?' = '+basicFactorText(result):''}。`);
  q.manualReason=true;q.reasonRubric=bcText('Review the factorisation and the exponent choice across every input, including a third input when present. The automatic final-value check does not verify the method.','評閱質因數分解及所有輸入的指數選擇；有第三個數時也須計入。自動核對最終數值不會核實方法。');q.diagram={type:'basic-model',kind:'inputs',numbers,operation:isGcd?'GCD':'LCM'};
 }else if(id==='BC06'){
  const mode=pick(['nested-add','nested-product','nested-division']);let m,value,steps;
  if(mode==='nested-add'){
   const a=int(4,20),b=int(6,15),c=int(2,b-1),d=int(1,c-1);m={kind:'nested',mode,a,b,c,d};value=a+b-c+d;q.math=`${a} + [${b} - (${c} - ${d})]`;steps=`${c} - ${d} = ${c-d}; ${b} - ${c-d} = ${b-c+d}; ${a} + ${b-c+d} = ${value}`;
  }else if(mode==='nested-product'){
   const b=int(2,8),c=int(1,5),d=int(1,5),a=b+c+d+int(1,8),e=int(2,5);m={kind:'nested',mode,a,b,c,d,e};value=(a-b-c-d)*e;q.math=`[(${a} - ${b}) - (${c} + ${d})] × ${e}`;steps=`${a} - ${b} = ${a-b}; ${c} + ${d} = ${c+d}; ${a-b} - ${c+d} = ${a-b-c-d}; ${a-b-c-d} × ${e} = ${value}`;
  }else{
   const d=int(2,8),e=int(1,d),c=d+int(1,6),den=c-d+e,valueTarget=int(2,9),sum=den*valueTarget,a=int(1,sum-1),b=sum-a;m={kind:'nested',mode,a,b,c,d,e};value=valueTarget;q.math=`(${a} + ${b}) ÷ [${c} - (${d} - ${e})]`;steps=`${d} - ${e} = ${d-e}; ${c} - ${d-e} = ${den}; ${a} + ${b} = ${sum}; ${sum} ÷ ${den} = ${value}`;
  }
  q.model=m;q.answer=String(value);q.prompt=bcText('Calculate the final value. Follow the nested grouping and show the key steps on paper.','計算最終數值，依多重括號的組合次序運算，並在紙上列出關鍵步驟。');q.hint=bcText('Work from the innermost brackets outwards. Multiplication/division share precedence and run left to right, as do addition/subtraction.','由最內層括號開始向外處理；乘除同級由左至右，加減同級也由左至右。');q.solution=bcText(steps+'.',steps+'。');
 }else if(id==='BC07'){
  const da=pick([3,4,5,6,8,12,15]),db=pick([3,4,5,6,8,12,15]),dd=pick([3,4,5,6,8,12,15]),a=new Q(int(1,da-1),da),b=new Q(int(1,db-1),db),c=int(2,5),d=new Q(int(1,dd-1),dd),operation=pick(['multiply','divide']);
  const left=a.add(b),right=new Q(c).add(d.neg()),value=operation==='multiply'?left.mul(right):left.div(right);q.model={kind:'fractions',a:String(a),b:String(b),c,d:String(d),operation};q.answer=String(value);q.math=`(${a} + ${b}) ${operation==='multiply'?'×':'÷'} (${c} - ${d})`;
  q.prompt=bcText('Calculate exactly. Enter a final number or fraction; equivalent final fractions are accepted.','準確計算，輸入最終數值或分數；接受等值的最終分數。');q.hint=bcText('Use common denominators for addition/subtraction. For division, multiply by the reciprocal of the entire divisor.','加減先通分；除法須乘以整個除數的倒數。');q.solution=bcText(`The brackets give ${left} and ${right}. Then ${left} ${operation==='multiply'?'×':'÷'} (${right}) = ${value}.`,`兩組括號分別得 ${left} 和 ${right}，再算 ${left} ${operation==='multiply'?'×':'÷'} (${right}) = ${value}。`);
 }else{
  const mode=pick(['decimal','mixed']);let m,value,steps;
  if(mode==='decimal'){
   const a=int(1,90),b=int(1,99),c=int(1,12),d=int(2,6),left=new Q(a,10).add(new Q(b,100));value=left.mul(new Q(c,10)).div(new Q(d));m={kind:'decimals',mode,a,b,c,d};q.math=`(${basicDecimal(a,1)} + ${basicDecimal(b,2)}) × ${basicDecimal(c,1)} ÷ ${d}`;steps=bcText(`The bracket is ${left}. Multiply by ${c}/10 and divide by ${d}: ${value}.`,`括號內為 ${left}，再乘以 ${c}/10，並除以 ${d}，得 ${value}。`);
  }else{
   const a=int(20,60),b=int(1,7),c=int(1,12),d=int(1,10);value=new Q(a,10).add(new Q(b,4).mul(new Q(c,10))).add(new Q(-d,10));m={kind:'decimals',mode,a,b,c,d};q.math=`${basicDecimal(a,1)} + ${b}/4 × ${basicDecimal(c,1)} - ${basicDecimal(d,1)}`;steps=bcText(`Multiply ${b}/4 by ${c}/10 first. Then calculate ${a}/10 + ${new Q(b,4).mul(new Q(c,10))} - ${d}/10 = ${value}.`,`先算 ${b}/4 × ${c}/10，再算 ${a}/10 + ${new Q(b,4).mul(new Q(c,10))} - ${d}/10 = ${value}。`);
  }
  q.model=m;q.answer=String(value);q.prompt=bcText('Calculate exactly with the stated decimal/fraction values. Enter a final number or fraction, without rounding.','按所給小數／分數準確計算，輸入最終數值或分數，不作四捨五入。');q.hint=bcText('A terminating decimal is an exact fraction with denominator 10, 100, and so on. Convert forms when useful and preserve operation order.','有限小數可準確寫成以 10、100 等為分母的分數；可按需要轉換形式，並保留運算次序。');q.solution=steps;
 }
 q.contract=q.options?{type:'choice',answer:q.answer}:{type:'number',answer:q.answer,form:'number-literal'};
 q.exposureKey=basicExposureKey(id,q.model);return q;
}

function basicFeedback(q,input){
 if(!q.id?.startsWith('BC')||q.options)return null;let supplied;try{supplied=scalar(input);}catch{return null;}
 const m=q.model;
 if(q.id==='BC02'&&m.mode==='value'&&supplied.eq(new Q(m.base*m.exponent))&&!supplied.eq(scalar(q.answer)))return bcText('You multiplied the base by the exponent. The exponent counts repeated factors of the base.','你把底數乘以指數了；指數表示底數重複相乘的因子個數。');
 if(['BC04','BC05','BC10','BC11'].includes(q.id)){
  const gcdTask=q.id==='BC04'||q.id==='BC10';
  const opposite=m.numbers.reduce(gcdTask?((a,b)=>a/basicGcd(a,b)*b):basicGcd);
  if(supplied.eq(new Q(opposite))&&!supplied.eq(scalar(q.answer)))return bcText(`That is the ${gcdTask?'LCM':'GCD'}. Recheck whether the question asks for a divisor of every input or a multiple containing every input.`,`這是${gcdTask?'最小公倍數':'最大公因數'}；再看題目要求的是能整除所有輸入的因數，還是包含所有輸入的倍數。`);
 }
 return null;
}

// src/math/percentages.mjs

const pcText=(en,zh)=>({en,zh});
const percentageFamilies=[
 ['PC01','Find a signed percentage change','求有正負號的百分變化','JS-5-1'],
 ['PC02','Find the new value','求新值','JS-5-1'],
 ['PC03','Recover the original value','求原值','JS-5-1'],
 ['PC04','Discount and profit or loss','折扣與盈虧','JS-5-2'],
 ['PC05','Combine successive changes','連續增減','JS-5-2'],
 ['PC06','Compare simple and compound interest','單利息與複利息','JS-5-2'],
 ['PC07','Combine changes in components','成分增減','JS-5-2'],
 ['PC08','Apply a supplied tax schedule','運用題設稅階','JS-5-2'],
 ['PC09','Find the percentage change for the return journey','求回復原值所需的百分變化','JS-5-1'],
 ['PC10','Compare two shop signs','比較兩款折扣優惠','JS-5-2'],
 ['PC11','Track repeated growth and depreciation','追蹤多期增長與折舊','JS-5-2']
].map(([id,en,zh,objective])=>({id,title:pcText(en,zh),objective,contract:'number',topic:'js-5',version:['PC02','PC07'].includes(id)?2:1,state:'implemented-author-draft',source:'EDB JS 2017; explanatory notes 2020, Unit 5; independent review pending'}));
function percentageRandom(seed){let state=2166136261;for(const c of seed)state=Math.imul(state^c.charCodeAt(0),16777619);return()=>{state+=0x6d2b79f5;let t=state;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
const pcMultiplier=r=>new Q(100+r,100);
const percentageExposureKey=(id,model)=>id+':'+JSON.stringify(model);
function generatePercentage(id,seed,version){
 const f=percentageFamilies.find(f=>f.id===id);if(!f)throw Error('Unknown percentage family.');
 version??=f.version;
 if(version!==1&&version!==f.version)throw Error('This percentage question version is unavailable.');
 if(typeof seed!=='string'||seed.length>80)throw Error('Invalid seed.');
 const rnd=percentageRandom(id+':'+seed),int=(a,b)=>Math.floor(rnd()*(b-a+1))+a,pick=a=>a[int(0,a.length-1)];
 const q={id,seed,version,objective:f.objective,marks:3,lines:6,resourceState:'author-draft',manualReason:true};let value;
 const exact=pcText(' Enter an exact final number or fraction, without a unit or % sign. Do not round. Explain the reference quantity and method.',' 請輸入準確的最終數值或分數，不加單位或 %，不取近似值；說明基準量及方法。');
 if(['PC01','PC02','PC03'].includes(id)){
  const rate=pick(id==='PC03'?[-80,-50,-25,-20,-10,0,5,12,25,50,125]:[-100,-80,-50,-25,-20,-10,0,5,12,25,50,125]),original=int(1,40)*20,next=new Q(original).mul(pcMultiplier(rate));
  // Retain only the givens in the semantic model. An unknown value is not a given.
  q.model=id==='PC01'?{kind:'change',original,next:String(next)}:id==='PC02'?{kind:'new',original,rate}:{kind:'original',next:String(next),rate};
  if(id==='PC01'){
   value=new Q(rate);q.math=`${original} → ${next}`;
   q.prompt=pcText(`A quantity changes from ${original} to ${next}. Find its signed percentage change, using ${original} as the original reference quantity. A decrease needs a minus sign.`,`一個量由 ${original} 變成 ${next}。以原值 ${original} 為基準，求有正負號的百分變化；減少須用負號。`);
   q.solution=pcText(`Change = ${next} - ${original}. Divide by the original ${original}, then multiply by 100: ${rate}%. Reversing the direction changes the denominator.`,`改變量 = ${next} - ${original}。除以原值 ${original} 再乘 100，得 ${rate}%。反方向的基準量不同。`);
  }else if(id==='PC02'){
   value=next;q.math=`${original} × (1 + (${rate})/100)`;
   q.prompt=pcText(`The original value is ${original}. It changes by ${rate}%. Find the new value. Negative change means depreciation; positive change means growth.`,`原值為 ${original}，百分變化為 ${rate}%。求新值。負變化表示減少或折舊，正變化表示增長。`);
   if(version===2)q.prompt=pcText(`The original value is ${original}. It changes by ${rate}%. Find the new value.`,`原值為 ${original}，百分變化為 ${rate}%。求新值。`);
   q.solution=pcText(`The multiplier is (100 + ${rate})/100 = ${pcMultiplier(rate)}. New value = ${original} × ${pcMultiplier(rate)} = ${next}.`,`倍數為 (100 + ${rate})/100 = ${pcMultiplier(rate)}。新值 = ${original} × ${pcMultiplier(rate)} = ${next}。`);
  }else{
   value=new Q(original);q.math=`? × (1 + (${rate})/100) = ${next}`;
   q.prompt=pcText(`After a change of ${rate}%, the new value is ${next}. Find the original value.`,`百分變化為 ${rate}% 後，新值是 ${next}。求原值。`);
   q.solution=pcText(`The nonzero multiplier is ${pcMultiplier(rate)}. Original = ${next} ÷ (${pcMultiplier(rate)}) = ${original}. Multiplying back gives ${next}. A 100% decrease cannot uniquely determine an original value.`,`非零倍數為 ${pcMultiplier(rate)}。原值 = ${next} ÷ (${pcMultiplier(rate)}) = ${original}；乘回去得到 ${next}。減少 100% 後不能唯一確定原值。`);
  }
  q.hint=pcText('Percentage change uses (new - original)/original × 100. New = original × (1 + signed rate/100); reverse a nonzero multiplier by division.','百分變化為（新值 − 原值）÷ 原值 × 100。新值 = 原值 ×（1 + 有正負號的百分率/100）；求原值須除以非零倍數。');
  q.diagram={type:'percentage-model',kind:'base',label:pcText('The original quantity is the 100% reference.','原值就是 100% 的基準量。')};
 }else if(id==='PC04'){
  const cost=int(4,20)*50,markup=pick([10,20,25,40,50]),discount=pick([10,20,25,30]),mode=pick(['selling','profit-rate']),marked=new Q(cost).mul(pcMultiplier(markup)),selling=marked.mul(pcMultiplier(-discount));
  q.model={kind:'retail',cost,markup,discount,mode};value=mode==='selling'?selling:selling.add(new Q(-cost)).div(new Q(cost)).mul(new Q(100));q.math=`${cost} → ${marked} → ?`;
  q.prompt=pcText(`An item costs HK$${cost}. Its marked price is ${markup}% above cost. A ${discount}% discount is then taken off the marked price. ${mode==='selling'?'Find the selling price in HK$.':'Find the signed profit/loss percentage based on cost; a loss needs a minus sign.'}`,`貨品成本為 HK$${cost}，標價比成本高 ${markup}%，再按標價減價 ${discount}%。${mode==='selling'?'求售價（港元）。':'以成本為基準，求有正負號的盈利／虧損百分率；虧損須用負號。'}`);
  q.hint=pcText('Markup uses cost; discount uses marked price; profit/loss percentage uses cost again. These bases differ.','加價以成本為基準；折扣以標價為基準；盈虧百分率再以成本為基準。');
  q.solution=pcText(`Marked price = ${marked}. Selling price = ${marked} × ${pcMultiplier(-discount)} = ${selling}. ${mode==='profit-rate'?`(selling - cost)/cost × 100 = ${value}%.`:`The selling price is HK$${value}.`} The discount is not taken off cost.`,`標價 = ${marked}。售價 = ${marked} × ${pcMultiplier(-discount)} = ${selling}。${mode==='profit-rate'?`（售價 − 成本）÷ 成本 × 100 = ${value}%。`:`售價為 HK$${value}。`}折扣並非按成本計算。`);
 }else if(id==='PC05'){
  const original=int(2,20)*100,r1=pick([-50,-20,-10,10,20,50]),r2=pick([-50,-20,-10,10,20,50]),mode=pick(['new','overall']),next=new Q(original).mul(pcMultiplier(r1)).mul(pcMultiplier(r2));
  q.model={kind:'successive',original,r1,r2,mode};value=mode==='new'?next:next.div(new Q(original)).add(new Q(-1)).mul(new Q(100));q.math=`${original} → (${r1}%) → (${r2}%) → ?`;
  q.prompt=pcText(`A quantity starts at ${original}. It changes by ${r1}%, then by ${r2}% of the value after the first change. ${mode==='new'?'Find the final value.':'Find the overall signed percentage change relative to the initial value.'}`,`一個量起初為 ${original}，先改變 ${r1}%，再以第一次改變後的值為基準改變 ${r2}%。${mode==='new'?'求最終值。':'相對最初的值，求整體有正負號的百分變化。'}`);
  q.hint=pcText('Multiply the two multipliers. Adding signed rates misses the changed second base.','把兩個倍數相乘；直接相加百分率會忽略第二次的基準量已改變。');
  q.solution=pcText(`Final = ${original} × ${pcMultiplier(r1)} × ${pcMultiplier(r2)} = ${next}. ${mode==='overall'?`Overall change = (${next}/${original} - 1) × 100 = ${value}%.`:`The requested final value is ${value}.`}`,`最終值 = ${original} × ${pcMultiplier(r1)} × ${pcMultiplier(r2)} = ${next}。${mode==='overall'?`整體變化 = (${next}/${original} − 1) × 100 = ${value}%。`:`所求最終值為 ${value}。`}`);
  q.diagram={type:'percentage-model',kind:'timeline',r1,r2};
 }else if(id==='PC06'){
  const principal=int(1,12)*1000,rate=pick([2,4,5,10]),years=int(2,3),mode=pick(['simple','compound']),target=pick(['amount','interest']);let amount=new Q(principal);
  if(mode==='simple')amount=amount.mul(new Q(100+rate*years,100));else for(let y=0;y<years;y++)amount=amount.mul(pcMultiplier(rate));
  q.model={kind:'interest',principal,rate,years,mode,target};value=target==='amount'?amount:amount.add(new Q(-principal));q.math=`P = ${principal}; r = ${rate}%; t = ${years}`;
  q.prompt=pcText(`In a hypothetical account, HK$${principal} earns ${rate}% per year for ${years} years, with ${mode==='simple'?'simple interest on the original principal only':'compound interest added annually'}. No deposits, withdrawals or fees occur. Find the ${target==='amount'?'final amount (principal plus interest)':'interest earned only'} in HK$.`,`假設本金 HK$${principal}，年利率 ${rate}%，存期 ${years} 年，按${mode==='simple'?'原本金計單利息':'每年複利一次'}，沒有存款、提款或費用。求${target==='amount'?'本利和':'利息（不含本金）'}（港元）。`);
  q.hint=pcText('Simple interest keeps the same principal base each year; annual compound interest uses the previous balance. Distinguish interest from amount.','單利息每年以原本金為基準；年複利息以上一年的結餘為基準。分清利息與本利和。');
  q.solution=pcText(`${mode==='simple'?`Interest = ${principal} × ${rate}/100 × ${years}.`:`Multiply the balance by ${pcMultiplier(rate)} once per year, ${years} times.`} Amount = ${amount}; interest = ${amount.add(new Q(-principal))}. Requested value = ${value}.`,`${mode==='simple'?`利息 = ${principal} × ${rate}/100 × ${years}。`:`每年結餘乘 ${pcMultiplier(rate)}，共 ${years} 次。`}本利和 = ${amount}；利息 = ${amount.add(new Q(-principal))}。所求值為 ${value}。`);
 }else if(id==='PC07'){
  const a=int(1,12)*100,b=int(1,12)*100,ra=pick([-50,-20,0,10,25,50]),rb=pick([-20,0,10,25,50]),next=new Q(a).mul(pcMultiplier(ra)).add(new Q(b).mul(pcMultiplier(rb)));
  q.model={kind:'components',a,b,ra,rb};value=next.add(new Q(-a-b)).div(new Q(a+b)).mul(new Q(100));q.math=`A: ${a} (${ra}%); B: ${b} (${rb}%)`;
  q.prompt=pcText(`A total consists only of component A (${a} units) and B (${b} units). A changes by ${ra}% of its own original amount; B changes by ${rb}% of its own original amount. Find the signed percentage change of the total relative to ${a+b}.`,`總量只由 A（${a} 單位）及 B（${b} 單位）組成。A 按本身原值改變 ${ra}%，B 按本身原值改變 ${rb}%。以總原值 ${a+b} 為基準，求總量有正負號的百分變化。`);
  q.hint=pcText('Calculate each changed component, add, then compare with the original total. An unweighted average works only for equal original components.','先分別計新成分，再相加，最後與總原值比較；只有原成分相等時才能直接平均百分率。');
  if(version===2)q.hint=pcText('Work out each change using its own starting amount. Equal rates give the same overall rate for any group sizes. With equal starting amounts, you can average the two rates.','按每個成分的原值計算各自的改變量。若兩個百分率相同，無論原值大小，整體百分率亦等於該百分率。若兩個原值相等，可直接取兩個百分率的平均數。');
  q.solution=pcText(`New A = ${new Q(a).mul(pcMultiplier(ra))}; new B = ${new Q(b).mul(pcMultiplier(rb))}. New total = ${next}. Overall change = (${next} - ${a+b})/${a+b} × 100 = ${value}%.`,`新 A = ${new Q(a).mul(pcMultiplier(ra))}；新 B = ${new Q(b).mul(pcMultiplier(rb))}。新總量 = ${next}。總百分變化 = (${next} − ${a+b})/${a+b} × 100 = ${value}%。`);
 }else if(id==='PC08'){
  const allowance=100000,band=50000,income=pick([80000,100000,125000,150000,175000,200000,250000]),r1=2,r2=6,net=Math.max(0,income-allowance),first=Math.min(net,band),rest=Math.max(0,net-band);
  q.model={kind:'tax',schedule:'fictional-classroom-2026-11-22',income,allowance,band,r1,r2};value=new Q(first*r1+rest*r2,100);q.math=`${income} − ${allowance}`;
  q.prompt=pcText(`Use this fictional classroom salaries-tax schedule, dated 22 November 2026 (not current Hong Kong law): annual income HK$${income}; allowance HK$${allowance}. Taxable income is max(0, income - allowance). Charge 2% on the first HK$50000 of taxable income and 6% on the remainder. There are no other rules or deductions. Find the tax in HK$.`,`只用以下虛構課堂薪俸稅表（日期：2026 年 11 月 22 日，並非現行香港法例）：年收入 HK$${income}，免稅額 HK$${allowance}。應課稅收入 = max(0, 收入 − 免稅額)。首 HK$50000 應課稅收入按 2% 計算，其餘按 6% 計算，沒有其他規則或扣除。求稅款（港元）。`);
  q.hint=pcText('Subtract the allowance, stopping at zero. Split taxable income into the stated bands; the higher rate applies only to the remainder.','先扣免稅額，最低為零；再按稅階分開計算，高稅率只適用於餘額。');
  q.solution=pcText(`Taxable income = ${net}. First band = ${first}; remainder = ${rest}. Tax = ${first} × 2/100 + ${rest} × 6/100 = HK$${value}.`,`應課稅收入 = ${net}；首階收入 = ${first}，餘額 = ${rest}。稅款 = ${first} × 2/100 + ${rest} × 6/100 = HK$${value}。`);
 }else{
  const task=id==='PC09'?percentageReturnQuestion(int,pick):id==='PC10'?percentageOfferQuestion(int,pick):percentagePeriodsQuestion(int,pick);
  value=task.value;
  Object.assign(q,task.question);
 }
 if(id<='PC08')q.prompt=pcText(q.prompt.en+exact.en,q.prompt.zh+exact.zh);
 q.answer=String(value);q.contract={type:'number',answer:q.answer,form:'number-literal'};
 q.reasonRubric??=pcText('Review the base quantity, signed rate or multiplier, units and interpretation against the worked model. The automatic final value does not verify this explanation.','對照解答，檢視基準量、有正負號的百分率或倍數、單位及解釋。自動核對最終數值並不核實這段理由。');
 q.exposureKey=percentageExposureKey(id,q.model);return q;
}
function percentageReturnQuestion(int,pick){
 const original=int(2,12)*20;
 const outward=pick([-60,-50,-25,-20,0,10,20,25,50,100]);
 const current=original*(100+outward)/100;
 const change=original-current;
 const back=new Q(100*change,current);
 return {value:back,question:{
  model:{kind:'return',original,current},math:`${original} → ${current} → ${original}`,
  prompt:pcText(
   `A school club had ${original} members and now has ${current}. What signed percentage change from the current membership would bring it back to ${original}? Enter an exact number or fraction without %. In your reason, also find the outward percentage change and name the base for each direction.`,
   `學會原有 ${original} 名會員，現有 ${current} 名。若要回復至 ${original} 名，以現有人數計算的百分變化是多少？輸入帶正負號的準確數值或分數，不加 %。在理由欄另求原來的百分變化，並指出兩個方向各以哪個人數為基準。`),
  hint:pcText('For each direction, divide the change in members by the membership at the start of that direction. A fall has a negative sign.','每個方向都要把人數的改變量除以該次改變開始時的人數。人數減少時，答案取負值。'),
  solution:pcText(
   `Outward change = (${current} − ${original}) ÷ ${original} × 100% = ${outward}%. Return change = (${original} − ${current}) ÷ ${current} × 100% = ${back}%.`,
   `原來的百分變化 =（${current} − ${original}）÷ ${original} × 100% = ${outward}%。回復原人數的百分變化 =（${original} − ${current}）÷ ${current} × 100% = ${back}%。`),
  reasonRubric:pcText('Check the two starting memberships, both signs and the exact outward and return rates.','檢查兩次改變的基準人數、正負號，以及兩個方向的準確百分率。')
 }};
}

const percentageSaleSigns={70:'七折',75:'七五折',80:'八折',85:'八五折',90:'九折',95:'九五折'};
function percentagePrices(model){
 // Whole-dollar marked prices times the percentage paid give exact cents.
 return [model.marked*model.paidA,model.marked*(100-model.offB)];
}
function percentageDollars(cents){
 return Math.floor(cents/100)+'.'+String(cents%100).padStart(2,'0');
}
function percentageOfferQuestion(int,pick){
 const marked=int(16,80)*5,paidA=pick([70,75,80,85,90,95]),discountA=100-paidA;
 const offB=pick([discountA-5,discountA,discountA+5].filter(off=>off>0));
 const model={kind:'offers',marked,paidA,offB};
 const [a,b]=percentagePrices(model),difference=Math.abs(a-b);
 const decision=a===b?pcText('Both shops charge the same price.','兩店售價相同。'):
  a<b?pcText('Shop A is cheaper.','甲店較便宜。'):pcText('Shop B is cheaper.','乙店較便宜。');
 return {value:new Q(difference,100),question:{
  model,math:'',diagram:{type:'percentage-offers'},
  prompt:pcText(
   `Two shops mark the same bag at HK$${marked}. Their sale signs are shown below. How much can you save by buying at the cheaper shop? Enter the amount in dollars, or 0 for a tie. Give both selling prices and say which shop you would choose.`,
   `兩店同款書包的標價均為 ${marked} 港元，折扣優惠見下表。在較便宜的一店購買可節省多少港元？若同價則輸入 0。寫出兩店的售價，並說明你會選哪一店。`),
  hint:pcText(`On Shop A’s sign, ${percentageSaleSigns[paidA]} means paying ${paidA}% of marked price. Shop B’s sign tells you the percentage taken off. Work out what you pay at each shop.`,`甲店的「${percentageSaleSigns[paidA]}」表示付標價的 ${paidA}%。乙店招牌上的「off」表示減去的百分率。分別計算實付金額。`),
  solution:pcText(
   `Shop A costs ${paidA}% of HK$${marked}, or HK$${percentageDollars(a)}. Shop B costs (100 − ${offB})% of HK$${marked}, or HK$${percentageDollars(b)}. ${decision.en} The difference is HK$${percentageDollars(difference)}.`,
   `甲店付標價的 ${paidA}%，售價為 ${percentageDollars(a)} 港元。乙店付標價的（100 − ${offB}）%，售價為 ${percentageDollars(b)} 港元。${decision.zh} 差額為 ${percentageDollars(difference)} 港元。`),
  reasonRubric:pcText('Check both percentages paid, both selling prices and the shop comparison. Accept either shop when the prices match.','檢查兩店實付的百分率、兩個售價及比較結果。若同價，選任何一店均可。')
 }};
}

function percentagePeriodValues(model){
 const factor=pcMultiplier(model.rate);
 let first=new Q(model.given);
 if(model.target==='start'){
  for(let period=0;period<model.periods;period++)first=first.div(factor);
 }
 const values=[first];
 for(let period=0;period<model.periods;period++)values.push(values.at(-1).mul(factor));
 return values.map(String);
}
function percentagePeriodsQuestion(int,pick){
 const context=pick(['archive','camera']),growth=context==='archive';
 const rate=pick([10,20,25,50])*(growth?1:-1),periods=pick([2,3]),target=pick(['start','end']);
 const factor=pcMultiplier(rate),unit=Number(factor.d)**periods;
 const original=unit*int(Math.ceil((growth?40:800)/unit),Math.floor((growth?1500:8000)/unit));
 const final=original/unit*Number(factor.n)**periods;
 const model={kind:'periods',context,rate,periods,target,given:target==='start'?final:original};
 const values=percentagePeriodValues(model),magnitude=Math.abs(rate);
 const story=growth
  ?pcText(`A school video archive grows by ${magnitude}% of its current size each term.`,`學校的影片檔案庫每學期按該學期初的容量增長 ${magnitude}%。`)
  :pcText(`A school camera loses ${magnitude}% of its value at the start of each year.`,`學校的一部相機每年按該年年初的價值折舊 ${magnitude}%。`);
 const unitEn=growth?'GB':'HK$',unitZh=growth?'GB':'港元',periodEn=growth?'terms':'years',periodZh=growth?'個學期':'年';
 const starting=target==='start';
 const ask=starting?pcText(`After ${periods} ${periodEn} the figure is ${final} ${growth?'GB':'Hong Kong dollars'}. Find the starting ${growth?'size':'value'}.`,`${periods} ${periodZh}後為 ${final} ${unitZh}。求最初的${growth?'容量':'價值'}。`):
  pcText(`The starting figure is ${original} ${growth?'GB':'Hong Kong dollars'}. Find the ${growth?'size':'value'} after ${periods} ${periodEn}.`,`最初為 ${original} ${unitZh}。求 ${periods} ${periodZh}後的${growth?'容量':'價值'}。`);
 const calculation=starting?[...values].reverse().join(' → '):values.join(' → ');
 const operation=starting?pcText('divide by','除以'):pcText('multiply by','乘以');
 return {value:starting?values[0]:values.at(-1),question:{
  model,math:'',diagram:{type:'percentage-periods'},
  prompt:pcText(`${story.en} ${ask.en} Enter the number in ${unitEn}. Show the value at each step.`,`${story.zh} ${ask.zh} 以${unitZh}為單位輸入數值，並列出每一期的數值。`),
  hint:pcText('Find the factor for one period. Moving forwards multiplies by it and moving backwards divides by it.','先求每一期的倍數。順推時乘以該倍數，逆推時除以該倍數。'),
  solution:pcText(`The factor for one ${growth?'term':'year'} is (100 ${growth?'+':'−'} ${magnitude})/100 = ${factor}. Starting at ${model.given}, ${operation.en} ${factor} each time. In ${unitEn}, the steps are ${calculation}.`,
   `每${growth?'學期':'年'}的倍數為（100 ${growth?'+':'−'} ${magnitude}）÷ 100 = ${factor}。由 ${model.given} 開始，每次${operation.zh} ${factor}，逐期得 ${calculation}（${unitZh}）。`),
  reasonRubric:pcText('Check the repeated factor, each intermediate value and the direction used to find the missing endpoint.','檢查每期的倍數、中途各值，以及求未知起點或終點時的運算方向。')
 }};
}

function percentageFeedback(q,input){
 if(!q.id?.startsWith('PC'))return null;let v;try{v=scalar(input);}catch{return null;}if(v.eq(scalar(q.answer)))return null;const m=q.model;
 if(q.id==='PC01'&&scalar(m.next).n!==0n&&v.eq(scalar(m.next).add(new Q(-m.original)).div(scalar(m.next)).mul(new Q(100))))return pcText('You used the new value as denominator. The requested change is based on the original value.','你用了新值作分母；所求百分變化須以原值為基準。');
 if(q.id==='PC09'&&v.eq(new Q(100*(m.original-m.current),m.original)))return pcText('For the return change, the current membership is the starting number. Divide by that membership.','回復原值時，現有人數才是該次改變的起點，應以現有人數作分母。');
 if(q.id==='PC03'&&v.eq(scalar(m.next).mul(pcMultiplier(-m.rate))))return pcText('Undo the multiplier by division. Applying an opposite percentage to the new value uses a different base.','應除以原倍數；向新值套用相反百分率會用了不同基準量。');
 if(q.id==='PC05'&&v.eq(m.mode==='overall'?new Q(m.r1+m.r2):new Q(m.original).mul(pcMultiplier(m.r1+m.r2))))return pcText('The second change uses the changed value. Multiply the multipliers rather than adding the rates.','第二次以改變後的值為基準；應把倍數相乘，不能直接相加百分率。');
 if(q.id==='PC07'&&v.eq(new Q(m.ra+m.rb,2)))return pcText('The original components may have different sizes. Weight their changes by their original amounts.','兩個原成分可能大小不同，須按各自原值計算改變量。');
 return null;
}

// src/math/ratio-applications.mjs

const ratioWords=(en,zh)=>({en,zh});
function ratioGcd(a,b){while(b)[a,b]=[b,a%b];return a;}

function linkedRatioTerms(model){
 const {left,right}=model;
 const middle=left[1]*right[0]/ratioGcd(left[1],right[0]);
 const triple=[left[0]*(middle/left[1]),middle,right[1]*(middle/right[0])];
 const common=triple.reduce(ratioGcd);
 return triple.map(term=>term/common);
}

function markLinkedRatio(contract,input,lang='en'){
 const reply=(status,en,zh)=>({status,message:lang==='zh'?zh:en});
 const text=String(input??'').trim();
 if(!text)return reply('empty','Enter the three terms in A:B:C order.','請依 A:B:C 的次序輸入三個比項。');
 if(text.length>160)return reply('unsupported','Use at most 12 digits per term.','每個比項最多可用 12 位數字。');
 const terms=text.replace(/[０-９]/gu,d=>String(d.charCodeAt(0)-0xff10)).split(/[:：∶]/u).map(s=>s.trim());
 if(terms.length!==3||terms.some(t=>!/^\d{1,12}$/.test(t)||BigInt(t)===0n))return reply('invalid','Use three positive whole numbers separated by colons, for example 2:3:4.','請用冒號分隔三個正整數，例如 2:3:4。');
 const values=terms.map(BigInt),expected=contract.answer.split(':').map(BigInt);
 if(values.some((value,i)=>value*expected[0]!==expected[i]*values[0]))return reply('incorrect','Match the B terms first, then read A, B and C in that order.','先統一兩組比中的 B，再按 A、B、C 的次序寫出三項。');
 if(values[0]!==expected[0])return reply('wrong-form','The ratio is equivalent. Divide all three terms by their common factor.','這是等值比。把三項同除以公因數，化為最簡整數比。');
 return reply('correct','All three terms match in simplest form.','三個比項正確，並已化為最簡整數比。');
}

function linkedRatioQuestion(pick){
 const pairs=[[1,2],[2,3],[2,5],[3,2],[3,4],[3,5],[4,3],[4,5],[5,2],[5,3],[5,4],[7,3]];
 const left=pick(pairs),right=pick(pairs.filter(([b])=>b!==left[1]));
 const model={kind:'linked-ratios',left,right},[a,b,c]=linkedRatioTerms(model),answer=[a,b,c].join(':');
 return {model,answer,contract:{type:'linked-ratio',answer},math:'',diagram:{type:'ratio-link'},
  prompt:ratioWords('The table compares the numbers of counters in bags A, B and C. Write the simplest whole-number ratio A:B:C. Explain how you made the two amounts for B agree.','下表比較 A、B、C 三袋籌碼的數目。寫出 A:B:C 的最簡整數比，並說明如何統一兩組比中 B 的份數。'),
  hint:ratioWords('Find a common multiple of the two B terms. Scale each pair together so that both have that many B parts.','先找出兩個 B 項的公倍數，再將每組比的兩項一同放大，使兩組的 B 所佔份數相同。'),
  solution:ratioWords(`Use ${b} for B. Multiply both terms of A:B by ${b/left[1]} to get ${a}:${b}. Multiply both terms of B:C by ${b/right[0]} to get ${b}:${c}. Reading across gives ${answer}.`,`把 B 統一為 ${b} 份。A:B 兩項同乘 ${b/left[1]}，得 ${a}:${b}。B:C 兩項同乘 ${b/right[0]}，得 ${b}:${c}。依序合併得 ${answer}。`),
  reasonRubric:ratioWords('Check the common B, both scaling factors and the order of the three reduced terms.','檢查共同的 B、兩組比各自的倍數，以及約簡後三個比項的次序。')};
}

function proportionGapQuestion(int,pick){
 const context=pick(['printer','material']),printing=context==='printer';
 const small=int(2,7),large=small+int(2,6),rate=printing?int(4,15):pick([2,3,5,8]);
 const extra=rate*(large-small),target=pick(['small','large']),amount=target==='small'?small:large;
 const model={kind:'proportion-gap',context,small,large,extra,target},answer=String(rate*amount);
 const prompt=printing
  ?ratioWords(`A printer runs at a constant rate. In ${large} minutes it prints ${extra} more pages than in ${small} minutes. How many pages does it print in ${amount} minutes?`,`打印機以固定速率列印。它在 ${large} 分鐘內比在 ${small} 分鐘內多印 ${extra} 頁。它在 ${amount} 分鐘內印多少頁？`)
  :ratioWords(`Two solid blocks of the same uniform material have volumes of ${small} cm³ and ${large} cm³. The larger block has ${extra} g more mass. What is the mass in grams of the ${amount} cm³ block?`,`兩塊由同一均勻材料製成的實心物塊，體積分別為 ${small} cm³ 和 ${large} cm³。大塊的質量比小塊多 ${extra} 克。體積為 ${amount} cm³ 的物塊質量是多少克？`);
 const unit=printing?'pages/min':'g/cm³',unitZh=printing?'頁／分鐘':'克／立方厘米',quantity=printing?'page count':'mass in grams';
 return {model,answer,contract:{type:'number',answer,form:'number-literal'},math:'',
  prompt:ratioWords(prompt.en+' Enter the number. Explain with equal ratios or a unit rate.',prompt.zh+' 輸入數值，並用等比或每單位的數量說明。'),
  hint:ratioWords(`The extra ${extra} corresponds to the difference ${large} − ${small}. Find the amount for one unit first.`,`多出的 ${extra} 對應兩者之差 ${large} − ${small}。先求每一單位相當的數量。`),
  solution:ratioWords(`Let x be the smaller ${quantity}. Then x/${small} = (x + ${extra})/${large}. The unit rate is ${extra} ÷ (${large} − ${small}) = ${rate} ${unit}. The requested ${quantity} is ${rate} × ${amount} = ${answer}.`,`設較小的${printing?'頁數':'質量（克）'}為 x，則 x/${small} = (x + ${extra})/${large}。每單位為 ${extra} ÷（${large} − ${small}）= ${rate} ${unitZh}。所求${printing?'頁數':'質量（克）'} = ${rate} × ${amount} = ${answer}。`),
  reasonRubric:ratioWords('Check that the difference is paired with the extra amount. Accept a unitary method or an equation with one unknown.','檢查是否把兩者之差與增加量正確配對。可用歸一法或一元方程。')};
}

function planKeyValues(m){
 const metresPerCm=new Q(m.referenceMetres,m.referenceCm),given=scalar(String(m.given));
 return {denominator:String(metresPerCm.mul(new Q(100))),
  plan:m.mode==='ground'?String(m.given):String(given.div(metresPerCm)),
  ground:m.mode==='ground'?String(given.mul(metresPerCm)):String(m.given)};
}

function planKeyQuestion(pick){
 const referenceCm=pick([2,3,4,5]),metresPerCm=pick([2,4,5,10,20,25,50]);
 const referenceMetres=referenceCm*metresPerCm,planCm=pick([1.5,2.5,3.5,4.5,5.5,6.5,7.5,8.5]),mode=pick(['ground','plan']);
 const model={kind:'plan-key',referenceCm,referenceMetres,mode,given:mode==='ground'?planCm:planCm*metresPerCm};
 const values=planKeyValues(model),ground=mode==='ground',answer=ground?values.ground:values.plan;
 return {model,answer,contract:{type:'number',answer,form:'number-literal'},math:'',diagram:{type:'ratio-plan-key'},
  prompt:ratioWords(`Use the reference line on the park plan to find the missing ${ground?'ground length in metres':'plan length in centimetres'} of the path. Enter an exact number or fraction. In your working, also give the scale in the form 1:n. Use the labelled lengths.`,`利用公園平面圖的參考線，求小徑的${ground?'實際長度（米）':'圖上長度（厘米）'}。輸入準確數值或分數，並在步驟中用 1:n 的形式寫出比例尺。請用標示的長度計算。`),
  hint:ratioWords('Convert the reference ground length to centimetres to find 1:n. For the path, you can also use the ground metres represented by one plan centimetre.','先把參考線的實際長度換算為厘米，再求 1:n。計算小徑長度時，亦可用圖上每厘米所代表的實際米數。'),
  solution:ratioWords(`${referenceMetres} m = ${100*referenceMetres} cm, so ${referenceCm}:${100*referenceMetres} = 1:${values.denominator}. Each plan cm represents ${metresPerCm} m. ${ground?`${model.given} × ${metresPerCm} = ${answer} m on the ground.`:`${model.given} ÷ ${metresPerCm} = ${answer} cm on the plan.`}`,`${referenceMetres} 米 = ${100*referenceMetres} 厘米，故 ${referenceCm}:${100*referenceMetres} = 1:${values.denominator}。圖上每厘米代表實際 ${metresPerCm} 米。${ground?`實際長度 = ${model.given} × ${metresPerCm} = ${answer} 米。`:`圖上長度 = ${model.given} ÷ ${metresPerCm} = ${answer} 厘米。`}`),
  reasonRubric:ratioWords('Check that both sides of 1:n use the same units, and that the path calculation uses the scale in the required direction.','檢查比例尺兩邊的長度單位是否相同，以及求小徑長度時有否用對比例尺的方向。')};
}

// src/math/ratios.mjs


const rpText=(en,zh)=>({en,zh});
const ratioFamilies=[
 ['RP01','Compare quantities in common units','統一單位後比較','JS-6-1','choice'],
 ['RP02','Share in a two- or three-term ratio','按兩項比或三項比分配','JS-6-2','number'],
 ['RP03','Calculate and convert unit rates','計算及換算率','JS-6-1','number'],
 ['RP04','Find an average speed','求平均速率','JS-6-2','number'],
 ['RP05','Use a stated direct proportion','運用已知的正比例','JS-6-2','number'],
 ['RP06','Use a stated inverse proportion','運用已知的反比例','JS-6-2','number'],
 ['RP07','Distinguish proportional relationships','分辨比例關係','JS-6-1','choice'],
 ['RP08','Read a scale plan','理解比例尺平面圖','JS-6-2','number'],
 ['RP09','Combine two ratios with a common term','合併含有共同比項的兩個比','JS-6-1','linked-ratio'],
 ['RP10','Find a quantity from equal ratios and a difference','利用等比和差量求未知量','JS-6-2','number'],
 ['RP11','Work out a plan scale from its reference line','從參考線求平面圖的比例尺','JS-6-2','number']
].map(([id,en,zh,objective,contract])=>({id,title:rpText(en,zh),objective,contract,topic:'js-6',version:1,state:'implemented-author-draft',source:'EDB JS 2017; explanatory notes 2020, Unit 6; independent review pending'}));
function ratioRandom(seed){let s=2166136261;for(const c of seed)s=Math.imul(s^c.charCodeAt(0),16777619);return()=>{s+=0x6d2b79f5;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function ratioExposureKey(id,m){
 const semantic=id==='RP01'?{kind:m.kind,a:m.gramsA/ratioGcd(m.gramsA,m.gramsB),b:m.gramsB/ratioGcd(m.gramsA,m.gramsB)}:id==='RP07'?{kind:m.kind,rule:m.rule}:m;
 return id+':'+JSON.stringify(semantic);
}
function ratioRuleValue(rule,k,c,x){return rule==='direct'?new Q(k*x):rule==='inverse'?new Q(k,x):rule==='offset'?new Q(k*x+c):rule==='square'?new Q(x*x):new Q(c-x);}
function generateRatio(id,seed,version=1){
 if(version!==1)throw Error('This rates-and-ratios question version is unavailable.');if(typeof seed!=='string'||seed.length>80)throw Error('Invalid seed.');
 const family=ratioFamilies.find(f=>f.id===id);if(!family)throw Error('Unknown rates-and-ratios family.');
 const rnd=ratioRandom(id+':'+seed),int=(a,b)=>Math.floor(rnd()*(b-a+1))+a,pick=a=>a[int(0,a.length-1)],shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=int(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;};
 const q={id,seed,version,objective:family.objective,marks:3,lines:6,resourceState:'author-draft',manualReason:true};let value;
 if(id==='RP09'||id==='RP10'||id==='RP11'){
  const task=id==='RP09'?linkedRatioQuestion(pick):id==='RP10'?proportionGapQuestion(int,pick):planKeyQuestion(pick);
  return {...q,...task,exposureKey:ratioExposureKey(id,task.model)};
 }
 if(id==='RP01'){
  const a=int(1,9),b=pick([1,2,3,4,5,6,7,8,9].filter(x=>x!==a)),factor=pick([25,50,100,125,200]),gramsA=a*factor,gramsB=b*factor,g=ratioGcd(gramsA,gramsB),u=gramsA/g,v=gramsB/g;
  q.model={kind:'common-unit-ratio',gramsA,gramsB};q.answer='simplest';q.math=`A: ${new Q(gramsA,1000)} kg; B: ${gramsB} g`;
  q.prompt=rpText('Choose the simplest whole-number mass ratio A:B. Keep the order A then B, and explain the unit conversion.','選出最簡整數質量比 A:B。依照先 A 後 B 的次序，並說明單位換算。');
  q.options=shuffle([{id:'simplest',label:`${u}:${v}`},{id:'reversed',label:`${v}:${u}`},{id:'unreduced',label:`${u*2}:${v*2}`},{id:'wrong-unit',label:`${u}:${v*1000}`}]);
  q.hint=rpText('Convert both masses to grams, then divide both terms by their greatest common divisor. Equivalent ratios need not be in simplest form.','先把兩個質量都換成克，再把兩項同除以最大公因數。等值的比未必已是最簡比。');
  q.solution=rpText(`A = ${gramsA} g, B = ${gramsB} g. Divide both by ${g}: A:B = ${u}:${v}. ${u*2}:${v*2} is equivalent but not simplest. Reversing the order changes the comparison.`,`A = ${gramsA} 克，B = ${gramsB} 克。兩項同除以 ${g}，得 A:B = ${u}:${v}。${u*2}:${v*2} 等值但未約至最簡；次序顛倒會改變比較對象。`);
 }else if(id==='RP02'){
  const parts=Array.from({length:pick([2,3])},()=>int(1,7)),total=int(3,30)*10,target=int(0,parts.length-1),sum=parts.reduce((a,b)=>a+b,0);
  q.model={kind:'sharing',parts,total,target};value=new Q(total*parts[target],sum);q.math=`${parts.map((_,i)=>'ABC'[i]).join(':')} = ${parts.join(':')}`;
  q.prompt=rpText(`A total of ${total} litres is shared completely between ${parts.length} containers in the stated volume ratio. Find container ${'ABC'[target]}'s volume in litres.`,`把 ${total} 公升全部按所示體積比分給 ${parts.length} 個容器。求容器 ${'ABC'[target]} 的體積（公升）。`);
  q.hint=rpText('The whole is the sum of all ratio parts, not just the parts other than the requested one. Fractional litres are allowed.','總份數是所有比項之和，並非只加其他部分。體積可以是分數公升。');
  q.solution=rpText(`Total parts = ${sum}. One part = ${total}/${sum} litres. Container ${'ABC'[target]} receives ${parts[target]} parts: ${value} litres. Adding all shares reconstructs ${total}.`,`總份數 = ${sum}，每份 = ${total}/${sum} 公升。容器 ${'ABC'[target]} 佔 ${parts[target]} 份，得 ${value} 公升；各份額相加須回到 ${total}。`);
  q.diagram={type:'ratio-model',kind:'parts',parts,target};
 }else if(id==='RP03'){
  const mode=pick(['price','kmh-to-ms','ms-to-kmh']);
  if(mode==='price'){
   const grams=pick([200,250,400,500,750]),price=int(10,90);q.model={kind:'unit-rate',mode,grams,price};value=new Q(price*1000,grams);q.math=`HK$${price} / ${grams} g`;
   q.prompt=rpText(`A ${grams} g pack costs HK$${price}. Find the unit price in HK$ per kg.`,`一包 ${grams} 克的貨品售 HK$${price}。求每公斤的單價（港元／公斤）。`);
   q.solution=rpText(`Mass = ${new Q(grams,1000)} kg. Unit price = ${price} ÷ (${new Q(grams,1000)}) = ${value} HK$/kg.`,`質量 = ${new Q(grams,1000)} 公斤；每公斤單價 = ${price} ÷ (${new Q(grams,1000)}) = ${value} 港元／公斤。`);
  }else{
   const speed=int(1,30)*(mode==='kmh-to-ms'?3:1);q.model={kind:'unit-rate',mode,speed};value=mode==='kmh-to-ms'?new Q(speed*1000,3600):new Q(speed*3600,1000);q.math=`${speed} ${mode==='kmh-to-ms'?'km/h':'m/s'}`;
   q.prompt=rpText(`Convert the given speed to ${mode==='kmh-to-ms'?'m/s':'km/h'}.`,`把所示速率換成${mode==='kmh-to-ms'?'米／秒（m/s）':'公里／小時（km/h）'}。`);
   q.solution=rpText(`1 km = 1000 m; 1 h = 3600 s. ${mode==='kmh-to-ms'?`${speed} × 1000/3600`:`${speed} × 3600/1000`} = ${value} ${mode==='kmh-to-ms'?'m/s':'km/h'}.`,`1 公里 = 1000 米，1 小時 = 3600 秒。${mode==='kmh-to-ms'?`${speed} × 1000/3600`:`${speed} × 3600/1000`} = ${value} ${mode==='kmh-to-ms'?'米／秒':'公里／小時'}。`);
  }
  q.hint=rpText('A rate is an amount per one unit of another quantity. Convert both numerator and denominator units before comparing or calculating.','率表示一個量相對另一個量每一單位的數量；分子及分母的單位都要換對。');
 }else if(id==='RP04'){
  const v1=int(2,8)*10,v2=pick([20,30,40,50,60,70,80].filter(v=>v!==v1)),t1=pick([15,20,30,45,60]),t2=pick([15,20,30,45,60]);
  q.model={kind:'average-speed',v1,v2,t1,t2};value=new Q(v1*t1+v2*t2,t1+t2);q.math=`${v1} km/h, ${t1} min; ${v2} km/h, ${t2} min`;
  q.prompt=rpText('A vehicle travels at the first speed for the first time, then at the second speed for the second time, with no stop between. Find its average speed for the whole journey in km/h.','車輛先按第一個速率行駛第一段時間，再按第二個速率行駛第二段時間，中途不停站。求全程平均速率（公里／小時）。');
  q.hint=rpText('Average speed is total distance divided by total time. A simple average of speeds works here only when the two times are equal.','平均速率 = 總路程 ÷ 總時間；只有兩段時間相等時，才可直接把兩個速率取平均。');
  q.solution=rpText(`Distances = ${new Q(v1*t1,60)} km and ${new Q(v2*t2,60)} km. Total time = ${new Q(t1+t2,60)} h. Average speed = ${value} km/h.`,`兩段路程為 ${new Q(v1*t1,60)} 公里及 ${new Q(v2*t2,60)} 公里；總時間為 ${new Q(t1+t2,60)} 小時，平均速率 = ${value} 公里／小時。`);
 }else if(id==='RP05'){
  const mass1=pick([2,3,4,5,6]),cost1=int(3,20)*10,mass2=pick([1,2,3,4,5,6,7,8,9].filter(x=>x!==mass1));q.model={kind:'direct',mass1,cost1,mass2};value=new Q(cost1*mass2,mass1);q.math=`${mass1} kg → HK$${cost1}; ${mass2} kg → ?`;
  q.prompt=rpText('The total cost is directly proportional to the mass bought: there is no fixed charge or bulk discount. Given the first purchase, find the second cost in HK$.','總價與所買質量成正比例，沒有固定收費或大量購買折扣。由第一次購買的資料，求第二次的總價（港元）。');
  q.hint=rpText('Keep cost/mass unchanged. Find the price for one kg, then multiply by the new mass.','每公斤單價保持不變；先求一公斤的價錢，再乘以新質量。');
  q.solution=rpText(`The mass ratio is ${mass2}/${mass1}, so the cost ratio is the same. New cost = ${cost1} × ${mass2}/${mass1} = HK$${value}.`,`質量倍數為 ${mass2}/${mass1}，總價亦乘相同倍數。新總價 = ${cost1} × ${mass2}/${mass1} = HK$${value}。`);
  q.diagram={type:'ratio-model',kind:'table',left:'kg',right:'HK$',rows:[[mass1,cost1],[mass2,'?']]};
 }else if(id==='RP06'){
  const workers1=int(2,8),hours1=int(2,12),workers2=pick([1,2,3,4,5,6,7,8,9,10].filter(x=>x!==workers1));q.model={kind:'inverse',workers1,hours1,workers2};value=new Q(workers1*hours1,workers2);q.math=`${workers1} workers → ${hours1} h; ${workers2} workers → ?`;
  q.prompt=rpText('For the same fixed job, completion time is inversely proportional to the number of workers. Assume identical constant productivity, no interference and no setup time. Find the new completion time in hours.','完成同一固定工作所需時間與工人人數成反比例。假設每人生產力相同且固定，互不干擾，沒有準備時間。求新的人數所需時間（小時）。');
  q.hint=rpText('If the worker count is multiplied by a factor, divide the time by that factor. The total worker-hours must stay unchanged.','人數乘某個倍數，時間便除以同一倍數；總人時須保持不變。');
  q.solution=rpText(`The worker ratio is ${workers2}/${workers1}, so the time ratio is ${workers1}/${workers2}. New time = ${hours1} × ${workers1}/${workers2} = ${value} h. Both cases use ${workers1*hours1} worker-hours.`,`人數倍數為 ${workers2}/${workers1}，時間倍數則為 ${workers1}/${workers2}。新時間 = ${hours1} × ${workers1}/${workers2} = ${value} 小時；兩種情況均需 ${workers1*hours1} 人時。`);
  q.diagram={type:'ratio-model',kind:'table',left:'workers',right:'h',rows:[[workers1,hours1],[workers2,'?']]};
 }else if(id==='RP07'){
  const rule=pick(['direct','inverse','offset','square','decrease']),k=int(2,6),c=int(8,15),xs=[1,2,4];q.model={kind:'classification',rule,k,c};q.answer=rule==='direct'?'direct':rule==='inverse'?'inverse':'neither';
  const description={direct:rpText(`For any positive input, each unit costs HK$${k}, with no fixed fee.`,`對任何正數購買量，每單位售 HK$${k}，不收固定費。`),inverse:rpText(`A fixed divisible job requires ${k} worker-hours. The input is the number of identical workers and the output is completion time in hours. All work at constant productivity without interference or setup time.`,`一項可分工的固定工作需 ${k} 人時。輸入為工人人數，輸出為完成時間（小時）。每人生產力相同且固定，互不干擾，沒有準備時間。`),offset:rpText(`A charge has a fixed HK$${c} fee plus HK$${k} for each unit.`,`總收費包含固定費 HK$${c}，另加每單位 HK$${k}。`),square:rpText('Each positive input is a square side length; the output is its area.','正數輸入是正方形邊長，輸出是面積。'),decrease:rpText(`A container starts with ${c} litres; after x litres are removed the output is the remaining amount, for 0 < x < ${c}.`,`容器原有 ${c} 公升，取走 x 公升後，輸出為剩餘量，範圍是 0 < x < ${c}。`)}[rule];
  q.math=xs.map(x=>`${x} → ${ratioRuleValue(rule,k,c,x)}`).join('; ');
  q.prompt=rpText(`${description.en} Classify the relationship between input and output throughout the stated model. The table illustrates the rule; it does not by itself define every unobserved value. Explain using ratios or a counterexample.`,`${description.zh} 判斷題設模型中輸入與輸出的關係。表中數據只用於展示規則，不能單靠幾組數據確定所有未列出的值。請用比或反例解釋。`);
  q.options=shuffle([{id:'direct',label:rpText('Direct proportion','正比例')},{id:'inverse',label:rpText('Inverse proportion','反比例')},{id:'neither',label:rpText('Neither','兩者皆非')}]);
  q.hint=rpText('Direct: doubling input doubles output. Inverse: doubling input halves output. Increasing together, or moving in opposite directions, is insufficient.','正比例：輸入加倍，輸出也加倍；反比例：輸入加倍，輸出減半。只看同增或一增一減並不足夠。');
  q.solution=rpText(`${q.answer==='direct'?'Each input ratio equals the corresponding output ratio.':q.answer==='inverse'?'Each input ratio is the reciprocal of the corresponding output ratio.':`For inputs 1 and 2, outputs are ${ratioRuleValue(rule,k,c,1)} and ${ratioRuleValue(rule,k,c,2)}. The output neither doubles nor halves, so both proportional claims fail.`} The stated rule is needed to justify a conclusion over the full domain.`,`${q.answer==='direct'?'輸入的比與相應輸出的比相同。':q.answer==='inverse'?'輸入的比與相應輸出的比互為倒數。':`輸入由 1 變成 2，輸出為 ${ratioRuleValue(rule,k,c,1)} 及 ${ratioRuleValue(rule,k,c,2)}，既非加倍，也非減半，因此兩種比例關係都不成立。`}要判斷整個範圍的關係，仍須根據題設規則。`);
  q.diagram={type:'ratio-model',kind:'table',left:'input',right:'output',rows:xs.map(x=>[x,String(ratioRuleValue(rule,k,c,x))])};
 }else{
  const scale=pick([50,100,200,500,1000,25000]),planTenths=int(10,90),mode=pick(['actual','plan']),actual=new Q(planTenths*scale,1000),plan=new Q(planTenths,10);q.model={kind:'scale',scale,planTenths,mode};value=mode==='actual'?actual:plan;
  q.math=`1:${scale}`;
  q.prompt=mode==='actual'?rpText(`A plan has scale 1:${scale}, meaning 1 cm on the plan represents ${scale} cm in reality. The labelled plan length is ${plan} cm. Find the actual length in metres. Use the label; do not measure this schematic drawing.`,`平面圖比例尺為 1:${scale}，即圖上 1 厘米代表實際 ${scale} 厘米。標示的圖上長度是 ${plan} 厘米。求實際長度（米）。只用標示數值，不要量度示意圖。`):rpText(`A plan has scale 1:${scale}, meaning 1 cm on the plan represents ${scale} cm in reality. The actual length is ${actual} m. Find its length on the plan in cm. Do not measure this schematic drawing.`,`平面圖比例尺為 1:${scale}，即圖上 1 厘米代表實際 ${scale} 厘米。實際長度是 ${actual} 米。求圖上長度（厘米），不要量度示意圖。`);
  q.hint=rpText('The scale compares lengths in the same units. Convert metres to centimetres or centimetres to metres at the appropriate step.','比例尺比較的是同單位長度；在適當步驟把米換成厘米，或把厘米換成米。');
  q.solution=mode==='actual'?rpText(`${plan} cm on plan represents ${plan} × ${scale} = ${actual.mul(new Q(100))} cm. Divide by 100 to obtain ${actual} m.`,`圖上 ${plan} 厘米代表實際 ${plan} × ${scale} = ${actual.mul(new Q(100))} 厘米；除以 100 得 ${actual} 米。`):rpText(`${actual} m = ${actual.mul(new Q(100))} cm. Plan length = ${actual.mul(new Q(100))} ÷ ${scale} = ${plan} cm.`,`${actual} 米 = ${actual.mul(new Q(100))} 厘米；圖上長度 = ${actual.mul(new Q(100))} ÷ ${scale} = ${plan} 厘米。`);
  q.diagram={type:'ratio-model',kind:'plan',scale,label:mode==='actual'?`${plan} cm`:'? cm'};
 }
 if(q.options)q.contract={type:'choice',answer:q.answer};else {q.answer=String(value);q.contract={type:'number',answer:q.answer,form:'number-literal'};q.prompt=rpText(q.prompt.en+' Enter an exact final number or fraction without units. Do not round; explain your method and units.',q.prompt.zh+' 請輸入準確的最終數值或分數，不加單位、不取近似值；另說明方法及單位。');}
 q.reasonRubric=rpText('Review the order of quantities, common units, total parts and stated proportional assumptions as applicable. A correct value or selected model does not verify the explanation.','按題意檢視量的次序、統一單位、總份數及已知比例假設。數值或選項正確，並不代表解釋已獲核實。');
 q.exposureKey=ratioExposureKey(id,q.model);return q;
}
function ratioFeedback(q,input){
 if(!q.id?.startsWith('RP')||q.options||q.contract?.type==='linked-ratio')return null;let v;try{v=scalar(input);}catch{return null;}if(v.eq(scalar(q.answer)))return null;const m=q.model;
 if(q.id==='RP04'&&v.eq(new Q(m.v1+m.v2,2)))return rpText('The travel times differ. Divide total distance by total time instead of averaging the two speeds.','兩段時間不同，應把總路程除以總時間，不能直接平均兩個速率。');
 if(q.id==='RP06'&&v.eq(new Q(m.hours1*m.workers2,m.workers1)))return rpText('You scaled the time in the same direction as the worker count. For this fixed job, use the reciprocal ratio.','你把時間按人數的相同倍數縮放；同一固定工作應使用倒數比。');
 if(q.id==='RP05'&&v.eq(new Q(m.cost1*m.mass1,m.mass2)))return rpText('The cost follows the mass ratio in the same direction for this stated direct proportion.','題設為正比例，總價應按質量的相同倍數改變。');
 if(q.id==='RP08'&&m.mode==='actual'&&v.eq(new Q(m.planTenths*m.scale,10)))return rpText('That is the actual length in centimetres. The question requests metres.','這是以厘米表示的實際長度；題目要求以米作答。');
 return null;
}

// src/math/estimation.mjs

const apText=(en,zh)=>({en,zh});
const estimationFamilies=[
 ['AP01','Distinguish exact and approximate reports','分辨準確值與近似值','JS-3-1','choice'],
 ['AP02','Round to decimal places','取至指定位數的小數','JS-3-1','number'],
 ['AP03','Round to significant figures','取至指定位數的有效數字','JS-3-1','number'],
 ['AP04','Round to a stated place','取至指定的位','JS-3-1','number'],
 ['AP05','Compare rounding strategies','比較捨入策略','JS-3-2','number'],
 ['AP06','Calculate a prescribed estimate','按指定策略估算','JS-3-2','number'],
 ['AP07','Choose rounding for a context','按情境取整','JS-3-3','number'],
 ['AP08','Design and review an estimate (optional)','設計及檢視估算（選修增潤）','JS-3-4','manual'],
 ['AP09','Compare two reports of a length','比較兩個長度近似值','JS-3-1','number'],
 ['AP10','Decide whether an estimate settles a budget','用估算判斷預算是否足夠','JS-3-3','choice']
].map(([id,en,zh,objective,contract])=>({id,title:apText(en,zh),objective,contract,topic:'js-3',version:['AP01','AP02'].includes(id)?2:1,state:'implemented-author-draft',optional:id==='AP08',source:'EDB JS 2017; explanatory notes 2020, Unit 3; independent review pending'}));
const estimationCoreFamilies=estimationFamilies.filter(f=>!f.optional);
function estimationRandom(seed){let s=2166136261;for(const c of seed)s=Math.imul(s^c.charCodeAt(0),16777619);return()=>{s+=0x6d2b79f5;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function estimationDecimal(n,places){if(!Number.isSafeInteger(n)||n<0||!Number.isInteger(places)||places<0||places>8)throw Error('Invalid bounded decimal.');if(!places)return String(n);const s=String(n).padStart(places+1,'0');return s.slice(0,-places)+'.'+s.slice(-places);}
// Work in integer ticks; no binary floating-point rounding is used.
function estimationRound(n,step,mode='nearest'){
 if(!Number.isSafeInteger(n)||n<0||!Number.isSafeInteger(step)||step<=0||!['nearest','up','down'].includes(mode))throw Error('Invalid rounding domain.');
 const a=BigInt(n),b=BigInt(step),whole=a/b,remainder=a%b;
 return Number((whole+((mode==='up'&&remainder>0n)||(mode==='nearest'&&remainder*2n>=b)?1n:0n))*b);
}
function estimationSignificant(n,scale,figures){
 if(!Number.isSafeInteger(n)||n<=0||n>999999999||!Number.isInteger(scale)||scale<4||scale>8||!Number.isInteger(figures)||figures<2||figures>4)throw Error('Invalid significant-figure domain.');
 const step=10**Math.max(0,String(n).length-figures);
 const rounded=estimationRound(n,step),places=Math.max(0,scale+figures-String(rounded).length);
 const shownPlaces=Math.min(places,scale);
 let answer=estimationDecimal(rounded/10**(scale-shownPlaces),shownPlaces);
 if(places>scale)answer+='0'.repeat(places-scale);
 return {answer,places,step};
}
function estimationExposureKey(id,m){const semantic=id==='AP01'?{kind:m.kind,report:m.report}:id==='AP08'?{kind:m.kind,scenario:m.scenario}:m;return id+':'+JSON.stringify(semantic);}
function generateEstimation(id,seed,version){
 const f=estimationFamilies.find(f=>f.id===id);if(!f)throw Error('Unknown estimation family.');
 version??=f.version;
 if(version!==1&&version!==f.version)throw Error('This estimation question version is unavailable.');
 if(typeof seed!=='string'||seed.length>80)throw Error('Invalid seed.');
 const rnd=estimationRandom(id+':'+seed),int=(a,b)=>Math.floor(rnd()*(b-a+1))+a,pick=a=>a[int(0,a.length-1)],shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=int(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;};
 const q={id,seed,version,objective:f.objective,marks:id==='AP08'?4:3,lines:6,resourceState:'author-draft',manualReason:true};let value,places;
 if(id==='AP09'||id==='AP10'){
  const task=id==='AP09'?estimationPlanQuestion(int,pick):estimationShoppingQuestion(int,pick,shuffle);
  return {...q,...task,exposureKey:estimationExposureKey(id,task.model)};
 }
 if(id==='AP01'){
  const report=pick(['count','defined','measured','rounded']),n=int(12,98);q.model={kind:'report',report,n};q.math='';q.answer=['count','defined'].includes(report)?'exact':'approximate';
  const counted=version===1
   ?apText(`Every attendee was counted once, with no omissions or duplicates. The exact tally is ${n}.`,`每名出席者均點算一次，沒有遺漏或重複，準確點算結果為 ${n} 人。`)
   :apText(`At the event, every attendee was counted once. Nobody was missed or counted twice. The tally was ${n} people.`,`活動中逐一點算所有出席者，沒有遺漏或重複，點算結果為 ${n} 人。`);
  const scenario={count:counted,defined:apText('By the definition of the units, 1 metre equals 100 centimetres.','按照單位的定義，1 米等於 100 厘米。'),measured:apText(`A ruler measurement is reported as ${n}.0 cm to the nearest tenth of a centimetre.`,`用尺量得的長度報作 ${n}.0 厘米，已取至最接近的十分之一厘米。`),rounded:apText(`An exact tally was rounded to the nearest ten and reported as about ${n*10} people.`,`把準確點算結果取至最接近的十位，報作「大約 ${n*10} 人」。`)}[report];
  q.prompt=apText(`${scenario.en} Is the report stated to be exact or approximate? Explain why.`,`${scenario.zh} 這份報告所述的是準確值還是近似值？請說明理由。`);
  q.options=shuffle([{id:'exact',label:apText('Exact','準確值')},{id:'approximate',label:apText('Approximate','近似值')}]);q.hint=apText('Read how the number was obtained and reported. A decimal is not automatically approximate; an integer is not automatically exact.','留意數值如何得出及報告。小數未必是近似值，整數也未必是準確值。');
  q.solution=q.answer==='exact'?apText('The given complete tally or unit definition is exact under the stated assumptions. Its notation alone is not the deciding factor.','題設明言完整點算或按定義換算，因此在所列假設下是準確值；不能只憑記法判斷。'):apText('The report deliberately gives a rounded measurement or tally. It does not retain the full underlying value.','報告已把量度或點算結果取近似值，沒有保留原來數值的全部資料。');
 }else if(id==='AP02'){
  const n=pick([int(0,999999),123450,999950,120000,5,50,500]),scale=4,dp=int(0,3),step=10**(scale-dp),rounded=estimationRound(n,step);places=dp;value=estimationDecimal(rounded/step,dp);q.model={kind:'decimal-places',n,scale,dp};q.math=estimationDecimal(n,scale);
  q.prompt=apText(`Round the displayed exact decimal to ${dp} decimal places. For these nonnegative values, a halfway value rounds upwards. Write all ${dp} digits after the decimal point (none if ${dp}=0).`,`把所示準確小數以四捨五入法取至 ${dp} 位小數。本組非負數恰在中點時向上取。須保留小數點後 ${dp} 位（${dp}=0 時不寫小數點）。`);
  q.hint=apText('Keep the requested decimal places, inspect the next digit, and round once from the original value. Keep required trailing zeros.','保留指定位數的小數，查看下一位，直接由原值捨入一次；保留所需末尾零。');
  q.solution=apText(`${q.math} ≈ ${value} to ${dp} decimal places. The result reports a precision; extra or missing decimal places change that report.`,`${q.math} ≈ ${value}（${dp} 位小數）。答案亦表達所需準確程度，多寫或少寫小數位都會改變報告方式。`);
  if(version===2){
   const precision=dp===1?'1 decimal place':dp+' decimal places';
   const format=dp===0?'Give a whole number.':dp===1?'Write one digit after the decimal point.':`Write ${dp} digits after the decimal point.`;
   const chineseFormat=dp===0?'答案寫成整數。':`答案須保留小數點後 ${dp} 位。`;
   q.prompt=apText(`Round the displayed number to ${precision}. Round halfway values upwards. ${format}`,`把所示數值以四捨五入法取至 ${dp} 位小數，中點向上取。${chineseFormat}`);
   const sign=rounded===n?'=':'≈';
   q.solution=apText(`${q.math} ${sign} ${value} to ${precision}. ${format}`,`${q.math} ${sign} ${value}（${dp} 位小數）。${chineseFormat}`);
  }
 }else if(id==='AP03'){
  const n=pick([int(1000,99999),45000,99995,10005]),scale=pick([5,6,7]),figures=pick([2,3,4]),out=estimationSignificant(n,scale,figures);places=out.places;value=out.answer;q.model={kind:'significant',n,scale,figures};q.math=estimationDecimal(n,scale);
  q.prompt=apText(`Round the displayed positive decimal to ${figures} significant figures using nearest rounding, halfway upwards. Write a decimal with its required trailing zeros; do not use a fraction or scientific notation.`,`把所示正小數以四捨五入法取至 ${figures} 位有效數字，中點向上取。請用小數並保留所需末尾零，不用分數或科學記數法。`);
  q.hint=apText('Start counting at the first nonzero digit. Leading zeros locate the decimal; zeros after the first nonzero digit can be significant. Recheck the place after a carry.','由第一個非零數字開始數。前導零只表示位值；第一個非零數字後的零可以是有效數字。進位後須重新檢查位值。');
  q.solution=apText(`${q.math} ≈ ${value} to ${figures} significant figures. Leading zeros do not count. The displayed trailing zeros retain the requested precision.`,`${q.math} ≈ ${value}（${figures} 位有效數字）。前導零不計算，所寫末尾零保留指定的準確程度。`);
 }else if(id==='AP04'){
  const n=int(0,99999),step=pick([10,100,1000]);q.model={kind:'place',n,step};q.math=String(n);value=String(estimationRound(n,step));
  q.prompt=apText(`Round this whole number to the nearest ${step}, halfway upwards.`,`把這個整數以四捨五入法取至最接近的 ${step}，中點向上取。`);
  q.hint=apText('Locate the two neighbouring multiples of the stated place. Compare distances and keep the nearer one; a halfway value uses the higher one.','找出該位值兩個相鄰倍數，比較距離，取較接近的一個；恰在中點則取較大者。');
  q.solution=apText(`${n} ≈ ${value} to the nearest ${step}. This is rounding to a place, not counting significant figures.`,`${n} ≈ ${value}（取至最接近的 ${step}）。這是取至指定的位，並非數有效數字。`);
 }else if(id==='AP05'){
  const n=int(0,9999),step=pick([10,100]),mode=pick(['nearest','up','down']);q.model={kind:'strategy',n,step,mode};q.math=String(n);value=String(estimationRound(n,step,mode));
  const word={nearest:apText('round to nearest, halfway upwards','捨入至最接近的倍數，中點向上取'),up:apText('round up','上捨入'),down:apText('round down','下捨入')}[mode];
  q.prompt=apText(`Apply this strategy to a multiple of ${step}: ${word.en}. An exact multiple stays unchanged.`,`以 ${step} 的倍數作${word.zh}。原值若已是該倍數，則保持不變。`);
  q.hint=apText('Rounding up gives the least allowed multiple not below the value; rounding down gives the greatest allowed multiple not above it. Nearest can go either way.','上捨入取不小於原值的最小指定倍數，下捨入取不大於原值的最大指定倍數；捨入則可能向上或向下。');
  q.solution=apText(`The requested ${word.en} result is ${value}. Nearby multiples are ${Math.floor(n/step)*step} and ${Math.ceil(n/step)*step}; an exact multiple need not move.`,`${word.zh}的結果為 ${value}；兩邊倍數為 ${Math.floor(n/step)*step} 及 ${Math.ceil(n/step)*step}。若原值已是倍數，便不移動。`);
  q.diagram={type:'estimation-model',kind:'line',n,step};
 }else if(id==='AP06'){
  const a=int(11,99),b=int(11,99),op=pick(['add','multiply','divide']),ar=estimationRound(a,10),br=estimationRound(b,10);q.model={kind:'prescribed',a,b,op};q.math=`${a} ${op==='add'?'+':op==='multiply'?'×':'÷'} ${b}`;value=String(op==='add'?new Q(ar+br):op==='multiply'?new Q(ar*br):new Q(ar,br));
  q.prompt=apText('Use exactly this estimation strategy: round EACH input to the nearest ten, halfway upwards; then apply the displayed operation to the rounded inputs. Enter the exact value of that estimate, as a number or fraction, without units. Do not round the final result again. Explain your replacements.','只用指定估算策略：先把每個原數取至最接近的十位，中點向上取，再以捨入後兩數作所示運算。輸入這個估算結果的準確數值或分數，不加單位，不把最終結果再捨入，並說明替代的數值。');
  q.hint=apText('An estimate follows the stated replacements; it is not the exact calculation rounded at the end. The positive divisor cannot round to zero here.','按所列規則替代原數，不是先精確運算再把答案捨入。本題的正除數不會被捨入為零。');
  q.solution=apText(`Replace ${a} by ${ar} and ${b} by ${br}. The prescribed estimate is ${value}. Other strategies can give other estimates; this check only verifies this specified procedure.`,`以 ${ar} 代替 ${a}、以 ${br} 代替 ${b}，指定估算結果為 ${value}。其他策略可能有其他估算值；本自動檢查只核對題設步驟。`);
 }else if(id==='AP07'){
  const mode=pick(['capacity','budget']),capacity=pick([24,30,40,50]),people=int(1,300),price=int(8,60),budget=int(0,500);q.model=mode==='capacity'?{kind:'context',mode,people,capacity}:{kind:'context',mode,budget,price};q.math=mode==='capacity'?`${people} ÷ ${capacity}`:`${budget} ÷ ${price}`;value=String(mode==='capacity'?Math.ceil(people/capacity):Math.floor(budget/price));
  q.prompt=mode==='capacity'?apText(`There are exactly ${people} passengers. Each bus holds at most ${capacity}; every passenger needs a seat. Find the minimum whole number of buses. Explain why the rounding direction fits the requirement.`,`確有 ${people} 名乘客，每輛巴士最多載 ${capacity} 人，每人均須有座位。求最少整數輛巴士，並解釋為何這樣取整。`):apText(`A fictional ticket costs exactly HK$${price}. With HK$${budget} and no other fees, find the maximum whole number of tickets affordable without exceeding the budget. Explain the rounding direction.`,`假設每張票準確售 HK$${price}，預算 HK$${budget}，沒有其他費用。求不超過預算最多可買多少整數張票，並解釋取整方向。`);
  q.hint=apText('Enough seats require rounding a non-integer quotient up; affordable complete tickets require rounding it down. If the quotient is already an integer, keep it.','座位足夠時非整數商須向上取整；只買付得起的整數張票時須向下取整；商若已是整數則不變。');
  q.solution=mode==='capacity'?apText(`${value} buses provide ${Number(value)*capacity} seats; one fewer would fail the ${people}-seat requirement. This is a minimum sufficient whole count.`,`${value} 輛提供 ${Number(value)*capacity} 個座位，少一輛便不能滿足 ${people} 人的需求。這是足夠的最少整數數目。`):apText(`${value} tickets cost HK$${Number(value)*price}; one more would cost HK$${(Number(value)+1)*price}, beyond HK$${budget}. This is a maximum affordable whole count.`,`${value} 張共售 HK$${Number(value)*price}，多一張便要 HK$${(Number(value)+1)*price}，超過 HK$${budget}。這是付得起的最多整數張數。`);
 }else{
  const scenario=pick(['supplies','crowd','travel']),n=int(12,40);q.model={kind:'investigation',scenario,n};q.answer='A proposed strategy with assumptions, an estimate and a reasonableness check.';q.math=scenario==='supplies'?`${n}; 27–33`:scenario==='crowd'?`${n}; 18–24`:`${n}; 20–30`;
  const context=scenario==='supplies'?apText(`A school event needs one drink per learner. There are ${n} classes, with roughly 27–33 learners in each. Counts are provisional.`,`學校活動每名學生需一份飲品，共 ${n} 班，每班約 27–33 人，人數尚未確定。`):scenario==='crowd'?apText(`A crowd occupies about ${n} rows, with roughly 18–24 people per row. Row lengths and gaps vary.`,`一群人約佔 ${n} 行，每行大約 18–24 人，各行長度及空隙不一。`):apText(`A trip is approximately ${n} km, with an expected moving speed around 20–30 km/h. There may also be stops.`,`路程約 ${n} 公里，預期行駛速率約 20–30 公里／小時，中途也可能停留。`);
  q.prompt=apText(`Optional enrichment (JS-3-4), entirely manually reviewed. ${context.en} Propose a useful estimate for the decision, choose your own justified precision/strategy, state assumptions and check reasonableness. Give an alternative or range and a limitation. Put a short proposal in the answer and details in the reason. Several responses can be valid.`,`選修增潤（JS-3-4），全題人工評閱。${context.zh} 請按決策需要提出估算，自選並解釋合適的準確程度及策略，列出假設、檢查合理性，並給另一估算或範圍及一項限制。答案欄寫簡短建議，理由欄詳述。可有多個合理答案。`);
  q.hint=apText('Decide what the estimate is for before choosing precision. A planning allowance, a central estimate and a rough range answer different needs; state which you chose.','先決定估算用途，再選準確程度。留有餘量的計劃數、中央估計及粗略範圍服務不同需要，須說清所選方法。');
  q.solution=scenario==='supplies'?apText(`One possible plan is about ${n*33} drinks if using 33 per class as a provisional high planning figure. A central estimate is about ${n*30}; a rough model range is ${n*27}–${n*33}. The figures are not guaranteed attendance bounds, so confirm counts and consider spare supplies. Other justified plans are valid.`,`一種計劃是每班暫按較高的 33 人準備，約需 ${n*33} 份；中央估計約 ${n*30} 份，粗略模型範圍為 ${n*27}–${n*33}。這不是實際出席人數的保證界限，仍須確認人數及考慮備用份數；接受其他有理由的計劃。`):scenario==='crowd'?apText(`One central model uses 21 per row: about ${n*21} people. Using the provisional figures gives roughly ${n*18}–${n*24}. Check row variation and empty spaces; neither the range nor the central value is a certified count. Accept other justified sampling/rounding strategies.`,`可暫按每行 21 人估約 ${n*21} 人；依暫定數據的粗略範圍為 ${n*18}–${n*24}。須檢視行列差異及空隙；此範圍和中央值都不是經核實的點算。接受其他合理抽樣或捨入方法。`):apText(`Using 25 km/h gives about ${new Q(n,25)} h moving time. Using 20–30 km/h gives roughly ${new Q(n,30)}–${new Q(n,20)} h before stops. Route uncertainty and stops can change the total; add and justify any allowance rather than calling it exact. Accept other useful justified precision choices.`,`暫用每小時 25 公里，行駛時間約 ${new Q(n,25)} 小時；按每小時 20–30 公里，未計停留約 ${new Q(n,30)}–${new Q(n,20)} 小時。路線及停留會改變總時間；額外時間須有理由，不能當作準確值。接受其他適用且有解釋的準確程度。`);
  q.contract={type:'manual'};q.optional=true;
 }
 if(!q.contract){if(q.options)q.contract={type:'choice',answer:q.answer};else {q.answer=String(value);q.contract={type:'number',answer:q.answer,form:'number-literal',...(places!==undefined?{decimalPlaces:places}:{})};}}
 q.reasonRubric=id==='AP08'?apText('Review the decision, assumptions, strategy, precision, plausible alternatives/range and limitations. Evaluate the whole proposal manually; the worked example is not a unique answer.','人工檢視決策需要、假設、策略、準確程度、其他合理估算／範圍及限制；示例並非唯一答案。'):apText('Review the interpretation of precision, rounding direction, replacement steps and contextual meaning as appropriate. Automatic value/choice checking does not verify the written explanation.','按題意檢視準確程度、捨入方向、替代步驟及情境意思；自動核對數值或選項不會核實書面解釋。');
 q.exposureKey=estimationExposureKey(id,q.model);return q;
}
function estimationPlanQuestion(int,pick){
 const n=pick([int(10001,989999),99950,480200,340000,124950]);
 const scale=4,figures=pick([3,4]),source=estimationDecimal(n,scale);
 const coarse=estimationSignificant(n,scale,figures-1),fine=estimationSignificant(n,scale,figures);
 function distance(report){
  const [whole,decimal='']=report.split('.');
  const ticks=Math.abs(n-Number(whole+decimal.padEnd(scale,'0')));
  return estimationDecimal(ticks,scale).replace(/0+$/,'').replace(/\.$/,'');
 }
 const coarseGap=distance(coarse.answer),fineGap=distance(fine.answer);
 const comparison=fineGap===coarseGap
  ?apText('Both reports are equally close.','兩個近似值與原值的距離相同。')
  :apText('The finer report is closer.','位數較多的近似值較接近原值。');
 return {
  model:{kind:'plan-length',n,scale,figures},math:'',answer:fine.answer,
  contract:{type:'number',form:'number-literal',answer:fine.answer,decimalPlaces:fine.places},
  prompt:apText(
   `A school plan specifies a path of ${source} m. The notice gives ${coarse.answer} m to ${figures-1} significant figures. Give the plan length to ${figures} significant figures, in metres. Explain how far each report is from the plan length.`,
   `校園平面圖標明一段小徑長 ${source} 米。告示把長度寫成 ${coarse.answer} 米（${figures-1} 位有效數字）。把圖上的長度取至 ${figures} 位有效數字，以米為單位。說明兩個近似值各與圖上的長度相差多少。`),
  hint:apText('Round directly from the plan length. Count from its first nonzero digit and keep the zeros needed to show the requested precision. Compare each report with the same original value.','由圖上的長度直接取近似值。從第一個非零數字起數，保留表示所需準確程度的零，再分別將兩個近似值與同一原值相比。'),
  solution:apText(
   `To ${figures} significant figures the length is ${fine.answer} m. Its distance from ${source} m is ${fineGap} m. For ${coarse.answer} m the distance is ${coarseGap} m. ${comparison.en}`,
   `取至 ${figures} 位有效數字得 ${fine.answer} 米，與 ${source} 米相差 ${fineGap} 米。原告示的 ${coarse.answer} 米則相差 ${coarseGap} 米。${comparison.zh}`),
  reasonRubric:apText('Check both differences in metres and the comparison. Accept equal distances when the reports have the same numerical value.','檢查兩個相差的數值、單位和比較結果。兩個近似值數值相同時，應接納相差相同的答案。')
 };
}
function estimationReceiptTotals(prices){
 const down=prices.map(cents=>Math.floor(cents/100));
 const up=prices.map(cents=>Math.ceil(cents/100));
 return {down,up,lower:down[0]+down[1],upper:up[0]+up[1],total:prices[0]+prices[1]};
}
function estimationShoppingQuestion(int,pick,shuffle){
 const mode=pick(['within','over','undecided','exact']);
 const prices=[int(5,29)*100,int(5,29)*100].map(whole=>{
  if(mode==='exact')return whole;
  const cents=int(1,99);
  return whole+(mode==='undecided'?cents:pick([0,cents]));
 });
 const {lower,upper,total}=estimationReceiptTotals(prices);
 let budget=upper;
 if(mode==='within')budget+=int(0,2);
 if(mode==='over')budget=lower-int(1,3);
 if(mode==='undecided')budget=lower+1;
 const answer=upper<=budget?'within':lower>budget?'over':'undecided';
 const results={
  within:apText(`Even HK$${upper} fits the HK$${budget} budget.`,`即使按較高的 ${upper} 港元計算，${budget} 港元的預算也足夠。`),
  over:apText(`Even HK$${lower} exceeds HK$${budget}.`,`即使按較低的 ${lower} 港元計算，也已超出 ${budget} 港元的預算。`),
  undecided:apText(`HK$${budget} lies between the estimates. The exact total is HK$${estimationDecimal(total,2)}, so the budget ${total<=budget*100?'is enough':'is too small'}.`,`${budget} 港元介乎兩個估算之間。按原價計算共 ${estimationDecimal(total,2)} 港元，所以預算${total<=budget*100?'足夠':'不足'}。`)
 };
 return {
  model:{kind:'shopping',prices,budget},math:'',diagram:{type:'estimation-receipt',prices},
  answer,contract:{type:'choice',answer},
  prompt:apText(
   `Buy one of each item in the table, with a budget of HK$${budget}. Round each price down and up to whole dollars. What do those two estimated totals alone tell you? Show both sums. If they do not settle it, use the exact prices to decide.`,
   `打算購買表內兩款貨品各一件，預算為 ${budget} 港元。把每項售價分別下捨入和上捨入至整元。單憑這兩個估算總額，可以得出甚麼結論？列出兩條算式。若未能判斷，再用原價計算。`),
  options:shuffle([{id:'within',label:apText('The budget is enough.','預算一定足夠。')},{id:'over',label:apText('The total exceeds the budget.','總額一定超出預算。')},{id:'undecided',label:apText('The estimates leave the decision open.','單憑估算仍未能判斷。')}]),
  hint:apText('Compare the higher estimate with the budget. If needed, try the lower estimate. Spending exactly the budget is allowed.','先比較較高的估算總額與預算，有需要時再比較較低的估算總額。剛好用盡預算也是足夠的。'),
  solution:apText(`Rounding down gives HK$${lower} in total. Rounding up gives HK$${upper}. ${results[answer].en}`,`下捨入的總額為 ${lower} 港元，上捨入的總額為 ${upper} 港元。${results[answer].zh}`),
  reasonRubric:apText('Check the two rounded sums and the comparison with the budget. For an inconclusive estimate, check the exact total and purchase decision.','檢查兩個捨入後的算式及與預算的比較。若估算未能判斷，還要檢查原價總額及購買決定。')
 };
}
function estimationFeedback(q,input){
 if(!q.id?.startsWith('AP')||q.options||q.contract.type==='manual')return null;let supplied;try{supplied=scalar(input);}catch{return null;}
 if(supplied.eq(scalar(q.answer))&&Number.isInteger(q.contract.decimalPlaces))return apText('The value matches. Report the requested precision, including trailing zeros, as a decimal rather than a fraction.','數值相同，請用小數寫出指定準確程度，保留末尾零，不用分數。');
 if(q.id==='AP06'){const m=q.model,exact=m.op==='add'?new Q(m.a+m.b):m.op==='multiply'?new Q(m.a*m.b):new Q(m.a,m.b);if(supplied.eq(exact)&&!supplied.eq(scalar(q.answer)))return apText('That is the exact calculation on the original inputs. This task asks for the estimate after rounding each input first.','這是以原數準確運算的值；本題要求先把每個原數捨入後再運算的估算值。');}
 return null;
}

// src/math/rational.mjs

const riText=(en,zh)=>({en,zh});
const rationalFamilies=[
 ['RI01','Evaluate integer nth roots','求整數的 n 次方根','JS-4-1','number'],
 ['RI02','Interpret the square-root sign','理解平方根符號','JS-4-1','choice'],
 ['RI03','Recognise rational and irrational numbers','辨別有理數與無理數','JS-4-2','choice'],
 ['RI04','Locate a root on a number line','在數線上表示方根','JS-4-2','choice']
].map(([id,en,zh,objective,contract])=>({id,title:riText(en,zh),objective,contract,topic:'js-4',version:1,state:'implemented-author-draft',source:'EDB JS 2017; explanatory notes 2020, Unit 4 foundation; independent review pending'}));
function rationalRandom(seed){let s=2166136261;for(const c of seed)s=Math.imul(s^c.charCodeAt(0),16777619);return()=>{s+=0x6d2b79f5;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function rationalExposureKey(id,m){
 // Renaming a classification example or principal-root magnitude is not a new concept.
 const semantic=id==='RI02'?{kind:m.kind,case:m.base===0?'zero':m.base===1?'unit':'positive'}:id==='RI03'?{kind:m.kind}:m;
 return id+':'+JSON.stringify(semantic);
}
function generateRational(id,seed,version=1){
 if(version!==1)throw Error('This rational-number question version is unavailable.');
 if(typeof seed!=='string'||seed.length>80)throw Error('Invalid seed.');
 const f=rationalFamilies.find(f=>f.id===id);if(!f)throw Error('Unknown rational-number family.');
 const rnd=rationalRandom(id+':'+seed),int=(a,b)=>Math.floor(rnd()*(b-a+1))+a,pick=a=>a[int(0,a.length-1)],shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=int(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;};
 const q={id,seed,version,objective:f.objective,marks:3,lines:5,resourceState:'author-draft',manualReason:true};
 if(id==='RI01'){
  const n=int(2,5),base=int(0,8)*(n%2?pick([-1,1]):1),radicand=base**n;
  q.model={kind:'integer-root',n,base,radicand};q.math=`root(${n},${radicand})`;q.answer=String(base);
  q.prompt=riText('Find the exact value of this real nth root. Give one number and explain by checking the corresponding power. An even root means the nonnegative root.','求這個實數 n 次方根的準確值，填寫一個數，並用相應的乘方核對答案。偶數次方根取非負的值。');
  q.hint=riText('Which number, multiplied by itself the stated number of times, gives the radicand? Odd powers can be negative; the principal even root is nonnegative.','哪一個數自乘指定的次數後，會得到被開方數？奇數次乘方可以是負數；偶數次方根則取非負值。');
  q.solution=riText(`The value is ${base}, because (${base})^${n} = ${radicand}. ${n%2?'An odd real root has the same sign as its radicand.':'The radical denotes the nonnegative even root, not a pair of solutions.'}`,`答案是 ${base}，因為 (${base})^${n} = ${radicand}。${n%2?'奇數次實方根與被開方數的正負號相同。':'這個根號取非負的偶數次方根，答案不是一對數。'}`);
  q.contract={type:'number',answer:q.answer,form:'number-literal'};
  if(n===2&&radicand>0)q.diagram={type:'rational-model',kind:'square',area:radicand};
 }else if(id==='RI02'){
  const kind=pick(['principal','negative-root','square']),base=int(0,8);q.model={kind,base};
  q.math=kind==='square'?`(-${base})^2`:`${kind==='negative-root'?'-':''}root(2,${base*base})`;
  const result=kind==='square'?base*base:kind==='negative-root'?-base:base;q.answer='value:'+String(result);
  const values=[...new Set([String(result),String(-result),String(base+1),String(-base-1),String(base*base+1),String(base+2),String(-base-2)])].slice(0,4);
  q.options=shuffle(values.map(value=>({id:'value:'+value,label:riText(value,value)})));
  q.prompt=riText('Choose the value of the displayed expression. Explain the effect of the root sign, any minus sign and any brackets.','選出算式的值，並說明根號、負號及括號各自的作用。');
  q.hint=riText('Read the operation first: taking a square root, negating that root, and squaring a negative number are different operations.','先看清楚運算：求平方根、取平方根的相反數，以及把負數平方，是不同的運算。');
  q.solution=kind==='square'?riText(`(-${base})^2 = ${result}. The brackets make the whole nonpositive number the base of the square.`,`(-${base})^2 = ${result}。括號表示整個非正數都是平方的底數。`):riText(`The principal square root of ${base*base} is ${base}. ${kind==='negative-root'?`The outside minus sign then gives ${result}.`:'The radical itself does not mean plus or minus.'}`,`${base*base} 的非負平方根是 ${base}。${kind==='negative-root'?`根號外的負號把答案變成 ${result}。`:'根號本身並不表示「正負兩個答案」。'}`);
  q.contract={type:'choice',answer:q.answer};
 }else if(id==='RI03'){
  const kind=pick(['integer','fraction','terminating','recurring','perfect-root','nonsquare-root','pi','pi-decimal']),n=int(0,9),d=int(2,9),negative=pick([false,true]);
  q.model={kind,n,d,negative};
  const nonsquare=pick([2,3,5,6,7,8,10,11,12,13,14,15]);q.model.radicand=nonsquare;
  q.math=kind==='integer'?String(-n):kind==='fraction'?`${negative?'-':''}${n}/${d}`:kind==='terminating'?`${negative?'-':''}0.${n}${d}`:kind==='recurring'?`rec(0,${n}${d})`:kind==='perfect-root'?`root(2,${n*n})`:kind==='nonsquare-root'?`${negative?'-':''}root(2,${nonsquare})`:kind==='pi'?'π':'3.14';
  const irrational=['nonsquare-root','pi'].includes(kind);q.answer=irrational?'irrational':'rational';
  q.options=shuffle([{id:'rational',label:riText('Rational','有理數')},{id:'irrational',label:riText('Irrational','無理數')}]);
  const qualifier=kind==='recurring'?riText(`The block ${n}${d} repeats forever, exactly. `,`數字組 ${n}${d} 無限循環，這是準確的表示。`):kind==='pi-decimal'?riText('Treat 3.14 as the exact finite decimal written here, not as pi. ','把這裏的 3.14 視為準確的有限小數，而不是圓周率。'):riText('This expression denotes its exact value. ','這個算式表示其準確值。');
  q.prompt=riText(qualifier.en+'Is this number rational or irrational? Choose and give a mathematical reason.',qualifier.zh+'這個數是有理數還是無理數？請選擇並說明數學理由。');
  q.hint=riText('A rational number can be written as p/q with integers p, q and q ≠ 0. A root sign does not automatically mean irrational.','有理數可寫成 p/q，其中 p、q 是整數，而且 q ≠ 0。有根號不一定就是無理數。');
  const reason=kind==='recurring'?riText(`It equals ${n*10+d}/99, so it is rational. An explicitly recurring decimal is not the same as an unexplained decimal prefix.`,`它等於 ${n*10+d}/99，所以是有理數。清楚指明循環的小數，與只寫出幾個小數位的數不同。`):kind==='pi'?riText('Pi is a standard example of an irrational number. Its finite decimal approximations are rational; they are not pi itself.','圓周率是常見的無理數。圓周率的有限小數近似值是有理數，與圓周率本身不同。'):kind==='nonsquare-root'?riText(`${nonsquare} is a positive integer that is not a perfect square. Its square root, and the negative of that root, are irrational. A formal irrationality proof is not required here.`,`${nonsquare} 是正整數，但不是完全平方數，所以它的平方根及該平方根的相反數都是無理數。這裏不要求寫出無理性的正式證明。`):kind==='perfect-root'?riText(`The root equals the integer ${n}, which is ${n}/1. It is rational.`,`這個平方根等於整數 ${n}，亦即 ${n}/1，所以是有理數。`):riText('An integer, a fraction of integers with nonzero denominator, or an exact terminating decimal can be written as a fraction of integers. It is rational.','整數、分母非零的整數分數，以及準確的有限小數，都可寫成整數之比，所以是有理數。');
  q.solution=reason;q.contract={type:'choice',answer:q.answer};
 }else{
  const radicand=pick(Array.from({length:89},(_,i)=>i+2).filter(n=>!Array.from({length:10},(_,i)=>i*i).includes(n))),negative=pick([false,true]);
  let k=0;while((k+1)*(k+1)<radicand)k++;
  const lower=negative?-k-1:k;q.model={kind:'interval',radicand,negative,k,lower};q.math=`${negative?'-':''}root(2,${radicand})`;q.answer='interval:'+lower;
  const lows=[lower-1,lower,lower+1,lower+2];q.options=shuffle(lows.map(lo=>({id:'interval:'+lo,label:riText(`Between ${lo} and ${lo+1} (endpoints excluded)`,`介乎 ${lo} 與 ${lo+1} 之間（不包括端點）`)})));
  q.prompt=riText('Between which consecutive integers does this exact number lie? Choose an interval and justify the bounds by comparing squares. Sketch its approximate position in your working.','這個數的準確值介乎哪兩個相鄰整數之間？請選出區間，用平方比較說明上下界，並在解題空間畫出它的大約位置。');
  q.hint=riText('First bound the positive square root using neighbouring integer squares. For its negative, reflect the interval across zero and reverse the order.','先用相鄰整數的平方，找出非負平方根的上下界。如果原數帶負號，便把區間關於零反射，並注意大小次序。');
  q.solution=riText(`${k}² = ${k*k} < ${radicand} < ${(k+1)*(k+1)} = ${k+1}². The positive square root is between ${k} and ${k+1}. ${negative?`Negating reverses the bounds, giving ${lower} < the number < ${lower+1}.`:`Therefore ${lower} < the number < ${lower+1}.`} A sketch only needs a sensible approximate location; the bounds are exact.`,`${k}² = ${k*k} < ${radicand} < ${(k+1)*(k+1)} = ${k+1}²，所以非負平方根介乎 ${k} 與 ${k+1} 之間。${negative?`取相反數後，大小次序倒轉，故原數介乎 ${lower} 與 ${lower+1} 之間。`:`故原數介乎 ${lower} 與 ${lower+1} 之間。`}圖上只需標示合理的大約位置，但上下界是準確的。`);
  q.contract={type:'choice',answer:q.answer};q.diagram={type:'rational-model',kind:'line',min:lower-1,max:lower+3};
 }
 q.reasonRubric=riText('Review the power check, exact-number definition or bounds as appropriate. The automatic result does not verify the written explanation or the sketch.','按題意檢視乘方核對、有理數定義或上下界的理由。自動核對結果不代表文字解釋或數線草圖已獲核實。');
 q.exposureKey=rationalExposureKey(id,q.model);return q;
}
function rationalFeedback(q,input){
 if(q.id!=='RI01')return null;let value;try{value=scalar(input);}catch{return null;}
 if(q.model.n%2===0&&q.model.base>0&&value.toString()===String(-q.model.base))return riText('That negative number has the same even power. The radical here denotes the nonnegative root.','這個負數的偶數次乘方雖然相同，但題目的根號取非負方根。');
 return null;
}

// src/math/polygons.mjs


const polygonText = (en, zh) => ({en, zh});

const polygonFamilies = [
  ['PG01', 1, 'choice', 'Classify a polygon from its sides and angles', '從邊和角辨認正多邊形'],
  ['PG02', 2, 'number', 'Find a polygon’s interior angle sum', '求多邊形的內角和'],
  ['PG03', 2, 'number', 'Connect a regular polygon’s angle and side count', '連繫正多邊形的內角與邊數'],
  ['PG04', 3, 'number', 'Follow the exterior turns of a convex polygon', '沿凸多邊形走一圈，求外角'],
  ['PG05', 4, 'choice', 'Decide which regular tiles fit at a vertex', '判斷哪些正多邊形能在頂點拼合'],
  ['PG06', 4, 'manual', 'Build a tiling with one irregular tile', '用同一款不規則圖形密鋪平面'],
  ['PG07', 5, 'manual', 'Construct an equilateral triangle', '作等邊三角形'],
  ['PG08', 5, 'manual', 'Construct a regular hexagon', '作正六邊形'],
  ['PG09', 6, 'manual', 'Investigate a regular pentagon construction', '探究正五邊形的作圖方法'],
  ['PG10', 1, 'choice', 'Find a counterexample to a claim about regular polygons', '用反例檢驗有關正多邊形的說法'],
  ['PG11', 2, 'number', 'Find the interior angle at an inward corner', '求凹頂點處的內角'],
  ['PG12', 3, 'choice', 'Test whether equal turns can close a regular polygon', '檢驗相等的轉角能否構成正多邊形']
].map(([id, objective, contract, en, zh]) => ({
  id, topic: 'js-20', objective: 'JS-20-' + objective, title: polygonText(en, zh), contract,
  classification: objective <= 3 ? 'foundation' : objective <= 5 ? 'non-foundation' : 'enrichment',
  version: 1, state: 'implemented-author-draft'
}));

const pgRegularCounts = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20];
const pgProperties = [
  ['both', 'All sides equal and all angles equal', '各邊相等，各角也相等'],
  ['sides', 'All sides equal, with unequal angles', '各邊相等，角的大小有別'],
  ['angles', 'All angles equal, with unequal sides', '各角相等，邊的長度有別'],
  ['neither', 'The sides vary and the angles vary', '邊的長度和角的大小均有別']
];

function pgRegularity(pick) {
  const shape = pick(['square', 'rectangle', 'rhombus', 'parallelogram', 'regular-hexagon']);
  const a = pick([3, 4, 5, 6, 7, 8]), b = a + 2;
  const cases = {
    square: ['both', `Four sides are each ${a} cm and all four angles are right angles.`, `四條邊各長 ${a} cm，四個角都是直角。`],
    rectangle: ['angles', `The four angles are right angles. Consecutive sides measure ${a}, ${b}, ${a}, ${b} cm.`, `四個角都是直角，各邊順次長 ${a}、${b}、${a}、${b} cm。`],
    rhombus: ['sides', `Four sides are each ${a} cm. The angles are 60°, 120°, 60°, 120° in order.`, `四條邊各長 ${a} cm，各角順次為 60°、120°、60°、120°。`],
    parallelogram: ['neither', `Consecutive sides measure ${a}, ${b}, ${a}, ${b} cm. Two adjacent angles measure 60° and 120°.`, `各邊順次長 ${a}、${b}、${a}、${b} cm，兩個相鄰的角為 60° 和 120°。`],
    'regular-hexagon': ['both', `Six sides are each ${a} cm and each interior angle is 120°.`, `六條邊各長 ${a} cm，每個內角都是 120°。`]
  };
  const [answer, en, zh] = cases[shape];
  const correct = pgProperties.find(([id]) => id === answer);
  return {
    model: {shape, a}, diagram: {type: 'polygon-model', kind: 'properties', shape, a}, exposureKey: 'PG01:' + shape, answer,
    prompt: polygonText(`${en} Which statement fits? Explain whether the polygon is regular.`, `${zh} 選出符合條件的敘述，並說明這是否正多邊形。`),
    options: pgProperties.map(([id, enLabel, zhLabel]) => ({id, label: polygonText(enLabel, zhLabel)})),
    hint: polygonText('Check all the side lengths, then check all the interior angles.', '先比較所有邊長，再比較所有內角。'),
    solution: polygonText(`${correct[1]}. ${answer === 'both' ? 'It satisfies both conditions for a regular polygon.' : 'A regular polygon must satisfy both equality conditions, so this example is irregular.'}`, `${correct[2]}。${answer === 'both' ? '兩個條件均成立，所以是正多邊形。' : '正多邊形須同時符合兩個相等條件，故此圖形是不規則多邊形。'}`),
    reasonRubric: polygonText('Give evidence for the side condition and the angle condition.', '就邊和角兩個條件分別舉出已知資料。')
  };
}

function pgInteriorSum(pick) {
  const outline = pick(['convex', 'convex', 'notched-pentagon', 'l-hexagon']);
  const n = outline === 'convex' ? pick([4, 5, 6, 7, 8, 9, 10, 12]) : outline === 'notched-pentagon' ? 5 : 6;
  const triangles = n - 2, total = triangles * 180;
  return {
    model: {outline, n}, diagram: {type: 'polygon-model', kind: 'outline', outline, n},
    exposureKey: `PG02:${outline}:${n}`, answer: String(total), unit: 'degree',
    prompt: polygonText(`The outline has ${n} sides. Find the sum of its interior angles in degrees, including any inward corner. Sketch diagonals inside the outline to justify your answer.`, `這個多邊形有 ${n} 條邊。求所有內角的度數總和，包括向內凹的頂點處的內角。試在圖形內畫對角線說明。`),
    hint: polygonText('Divide the interior into triangles with no gaps or overlaps. Count each triangle once.', '把內部分成互不重疊、沒有空隙的三角形，再逐一點算。'),
    solution: polygonText(`${triangles} triangles fill the outline. Their angles together make all the interior angles, giving ${triangles} × 180° = ${total}°.`, `${triangles} 個三角形剛好拼成整個圖形，三角形的角合起來就是多邊形的所有內角，故內角和為 ${triangles} × 180° = ${total}°。`),
    reasonRubric: polygonText('Each drawn diagonal must stay inside. Include the full reflex angle at any inward corner.', '所畫對角線須留在圖形內；凹頂點的整個反角也要計算在內。')
  };
}

function pgRegularAngle(pick) {
  const n = pick(pgRegularCounts), angle = 180 - 360 / n;
  const inverse = pick([false, true]);
  return {
    model: {n, inverse}, exposureKey: `PG03:${n}:${inverse}`, answer: String(inverse ? n : angle),
    ...(inverse ? {} : {unit: 'degree'}),
    prompt: inverse
      ? polygonText(`Each interior angle of a regular polygon is ${angle}°. How many sides does it have?`, `一個正多邊形的每個內角都是 ${angle}°。它有多少條邊？`)
      : polygonText(`A regular polygon has ${n} sides. Find the size of one interior angle in degrees.`, `一個正多邊形有 ${n} 條邊。求其中一個內角的度數。`),
    hint: polygonText('The interior angle sum is shared equally among the vertices of a regular polygon.', '正多邊形的各內角相等。試把內角和平均分給每個頂點。'),
    solution: inverse
      ? polygonText(`If there are n sides, n × ${angle}° = (n − 2) × 180°. Hence n × ${180 - angle}° = 360° and n = ${n}.`, `設邊數為 n，則 n × ${angle}° = (n − 2) × 180°。整理得 n × ${180 - angle}° = 360°，所以 n = ${n}。`)
      : polygonText(`The total is (${n} − 2) × 180° = ${(n - 2) * 180}°. Divide by ${n} equal angles to get ${angle}°.`, `內角和為 (${n} − 2) × 180° = ${(n - 2) * 180}°。各角相等，除以 ${n} 得 ${angle}°。`),
    reasonRubric: polygonText('Connect the sum to the equal individual angles and show the division or equation.', '說明內角和與各個相等內角的關係，並列出除法或方程。')
  };
}

function pgExteriorTurn(pick) {
  const pentagon = pick([false, true]);
  const turns = pentagon
    ? [pick([45, 50, 55]), pick([60, 70, 80]), pick([55, 65, 75]), pick([43, 53, 63])]
    : [pick([55, 65, 75, 85]), pick([70, 80, 95, 105]), pick([68, 78, 88, 98])];
  const missing = 360 - turns.reduce((sum, turn) => sum + turn, 0);
  const angles = turns.map(turn => turn + '°');
  const deduction = '360° − ' + angles.join(' − ') + ' = ' + missing + '°';
  return {
    model: {turns}, exposureKey: `PG04:${[...turns].sort((x, y) => x - y).join('-')}`, answer: String(missing), unit: 'degree',
    prompt: polygonText(`Walk once around a convex ${pentagon ? 'pentagon' : 'quadrilateral'}, turning left at every corner. The turns before the last corner are ${angles.join(', ')}. How many degrees is the last turn?`, `沿凸${pentagon ? '五' : '四'}邊形走一圈，每到一個頂點便向左轉。最後一次轉向前，各次依次轉了 ${angles.join('、')}。最後一次轉多少度？`),
    hint: polygonText('Compare your direction at the end of the walk with your direction at the start.', '比較走完一圈時和出發時的朝向。'),
    solution: polygonText(`One exterior turn at each vertex in the same direction gives 360° in total. The last turn is ${deduction}.`, `在各頂點向同一方向轉一個外角，一圈合共轉 360°。最後的轉角為 ${deduction}。`),
    reasonRubric: polygonText('Explain why the route makes exactly one full turn.', '解釋為甚麼走完整個邊界恰好轉了一周。')
  };
}

function pgRegularTile(pick) {
  const n = pick([3, 4, 5, 6, 8, 9, 10, 12]), angle = 180 - 360 / n;
  const copies = 360 / angle, fits = Number.isInteger(copies);
  const options = [3, 4, 6].map(k => ({id: String(k), label: polygonText(`${k} tiles`, `${k} 塊`)}));
  options.push({id: 'no-fit', label: polygonText('No whole number fits exactly', '任何整數塊都不能剛好拼合')});
  return {
    model: {n}, exposureKey: 'PG05:' + n, answer: fits ? String(copies) : 'no-fit', options,
    prompt: polygonText(`Place identical regular ${n}-sided tiles edge to edge. How many meet at one vertex with no gap or overlap? Use only this tile shape.`, `把相同的正 ${n} 邊形磚塊逐邊相接，只用這一款磚。多少塊能在同一頂點剛好拼合，既無空隙又不重疊？`),
    hint: polygonText('Calculate one interior angle. Compare whole-number multiples of it with a full turn.', '先求一個內角，再把它的整數倍與一周角比較。'),
    solution: fits
      ? polygonText(`Each angle is ${angle}°. Exactly ${copies} × ${angle}° = 360°. These tiles can repeat edge to edge across the plane.`, `每個內角為 ${angle}°，而 ${copies} × ${angle}° = 360°。用這一款磚可以逐邊相接，重複密鋪整個平面。`)
      : polygonText(`Each angle is ${angle}°. ${Math.floor(copies)} tiles total ${Math.floor(copies) * angle}° and leave a gap. One more would overlap.`, `每個內角為 ${angle}°。${Math.floor(copies)} 塊合共 ${Math.floor(copies) * angle}°，留下空隙；再加一塊便會重疊。`),
    reasonRubric: polygonText('Use the interior angle of one tile and test a whole number of copies around a point.', '用一塊磚的內角檢驗整數塊能否圍滿一點。')
  };
}

const pgDrawingTasks = {
  triangleTile: {
    prompt: polygonText('Trace the scalene triangle. Use congruent copies to draw two adjoining rows of a tiling. Mark a repeating block and explain how the rows continue.', '描出圖中的不等邊三角形，用全等的複本拼出相鄰的兩行。標示重複的單元，解釋兩行如何延展。'),
    hint: polygonText('Turn a copy halfway around the midpoint of one side. Look at the outline of the pair.', '把一個複本繞一邊的中點旋轉半周，觀察兩塊合起來的輪廓。'),
    solution: polygonText('A half-turn about a side midpoint pairs the triangle with a congruent copy to make a parallelogram. Translate this block along its two side directions to tile the plane.', '把三角形繞其中一邊的中點旋轉半周，所得複本與原圖拼成一個平行四邊形。沿兩組邊的方向平移這個單元，便能密鋪平面。'),
    reasonRubric: polygonText('Check congruent copies, a common full edge, two repeat directions and gap-free joins.', '檢查複本是否全等、是否共用一條完整的邊、兩個重複方向及接縫有否空隙。')
  },
  quadTile: {
    prompt: polygonText('Trace the irregular quadrilateral. Draw congruent copies around one vertex and show how the patch repeats. Label its four different corners.', '描出圖中的不規則四邊形。在一個頂點四周畫出全等複本，標出原圖的四個角，並展示如何重複拼鋪。'),
    hint: polygonText('Rotate a neighbouring copy through 180° about the midpoint of the shared side.', '把相鄰的複本繞公共邊的中點旋轉 180°。'),
    solution: polygonText('Make a half-turn about a side midpoint to attach each neighbour along a whole edge. The four different corners meet at each interior vertex and sum to 360°. Continue the same half-turns along the exposed sides to repeat the patch.', '把每個相鄰複本繞公共邊的中點旋轉半周，使兩邊完全重合。每個內部頂點匯合了原來的四個角，其和為 360°。在外圍各邊繼續用同樣的方法拼鋪。'),
    reasonRubric: polygonText('Check the edge matches and the four original corners around a vertex. Look for a pattern that continues in two directions.', '檢查對應的邊能否吻合、一個頂點周圍是否集齊原圖四個角，以及圖案能否向兩個方向延展。')
  },
  equilateral: {
    prompt: polygonText('Choose two distinct points A and B on paper. With compasses and an unmarked straightedge, construct an equilateral triangle on AB. Keep your arcs and justify the three side lengths.', '在紙上選相異的 A、B 兩點。用圓規和無刻度直尺以 AB 為邊作等邊三角形。保留圓弧，並解釋三邊為何相等。'),
    hint: polygonText('Where could a point lie if its distance from A and from B must both equal AB?', '若一點與 A、B 的距離都須等於 AB，這一點可以在哪裏？'),
    solution: polygonText('Draw two circles of radius AB, centred at A and B. Choose either intersection C. Join AC and BC. Both new sides are radii equal to AB, so all three sides are equal.', '分別以 A、B 為圓心，以 AB 為半徑畫兩個圓。取任一交點 C，連接 AC 和 BC。兩條新邊均為半徑，長度同為 AB，故三邊相等。'),
    reasonRubric: polygonText('Check both centres, the common radius, the chosen intersection and the equal-radius argument.', '檢查兩個圓心、相同的半徑、所選交點及以半徑說明三邊相等的理由。')
  },
  hexagon: {
    prompt: polygonText('Draw a circle with centre O and mark A on it. Use compasses and an unmarked straightedge to construct an inscribed regular hexagon. Keep your arcs and explain why the sixth step closes.', '畫一個以 O 為圓心的圓，在圓周上取 A。用圓規和無刻度直尺作圓內接正六邊形。保留圓弧，解釋為何第六步恰好回到起點。'),
    hint: polygonText('Try the radius as a chord. Join the ends of this chord to O.', '試用圓的半徑作弦長，把弦的兩端分別連至 O。'),
    solution: polygonText('Set the compass to OA. Starting at A, step this chord around the circle in one direction and join consecutive points. Each chord and the two radii form an equilateral triangle. Each central angle is 60°, so six equal steps make 360°.', '把圓規張開至 OA。由 A 起沿同一方向在圓周上依次截取這個弦長，順次連接各點。每條弦與兩條半徑組成等邊三角形，圓心角均為 60°，六次恰好轉過 360°。'),
    reasonRubric: polygonText('Look for a fixed compass opening, six equal chords in order and the 60° central-angle justification.', '檢查圓規張幅是否固定、六條相等的弦是否依次排列，以及 60° 圓心角的論證。')
  },
  pentagon: {
    prompt: polygonText('Investigate an exact construction of a regular pentagon inside a circle. Use only compasses and an unmarked straightedge. Label how you obtain one side, then show how you transfer it around the circle.', '探究在圓內作正五邊形的準確方法。只用圓規和無刻度直尺，標示你如何取得一條邊，再展示如何沿圓周依次截取這個長度。'),
    hint: polygonText('Draw perpendicular radii OA (right) and OT (up). Construct the midpoint M of OA. Try the circle centred at M through T.', '作互相垂直的半徑 OA（向右）和 OT（向上），並作 OA 的中點 M。試以 M 為圓心畫一個通過 T 的圓。'),
    solution: polygonText('The circle centred at M through T meets the diameter on the opposite side of O from A at X. Set the compass to TX. Starting at T, mark five successive equal chords on the original circle in the same direction, then join the vertices. TX is the chord for 72°, so five steps complete a turn. The lesson shows how to check this length.', '以 M 為圓心、MT 為半徑的圓與直徑相交於 X，取位於 O 另一側、與 A 相反的一點。把圓規張開至 TX，從 T 起沿原圓同一方向依次截取五條等弦，順次連接各頂點。TX 是 72° 圓心角所對的弦，五步合成一周。課節中有弦長的驗算。'),
    reasonRubric: polygonText('Check the perpendicular radii, the midpoint, the intersection on the correct ray and transfer of TX as a chord. Accept another justified exact construction.', '檢查互相垂直的半徑、中點、交點所在的射線，以及是否以 TX 為弦長。其他有理據的準確作圖方法亦可接受。')
  }
};

function pgDrawing(kind) {
  return {
    ...pgDrawingTasks[kind], model: {kind}, diagram: {type: 'polygon-model', kind},
    exposureKey: 'PG-drawing:' + kind, answer: 'manual', marks: 4, lines: 3
  };
}

function pgCounterexample(pick) {
  const equalSides = pick([true, false]), counter = pick(['A', 'B']);
  const regular = counter === 'A' ? 'B' : 'A';
  const model = {equalSides, counter};
  const en = equalSides
    ? `Both pentagons have five equal sides. Tile ${regular} has five 108° angles. Tile ${counter} has angles of 90°, 90°, 150°, 60° and 150° in order.`
    : `Both hexagons have six 120° angles. Tile ${regular} has six 4 cm sides. The sides of tile ${counter} alternate between 3 cm and 5 cm.`;
  const zh = equalSides
    ? `兩塊五邊形磚各自的五條邊都等長。磚 ${regular} 的五個內角都是 108°。磚 ${counter} 的內角依次為 90°、90°、150°、60° 和 150°。`
    : `兩塊六邊形磚的內角都是 120°。磚 ${regular} 的六條邊各長 4 cm。磚 ${counter} 的邊長則為 3 cm 和 5 cm 交替排列。`;
  return {
    model, diagram: {type: 'polygon-model', kind: 'counterexample', ...model},
    exposureKey: 'PG10:' + (equalSides ? 'equal-sides' : 'equal-angles'), answer: counter,
    prompt: polygonText(`${en} Which tile disproves the claim that every polygon with equal ${equalSides ? 'sides' : 'angles'} is regular? Explain.`,
      `${zh} 有人認為凡是各${equalSides ? '邊' : '角'}相等的多邊形都是正多邊形。哪塊磚可以作為反例？試說明。`),
    options: [['A', 'Tile A only', '只有磚 A'], ['B', 'Tile B only', '只有磚 B'], ['both', 'Both tiles', '兩塊都是'], ['neither', 'Neither tile', '兩塊都不是']]
      .map(([id, enLabel, zhLabel]) => ({id, label: polygonText(enLabel, zhLabel)})),
    hint: polygonText('A counterexample must satisfy the given condition and break the claimed conclusion. Check each tile against both.', '反例須符合已給條件，卻不符合所聲稱的結論。逐塊檢驗這兩點。'),
    solution: equalSides
      ? polygonText(`Tile ${counter} has five equal sides and unequal angles, including 60° and 150°. It satisfies the claim’s condition and is irregular. Tile ${regular} has equal sides and equal angles.`,
        `磚 ${counter} 的五邊等長，但內角有 60° 和 150°，大小不一。它符合所給條件，卻是不規則多邊形。磚 ${regular} 則各邊相等，各角也相等。`)
      : polygonText(`Tile ${counter} has six equal angles and sides of two lengths, 3 cm and 5 cm. It satisfies the claim’s condition and is irregular. Tile ${regular} has equal angles and equal sides.`,
        `磚 ${counter} 的六個角相等，但邊長有 3 cm 和 5 cm 兩種。它符合所給條件，卻是不規則多邊形。磚 ${regular} 則各角相等，各邊也相等。`),
    reasonRubric: polygonText('Name the condition that holds and cite two unequal measurements that rule out regularity.', '指出成立的條件，並引用兩個不相等的量度值說明它是不規則多邊形。')
  };
}

function pgReflexCorner(pick) {
  const c = pick([45, 50, 55, 60, 65]), e = pick([42, 48, 52, 58, 62, 68]);
  const known = 180 + c + e, reflex = 540 - known;
  return {
    model: {c, e}, diagram: {type: 'polygon-model', kind: 'reflex', c, e},
    exposureKey: 'PG11:' + [c, e].sort((a, b) => a - b).join('-'), answer: String(reflex), unit: 'degree',
    prompt: polygonText(`The boundary of a garden follows A, B, C, D, E in order. The corner at D points inward. A and B are right angles. The interior angles at C and E measure ${c}° and ${e}° respectively. Find the interior angle at D. Show your working.`,
      `花園的邊界依次經過 A、B、C、D、E，D 是凹頂點。A 和 B 的內角都是直角，C 的內角是 ${c}°，E 的內角是 ${e}°。求 D 的內角，並列出算式。`),
    hint: polygonText('Count the triangles inside the five-sided garden. Subtract the four known angles from their angle sum.', '數一數這個五邊形花園可以分成多少個三角形，再從內角和減去四個已知角。'),
    solution: polygonText(`Draw DA and DB inside the garden. The three triangles give an interior sum of 3 × 180° = 540°. The four known angles total 90° + 90° + ${c}° + ${e}° = ${known}°. The interior angle at D is 540° − ${known}° = ${reflex}°, a reflex angle.`,
      `在花園內連接 DA 和 DB。三個三角形的內角和共為 3 × 180° = 540°。四個已知角合共 90° + 90° + ${c}° + ${e}° = ${known}°，因此 D 的內角為 540° − ${known}° = ${reflex}°，是一個反角。`),
    reasonRubric: polygonText('Use the five-sided interior sum and identify the angle inside the garden at D.', '運用五邊形的內角和，並辨認 D 處位於花園內的角。')
  };
}

function pgTurnTest(pick) {
  const turn = pick([20, 22, 24, 25, 30, 31, 35, 36, 40, 41, 44, 45, 46, 60, 61, 70, 72, 88, 90, 119, 120]);
  const given = pick(['interior', 'turn']), interior = 180 - turn;
  const count = Math.floor(360 / turn), total = count * turn, possible = total === 360;
  const conversion = given === 'interior'
    ? polygonText(`The turn is 180° − ${interior}° = ${turn}°. `, `轉角為 180° − ${interior}° = ${turn}°。`)
    : polygonText('', '');
  const result = possible
    ? polygonText(`${count} × ${turn}° = 360°. A regular polygon with ${count} sides makes exactly these turns in one circuit.`,
      `${count} × ${turn}° = 360°。正 ${count} 邊形走完一圈，恰好在每個頂點轉過這個角度。`)
    : polygonText(`${count} turns give ${total}°, leaving ${360 - total}°. One more gives ${total + turn}°. No whole number of these turns gives exactly 360° in one circuit.`,
      `轉 ${count} 次合共 ${total}°，還差 ${360 - total}°；再轉一次便達 ${total + turn}°。走完一圈時，整數個這樣的轉角無法剛好合計為 360°。`);
  const value = given === 'interior'
    ? polygonText(`an interior angle of ${interior}°`, `內角為 ${interior}°`)
    : polygonText(`an exterior turn of ${turn}°`, `向左轉 ${turn}°`);
  return {
    model: {turn, given}, exposureKey: 'PG12:' + turn, answer: possible ? 'possible' : 'impossible',
    prompt: polygonText(`An edging plan calls for ${value.en} at every vertex. Can equal-length edges form a regular convex polygon with this plan? Use one complete circuit to justify your decision.`,
      `花圃的設計要求每個頂點${value.zh}。能否用等長的邊按這個設計圍成一個凸正多邊形？沿邊界走一圈，說明理由。`),
    options: [{id: 'possible', label: polygonText('Yes, the plan can close', '可以，邊界能閉合')}, {id: 'impossible', label: polygonText('No, the plan cannot close in one circuit', '不可以，走一圈無法閉合')}],
    hint: polygonText('Find the turn at one vertex. How many copies of this angle make exactly one full turn?', '先求一個頂點的轉角。多少個這樣的角剛好合成一個周角？'),
    solution: polygonText(conversion.en + result.en, conversion.zh + result.zh),
    reasonRubric: polygonText('Check a whole number of equal turns against 360°. Give the side count or show where the turns fall short and exceed a full turn.', '檢驗整數個相等轉角能否剛好合成 360°。指出邊數，或算出何時不足一周、再轉一次又超過一周。')
  };
}

const pgTasks = {
  PG01: pgRegularity, PG02: pgInteriorSum, PG03: pgRegularAngle, PG04: pgExteriorTurn, PG05: pgRegularTile,
  PG06: pick => pgDrawing(pick(['triangleTile', 'quadTile'])),
  PG07: () => pgDrawing('equilateral'), PG08: () => pgDrawing('hexagon'), PG09: () => pgDrawing('pentagon'),
  PG10: pgCounterexample, PG11: pgReflexCorner, PG12: pgTurnTest
};

function polygonFeedback(q, input) {
  if (!q.id.startsWith('PG')) return null;
  const matchesNumber = n => mark({type: 'number', answer: String(n), unit: q.contract.unit}, input).status === 'correct';
  if (q.id === 'PG02' && matchesNumber(q.model.n - 2)) {
    return polygonText('That is the number of triangles in a dissection. How many degrees does each triangle contribute?', '這是分割後的三角形數目。每個三角形的內角和是多少度？');
  }
  if (q.id === 'PG02' && q.model.n !== 4 && matchesNumber(360)) {
    return polygonText('One full turn describes the exterior turns. For the interior sum, count the triangles inside the outline.', '一周角描述沿邊界所轉的外角。求內角和時，請數圖形內可分成多少個三角形。');
  }
  if (q.id === 'PG03' && !q.model.inverse && matchesNumber(360 / q.model.n)) {
    return polygonText('You found the turn at one corner. Which angle pairs with it to make a straight angle?', '你算出了在一個頂點轉向的角度。它與哪一個角合成平角？');
  }
  if (q.id === 'PG04' && matchesNumber(180 - Number(q.answer))) {
    return polygonText('That is the interior angle at the last vertex. Follow the incoming side straight ahead and find the turn to the next side.', '這是最後一個頂點的內角。把剛走過的邊向前延長，再找出轉向下一條邊的角度。');
  }
  if (q.id === 'PG11' && matchesNumber(360 - Number(q.answer))) {
    return polygonText('That is the smaller angle in the notch. Trace the shaded garden around D. Its interior angle is larger than 180°.', '這是缺口中的較小角。沿 D 周圍觀察有陰影的花園，其內角大於 180°。');
  }
  return q.hint;
}

function generatePolygon(id, seed, version = 1) {
  if (version !== 1) throw Error('This polygon family version is unavailable.');
  const family = polygonFamilies.find(f => f.id === id);
  if (!family || typeof seed !== 'string' || seed.length > 80) throw Error('Unknown polygon family or invalid seed.');
  const random = seededRandom(id + ':' + seed);
  const fields = pgTasks[id](values => values[Math.floor(random() * values.length)]);
  if (fields.options) {
    for (let i = fields.options.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [fields.options[i], fields.options[j]] = [fields.options[j], fields.options[i]];
    }
  }
  const contract = {type: family.contract};
  if (family.contract !== 'manual') contract.answer = fields.answer;
  if (family.contract === 'number') contract.form = 'number-literal';
  if (fields.unit) contract.unit = fields.unit;
  return {
    id, seed, version, objective: family.objective, classification: family.classification,
    marks: 2, lines: 3, manualReason: true, resourceState: 'author-draft', math: '', ...fields, contract
  };
}

// src/math/coordinates.mjs


const coordinateText = (en, zh) => ({en, zh});
const coordinatePair = ([x, y]) => `(${x}, ${y})`;

const coordinateFamilies = [
  ['RC01', 1, 'ordered-pair', 'Read a point on a grid', '讀出格點的坐標'],
  ['RC02', 1, 'ordered-pair', 'Plot a given point', '標示給定坐標的點'],
  ['RC03', 2, 'number', 'Measure a horizontal or vertical segment', '量度水平或鉛垂線段'],
  ['RC04', 3, 'number', 'Find the area of a rectangle or triangle', '求長方形或三角形的面積'],
  ['RC05', 3, 'number', 'Find an area by filling a missing piece', '用填補法求面積'],
  ['RC06', 4, 'ordered-pair', 'Translate a point or trace it back', '平移一點或找回原來的點'],
  ['RC07', 4, 'ordered-pair', 'Reflect a point in a horizontal or vertical line', '把點對水平線或鉛垂線作反射'],
  ['RC08', 4, 'ordered-pair', 'Turn a point about the origin', '把點繞原點旋轉'],
  ['RC09', 2, 'ordered-pair', 'Plot the other end of a measured segment', '按已知長度和方向標示另一端點'],
  ['RC10', 3, 'number', 'Find the area of a triangle with three sloping sides', '求三邊均傾斜的三角形面積'],
  ['RC11', 4, 'ordered-pair', 'Infer a translation and apply it to another point', '由一對對應點推算另一點的平移']
].map(([id, objective, contract, en, zh]) => ({
  id, topic: 'js-26', objective: `JS-26-${objective}`, contract, title: coordinateText(en, zh),
  classification: 'foundation', version: 1, state: 'implemented-author-draft'
}));

function markCoordinatePair(contract, raw, lang = 'en') {
  const invalid = {status: 'invalid', message: coordinateText('Enter two numbers in order, separated by a comma, for example (−3, 2).', '請依次輸入兩個數，中間加逗號，例如 (−3, 2)。')[lang]};
  if (!String(raw).trim()) return {status: 'empty'};
  if (String(raw).length > 160) return invalid;
  try {
    let text = normalize(raw);
    if (text.startsWith('(') && text.endsWith(')')) text = text.slice(1, -1);
    const parts = text.split(',').map(value => value.trim());
    const literal = /^[+-]?(?:(?:\d+(?:\.\d*)?|\.\d+)|\d+\s*\/\s*[+-]?\d+)$/;
    if (parts.length !== 2 || !parts.every(value => literal.test(value))) return invalid;
    const values = parts.map(scalar);
    return {status: values.every((v, i) => v.eq(scalar(String(contract.point[i])))) ? 'correct' : 'incorrect'};
  } catch (e) {
    if (e instanceof InputError) return invalid;
    throw e;
  }
}

function rcLocation(pick) {
  return [pick([-2, -1, 1, 2]), pick([-2, -1, 1, 2])];
}

function rcPointTask(id, pick) {
  const tick = pick([1, 1, 2]), xy = [pick([-4, -3, -2, -1, 0, 1, 2, 3, 4]), pick([-4, -3, -2, -1, 0, 1, 2, 3, 4])];
  const target = xy.map(n => n * tick), pair = coordinatePair(target), plotting = id === 'RC02';
  const move = (n, positive, negative, zhPositive, zhNegative, horizontal) => n === 0
    ? coordinateText(horizontal ? 'make no horizontal move' : 'make no vertical move', horizontal ? '不用橫移' : '不用上下移動')
    : coordinateText(`move ${Math.abs(n)} ${Math.abs(n) === 1 ? 'unit' : 'units'} ${n > 0 ? positive : negative}`, `向${n > 0 ? zhPositive : zhNegative}移 ${Math.abs(n)} 個單位`);
  const h = move(target[0], 'right', 'left', '右', '左', true), v = move(target[1], 'up', 'down', '上', '下', false);
  return {
    model: {point: target, tick},
    diagram: {type: 'coordinate-grid', kind: plotting ? 'plot' : 'read', tick, point: target},
    target, exposureKey: `RC-location:${tick}:${target}`,
    prompt: plotting ? coordinateText(`Plot P at ${pair} on the grid.`, `在方格上標示點 P ${pair}。`) :
      coordinateText('A map marks a meeting point P. What are its coordinates (x, y)?', '地圖用 P 標出集合點。它的坐標 (x, y) 是甚麼？'),
    hint: coordinateText('Check the scale. Start at the origin and read across first, then up or down.', '先看刻度，從原點開始，先橫向再向上或向下數。'),
    solution: coordinateText(`From the origin, ${h.en}, then ${v.en}. P is at ${pair}.`, `由原點開始，先${h.zh}，再${v.zh}。P 的坐標是 ${pair}。`),
    reasonRubric: coordinateText('Explain how the scale and the two directions locate the point.', '說明如何利用刻度和兩個方向確定點的位置。')
  };
}

function rcLengthTask(pick) {
  const vertical = pick([false, true]), fixed = pick([-3,-2,-1,0,1,2,3]);
  const a = pick([-4,-3,-2,-1,0,1,2,3,4]), b = pick([-4,-3,-2,-1,0,1,2,3,4].filter(n => n !== a));
  const points = [a,b].map(n => vertical ? [fixed,n] : [n,fixed]);
  const length = Math.abs(b - a), axis = vertical ? 'y' : 'x', common = vertical ? 'x' : 'y';
  return {
    model: {points, vertical}, diagram: {type: 'coordinate-grid', kind: 'length', points},
    answer: String(length), answerUnit: coordinateText('units', '單位'), exposureKey: `RC-length:${vertical}:${fixed}:${Math.min(a,b)},${Math.max(a,b)}`,
    prompt: coordinateText(`A${coordinatePair(points[0])} and B${coordinatePair(points[1])} lie on the same line. How long is AB in units?`, `A${coordinatePair(points[0])} 與 B${coordinatePair(points[1])} 在同一直線上。AB 長多少個單位？`),
    hint: coordinateText('Which coordinate stays constant? Count the intervals between the other two values.', '哪一個坐標不變？數出另外兩個坐標值之間的間隔。'),
    solution: coordinateText(`Both ${common}-coordinates are ${fixed}. On the ${axis}-axis the gap is ${Math.max(a,b)} − (${Math.min(a,b)}) = ${length} units. Reversing the endpoints gives the same distance.`, `兩點的 ${common} 坐標同為 ${fixed}。沿 ${axis} 方向的距離是 ${Math.max(a,b)} − (${Math.min(a,b)}) = ${length} 個單位。交換兩個端點，距離相同。`),
    reasonRubric: coordinateText('Identify the common coordinate and subtract the smaller changing value from the larger.', '指出相同的坐標，再用較大的另一坐標值減去較小的。')
  };
}

function rcAreaTask(id, pick) {
  const shape = id === 'RC04' ? pick(['rectangle','triangle']) : pick(['notch','cut-corner']);
  const w = pick([3,4,5,6]), h = pick([3,4,5,6]), a = pick([1,2]), b = pick([1,2]);
  const x = pick([-4,-3,-2]), y = pick([-4,-3,-2]);
  const swap = pick([false,true]);
  const position = ([i,j]) => swap ? [y+j,x+i] : [x+i,y+j];
  const outlines = {
    rectangle: [[0,0],[w,0],[w,h],[0,h]],
    triangle: [[0,0],[w,0],[a,h]],
    notch: [[0,0],[w,0],[w,h-b],[w-a,h-b],[w-a,h],[0,h]],
    'cut-corner': [[0,0],[w,0],[w,h-b],[w-a,h],[0,h]]
  };
  const points = outlines[shape].map(position), names = 'ABCDEF'.slice(0, points.length);
  const vertices = points.map((p,i) => names[i] + coordinatePair(p)).join(', ');
  const whole = w*h, area = shape === 'rectangle' ? whole : shape === 'triangle' ? whole/2 : whole - a*b/(shape === 'notch' ? 1 : 2);
  const reasoning = {
    rectangle: coordinateText(`The perpendicular sides AB and AD measure ${w} and ${h} units. Multiply ${w} × ${h} = ${area}.`, `互相垂直的 AB 和 AD 分別長 ${w} 和 ${h} 個單位。面積為 ${w} × ${h} = ${area}。`),
    triangle: coordinateText(`Use AB as the base. It measures ${w} units. C is ${h} units from the line AB, measured at right angles. Area = ${w} × ${h} ÷ 2 = ${area}.`, `以 AB 為底，底長 ${w} 個單位。C 至直線 AB 的垂直距離為 ${h} 個單位。面積為 ${w} × ${h} ÷ 2 = ${area}。`),
    notch: coordinateText(`Complete the ${w} by ${h} rectangle. The missing corner measures ${a} by ${b}, so the shaded area is ${whole} − ${a*b} = ${area}.`, `把圖形補成 ${w} 乘 ${h} 的長方形。缺角是 ${a} 乘 ${b} 的長方形，所以陰影面積為 ${whole} − ${a*b} = ${area}。`),
    'cut-corner': coordinateText(`Complete the ${w} by ${h} rectangle. The missing right triangle has perpendicular sides ${a} and ${b}. Subtract its area to get ${whole} − ${a} × ${b} ÷ 2 = ${area}.`, `把圖形補成 ${w} 乘 ${h} 的長方形。缺去的直角三角形兩直角邊分別長 ${a} 和 ${b}，所以面積為 ${whole} − ${a} × ${b} ÷ 2 = ${area}。`)
  };
  const guides = shape === 'triangle' ? [[position([a,h]),position([a,0])]] :
    ['notch','cut-corner'].includes(shape) ? [[position([w,h-b]),position([w,h]),position([w-a,h])]] : [];
  return {
    model: {shape, points}, diagram: {type: 'coordinate-grid', kind: 'area', points, guides}, answer: String(area),
    answerUnit: coordinateText('square units', '平方單位'), exposureKey: `RC-area:${points.join(';')}`,
    prompt: coordinateText(`The vertices of the shaded polygon, in order, are ${vertices}. Find its area in square units.`, `陰影多邊形的頂點依次為 ${vertices}。求它的面積，以平方單位作答。`),
    hint: id === 'RC04' ? coordinateText('Choose an axis-parallel base and measure the perpendicular height on the grid.', '選取平行於坐標軸的底，從方格上量出相應的垂直高度。') :
      coordinateText('Complete the outer rectangle. What shape would you need to add? What area must you take away again?', '補成外接長方形。要加上甚麼形狀？求原圖面積時，應減去哪一部分？'),
    solution: reasoning[shape], reasonRubric: coordinateText('Identify the perpendicular lengths used and show the area calculation in square units.', '指出所用的互相垂直的長度，列出面積計算，並寫上平方單位。')
  };
}

function rcTransformTask(id, pick) {
  const original = rcLocation(pick), [x,y] = original, inverse = pick([false,true]);
  let image, operation, reasoning, mirror, delta, turns;
  const kind = {RC06:'translate', RC07:'reflect', RC08:'rotate'}[id];
  if (kind === 'translate') {
    delta = pick([[2,0],[-2,0],[0,3],[0,-2],[2,-1],[-1,3],[1,2],[-2,-2]]);
    const [dx,dy] = delta;
    image = [x+dx,y+dy];
    const parts = [];
    if (dx) parts.push(coordinateText(`${Math.abs(dx)} ${Math.abs(dx) === 1 ? 'unit' : 'units'} ${dx > 0 ? 'right' : 'left'}`, `向${dx > 0 ? '右' : '左'} ${Math.abs(dx)} 個單位`));
    if (dy) parts.push(coordinateText(`${Math.abs(dy)} ${Math.abs(dy) === 1 ? 'unit' : 'units'} ${dy > 0 ? 'up' : 'down'}`, `向${dy > 0 ? '上' : '下'} ${Math.abs(dy)} 個單位`));
    operation = coordinateText('a translation of ' + parts.map(p=>p.en).join(' and '), '平移（' + parts.map(p=>p.zh).join('、') + '）');
    reasoning = inverse ? coordinateText(`Undo the two changes. Subtract ${dx} from the image’s x-coordinate and ${dy} from its y-coordinate.`, `把兩個位移還原，從像的 x 坐標減去 ${dx}，從 y 坐標減去 ${dy}。`) :
      coordinateText(`Add ${dx} to the x-coordinate and ${dy} to the y-coordinate.`, `把 x 坐標加上 ${dx}，把 y 坐標加上 ${dy}。`);
  } else if (kind === 'reflect') {
    const axis = pick(['x','y']), i = axis === 'x' ? 0 : 1;
    const k = pick([-2,-1,0,1,2].filter(n => Math.abs(2*n-original[i]) <= 5));
    mirror = {axis,k}; image = [...original]; image[i] = 2*k-original[i];
    const fixed = axis === 'x' ? 'y' : 'x', gap = Math.abs(original[i]-k);
    operation = coordinateText(`a reflection in the line ${axis} = ${k}`, `對直線 ${axis} = ${k} 作反射`);
    reasoning = gap === 0 ? coordinateText('The point lies on the mirror line, so its image coincides with it.', '點位於反射軸上，因此它的像與原來的點重合。') :
      coordinateText(`The ${fixed}-coordinate stays the same. Count ${gap} grid ${gap === 1 ? 'interval' : 'intervals'} from the mirror on each side. The mirror is halfway between the two points.`, `${fixed} 坐標保持不變。在反射軸兩旁各數 ${gap} 格，反射軸恰好在兩點正中間。`);
  } else {
    const n = pick([1,2,3,4,5]), clockwise = pick([false,true]);
    turns = clockwise ? -n : n;
    image = [...original];
    for (let step=0; step<n; step++) image = clockwise ? [image[1],-image[0]] : [-image[1],image[0]];
    const dir = coordinateText(clockwise ? 'clockwise' : 'anticlockwise', clockwise ? '順時針' : '逆時針');
    const undo = coordinateText(clockwise ? 'anticlockwise' : 'clockwise', clockwise ? '逆時針' : '順時針');
    operation = coordinateText(`a ${n*90}° ${dir.en} rotation about the origin`, `繞原點${dir.zh}旋轉 ${n*90}°`);
    const traceDir = inverse ? undo : dir, steps=n%4;
    reasoning = steps === 0 ? coordinateText('A complete turn brings the point back to its starting position.', '轉動一周後，點回到原來的位置。') :
      coordinateText(`${inverse ? 'Trace back' : 'Turn'} ${steps} quarter-turn${steps === 1 ? '' : 's'} ${traceDir.en} about O${n>4 ? ' after removing a full turn' : ''}. Each step keeps the point the same distance from O.`, `${n>4 ? '扣去完整的一周後，' : ''}${inverse ? '沿相反方向還原，' : ''}繞 O ${traceDir.zh}轉 ${steps} 個直角，每次轉動都保持點與 O 的距離。`);
  }
  const given = inverse ? image : original, target = inverse ? original : image;
  const model = {original,image,inverse};
  if (delta) model.delta = delta;
  if (mirror) model.mirror = mirror;
  if (turns) model.turns = turns;
  const known = inverse ? 'P′' : 'P', unknown = inverse ? 'P' : 'P′';
  return {
    model, diagram: {type:'coordinate-grid', kind, ...model}, target,
    exposureKey: `RC-transform:${kind}:${original}:${image}:${mirror ? mirror.axis+mirror.k : turns || ''}`,
    prompt: inverse ? coordinateText(`After ${operation.en}, the image is P′${coordinatePair(given)}. Find the original point P.`, `經${operation.zh}後，像為 P′${coordinatePair(given)}。求原來的點 P 的坐標。`) :
      coordinateText(`P${coordinatePair(given)} undergoes ${operation.en}. Find the coordinates of its image P′.`, `點 P${coordinatePair(given)} 經${operation.zh}後，求像 P′ 的坐標。`),
    hint: kind === 'reflect' ? coordinateText('Travel perpendicular to the mirror. The two points are equally far from it.', '沿垂直於反射軸的方向數格。兩點到反射軸的距離相同。') :
      kind === 'rotate' ? coordinateText('One quarter-turn is 90°. To recover the original, turn the image the same amount in the opposite direction.', '四分之一周是 90°。要找回原來的點，把像沿相反方向轉相同的角度。') :
      coordinateText('Track horizontal and vertical moves separately. To retrace the move, reverse both directions.', '分別追蹤橫向與鉛垂方向的移動。逆推時兩個位移方向都要反轉。'),
    solution: coordinateText(`Start at ${known}${coordinatePair(given)}. ${reasoning.en} This gives ${unknown}${coordinatePair(target)}.`, `從 ${known}${coordinatePair(given)} 出發。${reasoning.zh}因此 ${unknown} 的坐標是 ${coordinatePair(target)}。`),
    reasonRubric: coordinateText('Describe the move on the grid and how you know which point is the original and which is the image.', '描述方格上的移動，並說明如何分辨原來的點和它的像。')
  };
}

function rcEndpointTask(pick) {
  const tick = pick([0.5, 1, 2]), vertical = pick([false, true]), axis = vertical ? 1 : 0;
  const grid = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
  const start = pick(grid), finish = pick(grid.filter(n => Math.abs(n - start) >= 2)), fixed = pick(grid);
  const at = n => vertical ? [fixed * tick, n * tick] : [n * tick, fixed * tick];
  const a = at(start), b = at(finish), distance = Math.abs(finish - start) * tick;
  const direction = vertical ? (finish > start ? ['above','上方'] : ['below','下方'])
    : (finish > start ? ['to the right of','右方'] : ['to the left of','左方']);
  const moving = vertical ? 'y' : 'x', unchanged = vertical ? 'x' : 'y';
  const calculation = `${a[axis]} ${finish > start ? '+' : '−'} ${distance} = ${b[axis]}`;
  return {
    model: {a, b, tick, vertical, distance}, diagram: {type:'coordinate-grid', kind:'endpoint', tick, a, b},
    target: b, exposureKey: `RC09:${tick}:${a}:${b}`,
    prompt: coordinateText(`A is at ${coordinatePair(a)}. B is ${distance} ${distance === 1 ? 'unit' : 'units'} ${direction[0]} A on the same ${vertical ? 'column' : 'row'}. Plot B and explain how you used the grid scale.`,
      `A 的坐標是 ${coordinatePair(a)}。B 與 A 在同一${vertical ? '鉛垂線' : '水平線'}上，並在 A 的${direction[1]} ${distance} 個單位處。標示 B，並說明你怎樣運用方格的刻度。`),
    hint: coordinateText('Start at A. Divide the given distance by the units per grid interval, then move in the stated direction.', '從 A 出發。把已知距離除以每格代表的單位數，再沿指定方向數格。'),
    solution: coordinateText(`Each interval is ${tick} ${tick === 1 ? 'unit' : 'units'}, so move ${distance} ÷ ${tick} = ${Math.abs(finish-start)} intervals. The ${unchanged}-coordinate stays at ${a[1-axis]}. The new ${moving}-coordinate is ${calculation}, so B is at ${coordinatePair(b)}.`,
      `每格代表 ${tick} 個單位，因此要移動 ${distance} ÷ ${tick} = ${Math.abs(finish-start)} 格。${unchanged} 坐標維持 ${a[1-axis]}，新的 ${moving} 坐標為 ${calculation}，所以 B 的坐標是 ${coordinatePair(b)}。`),
    reasonRubric: coordinateText('Show the conversion from distance to intervals and keep the other coordinate fixed.', '列出把距離換算成格數的算式，並指出不變的坐標。')
  };
}

function rcEnclosedTriangle(pick) {
  const w = pick([4,5,6,7]), h = pick([4,5,6,7]);
  const inside = size => Array.from({length:size-3}, (_,i) => i+2);
  const i = pick(inside(w)), j = pick(inside(h));
  const x0 = pick(Array.from({length:9-w}, (_,k) => k-4)), y0 = pick(Array.from({length:9-h}, (_,k) => k-4));
  const flipX = pick([false,true]), flipY = pick([false,true]), swap = pick([false,true]);
  const at = ([x,y]) => {
    const a = x0 + (flipX ? w-x : x), b = y0 + (flipY ? h-y : y);
    return swap ? [b,a] : [a,b];
  };
  const points = [[0,0],[w,j],[i,h]].map(at), corners = [[w,0],[w,h],[0,h]].map(at);
  const [p,q,r] = [w*j/2,(w-i)*(h-j)/2,i*h/2], area = w*h - p - q - r;
  const vertices = points.map((point,k) => 'ABC'[k]+coordinatePair(point)).join(', ');
  const dimensions = [`${w},${h},${i},${j}`,`${h},${w},${j},${i}`].sort()[0];
  return {
    model:{points,corners}, diagram:{type:'coordinate-grid',kind:'enclosed-area',points,corners},
    answer:String(area), answerUnit:coordinateText('square units','平方單位'), exposureKey:'RC10:'+dimensions,
    prompt:coordinateText(`A triangular garden has vertices ${vertices}. All three sides are sloping. Find its area in square units using horizontal and vertical lengths. Show how you split or complete the diagram.`,
      `三角形花圃的頂點為 ${vertices}，三條邊均傾斜。利用水平和鉛垂長度求花圃的面積，以平方單位作答，並畫出分割或填補的方法。`),
    hint:coordinateText('Draw the smallest rectangle with horizontal and vertical sides that contains the triangle. Find the area outside the garden at each of its three unused corners.', '畫出剛好包圍三角形、各邊水平或鉛垂的最小長方形。求花圃外三個角落的面積。'),
    solution:coordinateText(`Complete rectangle AKLM. Its area is ${w} × ${h} = ${w*h}. The three right triangles outside the garden have areas AKB = ${w} × ${j} ÷ 2 = ${p}, BLC = ${w-i} × ${h-j} ÷ 2 = ${q}, and CMA = ${i} × ${h} ÷ 2 = ${r}. The garden covers ${w*h} − ${p} − ${q} − ${r} = ${area} square units.`,
      `把圖形補成長方形 AKLM，其面積為 ${w} × ${h} = ${w*h}。花圃外三個直角三角形的面積分別為：AKB 是 ${w} × ${j} ÷ 2 = ${p}，BLC 是 ${w-i} × ${h-j} ÷ 2 = ${q}，CMA 是 ${i} × ${h} ÷ 2 = ${r}。花圃的面積為 ${w*h} − ${p} − ${q} − ${r} = ${area} 平方單位。`),
    reasonRubric:coordinateText('Show the rectangle and all three corner areas, or a valid dissection. Use perpendicular lengths for each triangle.', '畫出外接長方形並計算三個角落的面積，或採用其他正確的分割法。各三角形的底和高須互相垂直。')
  };
}

function rcInferredTranslation(pick) {
  const delta = pick([[2,0],[-2,0],[0,2],[0,-3],[2,-1],[-1,3],[1,2],[-2,-2],[-3,1],[1,-2]]);
  const [dx,dy] = delta, possible = [];
  for (let x=-4; x<=4; x++) for (let y=-4; y<=4; y++) {
    if (Math.abs(x+dx)<=4 && Math.abs(y+dy)<=4) possible.push([x,y]);
  }
  const reference = pick(possible), [ax,ay] = reference;
  // Keep the parallel paths apart so every labelled point is legible on paper.
  const original = pick(possible.filter(([x,y]) => Math.abs(dx*(y-ay)-dy*(x-ax)) >= 2*Math.hypot(dx,dy)));
  const translate = ([x,y]) => [x+dx,y+dy], referenceImage = translate(reference), image = translate(original);
  const inverse = pick([false,true]), given = inverse ? image : original, target = inverse ? original : image;
  const known = inverse ? 'B′' : 'B', unknown = inverse ? 'B' : 'B′';
  const model = {reference,referenceImage,original,image,inverse,delta};
  const subtraction = (after,before) => `${after} − ${before < 0 ? '('+before+')' : before}`;
  const change = (before,amount) => `${before} ${amount < 0 ? '−' : '+'} ${Math.abs(amount)}`;
  const sign = inverse ? -1 : 1;
  return {
    model, diagram:{type:'coordinate-grid',kind:'infer-translation',...model}, target,
    exposureKey:`RC11:${delta}:${given}:${inverse}`,
    prompt:coordinateText(`A translation moves A${coordinatePair(reference)} to A′${coordinatePair(referenceImage)}. The same translation moves B to B′. Given ${known}${coordinatePair(given)}, find ${unknown} and explain your two coordinate changes.`,
      `平移把 A${coordinatePair(reference)} 移至 A′${coordinatePair(referenceImage)}，並把 B 移至 B′。已知 ${known}${coordinatePair(given)}，求 ${unknown} 的坐標，並說明兩個坐標的變化。`),
    hint:coordinateText('Compare the x-coordinates of A and A′, then their y-coordinates. Decide whether to apply those changes or reverse them.', '先比較 A 和 A′ 的 x 坐標，再比較 y 坐標。判斷應沿相同方向平移還是反向還原。'),
    solution:coordinateText(`From A to A′ the horizontal change is ${subtraction(referenceImage[0],ax)} = ${dx} and the vertical change is ${subtraction(referenceImage[1],ay)} = ${dy}. ${inverse ? 'Reverse both changes from B′' : 'Apply the same changes to B'}. This gives ${unknown} = (${change(given[0],sign*dx)}, ${change(given[1],sign*dy)}) = ${coordinatePair(target)}.`,
      `由 A 至 A′，橫向位移為 ${subtraction(referenceImage[0],ax)} = ${dx}，鉛垂位移為 ${subtraction(referenceImage[1],ay)} = ${dy}。${inverse ? '從 B′ 把兩個位移反向還原' : '從 B 作相同的平移'}，得到 ${unknown} = (${change(given[0],sign*dx)}, ${change(given[1],sign*dy)}) = ${coordinatePair(target)}。`),
    reasonRubric:coordinateText('Find both signed changes from the reference pair and apply them in the direction required.', '由一對已知對應點找出兩個有向位移，再按題目所需的方向運用。')
  };
}

function generateCoordinate(id, seed, version = 1) {
  const family = coordinateFamilies.find(f => f.id === id);
  if (version !== 1 || !family || typeof seed !== 'string' || seed.length > 80) throw Error('Coordinate question or version unavailable.');
  const random = seededRandom(id + ':' + seed), pick = list => list[Math.floor(random() * list.length)];
  let fields;
  if (id === 'RC01' || id === 'RC02') fields = rcPointTask(id, pick);
  else if (id === 'RC03') fields = rcLengthTask(pick);
  else if (id === 'RC04' || id === 'RC05') fields = rcAreaTask(id, pick);
  else if (id === 'RC09') fields = rcEndpointTask(pick);
  else if (id === 'RC10') fields = rcEnclosedTriangle(pick);
  else if (id === 'RC11') fields = rcInferredTranslation(pick);
  else fields = rcTransformTask(id, pick);
  const {target, ...question} = fields;
  const contract = target ? {type:'ordered-pair', point:target} : {type:'number', answer:question.answer, form:'number-literal'};
  return {id, seed, version, objective:family.objective, classification:'foundation', resourceState:'author-draft',
    math:'', marks:2, lines:2, manualReason:true, ...question, answer:target ? coordinatePair(target) : question.answer, contract};
}

function coordinateFeedback(q, input) {
  if (!q.id.startsWith('RC')) return null;
  if (q.id === 'RC09') {
    const {a,b} = q.model, opposite = a.map((n,i) => 2*n-b[i]);
    if (markCoordinatePair({point:opposite},input).status === 'correct') return coordinateText('That endpoint is the right distance from A on the other side. Check the direction given for B.', '這個端點與 A 的距離正確，但在 A 的另一側。再看 B 的指定方向。');
  }
  if (q.id === 'RC10') {
    const [a] = q.model.points, l = q.model.corners[1], whole = Math.abs((l[0]-a[0])*(l[1]-a[1]));
    if (Number(input) === whole) return coordinateText('That is the area of the enclosing rectangle. Which three corner regions lie outside ABC?', '這是整個外接長方形的面積。哪三個角落在三角形 ABC 外？');
  }
  if (q.id === 'RC11') {
    const m = q.model, wrong = (m.inverse ? m.image : m.original).map((n,i) => n + (m.inverse ? 1 : -1)*m.delta[i]);
    if (markCoordinatePair({point:wrong},input).status === 'correct') return coordinateText('You followed the translation in the opposite direction. Check whether the question gives B or its image B′.', '你的平移方向相反。先看已知的是 B 還是它的像 B′。');
  }
  if (q.contract.type === 'ordered-pair') {
    const [x,y] = q.contract.point;
    if (x !== y && markCoordinatePair({point:[y,x]},input).status === 'correct') return coordinateText('The coordinates are in reverse order. Read the horizontal position first, then the vertical position.', '兩個坐標的次序相反。先看橫向位置，再看鉛垂位置。');
  }
  if (q.id === 'RC03' && Number(input) < 0) return coordinateText('That sign can describe a direction. Distance counts intervals and is positive for two distinct points.', '正負號可表示方向。距離量度間隔，相異兩點之間的距離是正數。');
  if (q.model.shape === 'triangle' && Number(input) === Number(q.answer)*2) return coordinateText('That is the area of the full rectangle. What fraction does the triangle occupy?', '這是整個長方形的面積。三角形佔其中幾分之幾？');
  return q.hint;
}

// src/math/organisation.mjs

const dataText = (en, zh) => ({en, zh});

const organisationFamilies = [
  ['OD01',1,'choice','Decide what a variable can measure or count','辨別量度或點算所得的數據'],
  ['OD02',2,'frequency-table','Build an ungrouped frequency table','製作不分組頻數分佈表'],
  ['OD03',2,'number','Recover a missing frequency','找出遺漏的頻數'],
  ['OD04',3,'choice','Place a value in its class','判斷數值所屬的組別'],
  ['OD05',3,'frequency-table','Group a list of observations','把原始數據分組'],
  ['OD06',3,'choice','Check whether each observation has one class','檢查每項數據是否恰好屬於一組'],
  ['OD07',3,'frequency-table','Combine neighbouring classes','合併相鄰組別'],
  ['OD08',3,'choice','Choose a grouping for a question','按問題選用分組方式'],
  ['OD09',1,'choice','Compare a count with a rounded measurement','比較點算數據與取近似值的量度數據'],
  ['OD10',2,'frequency-table','Correct a record and update its frequency table','修正一項記錄並更新頻數分佈表'],
  ['OD11',3,'class-plan','Choose a class width and build the grouped table','選擇組距並製作分組頻數分佈表']
].map(([id,objective,contract,en,zh])=>({
  id, topic:'js-28', objective:`JS-28-${objective}`, title:dataText(en,zh),
  contract, classification:'foundation', state:'implemented-author-draft', version:1
}));

// Store measurements as integer tenths throughout classification and counting.
const organisationContexts = {
  books: {scale:1, start:[0,1,2], label:dataText('Books borrowed per pupil','每名學生借閱的書本數目'), symbol:'b'},
  pages: {scale:1, start:[0,2,4], label:dataText('Pages read by each pupil at lunch','每名學生在午膳時段閱讀的頁數'), symbol:'p'},
  wait: {scale:10, start:[30,50,80], label:dataText('Canteen waiting time (min), recorded to 0.1 min','飯堂輪候時間（分鐘），記錄至 0.1 分鐘'), symbol:'t'},
  flight: {scale:10, start:[40,60,80], label:dataText('Paper-plane flight distance (m), recorded to 0.1 m','紙飛機的飛行距離（米），記錄至 0.1 米'), symbol:'d'}
};

const odScenarios = [
  ['bus','discrete','The number of pupils who get on a school bus at one stop.','在某一站登上校巴的學生人數。','Each pupil contributes one to the count. Between two consecutive whole counts there is no possible count.','每名學生計作一人，兩個相鄰整數之間沒有其他可能的人數。'],
  ['pages','discrete','The number of complete pages printed in one job.','一次列印工作所印出的完整頁數。','One complete page is the counting unit, so only whole numbers of pages are possible.','以完整的一頁作點算單位，頁數只可取整數。'],
  ['points','discrete','The score in a quiz that awards points only in steps of half a point.','某小測的得分，每半分為一級。','The allowed scores are separated by half a point. A score such as 2.25 cannot occur under this rule.','得分每次相差半分，按這規則不會出現 2.25 分。'],
  ['tokens','discrete','The total value of a collection of 50-cent tokens.','若干枚面值五毫的代幣的總值。','Adding a token increases the total by exactly 50 cents. Its possible values are separated by fixed steps.','每加一枚代幣，總值就增加五毫。可能的總值按固定間隔遞增。'],
  ['time','continuous','The time taken for a bus journey, even when the time is recorded to the nearest minute.','一程巴士車程所需的時間，即使只記錄至最接近的一分鐘。','The journey can take any duration within an interval. Rounding changes the record’s precision.','車程可為一個區間內的任意時長，取近似值只會改變記錄的精確程度。'],
  ['ribbon','continuous','The length of a ribbon before its length is rounded to the nearest centimetre.','把長度記錄至最接近的厘米前，一段絲帶的實際長度。','Intermediate lengths are possible between any two different lengths, even if the ruler displays whole centimetres.','任何兩個不同的長度之間都有其他可能的長度，即使尺上只標有整厘米。'],
  ['water','continuous','The volume of water poured into a jug, measured in millilitres.','倒入水壺的水量，以毫升量度。','The water level can vary continuously. A jug’s scale limits the precision of the reading.','水量可以連續變化，壺上的刻度只會限制讀數的精確程度。'],
  ['mass','continuous','The mass of a schoolbag, recorded to the nearest 0.1 kg.','書包的質量，記錄至最接近的 0.1 公斤。','The actual mass can lie between two adjacent scale readings.','實際質量可以介乎兩個相鄰的刻度讀數之間。']
];

function odOption(id,en,zh) { return {id,label:dataText(en,zh)}; }

function odShuffle(items,random) {
  for (let i=items.length-1;i>0;i--) {
    const j=Math.floor(random()*(i+1));
    [items[i],items[j]]=[items[j],items[i]];
  }
  return items;
}

function dataValue(context,ticks) {
  return context.scale===10 ? (ticks/10).toFixed(1) : String(ticks);
}

function dataRowLabel(context,row,exact=false) {
  const left=dataValue(context,row.lo);
  if (exact) return left;
  if (context.scale===1) return row.hi-row.lo===1 ? left : `${left}–${dataValue(context,row.hi-1)}`;
  return `${left} ≤ ${context.symbol} < ${dataValue(context,row.hi)}`;
}

function classPlanLabel(context,row) {
  return `${dataValue(context,row.lo)} ≤ ${context.symbol} < ${dataValue(context,row.hi)}`;
}

function dataClasses(start,width,count) {
  return Array.from({length:count},(_,i)=>({lo:start+i*width,hi:start+(i+1)*width}));
}

function dataFrequencies(values,rows) {
  return rows.map(({lo,hi})=>values.filter(value=>value>=lo&&value<hi).length);
}

const odSum = values => values.reduce((sum,value)=>sum+value,0);
const odSignature = values => values.slice().sort((a,b)=>a-b).join('.');

function odTypeTask(int) {
  const [scenario,answer,en,zh,why,reason]=odScenarios[int(odScenarios.length)];
  return {model:{scenario},answer,exposureKey:'OD-type:'+scenario,
    options:[odOption('discrete','Discrete data','離散數據'),odOption('continuous','Continuous data','連續數據')],
    prompt:dataText(`Classify the underlying variable. ${en}`,`判斷以下變量屬於哪類數據。${zh}`),
    hint:dataText('Think about which values are possible before the result is written down.','想想未把結果記錄下來之前，這個量可以有哪些取值。'),
    solution:dataText(`${answer==='discrete'?'Discrete':'Continuous'}. ${why}`,`${answer==='discrete'?'離散':'連續'}數據。${reason}`),
    reasonRubric:dataText('Describe the steps between possible values, or explain why intermediate values are possible.','說明可能取值之間的間隔，或解釋為何可以取兩個數值之間的其他值。')};
}

function odValueTask(id,int,pick,random) {
  const context=pick(Object.keys(organisationContexts)), meta=organisationContexts[context];
  const start=pick(meta.start), size=4+int(2);
  const rows=dataClasses(start,1,size);
  const counts=rows.map(()=>1+int(4));
  const values=odShuffle(rows.flatMap((r,i)=>Array(counts[i]).fill(r.lo)),random);
  const model={context,rows,values}, n=values.length;
  const common={model,diagram:{type:'organisation-data'},exposureKey:`${id}:${context}:${odSignature(values)}`};
  if (id==='OD02') {
    return {...common, counts,
      prompt:dataText('Complete the ungrouped frequency table for these example records. Give one frequency for each recorded value.','根據這組示例記錄，完成不分組頻數分佈表。填上每個記錄值的頻數。'),
      hint:dataText('Take one raw reading at a time. Make one tally in the row bearing that exact value.','逐項查看原始記錄，每項都在相同數值的一行劃一筆。'),
      solution:dataText(`In increasing value order the frequencies are ${counts.join(', ')}. They add to ${n}, the number of observations.`,`按記錄值由小至大排列，各行頻數為 ${counts.join('、')}，合共 ${n}，與記錄總數相同。`),
      reasonRubric:dataText('Explain how you kept repeated values together and checked the total against the raw list.','說明如何把相同數值歸入同一行，並按原始記錄核對總數。')};
  }
  model.missing=int(rows.length);
  const shown=counts.filter((_,i)=>i!==model.missing), label=dataRowLabel(meta,rows[model.missing],true);
  return {...common,answer:String(counts[model.missing]),exposureKey:common.exposureKey+':'+model.missing,
    prompt:dataText(`The table summarises ${n} example observations. How many have the recorded value ${label}?`,`表內共有 ${n} 項示例記錄。有多少項的記錄值是 ${label}？`),
    hint:dataText('Add the frequencies that are shown. What is left of the total?','把已知頻數相加，再看看與總數相差多少。'),
    solution:dataText(`The visible rows total ${shown.join(' + ')} = ${odSum(shown)}. The missing frequency is ${n} − ${odSum(shown)} = ${counts[model.missing]}.`,`已知各行合共 ${shown.join(' + ')} = ${odSum(shown)}，所以遺漏的頻數是 ${n} − ${odSum(shown)} = ${counts[model.missing]}。`),
    reasonRubric:dataText('Show how the known frequencies and the missing row account for all observations.','說明已知各行和遺漏的一行如何合成總數。')};
}

function odGroupedRecords(model,int,random,allowEmpty) {
  const {rows}=model;
  const empty=allowEmpty && int(3)===0 ? 1+int(rows.length-2) : -1;
  const values=[];
  rows.forEach(({lo,hi},i)=>{
    if (i===empty) return;
    const count=1+int(4);
    for(let k=0;k<count;k++) values.push(lo+int(hi-lo));
  });
  // Include the lowest mark, an internal boundary and the highest recorded tick.
  values.push(rows[0].lo,rows[rows.length-1].lo,rows[rows.length-1].hi-1);
  return odShuffle(values,random);
}

function odBoundary(model,int,pick) {
  const {rows}=model, context=organisationContexts[model.context], boundary=1+int(rows.length-1);
  const offset=pick([-1,0,0,1]), value=rows[boundary].lo+offset;
  const index=rows.findIndex(r=>r.lo<=value&&value<r.hi);
  const label=dataRowLabel(context,rows[index]), reading=dataValue(context,value);
  const options=rows.map((r,i)=>{const name=dataRowLabel(context,r);return odOption('row-'+i,name,name);});
  const convention=context.scale===1?dataText('Both whole-number endpoints of a displayed range are included.','每組兩端的整數都包括在該組內。'):
    dataText('The lower boundary is included and the upper boundary is excluded. A reading on a shared boundary starts the next class.','每組包括下界，不包括上界。在兩組交界的讀數屬於下一組。');
  return {model:{...model,value},answer:'row-'+index,options,exposureKey:`OD-boundary:${model.context}:${rows.map(r=>r.lo)}:${value}`,
    prompt:dataText(`${context.label.en}. Which class contains the recorded value ${reading}?`,`${context.label.zh}。記錄值 ${reading} 屬於哪一組？`),
    hint:convention,solution:dataText(`${reading} belongs in ${label}. ${convention.en}`,`${reading} 屬於 ${label} 這一組。${convention.zh}`),
    reasonRubric:dataText('Compare the observation with the endpoints of its class.','比較這項記錄與該組兩端的數值。')};
}

function odGroupedTable(model,values) {
  const meta=organisationContexts[model.context], counts=dataFrequencies(values,model.rows);
  return {model:{...model,values},diagram:{type:'organisation-data'},counts,
    exposureKey:`OD-grouped:${model.context}:${model.rows[0].hi}:${odSignature(values)}`,
    prompt:dataText('Put these example observations into the displayed classes. Enter every frequency, including zero for an empty class.','把這些示例記錄分配到所列組別，填上各組頻數。沒有記錄的組別填零。'),
    hint:meta.scale===1?dataText('Both displayed endpoints count. Cross off each observation once as you assign it.','每組兩端的整數都屬於該組。每分配一項記錄就把它劃去。'):
      dataText('A value exactly equal to a lower boundary starts that class. Check each reading against both limits.','剛好等於下界的數值屬於該組。檢查每項讀數是否符合上下界的條件。'),
    solution:dataText(`Read the classes in table order. Their frequencies are ${counts.join(', ')}. The total ${odSum(counts)} accounts for every observation.`,`按表內的組別次序，頻數為 ${counts.join('、')}，合共 ${odSum(counts)}，每項記錄都計算了一次。`),
    reasonRubric:dataText('Explain one boundary decision and how you checked that each record was counted once.','舉一個臨界數值說明它應歸入哪一組，並說明如何核對每項記錄只計一次。')};
}

function odAudit(model,values,pick,random) {
  const {rows}=model, meta=organisationContexts[model.context], witness=rows[1].lo;
  const fault=pick(['valid','overlap','gap','maximum']);
  const proposed=rows.map(r=>({...r}));
  if (fault==='overlap') proposed[0].hi++;
  if (fault==='gap') proposed[1].lo++;
  if (fault==='maximum') proposed.at(-1).hi--;
  const records=odShuffle([...values,witness],random);
  const boundary=dataValue(meta,witness), maximum=dataValue(meta,Math.max(...records));
  const why={
    valid:meta.scale===1
      ?dataText('The classes cover consecutive whole numbers from the lowest count to the highest. Each observation belongs to exactly one row.','各組連續涵蓋由最小至最大記錄值之間的所有整數，每項記錄都恰好屬於一行。')
      :dataText('Each class includes its lower limit. Where one class ends, the next begins. The smallest and largest readings are covered, so each observation has exactly one place.','每組都包括其下界，相鄰組別首尾銜接。最小和最大的讀數均在組別範圍內，每項記錄都恰好屬於一組。'),
    overlap:dataText(`The recorded value ${boundary} fits both of the first two classes. Counting both rows would count that observation twice.`,`記錄值 ${boundary} 同時屬於首兩組，若兩組都計算它，就會重複計數。`),
    gap:dataText(`The recorded value ${boundary} falls between the first two classes and fits neither one.`,`記錄值 ${boundary} 落在首兩組之間的空隙，兩組都不包括它。`),
    maximum:dataText(`The highest recorded value, ${maximum}, is outside the last class. The table cannot account for all observations.`,`最大的記錄值 ${maximum} 超出最後一組，因此這個分組方式未能涵蓋所有記錄。`)
  };
  return {model:{context:model.context,rows:proposed,values:records},diagram:{type:'organisation-data'},answer:fault,
    exposureKey:`OD-audit:${model.context}:${fault}:${proposed.map(r=>r.lo+'-'+r.hi)}:${odSignature(records)}`,
    options:[odOption('valid','Every observation fits exactly one class.','每項記錄都恰好屬於一組。'),odOption('overlap','An observation fits two classes.','有一項記錄同時屬於兩組。'),odOption('gap','An observation falls in a gap between classes.','有一項記錄落在相鄰組別之間的空隙。'),odOption('maximum','The highest observation is outside all classes.','最大的一項記錄不屬於任何一組。')],
    prompt:dataText('A pupil proposes these classes for the example records. What happens when the observations are assigned?','一名學生建議用以下組別整理這些示例記錄。把記錄分組時，會出現哪種情況？'),
    hint:dataText('Test the lowest and highest observations, then check the records at the join between the first and second classes.','先檢查最小和最大的記錄，再檢查首兩組交界附近的數值。'),
    solution:why[fault],reasonRubric:dataText('Use the class limits and actual observations to justify your decision.','利用組別界限及實際記錄值說明判斷。')};
}

function odRegroup(id,model,values,int,pick) {
  const rows=model.rows, meta=organisationContexts[model.context], start=rows[0].lo, width=rows[0].hi-start;
  const wideRows=dataClasses(start,2*width,rows.length/2), fine=dataFrequencies(values,rows), wide=dataFrequencies(values,wideRows);
  const fields={model:{...model,values,wideRows},diagram:{type:'organisation-data'},exposureKey:`${id}:${model.context}:${start}:${width}:${fine}`};
  if(id==='OD07') {
    const sums=wide.map((v,i)=>`${fine[2*i]} + ${fine[2*i+1]} = ${v}`);
    return {...fields,counts:wide,
      prompt:dataText('Use the completed table to fill the wider classes. Each new class joins two neighbouring rows.','利用已完成的頻數分佈表，填上較闊組別的頻數。每個新組別合併了相鄰的兩行。'),
      hint:dataText('Match the limits first. Add only the rows lying wholly inside the new class.','先對照組別界限，只把完整落在新組別內的各行頻數相加。'),
      solution:dataText(`Add neighbouring frequencies. ${sums.join(', ')}. The total stays at ${values.length}.`,`把相鄰各組的頻數相加。${sums.join('，')}。總頻數仍是 ${values.length}。`),
      reasonRubric:dataText('Name a pair of classes that were joined and check the total before and after regrouping.','指出其中兩個被合併的組別，再核對合併前後的總頻數。')};
  }
  const answer=pick(['both','narrow','neither']);
  const boundaryIndex=answer==='both'?pick([2,4]):pick([1,3,5]);
  const target=rows[boundaryIndex].lo+(answer==='neither'?Math.max(1,Math.floor(width/2)):0);
  const reading=dataValue(meta,target), count=values.filter(v=>v<target).length;
  fields.model.threshold=target; fields.exposureKey+=':'+target;
  const why={
    both:dataText(`In both tables a new class starts at ${reading}. Add the rows below it in either table to get ${count}.`,`兩個表都有一組由 ${reading} 開始。把界線以下各行的頻數相加，均得 ${count}。`),
    narrow:dataText(`Only the narrower table has a class starting at ${reading}. The rows below it total ${count}. The wider class straddles the cut-off.`,`只有組別較窄的表有一組由 ${reading} 開始，該組之前各行的頻數合共 ${count}。較闊的一組橫跨這個分界值。`),
    neither:dataText(`In both tables ${reading} falls inside an occupied class. Neither table says how many observations in that class lie below the cut-off.`,`在兩表中，${reading} 都落在一個頻數大於零的組別內。兩表都沒有列明該組內有多少項小於分界值。`)
  };
  return {...fields,answer,options:[odOption('both','Either table on its own','兩個表各自都可以'),odOption('narrow','Only the table with narrower classes','只有組別較窄的表可以'),odOption('wide','Only the table with wider classes','只有組別較闊的表可以'),odOption('neither','Neither table on its own','兩個表各自都不能')],
    prompt:dataText(`Two tables group the same example observations. Which table, used on its own, gives the exact number of recorded values below ${reading}?`,`兩表以不同組距整理同一批示例記錄。單看哪個表便可確定小於 ${reading} 的記錄項數？`),
    hint:dataText('Can you take whole rows up to the cut-off? A row crossing the cut-off may hide how its observations are divided.','能否只靠完整組別計至分界值？橫跨分界值的一行可能無法顯示組內數據如何分佈。'),
    solution:why[answer],reasonRubric:dataText('Explain whether the cut-off separates whole classes or splits an occupied class.','說明分界值是否把完整的組別分開，還是位於有記錄的組別之內。')};
}

function odPairedRecords(int,pick) {
  const cases=[
    [dataText('the number of books returned','歸還書本的數目'),dataText('waiting time in minutes, rounded to the nearest minute','以分鐘計的輪候時間，取至最接近的一分鐘'),1],
    [dataText('the number of pencils in a case','筆袋內鉛筆的數目'),dataText('pencil length in centimetres, rounded to the nearest centimetre','以厘米計的鉛筆長度，取至最接近的一厘米'),7],
    [dataText('the number of completed laps','已完成的圈數'),dataText('running time in minutes, rounded to the nearest minute','以分鐘計的跑步時間，取至最接近的一分鐘'),3]
  ];
  const caseIndex=int(cases.length),[count,measurement,start]=cases[caseIndex],countFirst=pick([true,false]);
  const labels=countFirst?[count,measurement]:[measurement,count], values=Array.from({length:6},()=>start+int(5));
  const countName=countFirst?'A':'B', measuredName=countFirst?'B':'A', reading=values[0], possible=(reading+0.3).toFixed(1);
  return {
    model:{caseIndex,countFirst,values},diagram:{type:'organisation-data'},answer:countFirst?'dc':'cd',
    exposureKey:`OD09:${caseIndex}:${countFirst}`,
    options:[odOption('dc','A is discrete and B is continuous','A 是離散數據，B 是連續數據'),odOption('cd','A is continuous and B is discrete','A 是連續數據，B 是離散數據'),
      odOption('dd','Both are discrete','兩者都是離散數據'),odOption('cc','Both are continuous','兩者都是連續數據')],
    prompt:dataText(`Two example lists contain the same recorded numbers. A records ${labels[0].en}. B records ${labels[1].en}. Classify the two underlying variables. Could ${possible} give the recorded value ${reading} in either list? Explain.`,
      `兩組示例記錄的數字相同。A 記錄${labels[0].zh}；B 記錄${labels[1].zh}。判斷兩個變量各屬哪類數據。哪一組可能把 ${possible} 記成 ${reading}？說明理由。`),
    hint:dataText('Consider how each observation was obtained and which values the quantity could take before recording.','想想每項數據是怎樣取得的，以及記錄前該數量可取哪些數值。'),
    solution:dataText(`The possible values of ${countName} are whole counts, so ${countName} is discrete. ${measuredName} is a continuous measurement. An actual value of ${possible} rounds to ${reading} in ${measuredName}. Identical recorded lists can therefore have identical frequency tables even when the variables differ.`,
      `${countName} 的取值都是點算所得的整數，屬離散數據。${measuredName} 是連續的量。在 ${measuredName} 中，實際數值 ${possible} 取近似值後記為 ${reading}。即使變量類別不同，相同的記錄數列仍可得出相同的頻數分佈表。`),
    reasonRubric:dataText('Identify the variable that allows the intermediate value and explain the effect of rounding.','指出哪個變量可取這個中間值，並說明取近似值的影響。')
  };
}

function odCorrection(int,pick,random) {
  const context=pick(Object.keys(organisationContexts)),meta=organisationContexts[context];
  const rows=dataClasses(pick(meta.start),1,4+int(2)), from=int(rows.length);
  const to=pick(rows.map((_,i)=>i).filter(i=>i!==from));
  const before=rows.map(()=>1+int(4));
  // Include last-of-a-kind and previously unobserved values in the possible corrections.
  before[to]=int(4);
  const counts=before.slice();counts[from]--;counts[to]++;
  const values=odShuffle(rows.flatMap((row,i)=>Array(counts[i]).fill(row.lo)),random);
  const wrong=dataValue(meta,rows[from].lo),right=dataValue(meta,rows[to].lo);
  return {model:{context,rows,values,before,from,to},diagram:{type:'organisation-data'},counts,
    exposureKey:`OD10:${context}:${rows[0].lo}:${before}:${from}:${to}`,
    prompt:dataText(`One of the ${values.length} example observations was entered as ${wrong}. The correct value is ${right}. Use the original frequency table to complete the corrected one. Keep every listed row and explain what happens to the total.`,
      `這 ${values.length} 項示例記錄中，有一項誤記為 ${wrong}，正確數值是 ${right}。根據原有的頻數分佈表，填妥修正後的表。保留表內各行，並說明總頻數有何變化。`),
    hint:dataText('Move one tally from the incorrectly recorded value to the correct value. Each observation still counts once.','從誤記數值的一行移走一筆，並把它加到正確數值的一行。每項記錄仍只計一次。'),
    solution:dataText(`At ${wrong} the frequency falls from ${before[from]} to ${counts[from]}. At ${right} it rises from ${before[to]} to ${counts[to]}. The corrected frequencies are ${counts.join(', ')}. Moving one observation between rows leaves the total at ${values.length}.`,
      `數值 ${wrong} 的頻數由 ${before[from]} 減至 ${counts[from]}，數值 ${right} 的頻數由 ${before[to]} 增至 ${counts[to]}。修正後各行的頻數依次是 ${counts.join('、')}。同一項記錄從一行移到另一行，總頻數仍為 ${values.length}。`),
    reasonRubric:dataText('Identify the two changed frequencies and account for the total.','指出哪兩行的頻數改變，並解釋總頻數。')
  };
}

function odClassPlan(int,pick,random) {
  const context=pick(Object.keys(organisationContexts)),meta=organisationContexts[context],scale=meta.scale;
  const start=pick(meta.start),size=pick([3,4]),trial=pick([2,3,4]);
  const maximum=start+size*trial*scale+pick([-1,0,1]);
  // All classes include their lower limit and exclude their upper limit.
  const width=Math.floor((maximum-start)/(size*scale))+1,rows=dataClasses(start,width*scale,size);
  const values=odShuffle([start,maximum,rows[1].lo,...Array.from({length:8+int(5)},()=>start+int(maximum-start+1))],random);
  const counts=dataFrequencies(values,rows),max=dataValue(meta,maximum),first=dataValue(meta,start);
  const previousEnd=dataValue(meta,start+size*(width-1)*scale),end=dataValue(meta,start+size*width*scale);
  return {model:{context,start,rows,values},diagram:{type:'organisation-data'},counts,width,
    exposureKey:`OD11:${context}:${start}:${size}:${odSignature(values)}`,
    prompt:dataText(`Organise the example records into exactly ${size} adjoining classes of equal width, starting at ${first}. Choose the smallest positive whole-number width in the stated units that includes every record. Give each class frequency and explain why a smaller width fails. Each class includes its lower limit and excludes its upper limit.`,
      `把示例記錄分為恰好 ${size} 組，由 ${first} 起分組，各組相連且組距相同。以所列單位計，選取能涵蓋全部記錄的最小正整數組距。填上各組頻數，並解釋為何較小的組距不適用。每組包括下界，不包括上界。`),
    hint:dataText('Find the largest record. Try a whole-number width and step forward by that width once per class. The final upper limit must be larger than the largest record.','找出最大記錄值。試選一個正整數組距，每組向前推一個組距。最後一組的上界必須大於最大記錄值。'),
    solution:dataText(`With width ${width-1}, the last upper limit is ${previousEnd}, which excludes the largest record, ${max}. Width ${width} takes the final upper limit to ${end} and covers all records. The frequencies are ${counts.join(', ')}, totalling ${values.length}.`,
      `若組距為 ${width-1}，最後一組的上界是 ${previousEnd}，未能包括最大記錄值 ${max}。組距為 ${width} 時，最後一組的上界是 ${end}，足以涵蓋全部記錄。各組頻數依次是 ${counts.join('、')}，總頻數為 ${values.length}。`),
    reasonRubric:dataText('Compare the largest record with the final upper limits for your width and the next smaller whole-number width.','把最大記錄值分別與所選組距及小一個單位的組距所得的最後上界比較。')
  };
}

function generateOrganisation(id,seed,version=1) {
  const family=organisationFamilies.find(f=>f.id===id);
  if (!family || version!==1 || typeof seed!=='string' || seed.length>80) throw Error('Data organisation family or version unavailable.');
  const random=seededRandom(id+':'+seed), int=limit=>Math.floor(random()*limit), pick=list=>list[int(list.length)];
  let fields;
  if (id==='OD01') fields=odTypeTask(int);
  else if (id==='OD09') fields=odPairedRecords(int,pick);
  else if (id==='OD10') fields=odCorrection(int,pick,random);
  else if (id==='OD11') fields=odClassPlan(int,pick,random);
  else if (id==='OD02'||id==='OD03') fields=odValueTask(id,int,pick,random);
  else {
    const context=pick(Object.keys(organisationContexts)), meta=organisationContexts[context];
    const width=meta.scale===1?pick([2,3,4]):pick([5,10,20]);
    const model={context,rows:dataClasses(pick(meta.start),width,id==='OD07'||id==='OD08'?6:4)};
    if (id==='OD04') fields=odBoundary(model,int,pick);
    else {
      const values=odGroupedRecords(model,int,random,id==='OD05'||id==='OD07');
      if(id==='OD05') fields=odGroupedTable(model,values);
      else if(id==='OD06') fields=odAudit(model,values,pick,random);
      else fields=odRegroup(id,model,values,int,pick);
    }
  }
  if(fields.options) odShuffle(fields.options,random);
  const {counts,width,...question}=fields;
  const tableValues=width?[width,...counts]:counts;
  const answer=tableValues?JSON.stringify(tableValues.map(String)):question.answer;
  const contract=width?{type:'class-plan',width,counts}:counts?{type:'frequency-table',counts}:{type:family.contract,answer};
  if(family.contract==='number') contract.form='number-literal';
  return {id,seed,version,objective:family.objective,classification:'foundation',resourceState:'author-draft',
    math:'',manualReason:true,marks:counts?3:2,lines:2,...question,answer,contract};
}

function frequencyDraft(raw,size) {
  if (!raw) return Array(size).fill('');
  try {
    const values=JSON.parse(raw);
    return Array.isArray(values)&&values.length===size&&values.every(v=>typeof v==='string'&&v.length<=5)?values:null;
  } catch { return null; }
}

function odInteger(text) {
  const digits=text.trim().replace(/[０-９]/gu,c=>String(c.charCodeAt(0)-0xff10));
  return /^\d{1,5}$/.test(digits)?Number(digits):null;
}

function classWidthValue(text) {
  const value=odInteger(text);
  return value>0?value:null;
}

function markFrequencyTable(contract,raw,lang='en') {
  const plan=contract.type==='class-plan', cells=frequencyDraft(raw,contract.counts.length+(plan?1:0));
  if(plan && cells?.every(s=>!s.trim()))return {status:'empty',message:dataText('Enter a class width and the frequency of each class.','請填上組距和各組頻數。')[lang]};
  if(plan && (!cells || classWidthValue(cells[0])===null))return {status:'invalid',message:dataText('Enter a positive whole number for the class width.','組距須為正整數。')[lang]};
  if (cells?.every(s=>!s.trim())) return {status:'empty',message:dataText('Enter the frequency in each row.','請在各行填上頻數。')[lang]};
  if (!cells || cells.some(s=>odInteger(s)===null)) return {status:'invalid',message:dataText('Use a nonnegative whole number in every row. Enter 0 for an empty class.','每行請填上一個非負整數。沒有記錄的組別填 0。')[lang]};
  const expected=plan?[contract.width,...contract.counts]:contract.counts;
  return {status:cells.every((v,i)=>odInteger(v)===expected[i])?'correct':'incorrect'};
}

function organisationFeedback(q,input) {
  if (!q.id.startsWith('OD')) return null;
  if (q.id==='OD09' && input==='dd') return dataText('The two lists contain whole numbers. Which quantity could have been between two whole numbers before it was recorded?','兩組記錄都是整數。哪一個量在記錄前可能介乎兩個整數之間？');
  if (q.contract.counts) {
    const plan=q.contract.type==='class-plan', entries=frequencyDraft(input,q.contract.counts.length+(plan?1:0));
    if(plan && entries && classWidthValue(entries[0])!==q.contract.width){
      return classWidthValue(entries[0])>q.contract.width?dataText('That width covers the records. Try the next smaller whole width and check the last upper limit.','這個組距能涵蓋所有記錄。試把組距減少一個單位，再檢查最後的上界。'):
        dataText('Check the largest record against your last upper limit. A record on that upper limit falls outside the final class.','把最大記錄值與最後一組的上界比較。剛好等於該上界的記錄屬於組外。');
    }
    const cells=plan?entries?.slice(1):entries;
    if (cells && cells.every(v=>odInteger(v)!==null)) {
      const numbers=cells.map(odInteger), total=odSum(numbers);
      if (total!==q.model.values.length) return dataText(`Your frequencies add to ${total}. Check them against the ${q.model.values.length} observations.`,`你填的頻數合共 ${total}。請與 ${q.model.values.length} 項記錄核對。`);
      const wrong=numbers.findIndex((v,i)=>v!==q.contract.counts[i]);
      if (wrong>=0) {
        const row=(q.id==='OD07'?q.model.wideRows:q.model.rows)[wrong];
        const context=organisationContexts[q.model.context];
        const label=plan?classPlanLabel(context,row):dataRowLabel(context,row,q.id==='OD02'||q.id==='OD10');
        return dataText(`The total agrees. Recheck the row for ${label} and which observations belong there.`,`總頻數相符。再核對 ${label} 這一行及哪些記錄屬於它。`);
      }
    }
  }
  return q.hint;
}

// src/math/central-tendency.mjs




const centralFamilies=[
  ['CT01',2,'number','Share a total equally','把總量平均分配'],
  ['CT02',1,'number','Recover a missing observation from the mean','由平均數求遺漏的記錄'],
  ['CT03',2,'number','Find the middle of an ordered list','找出排列後的中位數'],
  ['CT04',2,'number','Read median positions in a frequency table','從頻數表找出中位數的位置'],
  ['CT05',2,'mode-list','Find all modes of a list','找出一組數據的所有眾數'],
  ['CT06',1,'choice','Interpret a reported modal class','解讀已知的眾數組'],
  ['CT07',4,'choice','Choose a measure for a particular purpose','按用途選擇合適的度量'],
  ['CT08',4,'choice','Check a claim against the observations','用數據查證一項說法'],
  ['CT09',2,'number','Find the mean from displayed records','從圖表讀取記錄並求平均數'],
  ['CT10',1,'median-candidates','Find every possible missing wait','找出所有可能的遺漏輪候時間'],
  ['CT11',4,'mean-counterexample','Build a group with the same mean and a different median','構作平均數相同而中位數不同的另一組數據']
].map(([id,objective,contract,en,zh])=>({id,topic:'js-30',objective:`JS-30-${objective}`,title:dataText(en,zh),
  contract,classification:'foundation',state:'implemented-author-draft',version:1}));

const ctContexts={
  wait:dataText('Example waiting times (minutes)','輪候時間示例（分鐘）'),
  pages:dataText('Pages read by each pupil','每名學生閱讀的頁數'),
  temperature:dataText('Daily temperature changes (°C)','每日氣溫的變化（°C）'),
  books:dataText('Books borrowed by each pupil','每名學生借閱的書本數目'),
  size:dataText('Uniform sizes requested (size numbers)','訂購的校服尺碼（碼數）'),
  stickers:dataText('Stickers on each pupil’s sheet','每名學生的貼紙數目')
};

const ctTotal=values=>values.reduce((sum,n)=>sum+n,0);

function ctRatio(sum,count){
  const q=new Q(sum,count);
  return 100n%q.d===0n?String(Number(q.n)/Number(q.d)):q.toString();
}

function centralMeasures(values){
  if(!values.length)throw Error('At least one observation is required.');
  const sorted=[...values].sort((a,b)=>a-b),n=values.length,counts=new Map();
  for(const v of sorted)counts.set(v,(counts.get(v)||0)+1);
  const rows=[...counts].map(([value,count])=>({value,count}));
  const highest=Math.max(...counts.values());
  const modes=highest===1?[]:rows.filter(row=>row.count===highest).map(row=>row.value);
  const left=Math.floor((n-1)/2),right=Math.floor(n/2),sum=ctTotal(sorted);
  return {sorted,rows,modes,sum,mean:ctRatio(sum,n),median:ctRatio(sorted[left]+sorted[right],2),
    ranks:left===right?[left+1]:[left+1,right+1]};
}

function centralModeText(values,lang){
  return values.length?values.join(lang==='zh'?'、':', '):(lang==='zh'?'沒有眾數':'No mode');
}

const ctOption=(id,en,zh)=>({id,label:dataText(en,zh)});
const ctRaw=(context,values)=>({kind:'raw',caption:ctContexts[context],values});
const ctTable=(context,rows)=>({kind:'values',caption:ctContexts[context],rows});
const ctSortedKey=values=>[...values].sort((a,b)=>a-b).join(',');
const ctSumText=values=>values.map(v=>v<0?`(${v})`:String(v)).join(' + ');

function ctMean(id,pick,int){
  const context=pick(['wait','pages','temperature']),n=pick([4,5,6,7]),start=context==='temperature'?-4:int(0,10);
  const values=Array.from({length:n},()=>start+int(0,8));
  const stats=centralMeasures(values),sum=ctSumText(values);
  if(id==='CT01')return {model:ctRaw(context,values),answer:stats.mean,
    key:context+':'+ctSortedKey(values),prompt:dataText('What is the mean of these observations? Give an exact answer.','這些記錄的平均數是多少？寫出準確值。'),
    hint:dataText('Count every observation, including any zero, before you divide the total.','先數清所有記錄，零也要計算在項數內，再把總和除以項數。'),
    solution:dataText(`The ${n} observations total ${sum} = ${stats.sum}. An equal share is ${stats.sum} ÷ ${n} = ${stats.mean}.`,`這 ${n} 項記錄的總和為 ${sum} = ${stats.sum}。平均分配後每份為 ${stats.sum} ÷ ${n} = ${stats.mean}。`),
    reasonRubric:dataText('Identify the total and the number of observations used as the divisor.','指出總和及用作除數的記錄項數。')};
  const index=int(0,n-1),hidden=values[index],shown=values.map((v,i)=>i===index?null:v),known=stats.sum-hidden;
  return {model:{...ctRaw(context,shown),givenMean:stats.mean},answer:String(hidden),
    key:context+':'+stats.mean+':'+ctSortedKey(shown.filter(v=>v!==null)),
    prompt:dataText(`These ${n} observations have a mean of ${stats.mean}. What value belongs in the empty space?`,`這 ${n} 項記錄的平均數是 ${stats.mean}。空格內應填哪個數值？`),
    hint:dataText('Use the mean and the number of observations to reconstruct their total.','用平均數和記錄項數還原總和。'),
    solution:dataText(`All ${n} observations together give ${n} × (${stats.mean}) = ${stats.sum}. The visible entries total ${known}, so the missing value is ${stats.sum} − (${known}) = ${hidden}.`,`全部 ${n} 項的總和是 ${n} × (${stats.mean}) = ${stats.sum}。已知各項合共 ${known}，所以遺漏的數值是 ${stats.sum} − (${known}) = ${hidden}。`),
    reasonRubric:dataText('Recover the original total, then account for all the visible entries.','先還原全部記錄的總和，再扣除已知各項的總和。')};
}

function ctMedian(id,pick,int,shuffle){
  const context=pick(['books','wait','temperature']),base=context==='temperature'?-5:int(0,9),step=int(1,3);
  let model,values;
  if(id==='CT03'){
    const offsets=pick([[0,2,2,4,7],[0,1,3,4,6,8],[0,1,3,3,5,8],[0,1,2,4,5,7,9],[0,0,2,5,6,6,7,9]]);
    values=shuffle(offsets.map(v=>base+v*step));
    if(values.every((v,i)=>i===0||values[i-1]<=v))values.reverse();
    model=ctRaw(context,values);
  }else{
    const counts=pick([[2,3,1,4],[1,4,3,1],[1,4,1,2],[1,2,3,2,4]]).slice();
    if(int(0,1))counts.reverse();
    const rows=counts.map((count,i)=>({value:base+i*step,count}));
    model=ctTable(context,rows);
    values=rows.flatMap(row=>Array(row.count).fill(row.value));
  }
  const {sorted,ranks,median}=centralMeasures(values),middle=ranks.map(k=>sorted[k-1]),n=values.length;
  const running=model.rows?.map((_,i)=>ctTotal(model.rows.slice(0,i+1).map(r=>r.count)));
  const locate=id==='CT03'?dataText(`In order the values are ${sorted.join(', ')}.`,`由小至大排列為 ${sorted.join('、')}。`):
    dataText(`The row frequencies add to ${n}. The running counts are ${running.join(', ')}.`,
      `各行頻數合共 ${n}，順序累加各行頻數得到 ${running.join('、')}。`);
  const work=ranks.length===1?dataText(`Position ${ranks[0]} gives the median ${median}.`,`第 ${ranks[0]} 項的數值為 ${median}，就是中位數。`):
    dataText(`Positions ${ranks.join(' and ')} contain ${middle.join(' and ')}. Their mean is (${ctSumText(middle)}) ÷ 2 = ${median}.`,
      `第 ${ranks.join(' 和第 ')} 項的數值分別為 ${middle.join(' 和 ')}。兩數的平均數為 (${ctSumText(middle)}) ÷ 2 = ${median}。`);
  return {model,key:context+':'+ctSortedKey(values),answer:median,
    prompt:id==='CT03'?dataText('Find the median of these observations.','求這些記錄的中位數。'):
      dataText('This ungrouped table lists individual values and their frequencies. What is the median of all the observations?','這個不分組頻數表列出各記錄值及其頻數。所有記錄的中位數是多少？'),
    hint:dataText('Start with the number of observations. Identify the middle position or the two middle positions in order.','先數清記錄項數，再找出排列後中間的一項或兩項。'),
    solution:dataText(locate.en+' '+work.en,locate.zh+work.zh),
    reasonRubric:dataText('State the middle position or positions and show which values occupy them.','指出中間的位置，並說明這些位置的數值。')};
}

function ctModes(pick,int,shuffle){
  const context=pick(['books','pages']),start=int(0,4),step=int(1,3);
  const counts=shuffle(pick([[1,1,1,1],[1,2,1,1,1],[3,1,3,2],[4],[3,1,1,3,3]]).slice());
  const values=shuffle(counts.flatMap((count,i)=>Array(count).fill(start+i*step)));
  const {modes,rows}=centralMeasures(values),highest=Math.max(...counts);
  const result=modes.length?dataText(`The highest frequency is ${highest}. ${modes.join(', ')} ${modes.length===1?'is the only value':'are all the values'} with that frequency.`,`最高頻數為 ${highest}。具有這個頻數的數值有 ${modes.join('、')}。`):
    dataText('Each value occurs once. There is no mode.','每個數值都只出現一次，這組數據沒有眾數。');
  return {model:ctRaw(context,values),key:context+':'+ctSortedKey(values),modes,answer:modes.length?modes.join(', '):'none',
    prompt:dataText('Give every mode of these observations. If every value occurs only once, answer “No mode”.','寫出這組記錄的所有眾數。若每個數值只出現一次，答「沒有眾數」。'),
    hint:dataText('Count the repetitions of each distinct value. Several values may share the highest frequency.','點算每個不同數值出現的次數。最高頻數可以由多個數值並列。'),
    solution:dataText(`The value–frequency pairs are ${rows.map(r=>`${r.value} (${r.count})`).join(', ')}. ${result.en}`,`數值（頻數）分別為 ${rows.map(r=>`${r.value}（${r.count}）`).join('、')}。${result.zh}`),
    reasonRubric:dataText('Compare the frequencies and include every value tied at the highest frequency.','比較各頻數，列齊並列最高頻數的所有數值。')};
}

function ctClasses(int){
  const start=int(0,3)*5,which=int(0,3),counts=Array.from({length:4},()=>int(2,5));
  counts[which]=Math.max(...counts)+int(1,3);
  const rows=counts.map((count,i)=>({lo:start+5*i,hi:start+5*i+4,count}));
  return {kind:'classes',caption:dataText('Example journeys to school (whole minutes)','上學車程示例（整數分鐘）'),rows,reported:which};
}

function ctClassConcept(int){
  const model=ctClasses(int),row=model.rows[model.reported],range=`${row.lo}–${row.hi}`,mid=row.lo+2;
  return {model,key:model.rows.map(r=>`${r.lo}.${r.count}`).join(','),answer:'interval',
    prompt:dataText(`A report identifies ${range} minutes as the modal class. Which statement does this establish?`,`報告指出 ${range} 分鐘是眾數組。由此可確定哪一項說法？`),
    options:[ctOption('interval','This time interval contains more journeys than any other listed interval.','這段時間所包含的車程數目比其他任何一個組別多。'),
      ctOption('exact',`Exactly ${mid} minutes is the most frequent single time.`,`恰好 ${mid} 分鐘是最常見的單一車程時間。`),
      ctOption('median',`The median journey must take exactly ${mid} minutes.`,`車程的中位數必定是 ${mid} 分鐘。`),
      ctOption('same','Every journey in the modal class took exactly the same time.','眾數組內每程所需的時間都完全相同。')],
    hint:dataText('The table counts journeys in intervals. Look at what the report says about individual times within an interval.','表內按區間點算車程。留意報告有否顯示同一區間內各次車程的實際時間。'),
    solution:dataText(`${range} minutes contains ${row.count} journeys, the largest class frequency. The table gives one count for the whole interval. The individual times inside it are unknown.`,`${range} 分鐘這一組有 ${row.count} 程，頻數最高。表中只列出整個組別的頻數，不能確定組內各程的實際時間。`),
    reasonRubric:dataText('Explain what a class frequency counts and which detail is lost when times are grouped.','解釋組頻數所點算的項目，以及分組後無法看到的資料。')};
}

function ctPurpose(pick,int,shuffle){
  const purpose=pick(['mean','median','mode']),base=int(1,6);
  const scenarios={
    mean:{context:'stickers',values:[base,base,base+1,base+2,base+7],prompt:dataText('Pupils pool all their stickers and share them equally. Which measure gives the number each pupil receives?','同學把貼紙放在一起，再平均分配。哪個度量直接表示每人應分得的貼紙數量？'),why:dataText('Pooling preserves the total. Dividing it equally among the same number of pupils is the definition of the mean.','把貼紙集中後，總數不變。把總數除以學生人數，就是平均數的定義。')},
    median:{context:'wait',values:[base,base+1,base+2,base+3,base+27],prompt:dataText('A delay affected one pupil. To describe the middle pupil’s wait after putting the waits in order, which measure should the report use?','其中一名學生遇上延誤。報告要說明按輪候時間排序後，中間那名學生等了多久。應選用哪個度量？'),why:dataText('The median locates the middle pupil in the ordered list. A much longer final wait can pull the mean upwards.','中位數指出排列後中間那名學生的輪候時間。最長的一項特別大時，平均數會被拉高。')},
    mode:{context:'size',values:[base+24,base+24,base+24,base+26,base+28,base+30,base+32],prompt:dataText('The uniform shop wants to stock the single size requested most often. Which measure identifies that size?','校服店想補充最多人訂購的單一尺碼。哪個度量可找出該尺碼？'),why:dataText('The highest frequency identifies the most requested size. That size is the mode.','頻數最高的尺碼最多人訂購，該尺碼就是眾數。')}
  };
  const s=scenarios[purpose],values=shuffle(s.values),stats=centralMeasures(values);
  const result=purpose==='mode'?stats.modes[0]:stats[purpose];
  return {model:ctRaw(s.context,values),key:purpose+':'+ctSortedKey(values),answer:purpose,
    options:[ctOption('mean','Mean','平均數'),ctOption('median','Median','中位數'),ctOption('mode','Mode','眾數')],prompt:s.prompt,
    hint:dataText('Decide whether the question concerns a fair share, an ordered position or the most frequent value.','先判斷問題要找的是平均分配的份量、排列後的位置，還是出現次數最多的數值。'),
    solution:dataText(`${s.why.en} Here it is ${result}.`,`${s.why.zh}這組記錄所得的數值是 ${result}。`),
    reasonRubric:dataText('Connect the stated decision to a defining property of the chosen measure.','用所選度量的一項特點，說明它如何配合題目的用途。')};
}

function ctClaims(pick,int,shuffle){
  const kind=pick(['extreme','middle','popular','class']),supported=!!int(0,1),b=int(2,9);
  let model,claim,evidence;
  if(kind==='extreme'){
    const values=shuffle([b,b+1,b+2,b+3,b+24]),s=centralMeasures(values);
    model=ctRaw('wait',values);
    claim=supported?dataText(`“The middle wait is ${s.median} minutes although the mean is ${s.mean} minutes.”`,`「中間的一項是 ${s.median} 分鐘，平均數則是 ${s.mean} 分鐘。」`):
      dataText(`“A mean of ${s.mean} minutes means at least half of these pupils waited ${s.mean} minutes or longer.”`,`「平均數是 ${s.mean} 分鐘，所以至少一半學生輪候了 ${s.mean} 分鐘或以上。」`);
    evidence=dataText(`In order the waits are ${s.sorted.join(', ')}. The third is ${s.median}. Only one of the five waits reaches the mean of ${s.mean}.`,`順序排列為 ${s.sorted.join('、')}。第 3 項是 ${s.median}。五人中只有一人的輪候時間達到平均數 ${s.mean}。`);
  }else if(kind==='middle'){
    const values=shuffle([b-2,b-1,b,b,b,b+1,b+3]);model=ctRaw('books',values);
    claim=supported?dataText(`“At least half the pupils borrowed ${b} books or fewer.”`,`「至少一半學生借閱了 ${b} 本或以下。」`):
      dataText(`“Because the median is ${b}, exactly half the pupils borrowed fewer than ${b} books.”`,`「中位數是 ${b}，所以恰好一半學生借閱了少於 ${b} 本。」`);
    evidence=dataText(`The fourth of seven entries is ${b}. Two are strictly below it and five are at or below it.`,`七項記錄的第 4 項是 ${b}。有兩項嚴格小於它，有五項小於或等於它。`);
  }else{
    const a=int(3,6),counts=[a,a+1,a],total=3*a+1;
    if(kind==='popular'){
      model=ctTable('size',counts.map((count,i)=>({value:26+b+2*i,count})));
      const chosen=model.rows[1].value;
      claim=supported?dataText(`“Size ${chosen} is the most requested, but it leads each other size by just one request.”`,`「${chosen} 碼最多人訂購，但只比其他每個尺碼多一人。」`):
        dataText(`“Because the mode is size ${chosen}, more than half the pupils requested that size.”`,`「眾數是 ${chosen} 碼，所以過半數學生訂購了這個尺碼。」`);
    }else{
      const start=5*b;model={kind:'classes',caption:dataText('Example journey times (whole minutes)','車程時間示例（整數分鐘）'),reported:1,
        rows:counts.map((count,i)=>({lo:start+5*i,hi:start+5*i+4,count}))};
      const group=`${start+5}–${start+9}`;
      claim=supported?dataText(`“The reported modal class, ${group} minutes, leads by just one journey.”`,`「已知的眾數組 ${group} 分鐘只比其他每組多一程。」`):
        dataText(`“More than half the journeys are in the reported modal class of ${group} minutes.”`,`「超過一半的車程屬於已知的眾數組 ${group} 分鐘。」`);
    }
    evidence=dataText(`The frequencies are ${counts.join(', ')}. The largest is ${a+1} out of ${total}. It leads each other row by one and accounts for less than half the records.`,`各頻數是 ${counts.join('、')}。最高頻數佔 ${total} 項中的 ${a+1} 項，只比其他每行多一項，佔總數少於一半。`);
  }
  return {model,key:kind+':'+(model.values?ctSortedKey(model.values):JSON.stringify(model.rows))+':'+supported,answer:supported?'supported':'unsupported',
    prompt:dataText(`A pupil reports ${claim.en} Do the example records support this claim?`,`一名學生指出${claim.zh}這些示例記錄是否支持這句話？`),
    options:[ctOption('supported','Yes, the records support it.','是，記錄支持這句話。'),ctOption('unsupported','No, the claim goes beyond the records.','否，這句話超出了記錄支持的範圍。')],
    hint:dataText('Test the exact wording against the counts or ordered positions in the records.','按記錄的頻數或排列位置，核對說法中每個數量詞。'),
    solution:dataText((supported?'Yes. ':'No. ')+evidence.en,(supported?'支持。':'不支持。')+evidence.zh),
    reasonRubric:dataText('Quote a count or an ordered position from this sample that tests the claim.','引用這個樣本中的項數或排列位置，指出說法是否成立。')};
}

function ctDisplayedMean(pick,int){
  const scale=pick([1,10]),start=int(0,2),repeat=int(1,8),next=start+pick([1,2]);
  const digits=[10*start,10*start+repeat,10*start+repeat,10*next+int(0,4),10*next+int(5,9),10*(next+1)+int(0,9)];
  if(pick([true,false]))digits.push(10*next+int(1,9));
  digits.sort((a,b)=>a-b);
  const stem=pick([true,false]),caption=dataText('Recorded queue waits (minutes)','輪候時間記錄（分鐘）');
  const format=v=>scale===10?(v/10).toFixed(1):String(v);
  const rows=stem?pdStemRows(digits):centralMeasures(digits).rows.map(r=>({value:format(r.value),count:r.count}));
  const model={kind:stem?'mean-stems':'mean-frequencies',caption,scale,rows};
  const total=ctRatio(ctTotal(digits),scale),n=digits.length,mean=ctRatio(ctTotal(digits),scale*n);
  const sum=stem?digits.map(format).join(' + '):rows.map(r=>`(${r.value} × ${r.count})`).join(' + ');
  return {model,answer:mean,answerUnit:dataText('min','分鐘'),key:JSON.stringify([stem,scale,digits]),
    prompt:dataText('Find the exact mean waiting time for all the pupils in this display. Explain how you counted the pupils.','根據圖表，求所有學生輪候時間的準確平均數，並說明怎樣點算總人數。'),
    hint:stem?dataText('Use the key to read each stem and leaf together. Count one pupil for each leaf, including repeats.','按圖例把幹和葉合起來讀。每片葉代表一名學生，重複的葉也要逐片點算。'):
      dataText('Each frequency tells you how many pupils had that exact wait. Count the wait once per pupil.','每行頻數表示有多少名學生的輪候時間等於該值。每名學生的時間都要計算一次。'),
    solution:dataText(`${stem?'Each leaf represents one pupil.':'Multiply each waiting time by its frequency.'} The ${n} pupils waited ${sum} = ${total} minutes in total. The mean is ${total} ÷ ${n} = ${mean} minutes.`,
      `${stem?'每片葉代表一名學生。':'把各輪候時間乘以相應頻數。'}${n} 名學生的輪候時間合共 ${sum} = ${total} 分鐘。平均數是 ${total} ÷ ${n} = ${mean} 分鐘。`),
    reasonRubric:dataText('Show how the leaves or frequencies give both the total waiting time and the number of pupils.','說明如何從葉或頻數求得輪候時間總和及學生總人數。')};
}

function ctMedianTrials(known,low,high){
  return Array.from({length:high-low+1},(_,i)=>{
    const value=low+i,ordered=[...known,value].sort((a,b)=>a-b);
    return {value,median:ordered[2]};
  });
}

function ctMissingWait(pick,int,shuffle){
  const left=int(2,8),right=left+int(2,4);
  const values=shuffle([left-int(1,2),left,right,right+int(1,3)]);
  const low=left-int(1,2),high=right+int(1,2),target=pick([left,int(left+1,right-1),right]);
  const matching=ctMedianTrials(values,low,high).filter(t=>t.median===target).map(t=>t.value);
  const join=dataText(matching.join(', '),matching.join('、'));
  const condition=target===left?
    dataText(`Any candidate at or below ${left} leaves ${left} in third place.`,`凡不大於 ${left} 的候選值，都使 ${left} 排在第 3 位。`):
    target===right?dataText(`Any candidate at or above ${right} leaves ${right} in third place.`,`凡不小於 ${right} 的候選值，都使 ${right} 排在第 3 位。`):
    dataText(`Between ${left} and ${right}, the new wait itself is third. Only ${target} gives the required median.`,`在 ${left} 與 ${right} 之間，新增的時間本身就是第 3 項，只有 ${target} 能得出指定的中位數。`);
  return {model:{kind:'missing-wait',caption:dataText('Four recorded waits (minutes)','已記錄的四個輪候時間（分鐘）'),values,low,high,target},
    entryContract:{type:'median-candidates',known:[...values].sort((a,b)=>a-b),low,high,target},answer:matching.join(', '),
    key:JSON.stringify([ctSortedKey(values),low,high,target]),
    prompt:dataText(`Four waits are known. The fifth was one of the candidate times shown. The median of all five was ${target} minutes. List every candidate that could be the missing wait, and explain your choice.`,
      `已知四個輪候時間，第五個是所列候選值之一。五項記錄的中位數是 ${target} 分鐘。列出所有可能的第五個輪候時間，並解釋理由。`),
    hint:dataText('Insert one candidate at a time. Sort all five waits and read the third value. Repeated times occupy separate positions.','每次加入一個候選值，把五項記錄排列後讀取第 3 項。相同的時間各佔一個位置。'),
    solution:dataText(`The four known waits in order are ${[...values].sort((a,b)=>a-b).join(', ')}. ${condition.en} From the given list, keep ${join.en} (minutes).`,
      `四個已知時間依次為 ${[...values].sort((a,b)=>a-b).join('、')} 分鐘。${condition.zh}名單中符合條件的輪候時間為 ${join.zh} 分鐘。`),
    reasonRubric:dataText('Use the third ordered position to account for every candidate you include and exclude.','以排列後的第 3 項說明為何所列候選值全部可行，其他候選值則不可行。')};
}

function ctBuildCounterexample(pick,int,shuffle){
  const count=pick([4,5]),mean=int(3,10),outer=pick([2,3,mean]),inner=int(0,outer-1),high=2*mean;
  const offsets=count===4?[-outer,-inner,inner,outer]:[-outer,-inner,0,inner,outer];
  const values=shuffle(offsets.map(v=>mean+v));
  const sample=(count===4?[-1,-1,0,2]:[-1,-1,-1,1,2]).map(v=>mean+v);
  const stats=centralMeasures(sample),ranks=stats.ranks.map(k=>stats.sorted[k-1]);
  const middle=count===4?dataText(`The two middle values give (${ranks.join(' + ')}) ÷ 2 = ${stats.median} minutes.`,`中間兩項的平均數為 (${ranks.join(' + ')}) ÷ 2 = ${stats.median} 分鐘。`):
    dataText(`The third wait is ${stats.median} minutes.`,`第 3 項是 ${stats.median} 分鐘。`);
  return {model:{kind:'counterexample',caption:dataText('First group’s waits (minutes)','第一組的輪候時間（分鐘）'),values},
    entryContract:{type:'mean-counterexample',count,mean,high},answer:sample.join(', '),key:count+':'+mean,
    prompt:dataText(`The first group’s mean wait is ${mean} minutes. A pupil says any group with that mean must have the same median. Disprove the claim. Give ${count} whole-number waits from 0 to ${high} minutes for a second group. Keep the mean and change the median. Explain how your records do this.`,
      `第一組的平均輪候時間是 ${mean} 分鐘。一名學生認為平均數相同的組別，中位數也一定相同。請舉一個反例。為第二組寫出 ${count} 個介乎 0 至 ${high} 分鐘（包括兩端）的整數輪候時間，使平均數相同而中位數不同，並解釋理由。`),
    hint:dataText(`The second group needs a total of ${count} × ${mean} minutes. Change which values occupy the middle, then balance the total using the other waits.`,`第二組的輪候時間總和須為 ${count} × ${mean} 分鐘。先改變中間位置的數值，再利用其他時間調整總和。`),
    solution:dataText(`One possible second group is ${sample.join(', ')} minutes. Both groups total ${stats.sum} minutes, so both means are ${mean} minutes. The first median is ${mean} minutes. ${middle.en} Other groups can work too.`,
      `第二組的一個可行例子是 ${sample.join('、')} 分鐘。兩組的時間總和都是 ${stats.sum} 分鐘，因此平均數同為 ${mean} 分鐘。第一組的中位數是 ${mean} 分鐘。第二組中，${middle.zh}其他符合條件的組別也可接受。`),
    reasonRubric:dataText('Show how each group gives the same total. Use the middle of each ordered group to explain how their medians differ.','說明兩組各自的總和為何相同。把兩組數據依次排列，利用中間位置解釋中位數為何不同。')};
}

function generateCentral(id,seed,version=1){
  const family=centralFamilies.find(f=>f.id===id);
  if(!family||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Central tendency question version unavailable.');
  const random=seededRandom(id+':'+seed),int=(lo,hi)=>lo+Math.floor(random()*(hi-lo+1)),pick=items=>items[int(0,items.length-1)];
  const shuffle=items=>{for(let i=items.length-1;i>0;i--){const j=int(0,i);[items[i],items[j]]=[items[j],items[i]];}return items;};
  let task;
  if(id==='CT01'||id==='CT02')task=ctMean(id,pick,int);
  else if(id==='CT03'||id==='CT04')task=ctMedian(id,pick,int,shuffle);
  else if(id==='CT05')task=ctModes(pick,int,shuffle);
  else if(id==='CT06')task=ctClassConcept(int);
  else if(id==='CT07')task=ctPurpose(pick,int,shuffle);
  else if(id==='CT08')task=ctClaims(pick,int,shuffle);
  else if(id==='CT09')task=ctDisplayedMean(pick,int);
  else if(id==='CT10')task=ctMissingWait(pick,int,shuffle);
  else task=ctBuildCounterexample(pick,int,shuffle);
  const {key,modes,entryContract,...q}=task;
  if(q.options)shuffle(q.options);
  const contract=entryContract ?? (family.contract==='mode-list'?{type:'mode-list',modes}:family.contract==='number'?{type:'number',form:'number-literal',answer:q.answer}:{type:'choice',answer:q.answer});
  return {id,seed,version,objective:family.objective,classification:'foundation',resourceState:'author-draft',contract,manualReason:true,
    marks:2,lines:2,math:'',diagram:{type:'central-data'},exposureKey:id+':'+key,...q};
}

function ctIntegerEntries(input,maxEntries){
  const raw=String(input??'').trim();
  if(!raw)return {status:'empty'};
  if(raw.length>100||!/^[\d０-９+＋−－.．,，、;；\s-]+$/u.test(raw))return {status:'invalid'};
  const parts=raw.normalize('NFKC').replace(/−/g,'-').split(/[,;、]/).map(s=>s.trim());
  if(parts.length>maxEntries||parts.some(s=>!/^[+-]?\d{1,4}(?:\.0{1,4})?$/.test(s)))return {status:'invalid'};
  return {values:parts.map(Number)};
}

function ctModeEntry(input){
  const raw=String(input??'').trim();
  if(/^(?:none|no mode|∅|沒有眾數|無眾數|無|沒有)$/iu.test(raw))return {values:[]};
  const entry=ctIntegerEntries(raw,8);
  if(entry.status)return entry;
  const {values}=entry;
  if(new Set(values).size!==values.length)return {status:'duplicate'};
  return {values:values.sort((a,b)=>a-b)};
}

function markCentralModes(contract,input,lang='en'){
  const entry=ctModeEntry(input);
  if(entry.status){
    const messages={empty:dataText('Enter the mode or choose “No mode”.','請輸入眾數或選「沒有眾數」。'),
      duplicate:dataText('List each mode once.','每個眾數只須列出一次。'),
      invalid:dataText('Separate the recorded whole-number values with commas, or choose “No mode”.','用逗號分隔各個整數記錄值，或選「沒有眾數」。')};
    return {status:entry.status==='empty'?'empty':'invalid',message:messages[entry.status][lang]};
  }
  return {status:contract.modes.length===entry.values.length&&contract.modes.every((v,i)=>v===entry.values[i])?'correct':'incorrect'};
}

function markCentralWaits(contract,input,lang='en'){
  const z=lang==='zh';
  const reply=(status,en,zh)=>({status,message:z?zh:en});
  const entry=ctIntegerEntries(input,12);
  if(entry.status==='empty')return reply('empty','Enter the waiting times in minutes.','請輸入輪候時間（分鐘）。');
  if(entry.status)return reply('invalid','Enter whole numbers separated by commas.','請輸入整數，並用逗號分隔。');
  const {values}=entry;
  if(contract.type==='median-candidates'){
    const {known,low,high,target}=contract;
    if(new Set(values).size!==values.length)return reply('invalid','List each candidate once.','每個候選值只須列出一次。');
    if(values.some(v=>v<low||v>high))return reply('incorrect','Choose from the displayed candidate times.','請從所列的候選時間中選取。');
    const trials=ctMedianTrials(known,low,high);
    for(const value of values){
      const {median}=trials[value-low];
      if(median!==target)return reply('incorrect',`With ${value} minutes added, the third wait is ${median} minutes. Compare it with the reported median.`,`加入 ${value} 分鐘後，第 3 項為 ${median} 分鐘。請與所報的中位數比較。`);
    }
    if(values.length!==trials.filter(t=>t.median===target).length)return reply('incorrect','Every time you listed works. Try the remaining candidates as well.','你列出的時間都符合條件。請再試其餘候選值。');
    return reply('correct','You found every candidate that gives the reported median.','你找出了所有符合所報中位數的候選值。');
  }
  const {count,mean,high}=contract;
  if(values.length!==count)return reply('invalid',`Enter one wait for each of the ${count} pupils.`,`請為 ${count} 名學生各填一個輪候時間。`);
  if(values.some(v=>v<0||v>high))return reply('incorrect',`Use whole minutes from 0 to ${high} inclusive.`,`請填寫 0 至 ${high} 分鐘（包括兩端）的整數。`);
  const stats=centralMeasures(values);
  if(stats.sum!==count*mean)return reply('incorrect',`Your waits total ${stats.sum} minutes. For a mean of ${mean}, the total needs to be ${count*mean} minutes.`,`你的時間總和是 ${stats.sum} 分鐘。要使平均數為 ${mean}，總和須為 ${count*mean} 分鐘。`);
  if(Number(stats.median)===mean)return reply('incorrect',`Your mean is ${mean} minutes. The median is also ${mean}. Change the middle while keeping the total.`,`你的平均數是 ${mean} 分鐘，中位數也是 ${mean} 分鐘。請在保持總和的同時改變中間的數值。`);
  return reply('correct',`Your group has mean ${mean} minutes and median ${stats.median} minutes. The first group’s median was ${mean} minutes.`,`你這組的平均數是 ${mean} 分鐘，中位數是 ${stats.median} 分鐘。第一組的中位數是 ${mean} 分鐘。`);
}

function centralFeedback(q,input){
  if(!q.id.startsWith('CT'))return null;
  if(q.id==='CT01'&&Number(input)===ctTotal(q.model.values))return dataText('You have the total. How many observations share it?','這是總和。要把它平均分成多少份？');
  if(q.id==='CT04')return dataText('Each row can represent several observations. Accumulate the frequencies until you reach the middle position or positions.','每一行可代表多項記錄。逐行累加頻數，直至到達中間的位置。');
  if(q.id==='CT05'){
    const {values}=ctModeEntry(input);
    if(values?.length&&values.length<q.contract.modes.length&&values.every(v=>q.contract.modes.includes(v)))return dataText('Each value you entered is a mode. Check for another value with the same highest frequency.','你填的數值都是眾數。再找找有沒有其他數值的頻數並列最高。');
  }
  return q.hint;
}

function centralAnswerText(q,input,lang){
  if(q.options)return q.options.find(o=>o.id===input)?.label[lang]||'—';
  if(q.contract.type==='mode-list'){
    const entry=ctModeEntry(input);
    if(entry.values)return centralModeText(entry.values,lang);
  }
  return input||'—';
}

// src/math/measurement.mjs




const measurementFamilies=[
  ['ME01',1,'choice','Which values could give this reading?','哪些數值可能產生這個讀數？'],
  ['ME02',1,'number','Find the actual discrepancy in a simulation','求模擬量度的實際差距'],
  ['ME03',2,'number','Find the maximum absolute error','求最大絕對誤差'],
  ['ME04',2,'number','Express the error relative to the reading','以相對誤差表示量度的準確度'],
  ['ME05',2,'number','Express the error as a percentage','把誤差表示為百分數'],
  ['ME06',3,'choice','Compare the precision of two readings','比較兩個讀數的相對準確度'],
  ['ME07',3,'number','Recover a limit from the percentage error','由百分誤差求實際值的界限'],
  ['ME08',3,'number','Bound the area of a rectangular panel','求長方形板面積的界限'],
  ['ME09',4,'number','Estimate one object from a batch','由一批相同物件估算單件的量'],
  ['ME10',4,'manual','Design a measurement and test the estimate','設計量度方法並檢驗估算']
].map(([id,objective,contract,en,zh])=>({id,topic:'js-15',objective:`JS-15-${objective}`,contract,
  classification:objective===4?'enrichment':'foundation',title:dataText(en,zh),state:'implemented-author-draft',version:1}));

// Lengths, masses and volumes in the model are integers in thousandths of the named unit.
function meFormat(numerator,denominator=1000){
  const q=new Q(numerator,denominator);
  if(q.d===1n)return q.toString();
  const scale=1000000n;
  if(scale%q.d)return q.toString();
  return estimationDecimal(Number(q.n*(scale/q.d)),6).replace(/0+$/,'');
}

const meUnits={cm:dataText('cm','厘米'),g:dataText('g','克'),mL:dataText('mL','毫升'),mm:dataText('mm','毫米'),area:dataText('cm²','平方厘米')};

function meReading(m){
  return m.step<1000?estimationDecimal(m.reading/100,1):meFormat(m.reading);
}

function meBounds(m){
  const half=m.step/2;
  return {half,low:m.reading-half,high:m.reading+half};
}

function meScale(pick,unit,counts){
  const step=pick([100,500,1000,2000,5000,10000]);
  return {unit:unit||pick(['cm','g','mL']),step,reading:step*pick(counts||[7,9,12,16,20,24,30,40,50,60])};
}

function meRange(m,variable='x'){
  const {low,high}=meBounds(m);
  return `${meFormat(low)} ≤ ${variable} < ${meFormat(high)}`;
}

const meOpt=(id,en,zh)=>({id,label:dataText(en,zh)});
const meRoundHint=dataText('Find the halfway point on each side. An exact tie rounds to the higher mark.','找出讀數兩旁的中點。剛好在中點時，取較大的刻度值。');
const meRatioHint=dataText('Halve the spacing of the graduations. Divide that amount by the measured value, using the same unit for both.','先把刻度間距除以 2，再除以量度所得的值，兩者須用相同單位。');

function mePossible(pick){
  const m=meScale(pick),{low,high}=meBounds(m),u=meUnits[m.unit];
  const left=pick([true,false]),inside=left?low:m.reading+m.step/4;
  const values=[inside,high,low-m.step/4,high+m.step/4];
  return {model:{kind:'reading',scale:m},variant:inside,answer:String(inside),
    options:values.map(v=>meOpt(String(v),`${meFormat(v)} ${u.en}`,`${meFormat(v)} ${u.zh}`)),
    prompt:dataText('The instrument rounds to its nearest mark, with halfway values rounded up. Which actual value could give the reading shown?', '量度工具把數值取至最接近的刻度，剛好在中點時向上取。哪個實際值可能得出圖中的讀數？'),
    hint:meRoundHint,solution:dataText(`In ${u.en}, ${meRange(m)}. The lower midpoint rounds up to ${meReading(m)}. The upper midpoint rounds up to the next mark. Only ${meFormat(inside)} ${u.en} fits.`,`以${u.zh}計，${meRange(m)}。下方中點向上取至 ${meReading(m)}，上方中點向上取至下一個刻度。選項中只有 ${meFormat(inside)} ${u.zh}符合條件。`),
    reasonRubric:dataText('Give both limits and say which midpoint belongs to this reading.','列出上限和下限，並說明哪個中點屬於此讀數。')};
}

function meDiscrepancy(pick){
  const m=meScale(pick),offset=pick([-5,-3,-1,0,2,4])*m.step/10,actual=m.reading+offset;
  const u=meUnits[m.unit],answer=meFormat(Math.abs(offset));
  return {model:{kind:'reference',scale:m,actual},answer,answerUnit:u,
    prompt:dataText('A simulation reveals the actual value after the instrument takes a reading. What is the absolute error?','模擬器在讀數後顯示實際值。這次量度的絕對誤差是多少？'),
    hint:dataText('Find the distance between the two values. A distance can be zero.','求兩個數值之間的距離，距離可以是零。'),
    solution:dataText(`The distance between ${meReading(m)} and ${meFormat(actual)} is ${answer} ${u.en}. This is the discrepancy in this particular reading.`,`讀數 ${meReading(m)} 和實際值 ${meFormat(actual)} 相距 ${answer} ${u.zh}。這就是這一次量度的絕對誤差。`),
    reasonRubric:dataText('Use the two supplied values and express their distance in the measurement unit.','用題目提供的兩個數值求距離，並寫出量度單位。')};
}

function meErrorSize(pick,id){
  const m=meScale(pick),{low,high,half}=meBounds(m),u=meUnits[m.unit],h=meFormat(half),reading=meReading(m);
  const fromRange=id==='ME03'&&pick([false,true]),ratio=meFormat(half,m.reading);
  const evidence=dataText(`The graduation spacing is ${meFormat(m.step)} ${u.en}, so the maximum absolute error is ${h} ${u.en}.`,`刻度間距為 ${meFormat(m.step)} ${u.zh}，最大絕對誤差為 ${h} ${u.zh}。`);
  const common={model:{kind:fromRange?'limits':'reading',scale:m}};
  if(id==='ME03')return {...common,answer:h,answerUnit:u,
    prompt:dataText('Find the maximum absolute error of this rounded reading.','求這個捨入讀數的最大絕對誤差。'),
    hint:fromRange?dataText('Find the distance from the reported value to either limit.','求讀數與上限或下限之間的距離。'):meRoundHint,
    solution:fromRange?dataText(`The limits are ${meFormat(low)} and ${meFormat(high)} ${u.en}. Each is ${h} ${u.en} from the reading ${reading} ${u.en}.`,`上、下限分別是 ${meFormat(high)} 和 ${meFormat(low)} ${u.zh}，與讀數 ${reading} ${u.zh} 均相距 ${h} ${u.zh}。`):evidence,
    reasonRubric:dataText('Relate the error bound to half a division or to the distance from the reading to either limit.','以半個刻度間距，或讀數至界限的距離，解釋誤差的界限。')};
  const percent=id==='ME05',answer=percent?meFormat(100*half,m.reading):ratio;
  return {...common,answer,...(percent?{answerUnit:dataText('%','%')}:{}),
    prompt:percent?dataText('Find the percentage error for the precision of this reading. Give an exact value in percent.','求這個讀數的百分誤差，寫出準確的百分數。'):
      dataText('Find the relative error for the precision of this reading. Give an exact fraction or decimal.','求這個讀數的相對誤差，以準確的分數或小數作答。'),
    hint:meRatioHint,
    solution:dataText(`${evidence.en} Dividing by the reading gives ${h} ÷ ${reading} = ${ratio}.${percent?` As a percentage this is (${ratio}) × 100% = ${answer}%.`: ' The units cancel.'}`,`${evidence.zh}再除以讀數，得 ${h} ÷ ${reading} = ${ratio}。${percent?`化為百分數是 (${ratio}) × 100% = ${answer}%。`:'相除後單位相消。'}`),
    reasonRubric:dataText('Use the measured value as the denominator and distinguish the ratio from its percentage form.','以量度值作分母，並分清比值和百分數的寫法。')};
}

function meCompare(pick){
  const k=pick([10,16,20,30,40]),j=k*pick([0.5,1,2]),a=meScale(pick,'cm',[k]),b=meScale(pick,'cm',[j]);
  const answer=k===j?'equal':k>j?'a':'b',rA=meFormat(1,2*k),rB=meFormat(1,2*j);
  const conclusion={a:dataText('A has the smaller relative error.','A 的相對誤差較小。'),b:dataText('B has the smaller relative error.','B 的相對誤差較小。'),equal:dataText('The relative errors are equal.','兩者的相對誤差相等。')};
  return {model:{kind:'comparison',a,b},answer,options:[meOpt('a','Reading A','讀數 A'),meOpt('b','Reading B','讀數 B'),meOpt('equal','They are equally precise in relative terms.','兩者的相對準確度相同。')],
    prompt:dataText('Which length measurement has the smaller relative error, or are the relative errors equal?','哪個長度讀數的相對誤差較小，還是兩者相等？'),
    hint:meRatioHint,solution:dataText(`For A, ${meFormat(a.step/2)} ÷ ${meReading(a)} = ${rA}. For B, ${meFormat(b.step/2)} ÷ ${meReading(b)} = ${rB}. ${conclusion[answer].en}`,`A 的相對誤差為 ${meFormat(a.step/2)} ÷ ${meReading(a)} = ${rA}。B 的相對誤差為 ${meFormat(b.step/2)} ÷ ${meReading(b)} = ${rB}。${conclusion[answer].zh}`),
    reasonRubric:dataText('Calculate both ratios in matching units and compare their sizes.','用相同單位求出兩個比值，再比較大小。')};
}

function meLimit(pick){
  const m=meScale(pick,null,[10,20,25,40,50,100]),{half,low,high}=meBounds(m),upper=pick([true,false]);
  const percent=meFormat(100*half,m.reading),u=meUnits[m.unit],answer=meFormat(upper?high:low);
  return {model:{kind:'accuracy',scale:m,percent,upper},answer,answerUnit:u,
    prompt:dataText(`The reading was rounded to the nearest mark, with ties rounded up. Use its percentage error to find the ${upper?'upper':'lower'} limit of the actual value.`,`讀數取至最接近的刻度，中點向上取。利用百分誤差求實際值的${upper?'上':'下'}限。`),
    hint:dataText('Multiply the reading by the percentage written as a fraction. How far is the requested limit from the reading?','把百分數化為分數，再乘以讀數。所求的界限與讀數相距多少？'),
    solution:dataText(`The maximum absolute error is ${meReading(m)} × (${percent}/100) = ${meFormat(half)} ${u.en}. Thus ${meRange(m)} in ${u.en}. The ${upper?'upper':'lower'} limit is ${answer} ${u.en}.`,`最大絕對誤差為 ${meReading(m)} × (${percent}/100) = ${meFormat(half)} ${u.zh}。以${u.zh}計，${meRange(m)}，故${upper?'上':'下'}限為 ${answer} ${u.zh}。`),
    reasonRubric:dataText('Recover the absolute error from the percentage before adding or subtracting it.','先利用百分誤差求最大絕對誤差，再加上或減去此值。')};
}

function meArea(pick){
  const sides=[meScale(pick,'cm',[16,20,24,30,36]),meScale(pick,'cm',[6,8,10,12])];
  const [length,width]=sides.sort((a,b)=>b.reading-a.reading),upper=pick([false,true]);
  const a=meBounds(length),b=meBounds(width),low=meFormat(a.low*b.low,1000000),high=meFormat(a.high*b.high,1000000);
  return {model:{kind:'rectangle',length,width,upper},answer:upper?high:low,answerUnit:meUnits.area,
    prompt:dataText(`Each side of a rectangular panel was rounded as shown. Find the ${upper?'upper':'lower'} limit of its area in square centimetres.`,`長方形板的兩邊按圖中所示的方法捨入。求面積的${upper?'上':'下'}限，以平方厘米作答。`),
    hint:dataText('Work out both length limits and both width limits. With positive sides, which two limits give the requested area bound?','先求長和闊各自的上下限。兩邊均為正數，應取哪兩個界限來求所需的面積界限？'),
    solution:dataText(`In cm, ${meRange(length,'L')} and ${meRange(width,'W')}. The lower area limit is ${meFormat(a.low)} × ${meFormat(b.low)} = ${low} cm². The upper limit is ${meFormat(a.high)} × ${meFormat(b.high)} = ${high} cm². Thus ${low} ≤ A < ${high} in cm².`,`以厘米計，${meRange(length,'L')}，${meRange(width,'W')}。面積下限為 ${meFormat(a.low)} × ${meFormat(b.low)} = ${low} 平方厘米，上限為 ${meFormat(a.high)} × ${meFormat(b.high)} = ${high} 平方厘米。因此以平方厘米計，${low} ≤ A < ${high}。`),
    reasonRubric:dataText('Bound each side and multiply the matching endpoints. Give the area in square units.','先求兩邊的界限，再把相應的端點相乘，並寫出面積單位。')};
}

const meBatchContexts={
  card:{unit:'mm',object:dataText('sheets of card','硬卡紙'),quantity:dataText('thickness','厚度'),range:[600,1200]},
  disc:{unit:'g',object:dataText('counters','棋子'),quantity:dataText('mass','質量'),range:[2000,5000]}
};

function meBatch(pick,id){
  const context=pick(['card','disc']),c=meBatchContexts[context],n=pick([10,20,25,50]),u=meUnits[c.unit];
  const plausible=id==='ME09'||pick([true,false]);
  const perItem=plausible?pick(context==='card'?[700,800,900,1050]:[2500,3100,3800,4400]):pick(context==='card'?[3000,4000]:[9000,10000]);
  const total=estimationRound(n*perItem,1000)/1000;
  const estimate=meFormat(total,n),bound=meFormat(1,2*n),lo=meFormat(c.range[0]),hi=meFormat(c.range[1]);
  const calc=dataText(`Divide the rounded total by the count. The estimate for one item is ${total} ÷ ${n} = ${estimate} ${u.en}. The half-division allowance per item is 0.5 ÷ ${n} = ${bound} ${u.en}.`,`把總讀數除以件數，每件的${c.quantity.zh}估算為 ${total} ÷ ${n} = ${estimate} ${u.zh}。把半個刻度間距分攤至每件，每件的誤差界限為 0.5 ÷ ${n} = ${bound} ${u.zh}。`);
  if(id==='ME09')return {model:{kind:'batch',context,n,total},answer:estimate,answerUnit:u,
    prompt:dataText(`Use the batch reading to estimate the ${c.quantity.en} of one ${context==='card'?'sheet':'counter'}.`,`利用整批的讀數，估算${context==='card'?'一張硬卡紙的厚度':'一個棋子的質量'}。`),
    hint:dataText('All the objects share the total equally. Keep the unit when dividing by their count.','相同的物件平均分攤總量。把總量除以件數時，保留單位。'),
    solution:calc,reasonRubric:dataText('Use the count of equal items and explain why measuring them together reduces the rounding allowance per item.','指出相同物件的件數，並解釋一起量度如何減少每件分攤的捨入誤差。')};
  const procedure=context==='card'?dataText('Line up equal sheets without gaps or compression and read the stack edge-on.','把相同的硬卡紙疊齊，避免空隙及擠壓，從側面平視讀數。'):
    dataText('Zero the balance with the empty tray, then weigh equal counters together.','把空盤放在磅上歸零，再把相同的棋子一起稱量。');
  const inRange=total*1000>=c.range[0]*n&&total*1000<=c.range[1]*n;
  const verdict=inRange?dataText('The estimate is within the reference interval.','估算在參考範圍內。'):
    dataText('The estimate falls outside the reference interval. Recheck the count, setup and unit before using it.','估算超出參考範圍。採用結果前，應重新核對件數、量度方法和單位。');
  return {model:{kind:'design',context,n,total,reference:[...c.range]},answer:'',prompt:dataText(`Plan how to estimate the ${c.quantity.en} of one of these ${c.object.en} using an instrument with divisions of 1 ${u.en}. A trial gives the record below. Check it against the reference range and explain what you would repeat.`,`你只有刻度間距為 1 ${u.zh} 的工具。試設計方法估算${context==='card'?'一張硬卡紙的厚度':'一個棋子的質量'}。利用下列試測記錄，對照參考範圍，說明你會怎樣覆核。`),
    hint:dataText('Choose how many equal items to measure together, explain your setup, and check the implied value for one item.','選擇一起量度的相同物件數目，說明量度方法，再檢查每件物件的估算。'),
    solution:dataText(`One possible plan is to use ${n} items. ${procedure.en} ${calc.en} The reference range is ${lo}–${hi} ${u.en}. ${verdict.en} Repeat with a fresh counted batch and compare.`,`例如可用 ${n} 件。${procedure.zh}${calc.zh}參考範圍是 ${lo} 至 ${hi} ${u.zh}。${verdict.zh}另取一批，重新點算和量度，再比較結果。`),
    reasonRubric:dataText('Review the choice of batch, equal-item assumption, method, numerical estimate, comparison with the reference range and a practical repeat check. Other justified plans can earn full credit.','評閱選取的件數、物件相同的假設、量度方法、估算、與參考範圍的比較及實際覆核方法。其他有理據的方案也可得全分。')};
}

const meTasks={
  ME01:mePossible, ME02:meDiscrepancy, ME03:meErrorSize, ME04:meErrorSize, ME05:meErrorSize,
  ME06:meCompare, ME07:meLimit, ME08:meArea, ME09:meBatch, ME10:meBatch
};

function generateMeasurement(id,seed,version=1){
  const family=measurementFamilies.find(f=>f.id===id);
  if(!family||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Measurement question version unavailable.');
  const random=seededRandom(id+':'+seed),pick=items=>items[Math.floor(random()*items.length)];
  const {variant,...q}=meTasks[id](pick,id);
  if(q.options)for(let i=q.options.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[q.options[i],q.options[j]]=[q.options[j],q.options[i]];}
  const contract={type:family.contract};
  if(contract.type!=='manual')contract.answer=q.answer;
  if(contract.type==='number')contract.form='number-literal';
  if(id==='ME05')contract.unit='percent';
  return {id,seed,version,objective:family.objective,classification:family.classification,resourceState:'author-draft',contract,
    manualReason:true,marks:id==='ME10'?4:2,lines:id==='ME10'?5:2,math:'',diagram:{type:'measurement'},
    exposureKey:id+':'+JSON.stringify([q.model,variant??null]),...q};
}

function measurementFeedback(q,input){
  if(!q.id.startsWith('ME'))return null;
  if(q.id==='ME03'||q.id==='ME04'||q.id==='ME05'){
    let value;try{value=scalar(String(input).replace(/[%％]$/,'').trim());}catch{return q.hint;}
    const m=q.model.scale;
    if(q.id==='ME03'&&value.eq(new Q(m.step,1000)))return dataText('That is one full division. How far is the midpoint from the reading?','這是一整個刻度間距。中點與讀數相距多少？');
    if(q.id==='ME05'&&value.eq(new Q(m.step,2*m.reading)))return dataText('You have the relative error. How do you express that ratio as a percentage?','這是相對誤差。怎樣把這個比值化為百分數？');
  }
  return q.hint;
}

// src/math/presentation.mjs



const presentationFamilies=[
  ['PD01',1,'manual','Draw a stem-and-leaf diagram','繪畫幹葉圖'],
  ['PD02',2,'number','Read an ordered observation','從幹葉圖找出指定位置的數值'],
  ['PD03',1,'manual','Construct a histogram to scale','選用合適刻度繪畫直方圖'],
  ['PD04',2,'number','Read a grouped distribution','從直方圖解讀分佈'],
  ['PD05',3,'number','Read rainfall in the warmest month','找出最暖月份的雨量'],
  ['PD06',3,'number','Compare temperatures using two axes','利用雙軸圖比較氣溫'],
  ['PD07',6,'choice','Match a chart to its purpose','按目的選用統計圖'],
  ['PD08',6,'manual','Present the same votes in two ways','用不同的圖表達同一批票數'],
  ['PD09',7,'choice','Check a headline against its bars','用棒形圖查證標題'],
  ['PD10',7,'manual','Correct a misleading picture chart','修正誤導讀者的象形圖'],
  ['PD11',1,'manual','Build a histogram from individual waits','由個別輪候時間繪畫直方圖'],
  ['PD12',3,'choice','Read a bar and a point at the same height','讀取同一高度的棒頂和折線上的點'],
  ['PD13',7,'number','Check what a survey percentage counts','核對調查百分比的計算基準']
].map(([id,objective,contract,en,zh])=>({id,topic:'js-29',objective:`JS-29-${objective}`,contract,
  classification:'foundation',title:dataText(en,zh),state:'implemented-author-draft',version:1}));

const pdChartNames={
  stem:dataText('Stem-and-leaf diagram','幹葉圖'),hist:dataText('Histogram','直方圖'),
  bar:dataText('Bar chart','棒形圖'),pie:dataText('Pie chart','圓形圖'),line:dataText('Broken line graph','折線圖')
};
const pdClubs=[dataText('Art','美術'),dataText('Music','音樂'),dataText('Sport','體育')];
const pdMonths=[dataText('Apr','4月'),dataText('May','5月'),dataText('Jun','6月'),dataText('Jul','7月')];

function pdShuffled(items,pick){
  const pool=[...items],ordered=[];
  while(pool.length)ordered.push(...pool.splice(pick(pool.map((_,i)=>i)),1));
  return ordered;
}

function pdTimes(pick){
  const start=pick([1,2,3,4]),repeat=pick([0,2,5,8]);
  const gap=pick([true,false]),values=[10*start,10*start+repeat,10*start+repeat,10*start+9,
    10*(start+2)+pick([0,1,4]),10*(start+2)+pick([4,6,9]),10*(start+3)+pick([0,5,8])];
  values.push(10*(gap?start+2:start+1)+pick([0,3,7]),10*(start+3)+pick([1,5,9]));
  return {kind:'stem',values:pdShuffled(values,pick)};
}

function pdStemRows(values){
  const sorted=[...values].sort((a,b)=>a-b),first=Math.floor(sorted[0]/10),last=Math.floor(sorted.at(-1)/10);
  const rows=Array.from({length:last-first+1},(_,i)=>({stem:first+i,leaves:[]}));
  for(const v of sorted)rows[Math.floor(v/10)-first].leaves.push(v%10);
  return rows;
}

function pdStemTask(id,pick){
  const model=pdTimes(pick),rows=pdStemRows(model.values),sorted=[...model.values].sort((a,b)=>a-b);
  const key=`${rows[0].stem} | ${sorted[0]%10}`;
  if(id==='PD01')return {model,answer:'',
    prompt:dataText('On paper, draw a stem-and-leaf diagram of the recorded journey times. Include a title, a key with units and a row for each stem.','在紙上繪畫車程時間的幹葉圖。寫上標題、附單位的圖例，並為每個幹各設一行。'),
    hint:dataText('Use tens as stems. Enter one units digit per journey, including repeats, and order each row.','以十位數字作幹。每次車程的個位數字作一片葉，重複值也要保留，再把各行的葉排序。'),
    solution:dataText(`The worked diagram contains all ${sorted.length} journeys. For example, ${key} represents ${sorted[0]} minutes. Check the leaf count against the source list.`,`答案圖共有 ${sorted.length} 片葉，每片代表一次車程。例如 ${key} 代表 ${sorted[0]} 分鐘。可用原始記錄的項數核對葉的總數。`),
    reasonRubric:dataText('Check the title, units and key, consecutive stems, ordered leaves and every observation including duplicates. Accept any equivalent clearly keyed layout.','核對標題、單位、圖例、連續的幹、依次排列的葉，以及所有記錄和重複值。圖例清楚且表達等價的畫法均可接受。')};
  const rank=pick([2,4,5,6,8]),value=sorted[rank-1],stem=Math.floor(value/10),leaf=value%10,preceding=sorted.filter(n=>Math.floor(n/10)<stem).length;
  return {model:{...model,rank},answer:String(value),answerUnit:dataText('min','分鐘'),
    prompt:dataText(`Count the journeys in increasing order. What time is at position ${rank}?`,`把車程時間由小至大排列，第 ${rank} 項是多少分鐘？`),
    hint:dataText('Count leaves from the lowest stem. Each repeated leaf occupies its own position.','由最小的幹起逐片數葉。重複出現的葉各佔一個位置。'),
    solution:dataText(`${preceding} observations precede stem ${stem}. Position ${rank} is leaf ${rank-preceding} in that row. The entry ${stem} | ${leaf} gives ${value} minutes.`,`幹 ${stem} 之前共有 ${preceding} 項。第 ${rank} 項在該行的第 ${rank-preceding} 片葉。${stem} | ${leaf} 代表 ${value} 分鐘。`),
    reasonRubric:dataText('Count positions and use the key to combine the stem and the leaf.','點算位置，並根據圖例把幹和葉合成數值。')};
}

function pdBins(pick){
  const start=pick([0,10,20]),width=pick([2,5,10]),step=pick([1,2,3]);
  return {kind:'hist',start,width,step,counts:pdShuffled([pick([0,1]),2,3,5],pick).map(n=>n*step)};
}

function pdHistTask(id,pick){
  const model=pdBins(pick),{start,width,step,counts}=model;
  const edge=i=>start+i*width;
  if(id==='PD03')return {model,answer:'',
    prompt:dataText('Draw a histogram on paper for these waiting times. Label both axes, choose a uniform scale and show the class boundaries.','根據輪候時間在紙上繪畫直方圖。標示兩軸，選用均勻刻度，並標出各組的組界。'),
    hint:dataText('Place each bar over its whole interval. The classes have equal widths, so use frequency for the height.','讓每條柱覆蓋整個組別區間。各組組距相等，可用頻數作柱高。'),
    solution:dataText(`Mark the boundaries from ${start} to ${edge(4)} every ${width} minutes. One possible vertical scale increases by ${step} each division. From left to right the heights are ${counts.join(', ')} pupils.`,`橫軸由 ${start} 至 ${edge(4)} 分鐘，每隔 ${width} 分鐘標出組界。縱軸可每格代表 ${step} 人。由左至右各柱的高度為 ${counts.join('、')} 人。`),
    reasonRubric:dataText('Review the title, axis names and units, equally spaced boundaries, frequency scale starting at zero and the height across each full class. A zero-height class keeps its width. Accept other consistent scales.','評閱標題、軸名、單位、等距組界、由零開始的頻數刻度，以及每個組別的柱闊和柱高。頻數為零的組別也須保留組距。其他合理的均勻刻度均可接受。')};
  const modal=pick([true,false]),i=modal?counts.indexOf(Math.max(...counts)):pick([0,1,2]);
  return {model:{...model,modal,index:i},answer:String(modal?edge(i):counts[i]+counts[i+1]),answerUnit:modal?dataText('min','分鐘'):dataText('pupils','人'),
    prompt:modal?dataText('Which interval contains the most pupils? Enter its lower class boundary in minutes.','哪一組的人數最多？輸入該組的下組界（分鐘）。'):
      dataText(`How many pupils waited at least ${edge(i)} minutes but less than ${edge(i+2)} minutes?`,`有多少名學生的輪候時間最少為 ${edge(i)} 分鐘，但少於 ${edge(i+2)} 分鐘？`),
    hint:modal?dataText('The classes have equal widths. Locate the tallest bar and read its left edge.','各組組距相等。找出最高的柱，讀取其左方組界。'):dataText('Follow the two boundaries down to the time axis. Add the heights of the whole bars between them.','在時間軸找出兩個組界，把其間完整的柱所代表的頻數相加。'),
    solution:modal?dataText(`The tallest bar has ${counts[i]} pupils and spans ${edge(i)} ≤ t < ${edge(i+1)}. Its lower boundary is ${edge(i)} minutes.`,`最高一柱有 ${counts[i]} 人，所屬組別是 ${edge(i)} ≤ t < ${edge(i+1)}，下組界為 ${edge(i)} 分鐘。`):
      dataText(`The two classes have ${counts[i]} and ${counts[i+1]} pupils. Their combined frequency is ${counts[i]+counts[i+1]}.`,`兩組分別有 ${counts[i]} 人和 ${counts[i+1]} 人，合計有 ${counts[i]+counts[i+1]} 人。`),
    reasonRubric:dataText('Identify the relevant class boundaries and support the answer with bar heights on the frequency scale.','指出相關組界，並用頻數軸上讀取的柱高支持答案。')};
}

function pdWeather(pick){
  const rainStep=pick([10,20,25]),base=pick([12,14,16]),tempStep=pick([2,3]);
  const rain=pdShuffled([1,2,3,4],pick).map(n=>n*rainStep),temp=pdShuffled([1,2,3,4],pick).map(n=>base+n*tempStep);
  return {kind:'weather',rainStep,base,tempStep,rain,temp};
}

function pdWeatherTask(id,pick){
  const model=pdWeather(pick),{rain,temp}=model;
  const warm=temp.indexOf(Math.max(...temp)),wet=rain.indexOf(Math.max(...rain)),dry=rain.indexOf(Math.min(...rain));
  const m=pdMonths[warm],w=pdMonths[wet],d=pdMonths[dry],diff=Math.abs(temp[wet]-temp[dry]);
  const askRain=id==='PD05';
  return {model,answer:String(askRain?rain[warm]:diff),answerUnit:askRain?dataText('mm','毫米'):dataText('°C','°C'),
    prompt:askRain?dataText('How much rain fell in the month with the highest mean temperature?','平均氣溫最高的月份有多少雨量？'):
      dataText('Find the difference in mean temperature between the wettest month and the driest month. Give the positive difference.','找出雨量最多和最少的兩個月份，求兩者平均氣溫的相差（取正值）。'),
    hint:askRain?dataText('Find the highest point of the temperature line, then read the rainfall bar for the same month using the left axis.','先找出氣溫折線的最高點，再用左軸讀取同月雨量棒的高度。'):dataText('Compare bar heights to identify the months. Read their temperatures from the line using the right axis.','先比較各棒的高度以找出月份，再用右軸讀取折線上相應的氣溫。'),
    solution:askRain?dataText(`The line peaks in ${m.en} at ${temp[warm]} °C on the right axis. Its bar reaches ${rain[warm]} mm on the left axis.`,`右軸顯示折線在${m.zh}達最高點 ${temp[warm]} °C。從左軸讀取該月棒高，雨量為 ${rain[warm]} 毫米。`):
      dataText(`${w.en} is wettest (${rain[wet]} mm) and ${d.en} is driest (${rain[dry]} mm). Their temperatures are ${temp[wet]} °C and ${temp[dry]} °C. The difference is ${diff} °C.`,`${w.zh}雨量最多（${rain[wet]} 毫米），${d.zh}最少（${rain[dry]} 毫米）。兩者平均氣溫分別為 ${temp[wet]} °C 和 ${temp[dry]} °C，相差 ${diff} °C。`),
    reasonRubric:dataText('Identify the month or months, the relevant marks, the axis for each series and the unit of the result.','指出有關月份、相應的棒或折線、各數列所用的軸和答案的單位。')};
}

function pdVotes(pick){
  const k=pick([2,3,4,5]);
  return {kind:'votes',counts:pdShuffled([2,3,5],pick).map(n=>k*n)};
}

const pdPurposes={
  bar:dataText('The poll organiser wants readers to compare the vote counts for three named clubs on a common scale. Which chart makes differences in counts easiest to see?','主辦者希望讀者在共用刻度上比較三個學會的票數。哪種圖最方便看出票數相差多少？'),
  pie:dataText('Each pupil cast one vote. The organiser wants readers to see each club’s share as part of one whole. Which chart shows that directly?','每人只投一票。主辦者希望讀者看出各學會佔全部票數的比例。哪種圖能直接顯示這一點？'),
  stem:dataText('A pupil wants to see the spread of journey times and still recover every individual time from its digits. Which chart fits both aims?','一名學生想查看車程時間的分佈，並能從圖中數字還原每一項時間。哪種圖同時符合這兩個目的？'),
  hist:dataText('Only grouped waiting times survive. Which display shows the distribution along a continuous time scale with the full width of every class visible?','現只保留了分組後的輪候時間。哪種圖能沿連續的時間軸展示分佈，並顯示每組的整個組距？'),
  line:dataText('The weather club wants to join successive monthly temperatures so readers can follow rises and falls over time. Which chart shows this?','天文學會想連接連續月份的氣溫，讓讀者追蹤升降。哪種圖適合？')
};
const pdFeatures={
  bar:dataText('Separate bars share a zero baseline, so their lengths compare the club counts directly.','各學會的棒分開排列，並共用零基線，棒長可直接比較票數。'),
  pie:dataText('Each sector angle is 360° times the club’s share. All the votes together fill one circle.','每個扇形的圓心角等於該學會的票數比例乘以 360°，全部票數合成一個圓。'),
  stem:dataText('Each leaf preserves one units digit beside its tens stem. Repeated values are visible and recoverable.','每片葉保留一個個位數字，配上十位的幹便可還原原值，重複值也清楚可見。'),
  hist:dataText('Each bar spans one numerical interval. For these equal-width classes its height gives the class frequency.','每條柱覆蓋一段數值區間。各組組距相等，柱高表示該組的頻數。'),
  line:dataText('Month order carries meaning. Joining adjacent points makes the direction of change between months easy to follow.','月份有先後次序。連接相鄰的點，可看出月份之間的升降趨勢。')
};

function pdChoiceTask(id,pick){
  const kind=id==='PD08'?'bar':pick(Object.keys(pdPurposes));
  const model=kind==='hist'?pdBins(pick):kind==='stem'?pdTimes(pick):kind==='line'?{kind:'trend',values:pdWeather(pick).temp}:pdVotes(pick);
  if(id==='PD08'){
    const total=model.counts.reduce((s,n)=>s+n,0),shares=model.counts.map(n=>100*n/total),angles=model.counts.map(n=>360*n/total);
    return {model,answer:'',
      prompt:dataText('On paper, use a bar chart or a pie chart to present these club votes. Give a reason for your choice and explain what the other chart would make easier to see.','在紙上用棒形圖或圓形圖表達學會票數。說明選圖的理由，並解釋另一種圖較容易顯示甚麼。'),
      hint:dataText('Decide whether readers need counts or shares. Include the labels and scale or sector sizes they need.','想想讀者需要比較票數還是比例。加上合適的標籤、刻度或扇形角度。'),
      solution:dataText(`A zero-based bar chart compares ${model.counts.join(', ')} votes. Of ${total} votes the club shares are ${shares.join('%, ')}%, giving sector angles ${angles.join('°, ')}°. The pie chart emphasises each share of the whole. Either chart can earn full credit with a suitable reason.`,`由零開始的棒形圖可比較三個票數 ${model.counts.join('、')}。總票數為 ${total}，三個學會分別佔 ${shares.join('%、')}%，扇形圓心角為 ${angles.join('°、')}°。圓形圖突出各學會佔整體的比例。兩種選擇如理據恰當均可得全分。`),
      reasonRubric:dataText('Check labels and a faithful scale or sector angles, a purpose that the chosen chart serves, and a specific advantage of the alternative.','核對標籤、刻度或扇形角度是否準確，並評閱所選圖表能達到的目的及另一圖表的具體優點。')};
  }
  return {model,answer:kind,options:pdShuffled(Object.keys(pdChartNames),pick).map(key=>({id:key,label:pdChartNames[key]})),
    prompt:pdPurposes[kind],hint:dataText('Identify what readers should be able to compare or recover from the chart.','找出讀者需要從圖中比較或還原甚麼資料。'),
    solution:dataText(`${pdChartNames[kind].en}. ${pdFeatures[kind].en}`,`${pdChartNames[kind].zh}。${pdFeatures[kind].zh}`),
    reasonRubric:dataText('Explain how the chart’s marks represent these data and serve the stated purpose.','說明圖中符號如何表達數據，以及圖表怎樣配合題目所述的目的。')};
}

function pdHeadline(id,pick){
  const step=pick([2,5,10]),first=step*pick([4,6,8]),doubled=pick([true,false]);
  const second=doubled?2*first:first+step*pick([1,2]),difference=second-first;
  const claim=pick(['difference','double']),reported=claim==='difference'?pick([difference,difference+step]):null;
  const baseline=pick([0,doubled?first-step:first-difference]);
  const model={kind:'headline',baseline,step,counts:[first,second],claim,reported};
  const supported=claim==='difference'?reported===difference:second===2*first;
  const scale=baseline?dataText(`Above the baseline of ${baseline}, the visible bar heights represent ${first-baseline} and ${second-baseline} books.`,`基線在 ${baseline}，兩棒超出基線的高度分別代表 ${first-baseline} 本和 ${second-baseline} 本。`):
    dataText('The bars start at zero, so their lengths preserve the ratio.','各棒由零開始，棒長比例反映數值比例。');
  return {model,answer:supported?'yes':'no',options:pdShuffled([{id:'yes',label:dataText('Supported','有數據支持')},{id:'no',label:dataText('Unsupported','沒有數據支持')}],pick),
    prompt:claim==='difference'?dataText(`A library notice says “Loans rose by ${reported} books.” Does the chart support that headline?`,`圖書館告示寫着「借閱量增加了 ${reported} 本」。圖中的數據支持這個標題嗎？`):
      dataText('A library notice says “Loans doubled.” Does the chart support that headline?','圖書館告示寫着「借閱量增至原來的兩倍」。圖中的數據支持這個標題嗎？'),
    hint:dataText('Read both counts and the axis baseline. Check the difference or ratio named in the headline.','讀出兩個實際數值和基線，按標題所述核對差或比。'),
    solution:dataText(`${second} − ${first} = ${difference} books. Double the first count would be ${2*first}. ${scale.en} The headline is ${supported?'supported':'unsupported'}.`,`${second} − ${first} = ${difference} 本。首個數值的兩倍是 ${2*first} 本。${scale.zh}${supported?'數據支持':'數據不支持'}這個標題。`),
    reasonRubric:dataText('Quote both counts, check the numerical claim and explain how the baseline affects the impression.','引述兩個借閱量，核對標題所述的數量關係，並說明基線如何影響觀感。')};
}

function pdPictogram(id,pick){
  const unit=pick([5,10,20]),icons=pick([2,3]),factor=pick([2,3]),first=icons*unit,second=first*factor;
  return {model:{kind:'poster',unit,icons,factor,counts:[first,second]},answer:'',
    prompt:dataText(`A recycling poster scales up a circular symbol to show two collections. Explain how its area could mislead a reader. On paper, redesign the display using one equal-sized symbol for every ${unit} cans and write a fair headline.`,`回收海報以放大的圓形符號比較兩次收集量。說明圓的面積可能如何誤導讀者。在紙上重新設計圖表，每 ${unit} 個鋁罐用一個大小相同的符號表示，並寫一個準確的標題。`),
    hint:dataText('Compare both the diameters and the areas. Then count equal-sized symbols using a common key.','比較直徑和面積的倍數，再按相同的圖例點算等大的符號。'),
    solution:dataText(`The diameter grows by a factor of ${factor}, so the area grows by a factor of ${factor*factor}. The count grows from ${first} to ${second}, a factor of ${factor}. Use ${icons} and ${icons*factor} equal symbols with a key of ${unit} cans each. A fair headline is “The second collection had ${factor} times as many cans.”`,`直徑變為原來的 ${factor} 倍，面積因而變為 ${factor*factor} 倍。鋁罐由 ${first} 個增加至 ${second} 個，數量是原來的 ${factor} 倍。兩次分別畫 ${icons} 和 ${icons*factor} 個等大符號，註明每個代表 ${unit} 個鋁罐。標題可寫「第二次收集的鋁罐數目是第一次的 ${factor} 倍」。`),
    reasonRubric:dataText('Distinguish the area factor from the count factor. Check the shared symbol size, key and counts, then judge the headline against the data.','區分面積倍數與數量倍數，核對符號大小、共用圖例及符號數目，再用數據查證標題。')};
}

function pdRawHistogram(id,pick){
  const start=pick([0,5,10]),width=pick([2,5,10]);
  const counts=pdShuffled([pick([0,1]),2,3,pick([4,5])],pick);
  const offsets=Array.from({length:width},(_,i)=>i);
  const waits=counts.flatMap((count,i)=>Array.from({length:count},(_,j)=>{
    const offset=j===0||j===2?0:j===1?width-1:pick(offsets);
    return start+i*width+offset;
  }));
  const model={kind:'raw-hist',start,width,step:1,counts,values:pdShuffled(waits,pick)};
  const boundary=start+width*counts.findIndex((count,i)=>i>0&&count>0);
  return {model,answer:'',
    prompt:dataText(`Draw a histogram of all ${waits.length} waits. Use four classes of width ${width} minutes starting at ${start}. Include the lower boundary and exclude the upper boundary of each class. Label the axes and choose a frequency scale.`,`根據全部 ${waits.length} 項輪候時間繪畫直方圖。由 ${start} 分鐘起分成四組，每組組距為 ${width} 分鐘。各組包括下組界，不包括上組界。標示兩軸，並選用合適的頻數刻度。`),
    hint:dataText('Write the five boundaries first. Place each recorded wait in one class. Keep the space for all four classes on the time axis.','先寫出五個組界，把每項記錄分入其中一組。在時間軸上保留全部四組的位置。'),
    solution:dataText(`A wait of ${boundary} minutes belongs to ${boundary} ≤ t < ${boundary+width}. Counting each observation once gives ${counts.join(' + ')} = ${waits.length} pupils. Draw each bar across its full interval at the corresponding frequency.`,`輪候 ${boundary} 分鐘屬於 ${boundary} ≤ t < ${boundary+width} 這一組。每項記錄只數一次，四組合計 ${counts.join(' + ')} = ${waits.length} 人。在各組的整個區間上按相應頻數畫柱。`),
    reasonRubric:dataText('Check the four tallies against the raw times, including repeats at boundaries. Look for a title, labelled axes with units, a uniform scale from zero for frequency, and bars filling each class. Accept any consistent scale.','根據原始記錄核對四組頻數，留意在組界上重複出現的時間。評閱標題、軸名和單位、由零開始的均勻頻數刻度，以及柱是否覆蓋整個組距。其他合適的均勻刻度亦可接受。')};
}

function pdMeeting(id,pick){
  const rainStep=pick([10,20]),tempStep=pick([2,4]),base=pick([8,12,16]);
  const month=pick([0,1,2,3]),levels=pdShuffled([1,2,3,4],pick);
  const rain=levels.map(v=>v*rainStep),temp=levels.map(v=>base+(v%4+1)*tempStep);
  const level=pick([1.5,2.5,3.5].filter(v=>v*rainStep!==base+v*tempStep));
  const r=rain[month]=level*rainStep, t=temp[month]=base+level*tempStep, name=pdMonths[month];
  const readings=[['axes',r,t],['swapped',t,r],['both-left',r,r],['both-right',t,t]];
  const options=pdShuffled(readings,pick).map(([id,mm,c])=>({id,label:dataText(`${mm} mm of rain, ${c} °C`,`雨量 ${mm} 毫米，氣溫 ${c} °C`)}));
  const lo=Math.floor(level);
  return {model:{kind:'weather',rainStep,tempStep,base,rain,temp,month},answer:'axes',options,
    prompt:dataText(`In ${name.en} the temperature point sits on top of the rainfall bar. Which pair belongs in the weather report for that month? Explain how you read each scale.`,`在${name.zh}，氣溫折線上的點與雨量棒頂重合。哪一組讀數應記入該月的氣象報告？說明如何讀取兩條軸的刻度。`),
    hint:dataText('Follow the shared height to both axes. On each axis, find the two neighbouring tick values and read halfway between them.','從重合的位置水平移向兩條軸。分別找出相鄰的兩個刻度，讀取它們正中間的值。'),
    solution:dataText(`On the left, halfway between ${lo*rainStep} and ${(lo+1)*rainStep} is ${r} mm of rain. On the right, halfway between ${base+lo*tempStep} and ${base+(lo+1)*tempStep} is ${t} °C. Each axis gives its own value at the shared height.`,`左軸上，${lo*rainStep} 和 ${(lo+1)*rainStep} 的中間值是 ${r} 毫米雨量。右軸上，${base+lo*tempStep} 和 ${base+(lo+1)*tempStep} 的中間值是 ${t} °C。同一高度在兩條軸上各有相應的讀數。`),
    reasonRubric:dataText('Pair the rainfall bar with millimetres on the left and the line point with degrees Celsius on the right. Explain both halfway readings.','說明雨量棒對應左軸的毫米刻度，氣溫折線上的點對應右軸的攝氏度刻度，並交代兩個中間讀數。')};
}

function pdSurvey(id,pick){
  const groups=pick([2,3,4,5,6]),picks=pick([1,2]);
  const counts=pdShuffled(pick([[2,3,5],[2,4,4],[3,3,4],[1,4,5]]),pick).map(v=>v*groups);
  const total=10*groups,pupils=total/picks,index=pick([0,1,2]),club=pdClubs[index];
  const percentage=100*counts[index]/pupils,sector=100*counts[index]/total;
  const basis=picks===1?dataText('Each pupil chose one club.','每名學生選了一個學會。'):dataText('Each pupil chose two different clubs.','每名學生選了兩個不同的學會。');
  return {model:{kind:'survey',counts,pupils,picks,index},answer:String(percentage),answerUnit:dataText('%','%'),
    prompt:dataText(`${pupils} pupils answered the survey. ${basis.en} What percentage of the pupils chose ${club.en}? Explain whether the percentage shown for that club matches the poster’s title.`,`共有 ${pupils} 名學生回答調查。${basis.zh}有百分之幾的受訪學生選了${club.zh}學會？說明海報上該學會的百分比是否符合海報標題。`),
    hint:dataText('Find the number who chose this club, the number of pupils and the total number of selections. Which total does the poster title refer to?','找出選擇該學會的人數、受訪學生總數及選擇總人次。海報標題所指的是哪個總數？'),
    solution:dataText(`${club.en}: ${counts[index]} ÷ ${pupils} × 100% = ${percentage}% of pupils. The sector shows ${counts[index]} ÷ ${total} × 100% = ${sector}% of all selections. `+(picks===1?'The title fits because each pupil made one selection.':'Each pupil contributed two selections. The sector gives half the percentage of pupils. The bar chart shows the percentages of pupils using one scale.'),
      `${club.zh}學會佔受訪學生的 ${counts[index]} ÷ ${pupils} × 100% = ${percentage}%。扇形所佔的是全部選擇人次的 ${counts[index]} ÷ ${total} × 100% = ${sector}%。`+(picks===1?'每名學生只選一項，因此海報標題恰當。':'每名學生選兩項，扇形的百分比只有受訪學生百分比的一半。答案的棒形圖以同一刻度顯示選擇各學會的學生百分比。')),
    reasonRubric:dataText('Name both denominators, use the survey rule to explain their relationship, and judge whether the title describes the sectors.','指出兩個分母，按調查規則說明它們的關係，並判斷海報標題是否準確描述各扇形。')};
}

const pdTasks=[pdStemTask,pdStemTask,pdHistTask,pdHistTask,pdWeatherTask,pdWeatherTask,pdChoiceTask,pdChoiceTask,pdHeadline,pdPictogram,pdRawHistogram,pdMeeting,pdSurvey];

function generatePresentation(id,seed,version=1){
  const i=presentationFamilies.findIndex(f=>f.id===id);
  if(i<0||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Presentation question version unavailable.');
  const f=presentationFamilies[i],random=seededRandom(id+':'+seed),pick=items=>items[Math.floor(random()*items.length)];
  const q=pdTasks[i](id,pick),manual=f.contract==='manual',contract={type:f.contract};
  if(!manual)contract.answer=q.answer;
  if(f.contract==='number')contract.form='number-literal';
  const exposureModel=['stem','raw-hist'].includes(q.model.kind)?{...q.model,values:[...q.model.values].sort((a,b)=>a-b)}:q.model;
  return {id,seed,version,objective:f.objective,classification:f.classification,resourceState:'author-draft',contract,
    manualReason:true,marks:manual?4:2,lines:manual?4:2,math:'',diagram:{type:'presentation'},
    exposureKey:id+':'+JSON.stringify([exposureModel,q.answer]),...q};
}

function presentationFeedback(q,input){
  if(!q.id.startsWith('PD'))return null;
  if(q.id==='PD12'&&['swapped','both-left','both-right'].includes(input))
    return dataText('Trace the bar to the left scale marked mm and the point to the right scale marked °C. Each scale has its own tick spacing.','由棒頂移向標示毫米的左軸，由折線上的點移向標示 °C 的右軸。兩條軸各有自己的刻度間距。');
  if(q.contract.type!=='number')return q.hint;
  let value;
  try{value=scalar(input).toString();}catch{return q.hint;}
  const m=q.model;
  if(q.id==='PD13'&&m.picks===2&&value===String(100*m.counts[m.index]/(m.picks*m.pupils)))
    return dataText('That percentage uses all the selections as the denominator. The question asks for a percentage of the pupils who answered.','這個百分比以全部選擇人次為分母。題目所問的是佔受訪學生人數的百分比。');
  if(q.id==='PD02'&&value===String(Number(q.answer)%10))
    return dataText('That is the leaf digit. Use the stem and the key to recover the full journey time.','這是葉的數字。利用幹和圖例，還原完整的車程時間。');
  if(q.id==='PD04'&&m.modal&&value===String(Math.max(...m.counts)))
    return dataText('That height gives a frequency in pupils. For a time boundary, read the left edge on the horizontal axis.','該柱高表示人數。要求時間的組界，請在橫軸讀取該柱的左端。');
  if(q.id==='PD05'&&value===String(Math.max(...m.temp)))
    return dataText('You found the temperature peak. Stay in that month and use the bar with the rainfall scale in millimetres.','你已找出最高氣溫。對準該月的棒，用毫米刻度讀取雨量。');
  if(q.id==='PD06'&&value===String(Math.max(...m.rain)-Math.min(...m.rain)))
    return dataText('That difference comes from the rain bars. Read the two line points for those months in degrees Celsius.','這是兩條雨量棒的差。在該兩個月份讀取折線上的氣溫，以攝氏度計。');
  return q.hint;
}

// src/math/inquiry.mjs


const inquiryFamilies=[
  ['IQ01','Predict the seats in a row of tables','預測一排桌子可設的座位數'],
  ['IQ02','Test a seating rule on a new layout','改變桌子排列，檢驗座位規律'],
  ['IQ03','Design a garden with a fixed length of fence','用固定長度的圍欄設計花圃'],
  ['IQ04','Test a claim about gardens of equal area','檢驗關於等面積花圃的猜想'],
  ['IQ05','Recommend a desk using waiting times','用輪候時間比較服務櫃位'],
  ['IQ06','Revise a recommendation when a record changes','更正記錄後重新檢視建議']
].map(([id,en,zh])=>({id,topic:'js-32',objective:'JS-UNIT32-STATEMENT',classification:'integrated-statement',
  contract:'manual',title:dataText(en,zh),state:'implemented-author-draft',version:1}));

function iqSeats(id,pick){
  const k=pick([1,2,3]);
  const rule=dataText(`Allow ${k} seat${k===1?'':'s'} along each exposed table edge. Shared edges and corners have no seats.`,`每條外露桌邊設 ${k} 個座位。相接的桌邊及桌角均不設座位。`);
  if(id==='IQ01'){
    const n=pick([5,6,7,8,9,10,11,12]),total=k*(2*n+2);
    return {model:{kind:'row',k,n},rule,
      prompt:dataText(`At the school fair, identical square tables touch edge to edge in a straight row. Predict the seats for ${n} tables. Choose and test a smaller row of your own, then explain a rule for any positive number of tables.`,`校園同樂日把相同的正方形桌子沿整條桌邊接成一排。預測 ${n} 張桌子可設多少個座位。自選較短的一排作檢驗，再說明適用於任何正整數張桌子的規律。`),
      hint:dataText('Colour the two ends in one colour and the two long sides in another. What changes when one table is added?','用一種顏色標記兩端，用另一種顏色標記兩側。加一張桌子時，哪些部分會改變？'),
      solution:dataText(`One possible test uses 3 tables and gives ${8*k} seats. With n tables there are n exposed edges along each long side and one at each end. This gives (2n + 2) × ${k} seats, or ${total} for ${n} tables. The edge count explains every straight row under the stated seating rule.`,`可選 3 張桌子作檢驗，共有 ${8*k} 個座位。一排有 n 張桌子，兩側各有 n 條外露桌邊，兩端各有一條。因此共有 (2n + 2) × ${k} 個座位，${n} 張桌子便有 ${total} 個。只要依照題設排成一排，這個點算方法都適用。`),
      reasonRubric:dataText('Look for a prediction, a counted case chosen by the pupil, a rule with a reason, and the layout to which it applies. A diagram, a recurrence with its starting value, or an expression can explain the rule.','評閱預測、自選例子的點算記錄、有理據的規律及其適用的排列。可用圖解、有起始值的遞推方法或代數式說明。')};
  }
  const rows=pick([2,3]),cols=pick([2,3,4,5,6]),count=rows*cols;
  const testCols=count===4?3:2;
  return {model:{kind:'layout',k,rows,cols},rule,
    prompt:dataText(`“Using the same ${count} square tables gives the same number of seats.” Test this claim with one long row and a filled ${rows} by ${cols} rectangle. Try another number of tables that you choose. Revise the claim and use the exposed edges to defend it.`,`「只要都用 ${count} 張正方形桌子，座位數便相同。」比較一排桌子與 ${rows} 行 ${cols} 列的長方形排列（中間沒有空隙），檢驗這個說法。另選桌子數目再試，修訂說法，並用外露桌邊解釋。`),
    hint:dataText('Trace the outside of each arrangement. Which edges become shared when you bring rows together?','沿兩種排列的外圍走一圈。把數排桌子併在一起時，哪些桌邊會相接？'),
    solution:dataText(`The long row seats ${2*(count+1)*k}, while the rectangle seats ${2*(rows+cols)*k}. With ${2*testCols} tables, a row gives ${(4*testCols+2)*k} seats and a 2 by ${testCols} rectangle gives ${(4+2*testCols)*k}. A filled rectangle with r rows and c columns has 2r + 2c exposed edges. Its seating depends on the outside boundary and the seats allowed per edge.`,`長排有 ${2*(count+1)*k} 個座位，長方形排列則有 ${2*(rows+cols)*k} 個。另以 ${2*testCols} 張桌子為例，排成一排有 ${(4*testCols+2)*k} 個座位，排成 2 行 ${testCols} 列則有 ${(4+2*testCols)*k} 個。排成 r 行 c 列並填滿的長方形共有 2r + 2c 條外露桌邊。座位數取決於外圍的邊數及每邊可設的座位數。`),
    reasonRubric:dataText('Check that each comparison uses the same tables and seating rule. Look for two layouts, another test, a revised claim and an explanation based on the boundary. Accept a valid verbal or diagrammatic argument.','核對每組比較是否使用相同數量的桌子及相同的座位規則。評閱兩種排列、另一組測試、修訂後的說法，以及利用外圍說明的理據。合理的文字或圖解均可。')};
}

function iqGardenPairs(kind,given){
  const pairs=[];
  for(let w=1;kind==='fence'?2*w<=given:w*w<=given;w++){
    if(kind==='fence')pairs.push([w,given-w]);
    else if(given%w===0)pairs.push([w,given/w]);
  }
  return pairs;
}

function iqGardens(id,pick){
  if(id==='IQ03'){
    const half=pick([6,7,8,9,10,11,12,13]),fence=2*half;
    const pairs=iqGardenPairs('fence',half),[w,l]=pairs.at(-1);
    return {model:{kind:'fence',half},rule:dataText('Use all the fence around four straight sides. Both side lengths must be positive whole metres. Turning a plan gives the same garden.','四邊都要圍好，並須用盡圍欄。長和闊均須為正整數米。把圖則轉向後視為同一個花圃。'),
      prompt:dataText(`The gardening club has ${fence} m of fence. Predict which rectangular garden will enclose the greatest area. Plan a systematic search, record the possible sizes, then convince the club that you considered them all.`,`園藝學會有 ${fence} 米圍欄。預測哪一個長方形花圃的面積最大。設計有系統的搜尋方法，記下可能的尺寸，再向學會說明你已考慮所有情況。`),
      hint:dataText(`Two neighbouring sides add to ${half} m. Start with the shorter side at 1 m and increase it by 1 m. When would you start repeating a plan?`,`相鄰兩邊共長 ${half} 米。由較短的一邊長 1 米開始，每次增加 1 米。甚麼時候會開始重複？`),
      solution:dataText(`The two side lengths add to ${half} m. Listing the shorter side from 1 to ${w} m covers every whole-metre rectangle once because exchanging the sides only turns the plan. The table gives a greatest area of ${w*l} m² at ${w} m by ${l} m. This search establishes the result for the stated fence and whole-metre lengths.`,`兩個邊長之和是 ${half} 米。由較短邊為 1 米列至 ${w} 米，便能把所有以整米為邊長的長方形各列一次，因為對調兩邊只是把圖則轉向。表中最大面積為 ${w*l} 平方米，尺寸為 ${w} 米乘 ${l} 米。這項窮舉已涵蓋題設的圍欄長度及整米限制。`),
      reasonRubric:dataText('Check the initial prediction, the fixed perimeter, the area calculations and an argument that every allowed shape is included. Accept any complete ordering or a valid general argument.','評閱最初的預測、固定周界、面積計算，以及涵蓋所有容許形狀的理由。任何完整的排列次序或合理的一般論證均可。')};
  }
  const area=pick([12,18,20,24,28,30,32,36,40,42,48]);
  const pairs=iqGardenPairs('area',area),[w,l]=pairs.at(-1);
  return {model:{kind:'area',area},rule:dataText('Use positive whole-metre sides and fence all four sides. A rotated plan counts once.','邊長均為正整數米，四邊都要設圍欄。只是在方向上不同的圖則只計一次。'),
    prompt:dataText(`Two pupils claim that all rectangular gardens of area ${area} m² need the same length of fence. Find a counterexample or explain why you cannot. Then recommend the plan using the least fence and justify your search.`,`兩名同學認為面積同為 ${area} 平方米的長方形花圃都需要同樣長的圍欄。嘗試找出反例，或解釋為何找不到。再建議用最少圍欄的圖則，並說明搜尋方法的理據。`),
    hint:dataText('List pairs of factors of the area. For each pair, walk around all four sides and record the perimeter.','列出面積的因數對。對每一組尺寸，沿四邊走一圈，記下周界。'),
    solution:dataText(`A 1 m by ${area} m garden needs ${2*(area+1)} m, while ${w} m by ${l} m needs ${2*(w+l)} m. Both enclose ${area} m², so the first claim fails. Every allowed rectangle corresponds to a factor pair. Comparing their perimeters gives a minimum of ${2*(w+l)} m.`,`1 米乘 ${area} 米的花圃需要 ${2*(area+1)} 米圍欄，${w} 米乘 ${l} 米的花圃則需要 ${2*(w+l)} 米。兩者面積同為 ${area} 平方米，足以推翻原說法。每個容許的長方形對應一組因數對。比較各組的周界可得最小值 ${2*(w+l)} 米。`),
    reasonRubric:dataText('Look for two correct equal-area plans that test the claim, correct fence lengths, a justified minimum and a clear statement of the whole-metre restriction. Other valid counterexamples earn credit.','評閱用來檢驗猜想的兩個等面積圖則、圍欄長度、選取最小值的理據及整米限制。其他有效的反例均可。')};
}

function iqWaitSummary(values){
  const ordered=[...values].sort((a,b)=>a-b);
  return {mean:values.reduce((sum,v)=>sum+v,0)/values.length,median:ordered[2]};
}

function iqQueues(id,pick){
  const b=pick([3,4,5,6,7,8]),gap=pick([1,2]),long=b+5*gap+pick([2,4,5,6,8,10]);
  const a=[b,b-1,long,b+1,b],other=b+gap,deskB=[other+1,other,other-1,other,other];
  const mean=iqWaitSummary(a).mean;
  const rule=dataText('These are simulated waits in minutes for five visitors at each desk on one morning. Each desk served its visitors separately.','這是模擬的輪候記錄，單位為分鐘。兩個櫃位在同一個早上各自接待五名訪客。');
  if(id==='IQ05'){
    return {model:{kind:'waits',a,b:deskB},rule,
      prompt:dataText('A visitor asks which desk usually has a shorter wait. Write a question that gives “usually” a meaning you can test. Compare the mean and the median and make a recommendation. Explain why another visitor might choose differently and what observations would strengthen your advice.','有訪客想知道哪個櫃位的輪候時間通常較短。把「通常」寫成一個可用數據檢驗的問題。比較平均數和中位數，再提出建議。解釋另一名訪客可能作出不同選擇的原因，並指出還可收集甚麼記錄來支持建議。'),
      hint:dataText('Order each group to find its middle wait. Then share its total wait equally among five visitors. Who might care most about each measure?','把各組記錄排序，找出中間的輪候時間。再把每組的總時間平分給五人。哪些訪客會較關心其中一種度量？'),
      solution:dataText(`My question is “Which desk had the shorter middle wait?” I would choose A. Its median is ${b} min and B’s is ${other} min. For the lowest mean in these records I would choose B. Its mean is ${other} min against A’s ${mean} min. A’s ${long}-minute wait raises its mean. Compare similar arrival periods on several other days before advising future visitors.`,`我的問題是「哪個櫃位的輪候時間中位數較小？」我會選甲。甲的中位數為 ${b} 分鐘，乙為 ${other} 分鐘。若以這批記錄的平均輪候時間為準，我會選乙，因乙為 ${other} 分鐘，甲為 ${mean} 分鐘。甲有一項 ${long} 分鐘的記錄，令平均數上升。向日後的訪客提出建議前，可在其他日子的相若時段再收集記錄。`),
      reasonRubric:dataText('Check the definition of a typical wait, both measures with units, and the link between the chosen measure and the recommendation. Look for a sampling limitation and a feasible follow-up. Either desk can be defended.','評閱「一般輪候時間」的定義、兩種度量及單位，以及所選度量如何支持建議。留意抽樣限制和可行的後續調查。兩個櫃位的選擇均可有合理理據。')};
  }
  const correction=b+pick(Array.from({length:5*gap},(_,i)=>i)),tie=b+5*gap;
  return {model:{kind:'correction',a,b:deskB,correction},rule,
    prompt:dataText(`The third visitor at desk A may have waited ${correction} minutes instead of ${long}. Predict which comparison will change. Check both desks’ means and medians before and after the correction. Choose a third value for that visitor, test it, and tell the organiser when the recommendation depends on that one record.`,`甲櫃位第三名訪客的輪候時間可能應為 ${correction} 分鐘，原記錄為 ${long} 分鐘。預測哪項比較會改變。核對更正前後兩個櫃位的平均數和中位數。再自選第三個數值作測試，向主辦人說明建議在甚麼情況下會受這項記錄影響。`),
    hint:dataText('Keep the other four A records fixed. Compare the total of all five A waits with the total at B. Reorder the five A waits for each new value.','保持甲櫃位其餘四項記錄不變。比較甲、乙各自五人的總時間，並在每次更改後重新排列甲的五項記錄。'),
    solution:dataText(`A’s mean changes from ${mean} to ${(4*b+correction)/5} min, crossing B’s ${other} min. A’s median stays ${b} min and B’s stays ${other} min. For another test, a replacement of ${tie} min gives the same mean at both desks because the other four A waits total ${4*b} min. A has the shorter mean below that replacement and B above it. The organiser should verify the record.`,`甲的平均數由 ${mean} 分鐘變為 ${(4*b+correction)/5} 分鐘，由高於乙的 ${other} 分鐘變為低於乙。甲的中位數仍為 ${b} 分鐘，乙仍為 ${other} 分鐘。另試 ${tie} 分鐘，兩櫃位的平均數相等，因為甲其餘四項合計 ${4*b} 分鐘。替代值低於 ${tie} 時甲的平均較短，高於該值時則乙較短。主辦人應核實這項記錄。`),
    reasonRubric:dataText('Look for a prediction, the two before-and-after comparisons, an additional value the pupil tested and a conditional recommendation. Credit a sound comparison made with totals, ordered lists or a table.','評閱預測、更正前後兩項度量的比較、自選數值的測試和附帶條件的建議。以總和、排序或表格作出合理比較均可。')};
}

const inquiryTasks=[iqSeats,iqSeats,iqGardens,iqGardens,iqQueues,iqQueues];
function generateInquiry(id,seed,version=1){
  const i=inquiryFamilies.findIndex(f=>f.id===id);
  if(i<0||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Inquiry activity version unavailable.');
  const f=inquiryFamilies[i],random=seededRandom(id+':'+seed);
  const q=inquiryTasks[i](id,items=>items[Math.floor(random()*items.length)]);
  return {id,seed,version,objective:f.objective,classification:f.classification,resourceState:'author-draft',
    contract:{type:'manual'},manualReason:true,marks:5,lines:6,answer:'',math:'',diagram:{type:'inquiry'},
    exposureKey:id+':'+JSON.stringify(q.model),...q};
}

// src/math/registry.mjs


























const maxQuestionCount=13;
const families=[...inequalityConceptFamilies,...inequalitySolvingFamilies,...inequalityContextFamilies,...constructionFamilies,...surdFamilies,...rationalFamilies,...estimationFamilies,...ratioFamilies,...percentageFamilies,...basicFamilies,...curriculumFamilies,...expressionFamilies,...equationFamilies,...angleFamilies,...polygonFamilies,...coordinateFamilies,...organisationFamilies,...centralFamilies,...measurementFamilies,...presentationFamilies,...inquiryFamilies,...indexFamilies,...scientificFamilies,...radixFamilies,...fixtureFamilies.map(f=>({...f,development:true}))];
function generate(id,seed,version){
 if (inquiryFamilies.some(f=>f.id===id)) return generateInquiry(id,seed,version??1);
 if (presentationFamilies.some(f=>f.id===id)) return generatePresentation(id,seed,version??1);
 if (measurementFamilies.some(f=>f.id===id)) return generateMeasurement(id,seed,version??1);
 if (centralFamilies.some(f=>f.id===id)) return generateCentral(id,seed,version??1);
 if (organisationFamilies.some(f => f.id === id)) return generateOrganisation(id, seed, version ?? 1);
 if (coordinateFamilies.some(f => f.id === id)) return generateCoordinate(id, seed, version ?? 1);
 if (polygonFamilies.some(f => f.id === id)) return generatePolygon(id, seed, version ?? 1);
 return radixFamilies.some(f=>f.id===id)?generateRadixFamily(id,seed,version??1):scientificFamilies.some(f=>f.id===id)?generateScientificFamily(id,seed,version??1):indexFamilies.some(f=>f.id===id)?generateIndexFamily(id,seed,version??1):inequalityContextFamilies.some(f=>f.id===id)?generateInequalityContext(id,seed,version??1):inequalitySolvingFamilies.some(f=>f.id===id)?generateInequalitySolving(id,seed,version??1):inequalityConceptFamilies.some(f=>f.id===id)?generateInequalityConcept(id,seed,version??1):constructionFamilies.some(f=>f.id===id)?generateConstruction(id,seed,version??1):surdFamilies.some(f=>f.id===id)?generateSurd(id,seed,version??1):rationalFamilies.some(f=>f.id===id)?generateRational(id,seed,version??1):estimationFamilies.some(f=>f.id===id)?generateEstimation(id,seed,version):ratioFamilies.some(f=>f.id===id)?generateRatio(id,seed,version??1):percentageFamilies.some(f=>f.id===id)?generatePercentage(id,seed,version):basicFamilies.some(f=>f.id===id)?generateBasic(id,seed,version??1):angleFamilies.some(f=>f.id===id)?generateAngle(id,seed,version??1):equationFamilies.some(f=>f.id===id)?generateEquation(id,seed,version):expressionFamilies.some(f=>f.id===id)?generateExpression(id,seed,version):curriculumFamilies.some(f=>f.id===id)?generateCurriculum(id,seed,version??1):generateFixture(id,seed,version??FIXTURE_VERSION);
}
const familyById=new Map(families.map(family=>[family.id,family]));

function sampleFamilyIds(ids,seed,count){
 const random=seededRandom('topic-selection:'+seed);
 const groups=new Map();
 for(const id of ids){
  const topic=familyById.get(id).topic;
  if(!groups.has(topic))groups.set(topic,[]);
  groups.get(topic).push(id);
 }
 const selected=[];
 // Give each remaining topic one turn per round. Draw families without replacement.
 while(selected.length<count){
  const round=[...groups.values()].filter(group=>group.length);
  while(round.length&&selected.length<count){
   const [group]=round.splice(Math.floor(random()*round.length),1);
   const [id]=group.splice(Math.floor(random()*group.length),1);
   selected.push(id);
  }
 }
 return selected;
}

function makeItems(ids,seed,count=6){
 if(!Array.isArray(ids)||!ids.length||ids.some(id=>!familyById.has(id))||!Number.isInteger(count)||count<1||count>maxQuestionCount)throw Error(`Choose 1–${maxQuestionCount} questions and at least one available set.`);
 // Keep the authored sequence when every selected family fits.
 const order=ids.length>count?sampleFamilyIds(ids,seed,count):ids;
 return Array.from({length:count},(_,i)=>generate(order[i%order.length],`${seed}:${i}`));
}

// src/lessons/indices.mjs



const ixText=(en,zh)=>({en,zh});
const indicesLessons=[
 {id:'IX-L1',families:['IX01','IX02'],title:ixText('Positive-index laws and brackets','正整數指數定律與括號'),
  intro:ixText('Start by counting factors, not by memorising a rule. A shared base and a shared index give different operations.','先數因數，不必急着背規則。底數相同與指數相同，所用的運算並不一樣。'),
  prereq:ixText('Read brackets and signed numbers, and recognise multiplication by repeated factors.','先懂得括號、有向數與重複相乘。'),
  cards:[
   ['2^3',ixText('Three factors of 2 give 8, not 6.','三個 2 相乘等於 8，不是 6。')],
   ['a^2 × a^3 = a^5',ixText('Same base, product: join the two lists of factors.','同底數相乘：合併兩組因數，指數相加。')],
   ['a^5 ÷ a^2 = a^3',ixText('Same base, quotient: cancel two nonzero factors. Require a ≠ 0.','同底數相除：從分子及分母各約去兩個非零因數；a ≠ 0。')],
   ['(a^2)^3 = a^6',ixText('Power of a power: three groups of two factors.','乘方再乘方：三組因數，每組有兩個，所以指數相乘。')],
   ['a^3 × b^3 = (a × b)^3',ixText('Same index, product: regroup pairs of factors.','同指數相乘：把每一對因數重新分組。')],
   ['a^3 ÷ b^3 = (a ÷ b)^3',ixText('Same index, quotient: pair an a with each b. Require b ≠ 0.','同指數相除：每個 a 與一個 b 配對，且 b ≠ 0。')],
   ['(-2)^4 = 16',ixText('The negative sign is inside the base. Without the brackets, −2^4 means the negative of 2^4, or −16.','括號內的負號屬於底數。沒有括號時，−2^4 是 2^4 的相反數，即 −16。')],
  ],
  transfer:ixText('Someone says (a^2)^3 and a^2 × a^3 must match. Use repeated factors to respond.','有人說 (a^2)^3 必定等於 a^2 × a^3。用重複相乘解釋。'),
  transferGuide:ixText('The first contains three pairs of a, giving six factors; the second contains two plus three, giving five. The two expressions are not equivalent for every a.','前者是三組、每組兩個 a，合共六個因數；後者有兩個加三個 a，合共五個。兩式並非對所有 a 均等價。')},
 {id:'IX-L2',families:['IX03'],title:ixText('Zero and negative indices','零指數與負整數指數'),
  intro:ixText('Decrease the index by one and divide by the same nonzero base. Keep the sign of the base separate from the sign of the index.','每把指數減一，便除以同一個非零底數。底數的正負與指數的正負要分開判斷。'),
  prereq:ixText('Review nonzero division and reciprocals of fractions.','先重溫非零數作除數及分數的倒數。'),
  cards:[
   ['2^2 = 4',ixText('Each step to the next row divides the value by 2.','每往下一列，就把數值除以 2。')],
   ['2^1 = 2',ixText('The base remains 2.','底數一直是 2。')],
   ['2^0 = 1',ixText('Divide 2 by 2. In general a^0 = 1 when a ≠ 0.','把 2 除以 2。一般來說，a ≠ 0 時，a^0 = 1。')],
   ['2^-1 = 1/2',ixText('Divide 1 by 2. For positive integer n, a to the index −n is the reciprocal of a to the index n, if a ≠ 0.','把 1 除以 2。若 n 為正整數且 a ≠ 0，a 的 −n 次方就是 a 的 n 次方的倒數。')],
   ['2^-2 = 1/4',ixText('Divide once more. A negative index does not make a positive base produce a negative value.','再除以 2。正底數的指數為負，並不會令結果變成負數。')],
   ['0^0',ixText('This lesson leaves 0^0 undefined. A negative index with base 0 is undefined because it would require division by zero; a positive index with base 0 gives zero.','本課不定義 0^0。零底數的負指數乘方會涉及除以零，因此沒有定義；零的正整數次方則等於零。')],
  ],
  transfer:ixText('Compare (−2)^−3 and 2^−3, then explain why 0^−3 is a different situation.','比較 (−2)^−3 和 2^−3，再解釋為何 0^−3 的情況不同。'),
  transferGuide:ixText('The first gives −1/8, the second gives 1/8. The third would require 1/0 and is undefined.','前者等於 −1/8，後者等於 1/8；第三式需要計算 1/0，因此沒有定義。')},
 {id:'IX-L3',families:['IX04'],title:ixText('Apply integral-index laws','應用整數指數定律'),
  intro:ixText('Keep the original domain, collect each variable separately, and only then rewrite using positive indices.','保留原來的定義域，逐個變量合併指數，最後才改寫成正整數指數。'),
  prereq:ixText('Review same-base products, quotients and the reciprocal rule.','先重溫同底數相乘、相除及倒數定律。'),
  cards:[
   ['a^-2 × b^3 ÷ b',ixText('Start with a ≠ 0 and b ≠ 0. The original division by b is not defined when b is zero.','先寫明 a ≠ 0、b ≠ 0。原式含有除以 b，所以 b 為零時沒有定義。')],
   ['a^-2 × b^2',ixText('Combine the b factors: 3 − 1 = 2. This expression has the right value but still uses a negative index.','合併 b 的因式：3 − 1 = 2。這一步的數值正確，但仍有負指數。')],
   ['b^2/a^2',ixText('Put the reciprocal in the denominator; the assumptions still apply.','用倒數把 a 的正整數次方放在分母，原來的限制仍然適用。')],
   ['(a/b)^-2 = b^2/a^2',ixText('A negative index on a quotient reverses numerator and denominator before squaring.','分式的指數為負，先交換分子和分母，再平方。')],
  ],
  transfer:ixText('If a ≠ 0, simplify a^2 ÷ a^2. Can you now substitute a = 0 in the original expression?','若 a ≠ 0，化簡 a^2 ÷ a^2。現在能否把 a = 0 代入原式？'),
  transferGuide:ixText('The simplified value is 1 on the original domain. At zero the original denominator is zero, so the original expression remains undefined.','在原有定義域內，化簡後的值是 1。若 a 為零，原式的分母為零，因此原式仍沒有定義。')},
 {id:'IX-L4',families:['IX05','IX06','IX07'],title:ixText('Scientific notation and scale','科學記數法與大小'),
  intro:ixText('A coefficient tells you the leading digits. A power of ten tells you their place value. Use both to compare positive numbers without rounding.','系數告訴你主要數字，10 的次方則指出位值。比較正數時，兩者缺一不可，而且不用捨入。'),
  prereq:ixText('Review decimal place value and positive, zero and negative indices.', '先重溫小數位值、正整數指數、零指數和負整數指數。'),
  cards:[
   ['36000 = 3.6 × 10^4',ixText('In 36 000, the first nonzero digit is in the ten-thousands place. The digits 3 and 6 give a coefficient of 3.6; 10⁴ preserves the scale.','36 000 的首個非零數字在萬位。把 3 和 6 寫成系數 3.6，再乘以 10⁴，才保留原來的大小。')],
   ['0.0042 = 4.2 × 10^-3',ixText('The first nonzero digit is in the thousandths place. The exponent is negative, but the number is positive.','首個非零數字在千分位，所以指數是 −3。指數雖然是負數，整個數仍是正數。')],
   ['42 × 10^-4 = 4.2 × 10^-3',ixText('The value is unchanged: divide the coefficient by 10 and multiply its power-of-ten factor by 10. Only the second expression has a coefficient from 1 up to, but not including, 10.','系數除以 10，同時把 10 的次方因數乘以 10，數值不變。只有後者的系數符合大於或等於 1 而小於 10 的要求。')],
   ['6.03 × 10^0 = 6.03',ixText('An exponent of zero gives a factor of 1. The zero between 6 and 3 is still needed.', '零指數代表乘以 1；6 和 3 中間的 0 不可省略。')],
   ['4.8 × 10^-3 = 0.0048',ixText('This is larger than 6.2 × 10⁻⁴ = 0.00062 even though 4.8 is smaller than 6.2: the exponent −3 is greater than −4. This shortcut assumes both coefficients are normalised and the units match.','雖然 4.8 小於 6.2，但 −3 大於 −4，所以 0.0048 大於 0.00062。用這方法前，要確保兩個系數都符合要求，而且單位相同。')],
  ],
  transfer:ixText('Two fictional microscope readings are 7.04 × 10⁻⁵ m and 6.9 × 10⁻⁵ m. Which is longer? Rewrite both in ordinary decimal form, keeping all digits.','兩個虛構的顯微鏡讀數是 7.04 × 10⁻⁵ 米和 6.9 × 10⁻⁵ 米。哪個較長？把兩者寫成普通十進數，保留所有數字。'),
  transferGuide:ixText('The ordinary decimals are 0.0000704 and 0.000069 m. The exponents and units are the same, so 7.04 > 6.9 determines the order. This is exact conversion, not a decision about measurement precision.','普通十進數分別是 0.0000704 和 0.000069 米。指數和單位相同，而 7.04 > 6.9，所以前者較長。這裏只作準確換算，不涉及量度精確度。')},
 {id:'IX-L5',families:['IX08','IX09'],classification:'non-foundation',title:ixText('Binary and denary','二進制與十進制'),
  intro:ixText('The same number can have different digits in different bases. Read the places to see what the digits are worth.','同一個數用不同進制表示，寫法可以不同。先看每個數字所在的位置，才知道它代表多少。'),
  prereq:ixText('Start with whole-number place value and division with remainder. This is an optional route outside Foundation practice.','先重溫整數的位值和有餘數的除法。本課是非基礎內容，可自行選讀。'),
  cards:[
   ['10110_2',ixText('Start at the right. Each place is worth twice the place to its right. The table shows 16 + 4 + 2, so this number is 22 in denary. The two zeros keep the other digits in their places.','由右邊開始，左一位的位值是右一位的兩倍。從表可見，這個二進數等於 16 + 4 + 2，即十進數 22。兩個 0 都要保留，其他數字的位值才不會改變。')],
   ['19_10',ixText('To go the other way, choose the largest available power of 2 first. Here 19 = 16 + 2 + 1. Write a 1 in each used place and a 0 in each unused place: 10011 in binary.','換算成二進數時，先選不大於原數的最大 2 的次方。19 = 16 + 2 + 1，所以這三個位置寫 1，其餘寫 0，得二進數 10011。')],
   ['10011_2',ixText('Or divide 19 by 2 repeatedly. The quotients are 9, 4, 2, 1 and 0; the remainders are 1, 1, 0, 0 and 1. The first remainder is the ones digit. Read the remainders backwards to get 10011.','也可把 19 反覆除以 2，所得的商依次為 9、4、2、1、0，餘數依次為 1、1、0、0、1。第一個餘數是個位數字，所以要倒序讀取，得 10011。')],
   ['10000_2',ixText('Binary 1111 is fifteen. The next number, sixteen, needs a new place worth 16. Binary 0000 and binary 0 both represent zero; leading zeros do not change the value.','二進數 1111 是十五；下一個數十六要用到位值為 16 的新一位。二進數 0000 和 0 都表示零；在最左邊加 0 不會改變數值。')],
  ],
  transfer:ixText('Which is larger: 110 (base 2) or 6 (base 10)? What happens if you add a zero at the right instead of at the left?','二進數 110 和十進數 6，哪個較大？若把 0 加在二進數右邊而不是左邊，數值會怎樣？'),
  transferGuide:ixText('They are equal: 4 + 2 = 6. A zero on the left leaves all place values unchanged. A zero on the right shifts each original digit to a place worth twice as much, giving 12 in denary.','兩者相等：4 + 2 = 6。在左邊加 0 不會改變原有數字的位值；在右邊加 0，原有數字各向左移一位，數值增為兩倍，即十進數 12。')},
 {id:'IX-L6',families:['IX10'],classification:'enrichment',title:ixText('Explore hexadecimal','探索十六進制'),
  intro:ixText('What changes when each place is worth sixteen times the one to its right? Use the same place-value idea as in binary.','如果每一位的位值都是右邊一位的十六倍，記數方法會怎樣改變？用二進制學過的位值概念來找答案。'),
  prereq:ixText('Review whole-number place value in binary. This is optional enrichment, not part of Foundation or binary practice.','先重溫二進數的位值。本課是選修增潤，不屬於基礎或二進制練習。'),
  cards:[
   ['2A_16',ixText('A is a single digit worth ten. The 2 sits in the sixteens place, so this is 2 × 16 + 10, or 42 in denary.','A 是一個數字，代表十。2 在位值為 16 的位置，所以這個十六進數等於 2 × 16 + 10，即十進數 42。')],
   ['31_10',ixText('To convert 31, divide by 16. The quotient is 1 and the remainder is 15. Write 1 in the sixteens place and F in the ones place.','把 31 除以 16，商是 1，餘數是 15。第二位寫 1；餘數 15 用 F 表示，寫在個位。')],
   ['1F_16',ixText('Check by expanding: 1 × 16 + 15 = 31. The base label tells us that the F means fifteen.','用位值驗算：1 × 16 + 15 = 31。下標 16 說明這個數用十六進制表示，F 代表十五。')],
   ['10_16',ixText('The numeral 10 in base 16 is sixteen, not ten. The same written digits can represent different values in different bases.','十六進數 10 代表十六，不是十。同一組數字在不同進制可以代表不同數值。')],
  ],
  transfer:ixText('What is FF (base 16) in denary? Why does the next whole number need a third hexadecimal place?','把十六進數 FF 換算為十進數。為甚麼下一個整數要用三位十六進數表示？'),
  transferGuide:ixText('FF is 15 × 16 + 15 = 255. The next whole number is 256 = 16². It takes a 1 in the third place and two zero placeholders, giving 100 in base 16.','FF 等於 15 × 16 + 15 = 255。下一個整數是 256 = 16²，須在第三位寫 1，並在後面用兩個 0 佔位，因此寫成十六進數 100。')},
].map(l=>({...l,version:1}));
const indicesExamples=l=>(l.id==='IX-L6'?['IX10','IX10']:l.families).map((id,j)=>(id>='IX08'?generateRadixFamily:id>='IX05'?generateScientificFamily:generateIndexFamily)(id,l.id+(l.id==='IX-L6'?':example:':':example-')+j));
// Include worked representations and the actual generated example, but not unseen
// concept contrasts. A changed numeral alone is not fresh conceptual evidence.
const visibleIndexPatterns={
 'IX-L6':['IX10:16:mixed','IX10:16:boundary','IX10:10:boundary'],
 'IX-L5':['IX08:trailing-zero','IX08:all-ones','IX08:boundary','IX08:zero','IX09:internal-zero'],
 'IX-L1':['IX01:same-base-product','IX01:same-base-quotient','IX01:power-of-power','IX01:same-index-product','IX01:same-index-quotient','IX02:bracket-even','IX02:leading-even'],
 'IX-L2':['IX03:zero-index','IX03:negative-index','IX03:negative-base-odd','IX03:zero-to-zero','IX03:zero-to-negative','IX03:zero-to-positive'],
 'IX-L3':['IX04:reciprocal-cancel','IX04:power-of-quotient'],
 'IX-L4':['IX05:large','IX05:small','IX06:small','IX06:zero-index','IX07:unlike-negative','IX07:same-index'],
};
function recordedIndexExamples(studied){
 return indicesLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(l=>{
  const keys=new Set([...visibleIndexPatterns[l.id],...indicesExamples(l).map(q=>q.exposureKey)]);
  return [...keys].map(exposureKey=>({id:exposureKey.split(':')[0],exposureKey}));
 });
}

// src/lessons/surds.mjs

const suLessonPair=(en,zh)=>({en,zh});
const surdLessons=[
 {id:'RI-L3',families:['RI05','RI06'],classification:'non-foundation',title:suLessonPair('Simplify and collect surds','化簡根式與合併同類根式'),
  why:suLessonPair('Why does sqrt(8)+sqrt(18) equal 5*sqrt(2), while sqrt(2)+sqrt(3) stays as a sum?','為甚麼 sqrt(8)+sqrt(18) 等於 5*sqrt(2)，而 sqrt(2)+sqrt(3) 仍須保留為兩項？'),
  before:suLessonPair('Recall square roots, prime factors, fractions and signed multiplication. Like terms have the same radical part. This is the additional non-foundation route; no score unlock is required.','先重溫平方根、質因數、分數和有向數乘法。同類根式的根式部分相同。這是額外的非基礎路線，毋須以分數解鎖。'),
  goals:suLessonPair(['Extract square factors from integer and rational radicands.','Combine like surds after simplifying.','Separate exact value from a requested simplest form.'],['從整數及有理數的被開方數中提出平方因數。','化簡後合併同類根式。','分辨數值相等與最簡形式。']),
  readiness:suLessonPair('Since 8 = 4*2, can the square factor 4 come outside sqrt(8) unchanged?','由於 8 = 4*2，平方因數 4 能否原封不動地移到根號外？'),
  readinessAnswer:suLessonPair('No. Its square root comes outside: sqrt(8) = 2*sqrt(2). Squaring the result gives 8.','不能。移到根號外的是它的平方根：sqrt(8) = 2*sqrt(2)。把結果平方可驗算得到 8。'),
  sections:[
   {title:suLessonPair('Group the square factors','把平方因數分組'),text:suLessonPair('Think of sqrt(18) as sqrt(9*2). A square of area 18 has side 3*sqrt(2): the factor 9 contributes a side-length factor 3. For positive radicands, sqrt(a*b) = sqrt(a)*sqrt(b). Do not move the factor itself outside the root.','把 sqrt(18) 看成 sqrt(9*2)。面積為 18 的正方形，其邊長是 3*sqrt(2)：面積的因數 9 對應邊長的因數 3。對正的被開方數，有 sqrt(a*b) = sqrt(a)*sqrt(b)，不是把原來的因數直接移出根號。')},
   {title:suLessonPair('A rational radicand','有理數作被開方數'),text:suLessonPair('sqrt(3/4) = sqrt(3)/2. More generally, for p >= 0 and q > 0, sqrt(p/q) = sqrt(p*q)/q. For example, sqrt(2/3) = sqrt(6)/3. Reduce the rational coefficient and leave a squarefree integer under each remaining root.','sqrt(3/4) = sqrt(3)/2。一般而言，當 p >= 0、q > 0 時，sqrt(p/q) = sqrt(p*q)/q。例如 sqrt(2/3) = sqrt(6)/3。把有理數係數約簡，並使剩下的整數被開方數沒有大於 1 的平方因數。')},
   {title:suLessonPair('Simplify, then collect','先化簡，再合併'),text:suLessonPair('sqrt(8)+sqrt(18) = 2*sqrt(2)+3*sqrt(2) = 5*sqrt(2). The shared radical acts like a common unit. sqrt(2)+sqrt(3) has two different radical parts and cannot be combined by adding the radicands. In particular, it is not sqrt(5).','sqrt(8)+sqrt(18) = 2*sqrt(2)+3*sqrt(2) = 5*sqrt(2)。相同的根式部分就像共同單位。sqrt(2)+sqrt(3) 的根式部分不同，不能把被開方數相加而合併，尤其不等於 sqrt(5)。')},
   {title:suLessonPair('Zero and exact form','零與準確形式'),text:suLessonPair('sqrt(8)-2*sqrt(2) = 0, and sqrt(4)+sqrt(9) = 5. A rational result is a valid exact answer. sqrt(12) and 2*sqrt(3) have the same value, but only the latter meets this lesson’s simplest-form request. A decimal approximation to sqrt(3) is not equal to the exact surd.','sqrt(8)-2*sqrt(2) = 0，而 sqrt(4)+sqrt(9) = 5。有理數結果也是有效的準確答案。sqrt(12) 與 2*sqrt(3) 數值相等，但只有後者符合本課要求的最簡形式。sqrt(3) 的有限小數近似值並不等於該根式的準確值。')}
  ],takeaway:suLessonPair('Extract square factors, reduce coefficients, then collect only matching radicals. Keep exact roots rather than rounded decimals.','先提出平方因數、約簡係數，再合併相同的根式部分。保留準確根式，不以四捨五入的小數代替。'),
  next:suLessonPair('Next, multiply surds and rationalise a nonzero single-term denominator.','接着學習根式乘法，以及非零單項分母的有理化。')},
 {id:'RI-L4',families:['RI07','RI08'],classification:'non-foundation',title:suLessonPair('Multiply and divide surds','根式的乘法與除法'),
  why:suLessonPair('How can multiplying two irrational numbers give a rational answer?','兩個無理數相乘，為甚麼可以得到有理數？'),
  before:suLessonPair('Recall simplification, fraction multiplication and collecting like surds. Divisors must be nonzero. Only single-term denominators are included.','先重溫根式化簡、分數乘法和合併同類根式。除數必須非零，本課只處理單項分母。'),
  goals:suLessonPair(['Multiply rational coefficients and radical parts separately.','Rationalise a nonzero single-term surd denominator.','Check signs, cancellations and short mixed expressions.'],['分別相乘有理數係數和根式部分。','把非零單項根式分母有理化。','檢查正負號、約簡及簡短的混合運算。']),
  readiness:suLessonPair('Is sqrt(3)*sqrt(3) irrational because each factor is irrational?','sqrt(3)*sqrt(3) 的兩個因數都是無理數，結果是否也必定是無理數？'),
  readinessAnswer:suLessonPair('No. The product is 3. A product of irrational numbers can be rational or irrational.','不是。乘積是 3。無理數的乘積可以是有理數，也可以是無理數。'),
  sections:[
   {title:suLessonPair('Multiply the two parts','分開處理兩部分'),text:suLessonPair('(2*sqrt(3))*(-sqrt(6)) = -2*sqrt(18) = -6*sqrt(2). Multiply the rational coefficients, multiply the nonnegative radicands, then simplify. Check the sign before collecting terms.','(2*sqrt(3))*(-sqrt(6)) = -2*sqrt(18) = -6*sqrt(2)。先相乘有理數係數，再相乘非負的被開方數，最後化簡。合併項之前先檢查正負號。')},
   {title:suLessonPair('Make a single radical denominator rational','把單項根式分母有理化'),text:suLessonPair('1/sqrt(2) = sqrt(2)/2. Multiply numerator and denominator by the same nonzero sqrt(2), so the value is unchanged. Both forms have the same exact value, but this lesson asks for the rational-denominator form.','1/sqrt(2) = sqrt(2)/2。分子和分母同乘非零的 sqrt(2)，數值保持不變。兩個形式的準確值相等，但本課要求分母為有理數。')},
   {title:suLessonPair('Carry the coefficient and sign','保留係數和正負號'),text:suLessonPair('3/(2*sqrt(3)) = 3*sqrt(3)/6 = sqrt(3)/2. For a negative divisor, retain the minus sign. The checker supports division by one nonzero canonical term; denominators such as 1+sqrt(2) require a different method and are outside this route.','3/(2*sqrt(3)) = 3*sqrt(3)/6 = sqrt(3)/2。若除數為負，須保留負號。批改器只支援以一個非零標準項作除數；1+sqrt(2) 這類分母須用其他方法，不屬本路線範圍。')},
   {title:suLessonPair('Finish the whole expression','完成整個算式'),text:suLessonPair('(sqrt(6)/sqrt(3))+sqrt(2) = sqrt(2)+sqrt(2) = 2*sqrt(2). Respect brackets, perform multiplication/division, then combine like terms. Explain each equality; an automatically correct final value does not verify your written method.','(sqrt(6)/sqrt(3))+sqrt(2) = sqrt(2)+sqrt(2) = 2*sqrt(2)。按括號及運算次序處理乘除，再合併同類項。須說明每一步等式；答案通過自動批改不代表書寫步驟已獲核實。')}
  ],takeaway:suLessonPair('Use product and quotient rules within their real-number domains. Rationalise only nonzero single-term denominators here, simplify and retain exact values.','在實數適用範圍內使用乘除法則。本課只處理非零單項分母有理化，並化簡及保留準確值。'),
  next:suLessonPair('Try the additional surd practice or a separate check. You may also open the optional, manually reviewed construction investigation.','可做額外根式練習或獨立檢測。亦可開啟須人手評閱的選修構作探究。')}
];
function recordedSurdExamples(studied){
 const fixed={
  'RI-L3':[['RI05','integer-radicand'],['RI05','rational-radicand'],['RI06','like'],['RI06','unlike'],['RI06','cancellation'],['RI06','rational-result']],
  'RI-L4':[['RI07','rational-product'],['RI07','unlike-product'],['RI08','rationalise'],['RI08','mixed']]
 };
 return surdLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(l=>[
  ...l.families.map((id,i)=>generateSurd(id,l.id+':model-'+i)),
  ...fixed[l.id].map(([id,kind])=>({id,exposureKey:surdExposureKey(id,{kind})}))
 ]);
}

// src/lessons/construction.mjs

const coLessonText=(en,zh)=>({en,zh});
const constructionLessons=[{id:'RI-L5',families:['RI09'],classification:'enrichment',optional:true,
 title:coLessonText('Construct an exact length (optional)','構作準確長度（選修）'),
 why:coLessonText('Can an irrational length be constructed exactly, even though a decimal display is only an approximation?','無理數的小數顯示只是近似值，但它的長度能否準確構作？'),
 before:coLessonText('Recall square roots, perpendicular lines, perpendicular bisectors and Pythagoras. The recaps below supply the actual construction skills used here. This optional activity has no score gate.','先重溫平方根、垂線、垂直平分線及畢氏定理。下文會補充本活動所用的構作方法。這是選修活動，毋須以分數解鎖。'),
 goals:coLessonText(['State a unit segment and the allowed tools.','Construct a half-unit, sqrt(2) and 1+sqrt(2) with labelled steps.','Justify exact lengths and distinguish a construction from a measured sketch.'],['說明單位線段及可用工具。','以有標記的步驟構作半單位、sqrt(2) 及 1+sqrt(2)。','論證準確長度，並分辨構作與量度草圖。']),
 readiness:coLessonText('A ruler reports a diagonal as about 1.414 units. Does that establish its exact length, or that it was constructed using the permitted tools?','直尺量得斜邊約為 1.414 單位。這能否確定其準確長度，或證明它是用指定工具構作的？'),
 readinessAnswer:coLessonText('No. A measurement is approximate. We need a construction procedure and a geometric justification: two perpendicular unit legs give a positive diagonal whose square is 2.','不能，量度結果是近似值。須列出構作方法並作幾何論證：兩條互相垂直的單位直角邊，所得正斜邊長度的平方是 2。'),
 sections:[
  {title:coLessonText('Agree on the unit and tools','先訂明單位及工具'),text:coLessonText('Start with a given nonzero segment AB and declare AB = 1. An unmarked straightedge draws a line through two constructed points; a compass draws circles and transfers an existing segment length. Do not assume a ruler scale, a protractor or a calculator supplies an exact construction. In the ideal geometric model, the steps are exact; an actual drawing has physical limits.','先給定非零線段 AB，並指定 AB = 1。無刻度直尺可連接兩個已構作的點；圓規可畫圓及移取已有線段的長度。不可把直尺刻度、量角器或計算機當作準確構作的依據。在理想幾何模型中，步驟是準確的；實際繪圖則有工具及操作限制。')},
  {title:coLessonText('Recap: construct a midpoint','重溫：構作中點'),text:coLessonText('Set the compass radius to AB. Circles centred at A and B intersect at U and V on opposite sides of AB. Join U and V with the straightedge; it meets AB at M. Since U and V are each equidistant from A and B, UV is the perpendicular bisector. Thus AM = MB = 1/2. Keep the compass arcs on your drawing as evidence of the steps.','把圓規開距設為 AB。分別以 A、B 為圓心畫圓，兩圓在 AB 兩側交於 U、V。用直尺連接 U、V，與 AB 交於 M。由於 U、V 各自到 A、B 的距離相等，UV 是 AB 的垂直平分線，所以 AM = MB = 1/2。保留圓弧，以交代構作步驟。')},
  {title:coLessonText('Recap: construct the perpendicular at B','重溫：過 B 構作垂線'),text:coLessonText('Extend line AB. A circle centred at B with radius BA meets the line at X = A and at Y on the other side of B. Draw circles centred at X and Y with the common radius XY. Join their two intersections; this perpendicular bisector of XY passes through its midpoint B. On this perpendicular choose C on either side with BC = AB, using the compass. Now AB and BC are perpendicular unit legs.','延長直線 AB。以 B 為圓心、BA 為半徑畫圓，與直線交於 X = A，以及 B 另一側的 Y。再分別以 X、Y 為圓心、XY 為共同半徑畫圓，連接兩交點。這條 XY 的垂直平分線通過其中點 B，故垂直於 AB。用圓規在此垂線任一側取 C，使 BC = AB，便得兩條互相垂直的單位直角邊。')},
  {title:coLessonText('Prove the diagonal and transfer it','論證斜邊，再移取長度'),text:coLessonText('Join A to C. By Pythagoras, AC^2 = AB^2+BC^2 = 2, so the positive length AC = sqrt(2). Use a compass centred at B with radius AC; choose its intersection P with ray AB beyond B. Then BP = AC and AP = AB+BP = 1+sqrt(2). This separates the construction steps from the theorem that establishes each exact length.','連接 A、C。由畢氏定理，AC^2 = AB^2+BC^2 = 2；由於長度為正，AC = sqrt(2)。以 B 為圓心、AC 為半徑畫圓，取其與射線 AB 在 B 以外的交點 P，則 BP = AC，而 AP = AB+BP = 1+sqrt(2)。須分開交代構作步驟，以及確定準確長度的定理。')},
  {title:coLessonText('Rational and irrational examples','有理數與無理數的例子'),text:coLessonText('The half-unit 1/2 is rational. The lengths sqrt(2) and 1+sqrt(2) are irrational, yet the steps above construct both. If 1+sqrt(2) were rational, subtracting 1 would make sqrt(2) rational too. These examples show that rationality alone does not decide constructibility; they do not prove that every irrational length can be constructed.','半單位 1/2 是有理數。sqrt(2) 和 1+sqrt(2) 都是無理數，但以上步驟能構作這兩個長度。假如 1+sqrt(2) 是有理數，減去 1 後 sqrt(2) 也會是有理數。這些例子說明不能單憑是否有理數判斷可構作性，但並沒有證明所有無理數長度都可構作。')},
  {title:coLessonText('Record evidence and its limits','記錄證據及限制'),text:coLessonText('Draw on paper, label the points and retain the arcs. Online, enter a short summary and explain the steps in the reason field; keep the drawing separately because this app saves text, not an attached drawing. A reviewer checks the construction and argument together. A different valid construction may also work. An actual drawing has physical limits, while the geometric justification concerns the ideal construction.','在紙上繪圖，標示各點並保留圓弧。網上作答時，在答案欄填寫摘要，在解說欄記錄步驟；請另行保存繪圖，因本程式只儲存文字，不會儲存附件繪圖。評閱者須一併檢查構作及論證；其他有效構作亦可接受。實際繪圖有工具及操作限制，幾何論證則針對理想構作。')}
 ],takeaway:coLessonText('An exact construction needs a permitted procedure and a reason for the resulting length. Irrational does not mean impossible to construct; a decimal measurement does not replace the proof.','準確構作須有符合工具限制的步驟，以及確定所得長度的理由。無理數長度不一定無法構作，小數量度不能代替論證。'),
 next:coLessonText('Record one investigation for manual review, or return to the foundation and surd routes. No automatic correctness score is assigned to this activity.','可記錄一項探究交人手評閱，或返回基礎及根式路線。本活動不設自動判定的正確分數。')
}];
const recordedConstructionExamples=studied=>studied.includes('lesson:RI-L5:v1')?[generateConstruction('RI09','RI-L5:model-0')]:[];

// src/lessons/rational.mjs

const riPair=(en,zh)=>({en,zh});
const rationalLessons=[
 {id:'RI-L1',families:['RI01','RI02'],title:riPair('Powers backwards: understand roots','從乘方認識方根'),why:riPair('A square has area 36. How can we recover its side length, and why does the root sign give one answer?','一個正方形的面積是 36，怎樣求出邊長？為甚麼根號只取一個值？'),before:riPair('Recall positive integer powers, signed multiplication and simple fractions. Index laws and fractional indices are not needed.','先重溫正整數乘方、有向數乘法及簡單分數。這裏不需要整數指數律或分數指數。'),goals:riPair(['Read square, cube and nth-root notation.','Check a root by raising it to the stated power.','Distinguish the root sign, an outside minus and squaring a negative number.'],['讀懂平方根、立方根及 n 次方根的記法。','用相應的乘方核對方根。','分清根號、根號外的負號，以及負數的平方。']),readiness:riPair('Both 6² and (−6)² equal 36. Does √36 mean both 6 and −6?','6² 與 (−6)² 都等於 36。那麼 √36 是否表示 6 和 −6 兩個值？'),readinessAnswer:riPair('No. √36 denotes the nonnegative square root, 6. Finding all numbers whose square is 36 is a different question.','不是。√36 表示非負平方根，即 6。「找出所有平方後等於 36 的數」是另一個問題。'),sections:[
  {title:riPair('Reverse a power','乘方的逆向思考'),text:riPair('6 × 6 = 36, so a square of area 36 has side length 6. Similarly, a cube of volume 27 has edge length 3 because 3 × 3 × 3 = 27. The small root index tells you which power to reverse; the square-root index 2 is usually omitted.','因為 6 × 6 = 36，所以面積為 36 的正方形，其邊長是 6。同樣，體積為 27 的立方體，其棱長是 3，因為 3 × 3 × 3 = 27。根號上的小數字表示要逆向思考哪一次乘方；平方根的指標 2 通常省略。')},
  {title:riPair('Read the minus sign carefully','看清楚負號的位置'),text:riPair('√25 = 5, −√25 = −5, while (−5)² = 25. In the second expression, take the nonnegative root first and then negate it. In the third, the brackets make −5 the base. At zero, the nonnegative square root is 0; it is not positive.','√25 = 5，−√25 = −5，而 (−5)² = 25。第二個算式先求非負平方根，再取相反數；第三個算式則把括號內的 −5 作為底數。零的非負平方根是 0，不能把它稱為正數。')},
  {title:riPair('Odd roots can be negative','奇數次方根可以是負數'),text:riPair('The cube root of −8 is −2 because (−2)³ = −8. The fourth root of 81 is 3 because 3⁴ = 81 and the radical selects the nonnegative fourth root. In real numbers a negative radicand has no even root. Complex numbers are outside this lesson.','−8 的立方根是 −2，因為 (−2)³ = −8。81 的四次方根是 3，因為 3⁴ = 81，而根號取非負的四次方根。在實數範圍內，負數沒有偶數次方根；複數不屬於本課內容。')},
  {title:riPair('Check the meaning, not a decimal display','用定義核對'),text:riPair('For each root, check both the power and the required sign. An area or volume model helps explain the inverse relationship; negative odd roots instead use signed multiplication. Do not treat a calculator approximation as an exact answer.','每次求方根，都要核對乘方結果及所需的正負號。面積或體積模型有助理解逆運算；負數的奇數次方根則要用有向數乘法解釋。計算機的近似值不能代替準確答案。')}],takeaway:riPair('A root reverses a stated power. Read its index and sign, then verify by multiplication. The square-root sign gives the nonnegative value.','方根是乘方的逆向思考。先看指標和正負號，再用乘法核對。平方根符號取非負值。'),next:riPair('Next, decide which exact numbers are rational and place roots between integers.','接着辨別有理數與無理數，並找出方根在數線上的位置。')},
 {id:'RI-L2',families:['RI03','RI04'],title:riPair('Which numbers are rational?','哪些數是有理數？'),why:riPair('A root symbol can represent an integer, while a long decimal can be rational. The exact value determines the classification.','有根號的數可以是整數，很多位的小數也可以是有理數。分類要看數的準確值。'),before:riPair('Recall fractions, directed-number order and the meaning of a square root. A proof of irrationality is not required.','先重溫分數、有向數的大小次序及平方根的意思。這裏不要求證明無理性。'),goals:riPair(['Use the integer-fraction definition of rational numbers.','Distinguish exact recurring decimals, pi and finite approximations.','Use neighbouring squares to bound positive and negative roots.'],['運用整數之比的定義辨別有理數。','分清準確的循環小數、圓周率及有限小數近似值。','用相鄰整數的平方，找出正、負方根的上下界。']),readiness:riPair('Is √49 irrational because it has a root sign? Is 3.14 the same exact number as pi?','√49 有根號，是否一定是無理數？3.14 與圓周率是否同一個準確的數？'),readinessAnswer:riPair('√49 = 7 = 7/1, so it is rational. The finite decimal 3.14 equals 314/100 and is rational; pi itself is irrational.','√49 = 7 = 7/1，所以是有理數。有限小數 3.14 等於 314/100，是有理數；圓周率本身則是無理數。'),sections:[
  {title:riPair('A definition that includes negative numbers and zero','定義也包括負數和零'),text:riPair('A rational number can be written as p/q, where p and q are integers and q is not zero. For example, −3 = −3/1 and 0 = 0/1. Rational does not mean positive. Irrational real numbers cannot be written in that form; common examples are √2, √3 and pi.','有理數可寫成 p/q，其中 p、q 都是整數，而且 q 不等於零。例如 −3 = −3/1，0 = 0/1。有理數不一定是正數。無理數是不能寫成這種形式的實數，常見例子有 √2、√3 和圓周率。')},
  {title:riPair('State what the decimal means','先說清楚小數的意思'),text:riPair('The exact terminating decimal 0.25 equals 1/4. An exact recurring decimal such as 0.272727… with 27 repeating forever equals 27/99, so it is also rational. A few displayed digits followed by an unexplained ellipsis do not determine whether a number is rational. A calculator display is not an irrationality test.','準確的有限小數 0.25 等於 1/4。若清楚指明 27 無限循環，0.272727… 就等於 27/99，也是有理數。若只寫幾個小數位及省略號，卻沒有說明規律，便不足以判斷它是否有理數。不能憑計算機顯示的位數判定無理性。')},
  {title:riPair('Locate a root without rounding it','不用小數近似值也能找上下界'),text:riPair('Since 1² < 2 < 2², the number √2 lies between 1 and 2. Its point on a number line may be sketched approximately, but these bounds are exact. Reflecting across zero gives −2 < −√2 < −1: negation reverses the order. Exact compass construction is a separate optional activity.','因為 1² < 2 < 2²，所以 √2 介乎 1 與 2 之間。數線上的位置可以大約畫出，但這兩個界限是準確的。關於零反射後，便得到 −2 < −√2 < −1：取相反數會使大小次序倒轉。準確的尺規構作另屬增潤活動。')},
  {title:riPair('Combine classification with location','把分類與位置連起來'),text:riPair('Rational and irrational numbers both have positions on the real number line. Classifying a number tells us whether an integer-fraction representation exists, not whether it has a position or a useful approximation. Use the exact expression for classification and integer squares for bounds; label an approximate sketch honestly.','有理數和無理數都在實數數線上有相應位置。分類說明能否把它寫成整數之比，而不是它有沒有位置或能不能估算。分類時用準確的數式，比較上下界時用整數的平方；畫草圖時則清楚表明只是大約位置。')}],takeaway:riPair('Classify the exact number, not its notation. Then use exact comparisons to locate it; an approximate drawing does not change the number itself.','分類要看準確值，不能只看記法。再用準確的比較找出位置；草圖是近似的，並不改變原來的數。'),next:riPair('Check the four foundation families, or continue to the additional non-foundation surd lessons. The optional construction investigation is also available separately.','可嘗試四類基礎題的獨立檢視，或繼續學習額外的非基礎根式課。亦可另選構作探究。')}
];
const rationalLessonExamples=l=>l.families.map((id,i)=>generateRational(id,l.id+':model-'+i));
function recordedRationalExamples(studied){
 return rationalLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(l=>{
  const fixed=l.id==='RI-L1'?[['RI01',{kind:'integer-root',n:2,base:6,radicand:36}],['RI01',{kind:'integer-root',n:3,base:3,radicand:27}],['RI01',{kind:'integer-root',n:3,base:-2,radicand:-8}],['RI01',{kind:'integer-root',n:4,base:3,radicand:81}],...['principal','negative-root','square'].map(kind=>['RI02',{kind,base:5}]),['RI02',{kind:'principal',base:0}]]:[...['integer','fraction','terminating','recurring','perfect-root','nonsquare-root','pi','pi-decimal'].map(kind=>['RI03',{kind}]),...['RI04'].flatMap(id=>[false,true].map(negative=>[id,{kind:'interval',radicand:2,negative,k:1,lower:negative?-2:1}]))];
  return [...rationalLessonExamples(l),...fixed.map(([id,model])=>({id,exposureKey:rationalExposureKey(id,model)}))];
 });
}

// src/lessons/inequality-solving.mjs

const liSolveLessonPair=(en,zh)=>({en,zh});
const inequalitySolvingLesson={id:'LI-L3',version:1,families:['LI05','LI06'],
 title:liSolveLessonPair('Solve and show the whole answer','解不等式，表示所有符合條件的值'),
 why:liSolveLessonPair('A boundary alone is not the answer: keep the direction, decide equality and explain each equivalent step.','只有臨界值並不足夠：還要決定方向、是否容許相等，並解釋每個等價步驟。'),
 before:liSolveLessonPair('Revisit LI-L1/L2, fraction arithmetic, distributivity and collecting like terms. Use the equation lessons for an inline repair; there is no score lock.','先重溫 LI-L1/L2、分數運算、分配律及合併同類項；有需要時參考方程課堂，毋須先通過分數門檻。'),
 goals:liSolveLessonPair(['Isolate x using equivalent operations.','Handle negative divisors, brackets and x on both sides.','State and sketch every allowed real value; review reasoning separately.'],['用等價運算把 x 獨立放在一邊。','處理負數除數、括號及兩邊都有 x 的情況。','寫出並畫出所有符合條件的實數；理由另行評閱。']),
 readiness:liSolveLessonPair('Solve −2x + 1 ≤ 7. Does x = −3 satisfy the original condition? Does x = −4?','解 −2x + 1 ≤ 7。x = −3 和 x = −4 分別是否符合原條件？'),
 readinessAnswer:liSolveLessonPair('Subtract 1: −2x ≤ 6. Divide by −2 and reverse: x ≥ −3. At −3 the left side is 7, so equality is allowed. At −4 it is 9, so the condition fails. These are checks of two values, not a proof of the entire answer.','兩邊減 1，得 −2x ≤ 6；同除 −2 並反轉方向，得 x ≥ −3。代入 −3 時左邊是 7，容許相等；代入 −4 時左邊是 9，不符合條件。這只是檢查兩個數，並非證明整個答案。'),
 sections:[
 {title:liSolveLessonPair('Keep all three parts of the answer','保留答案的三部分'),text:liSolveLessonPair('Write x, an inequality sign and an exact boundary. For x ≥ −3 the boundary is −3, direction is right and equality is included. The scalar −3 alone omits almost the entire answer. Use x >= -3 when typing; ≥ also works. Exact decimals such as 1.5 equal 3/2, but a rounded decimal does not replace 1/3.','答案須包含 x、不等號及準確的臨界值。x ≥ −3 的臨界值是 −3，方向向右，而且包括相等的情況；單寫 −3 會遺漏大部分答案。輸入時可寫 x >= -3，也可用 ≥。準確小數 1.5 等於 3/2，但不能用捨入小數代替 1/3。')},
 {title:liSolveLessonPair('Collect first; divide with a sign check','先整理，除之前先看正負'),text:liSolveLessonPair('Add or subtract the same expression on both sides to collect terms. For −2x + 1 ≤ 7, subtraction preserves ≤; division by the negative coefficient changes it to ≥. For a positive divisor the direction stays. Strictness does not change: < reverses to >, while ≤ reverses to ≥.','兩邊同加或同減相同的式，把同類項集中。−2x + 1 ≤ 7 的兩邊同減 1 時，≤ 不變；同除負數係數時才改成 ≥。除以正數則方向不變。是否容許相等不變：< 反轉成 >，≤ 反轉成 ≥。')},
 {title:liSolveLessonPair('Expand brackets and compare both sides','展開括號，整理左右兩邊'),text:liSolveLessonPair('Distributivity gives 2(x−1) < x+3 as 2x−2 < x+3. Subtract x and add 2: x < 5. With a fractional coefficient, divide by that exact fraction. Each generated question has a nonzero net x coefficient; if it cancels to zero, do not divide by zero. All/no-value cases need a different answer format and are outside this slice.','用分配律把 2(x−1) < x+3 展開成 2x−2 < x+3；兩邊減 x 再加 2，得 x < 5。若係數是分數，就同除該準確分數。本批題目的淨係數均非零；若 x 項抵銷，不能除以零。所有實數或無解須用另一種答案格式，本批未涵蓋。')},
 {title:liSolveLessonPair('Equivalent values still need the requested form','範圍相同，仍須按要求整理'),text:liSolveLessonPair('2x < 6 and x < 3 allow the same real values, but a final-answer task asks you to isolate x. Both x < 3 and 3 > x are accepted solved forms. Changing < to ≤ includes an extra value and changes the answer. A preview displays what you typed; it never solves an unrevealed question for you.','2x < 6 和 x < 3 表示相同的實數範圍，但最終答案要求把 x 獨立放在一邊。x < 3 和 3 > x 都符合要求。把 < 改成 ≤ 會多包括一個值，答案便不同。預覽只顯示輸入的內容，不會替你解出尚未揭示的題目。')},
 {title:liSolveLessonPair('Draw the whole ray and review the reasoning','畫出整條射線，另行評閱理由'),text:liSolveLessonPair('For x < 5, use an open endpoint at 5 and a ray pointing left. Keep equal spacing, label the exact endpoint and show an arrow beyond the viewing window. Negative and fractional boundaries follow the same rule. Keep your drawing on paper; the typed inequality is checked automatically, while steps and sketches require manual review.','x < 5 須在 5 處畫空心端點，射線向左。刻度要等距，端點須準確標示，並用箭頭表示超出圖中範圍後仍繼續延伸。負數及分數的臨界值也一樣。繪圖請在紙上另行保存；系統自動核對輸入的不等式，步驟及繪圖仍須人手評閱。')}
 ],takeaway:liSolveLessonPair('Collect, check the divisor sign, isolate x, then show direction and endpoint inclusion. A correct typed relation does not certify the method or sketch.','整理同類項、判斷除數正負、把 x 獨立放在一邊，再表示方向及是否包括端點。輸入的條件正確，並不代表方法或繪圖已獲核實。'),
 next:liSolveLessonPair('Practise, then take a separate check. Contextual models and feasible whole-number counts follow in the next stage.','先練習，再作獨立檢視；下一階段會把限制條件用於情境及可行整數數量。')};
function recordedInequalitySolvingExamples(studied){
 if(!studied.includes('lesson:LI-L3:v1'))return [];
 // The general method is explained: new numbers do not create independent evidence.
 return ['LI05','LI06'].flatMap(id=>(id==='LI05'?['simple']:['bracket','both-sides']).flatMap(kind=>[-1,1].flatMap(sign=>['<','<=','>','>='].flatMap(relation=>[{n:'0',d:'1'},{n:'2',d:'1'},{n:'1',d:'2'}].map(boundary=>({id,exposureKey:inequalitySolvingExposureKey(id,{kind,coefficient:{n:String(sign)},relation,boundary})}))))));
}

// src/lessons/inequality-contexts.mjs

const liContextLessonPair=(en,zh)=>({en,zh});
const inequalityContextLesson={id:'LI-L4',version:1,families:['LI07','LI08'],
 title:liContextLessonPair('From a limit to a feasible decision','從限制條件作可行的決定'),
 why:liContextLessonPair('Translate a practical limit, solve exactly and choose a count that works in the original situation.','把實際限制寫成模型，準確求解，再選擇符合原情境的數量。'),
 before:liContextLessonPair('Revisit simple expressions, contextual equations and LI-L3. Distinguish an amount of money/material from a whole count. No score gate is imposed.','重溫簡單代數式、情境方程及 LI-L3；分清金額／物料量與整數數量。毋須先通過分數門檻。'),
 goals:liContextLessonPair(['Define the unknown, unit and nonnegative whole-number domain.','Model fixed and per-count amounts with a strict/inclusive limit.','Find the limiting integer exactly and check it and its neighbor.'],['定義未知數、單位及非負整數範圍。','把固定及每單位數量連同嚴格／容許相等的限制寫成模型。','準確求極限整數，並檢查它及相鄰數量。']),
 readiness:liContextLessonPair('An activity charges HK$12 plus HK$8 per item. With at most HK$60, how many whole items can you buy? What changes if spending must be less than HK$60?','某活動收固定費 HK$12，每件另收 HK$8。最多可花 HK$60，可買多少完整件數？若總支出必須少於 HK$60，答案怎樣改變？'),
 readinessAnswer:liContextLessonPair('Let n be a nonnegative whole count. 12+8n ≤ 60 gives n ≤ 6, so the maximum is 6; 6 costs 60 and 7 costs 68. With a strict limit, n < 6, so the maximum is 5; 5 costs 52 and 6 costs 60, which fails the strict condition.','設 n 為非負整數件數。12+8n ≤ 60 得 n ≤ 6，最多 6 件；6 件需 60 元，7 件需 68 元。若限制是嚴格小於，則 n < 6，最多 5 件；5 件需 52 元，6 件需 60 元，不符合嚴格限制。'),
 sections:[
 {title:liContextLessonPair('Name what is counted before choosing a sign','先說清數甚麼，再選不等號'),text:liContextLessonPair('Define n as the number of items or packs, not as dollars or cards. State that n is a nonnegative whole number. A total may be fractional even when the count is whole: a fictional item may cost HK$3/2, but buying half an indivisible item is outside the stated domain.','n 要代表件數或包數，而不是元數或卡片張數，並須說明是非負整數。即使件數是整數，總金額也可包含分數，例如虛構物品每件 HK$3/2；但題目若規定完整件數，便不能買半件。')},
 {title:liContextLessonPair('Model the stated quantity and words directly','直接對應數量與文字限制'),text:liContextLessonPair('A fixed fee plus a per-item cost gives total = fixed + rate × n. Remaining stock gives remaining = initial − use × n. “At most” uses ≤; “less than” uses <; “at least” uses ≥; “more than” uses >. In a model-selection task, translate the stated words directly before exploiting the integer domain to simplify the condition.','固定費加每件費用，總額＝固定費＋單價×n；餘下存量＝原有存量−每件用量×n。「最多」用 ≤，「少於」用 <，「至少」用 ≥，「多於」用 >。選模型時，須先直接對應文字；之後才可按整數範圍化簡條件。')},
 {title:liContextLessonPair('A real boundary is not yet a whole-count decision','實數界限還不是整數決定'),text:liContextLessonPair('For n ≤ 13/2, the greatest whole count is 6, not 7. For n ≥ 13/2, the least is 7. Nearest rounding would give the same rounded value for both and cannot decide feasibility. At an exact integer threshold, strictness matters: n < 6 permits at most 5, while n > 6 requires at least 7.','n ≤ 13/2 時，最大整數是 6，不是 7；n ≥ 13/2 時，最小整數是 7。四捨五入不能同時判斷兩個方向的可行性。若界限剛好是整數，嚴格與否尤其重要：n < 6 最多是 5；n > 6 最少是 7。')},
 {title:liContextLessonPair('Account for existing stock and nonnegativity','把原有數量及非負條件計算在內'),text:liContextLessonPair('If a classroom already has 8 cards and each pack adds 3, a target of at least 7 cards needs 0 new packs. The real inequality n ≥ −1/3 does not mean buying a negative pack. In contrast, a maximum condition n < 0 has no feasible nonnegative count; never turn an empty feasible domain into a negative item count. The first generated questions have feasible decisions.','課室已有 8 張卡，每包增加 3 張，若目標至少有 7 張，便毋須新增，答案是 0 包。實數條件 n ≥ −1/3 並不代表買負數包。相反，n < 0 在非負整數範圍內沒有可行數量，不能把無可行答案寫成負數件。本批生成題均有可行決定。')},
 {title:liContextLessonPair('Verify the chosen count and its neighbor','驗證所選數量及相鄰數量'),text:liContextLessonPair('Substitute the chosen count into the original total or remaining-stock expression. For a maximum, test one more; for a positive minimum, test one less. At a minimum of zero, −1 is excluded by the domain. With a positive fixed rate, the amount changes monotonically, so these checks support the limiting decision after the model is justified. A correct final count alone does not verify that modelling argument.','把所選數量代入原來的總額或餘量式。求最大值時，多試一個；求正的最小值時，少試一個。最小值是零時，−1 已被範圍排除。固定單價／用量為正時，數量變化有固定方向；模型獲正確解釋後，這些檢查能支持極限決定。但只答對數量，並不代表建模論證已獲核實。')}
 ],takeaway:liContextLessonPair('Define, model, solve exactly, impose the count domain, then verify the limiting choice and its neighbor in the original situation.','先定義、再建模、準確求解、套用整數範圍，最後回到原情境檢查極限數量及相鄰數量。'),
 next:liContextLessonPair('Compare the four lessons: meaning → order rules → exact solving → feasible decisions. Use a separate check to identify which step needs practice.','把四課連起來：含義 → 大小規則 → 準確求解 → 可行決定。用獨立檢視找出需要再練習的步驟。'),
 countRules:[
  {condition:'n ≤ 13/2',decision:liContextLessonPair('Maximum','最大值'),count:'6',neighbor:liContextLessonPair('7 exceeds 13/2','7 超過 13/2')},
  {condition:'n ≥ 13/2',decision:liContextLessonPair('Minimum','最小值'),count:'7',neighbor:liContextLessonPair('6 is below 13/2','6 小於 13/2')},
  {condition:'n < 6',decision:liContextLessonPair('Maximum','最大值'),count:'5',neighbor:liContextLessonPair('6 is excluded by the strict sign','嚴格不等號排除了 6')},
  {condition:'n > 6',decision:liContextLessonPair('Minimum','最小值'),count:'7',neighbor:liContextLessonPair('6 is excluded by the strict sign','嚴格不等號排除了 6')}
 ]};
function recordedInequalityContextExamples(studied){
 if(!studied.includes('lesson:LI-L4:v1'))return [];
 return ['LI07','LI08'].flatMap(id=>['budget','target','remaining'].flatMap(kind=>['<','<=','>','>='].flatMap(relation=>['integer','fraction'].flatMap(boundaryKind=>[false,true].map(zeroCount=>({id,exposureKey:inequalityContextExposureKey(id,{kind,relation,boundary:{d:boundaryKind==='integer'?'1':'2'},extreme:{count:zeroCount?'0':'2'}})}))))));
}

// src/lessons/inequalities.mjs





const liLessonPair=(en,zh)=>({en,zh});
const inequalityLessons=[
 {id:'LI-L1',version:1,families:['LI01','LI02','LI03'],title:liLessonPair('Many values, one condition','一個條件，可以有很多個數符合'),why:liLessonPair('Connect everyday comparison words, inequality signs and a whole ray of real numbers.','把日常的比較用語、不等號與數線上的一段實數連起來。'),
 before:liLessonPair('Compare directed numbers and read simple algebraic expressions. Review exact fractions if needed.','能比較有向數的大小及讀懂簡單代數式；有需要時重溫分數的準確比較。'),
 goals:liLessonPair(['Translate strict and inclusive comparisons.','Explain open and filled endpoints and unbounded rays.','Check a candidate without mistaking it for all possible values.'],['把嚴格及容許相等的比較寫成不等式。','解釋空心、實心端點及無限延伸的射線。','檢查一個數是否符合條件，並區分單一數值與所有可能的數。']),
 readiness:liLessonPair('A real number x is at least 3/2. Is 3/2 allowed? Is 7/4 allowed? Must x be an integer?','實數 x 至少是 3/2。3/2 和 7/4 是否符合條件？x 一定是整數嗎？'),
 readinessAnswer:liLessonPair('Both are allowed: 3/2 meets the boundary and 7/4 is greater. No integer restriction was given; x ≥ 3/2 includes all real values at or above the boundary.','兩者都符合：3/2 正好等於臨界值，7/4 則較大。題目沒有規定 x 是整數；x ≥ 3/2 包括所有不小於臨界值的實數。'),
 sections:[
  {title:liLessonPair('Direction and equality are two decisions','分開判斷方向與是否容許相等'),text:liLessonPair('“At least” and “not less than” mean ≥; “at most” and “not more than” mean ≤. “Greater than” and “less than” use > and <. Thus x > 3/2 excludes 3/2, while x ≥ 3/2 includes it. The boundary is the dividing value, not necessarily an answer by itself.','「至少」和「不少於」用 ≥；「至多」和「不多於」用 ≤。「大於」和「小於」則用 > 和 <。所以 x > 3/2 不包括 3/2，而 x ≥ 3/2 包括它。臨界值把符合與不符合條件的數分開，並不一定就是答案本身。')},
  {title:liLessonPair('Every point represents a real number','每一個位置都代表實數'),text:liLessonPair('On a real number line, values increase to the right. Fractions and decimals have positions between labelled ticks: 7/4 lies between 3/2 and 2. For x ≥ 3/2 there is no largest allowed value. The arrow means the ray continues without bound, beyond the visible drawing. It does not mean that only the labelled ticks are allowed.','實數在數線上由左至右愈來愈大。分數和小數也有位置，例如 7/4 在 3/2 與 2 之間。x ≥ 3/2 沒有最大的符合條件的數；箭頭表示射線在圖示範圍以外仍無限延伸，並非只限於標示的刻度。')},
  {title:liLessonPair('Read the endpoint before the arrow','先看端點，再看箭頭'),text:liLessonPair('An open circle excludes the boundary; a filled circle includes it. A ray to the left shows smaller values, while a ray to the right shows greater values. Combine both features: x ≤ −1/2 uses a filled endpoint at −1/2 and extends left. Negative boundaries follow the same rules as positive ones.','空心端點表示不包括臨界值；實心端點表示包括。向左的射線表示較小的數，向右則表示較大的數。把兩者結合：x ≤ −1/2 在 −1/2 處用實心端點，射線向左延伸。負數的臨界值也遵守同一規則。')},
  {title:liLessonPair('One successful substitution is one check','代入成功，只檢查了一個數'),text:liLessonPair('For x < −1/2, substituting x = −3/4 gives a true comparison because −3/4 is smaller. Substituting x = −1/2 fails because equality is excluded. These checks help explain membership, but one successful value does not prove that two inequalities describe all the same values. Always state the entire condition when all values are requested.','對 x < −1/2，代入 x = −3/4 後成立，因為 −3/4 較小；代入 x = −1/2 則不成立，因為不容許相等。這些檢查能說明某個數是否符合條件，但單一數值成立，並不能證明兩個不等式表示完全相同的數。題目若要求所有符合條件的數，就要寫出完整條件。')}
 ],takeaway:liLessonPair('Read direction and boundary inclusion together. A number-line ray represents every real value along it; substitution checks one value at a time.','把方向與是否包括臨界值一起讀。數線上的射線代表沿線的所有實數；代入則每次只檢查一個數。'),next:liLessonPair('Practise these representations, then explore which operations preserve or reverse their order.','練習不同表示方法，再研究哪些運算會保持或反轉大小關係。')},
 {id:'LI-L2',version:1,families:['LI04'],title:liLessonPair('What changes an inequality sign?','甚麼運算會改變不等號方向？'),why:liLessonPair('Explain order rules using translations, positive scaling and reflection before using them to solve inequalities.','先用平移、正數倍及反射理解大小關係，再把規則用於解不等式。'),
 before:liLessonPair('Read inequality signs and use directed-number arithmetic. Equation steps offer a useful comparison.','能讀懂不等號及進行有向數運算；可參照保持等式成立的步驟。'),
 goals:liLessonPair(['Justify equal addition/subtraction and positive scaling.','Explain negative scaling, swapped sides and linked comparisons.','Recognise the limitations of zero and unknown-sign factors.'],['解釋兩邊同加、同減及同乘正數的效果。','解釋負數倍、左右互換及連接大小關係。','辨認零及正負未明的乘數所帶來的限制。']),
 readiness:liLessonPair('We know −2 < 1. Multiply both numbers by −3. Which product is greater, and why does keeping < fail?','已知 −2 < 1。把兩個數同乘 −3，哪個乘積較大？為甚麼不能保留 <？'),
 readinessAnswer:liLessonPair('The products are 6 and −3, so 6 > −3. A negative scale reflects positions across zero and reverses their order.','乘積分別是 6 和 −3，因此 6 > −3。乘以負數會把位置反射到零的另一側，大小次序因而反轉。'),
 sections:[
  {title:liLessonPair('Move both positions the same distance','把兩個位置平移相同距離'),text:liLessonPair('Starting with a < b, adding 4 gives a + 4 < b + 4. Subtracting 4 also preserves order. Both positions move equally, so neither overtakes the other. The same reasoning applies to ≤, > and ≥, including fractional shifts.','由 a < b 出發，兩邊同加 4 得 a + 4 < b + 4；同減 4 也保持大小方向。兩個位置移動相同距離，不會互相超越。≤、>、≥ 及分數的平移量也遵守同一規則。')},
  {title:liLessonPair('Check the sign before multiplying or dividing','乘除之前，先看正負'),text:liLessonPair('Multiplying or dividing both sides by a known positive number preserves direction. A known negative number reverses it: from a ≤ b, dividing by −2 gives a/(−2) ≥ b/(−2). Equality remains allowed. A negative sign on one term alone is not a reason to reverse the sign; identify the operation applied to both complete sides.','兩邊同乘或同除一個已知正數，方向不變；同乘或同除已知負數，方向反轉。例如 a ≤ b 的兩邊同除 −2，得 a/(−2) ≥ b/(−2)，仍容許相等。某一項出現負號，並不是反轉不等號的理由；要看整個左右兩邊接受了甚麼運算。')},
  {title:liLessonPair('Swap the reading, or link comparisons','互換讀法，或連接大小關係'),text:liLessonPair('a < b can be read as b > a: changing the written order reverses the sign without any multiplication. If a < b and b < c, then a < c. If both premises use ≤, we can guarantee a ≤ c but cannot guarantee a < c, because all three could be equal.','a < b 也可讀成 b > a：左右互換後，不等號方向隨讀法反轉，並沒有做乘法。若 a < b 且 b < c，便有 a < c。若兩個條件都用 ≤，只能保證 a ≤ c，不能保證 a < c，因為三者可能相等。')},
  {title:liLessonPair('Zero loses information; an unknown sign needs cases','零會失去資料；正負未明要分情況'),text:liLessonPair('Multiplying by zero gives 0 = 0 and loses the original order information; it is not a reversible step. Division by zero is undefined. For a real factor k of unknown sign, k = 1 preserves order, k = −1 reverses it and k = 0 gives equality. Do not cancel or divide by an expression before establishing that it is nonzero and knowing its sign.','兩邊同乘零只得到 0 = 0，原來的大小關係資料會消失，不能逆推回去；除以零則沒有定義。對正負未明的實數乘數 k，k = 1 保留方向，k = −1 反轉方向，k = 0 則兩邊相等。在約去或除以某個式之前，必須先確定它不等於零，並知道其正負。')}
 ],takeaway:liLessonPair('Name the operation, establish the sign of the common factor or divisor, then decide the direction. Preserve whether equality is included.','先指出運算，再確定共同乘數或除數的正負，最後決定方向，並保留原來是否容許相等的條件。'),next:liLessonPair('Use a separate check to revisit these rules. Solving and contextual inequality models will follow in later lessons.','用獨立檢視重溫這些規則；解不等式及情境建模將在後續課堂加入。')}
];
const inequalityLessonExamples=l=>l.families.map((id,i)=>(id==='LI07'||id==='LI08'?generateInequalityContext:id==='LI05'||id==='LI06'?generateInequalitySolving:generateInequalityConcept)(id,l.id+':model-'+i));
function recordedInequalityConceptExamples(studied){
 return inequalityLessons.filter(l=>!['LI-L3','LI-L4'].includes(l.id)&&studied.includes('lesson:'+l.id+':v1')).flatMap(l=>{
  const boundary={n:'3',d:'2'},neg={n:'-1',d:'2'};
  const fixed=l.id==='LI-L1'?[['LI01',{relation:'ge',phrase:0,boundary}],['LI02',{relation:'ge',boundary}],['LI02',{relation:'le',boundary:neg}],...['endpoint','inside'].map(category=>['LI03',{relation:'ge',category,boundary}]),...['endpoint','inside'].map(category=>['LI03',{relation:'lt',category,boundary:neg}]),['LI01',{relation:'gt',phrase:0,boundary}]]:[['LI04',{kind:'add',relation:'lt',k:4}],['LI04',{kind:'subtract',relation:'lt',k:4}],['LI04',{kind:'multiply',relation:'lt',k:-3}],['LI04',{kind:'divide',relation:'le',k:-2}],['LI04',{kind:'swap',relation:'lt'}],...['lt','le'].map(relation=>['LI04',{kind:'chain',relation}]),...['zero-product','zero-divisor','unknown'].map(kind=>['LI04',{kind,relation:'lt'}])];
  // Definitions and general operation rules are shown too. Conservatively retain
  // their semantic variants, so renaming numbers or changing a displayed sign
  // after studying the rule does not create unsupported independent evidence.
  const general=l.id==='LI-L1'?['lt','le','gt','ge'].flatMap(relation=>[0,...(['le','ge'].includes(relation)?[1]:[])].map(phrase=>['LI01',{relation,phrase,boundary}])):['lt','le','gt','ge'].flatMap(relation=>[
   ...['add','subtract'].map(kind=>['LI04',{kind,relation,k:1}]),
   ...['multiply','divide'].flatMap(kind=>[-1,1].map(k=>['LI04',{kind,relation,k}])),
   ...['swap','chain','unknown','zero-product','zero-divisor'].map(kind=>['LI04',{kind,relation}])
  ]);
  return [...inequalityLessonExamples(l),...fixed.concat(general).map(([id,model])=>({id,exposureKey:inequalityConceptExposureKey(id,model)}))];
 });
}

inequalityLessons.push(inequalitySolvingLesson,inequalityContextLesson);
function recordedInequalityExamples(studied){return [...recordedInequalityConceptExamples(studied),...recordedInequalitySolvingExamples(studied),...recordedInequalityContextExamples(studied)];}

// src/lessons/estimation.mjs

const apPair=(en,zh)=>({en,zh});
const estimationLessons=[
 {id:'AP-L1',families:['AP01','AP02','AP03','AP04','AP09'],title:apPair('Say how precise','說清準確程度'),why:apPair('A headcount and a rounded distance can both be written as whole numbers. What does each report actually claim?','點算人數與取近似值的路程都可能寫成整數，但兩份報告分別表示甚麼？'),before:apPair('Read decimal place value; compare exact decimals.','能理解小數位值及比較準確小數。'),goals:apPair(['Distinguish exact reports from approximations.','Round to a place or decimal places.','Count significant figures and retain required zeros.'],['分辨準確值與近似值。','取至指定的位或小數位數。','辨認有效數字並保留所需零。']),readiness:apPair('Are 1.2 and 1.20 equal? Do they report the same number of decimal places?','1.2 和 1.20 數值相等嗎？它們報告的小數位數相同嗎？'),readinessAnswer:apPair('Their values are equal, but 1.2 reports one decimal place and 1.20 reports two. A precision task asks for both the value and its report format.','數值相等，但 1.2 表示一位小數，1.20 表示兩位。準確程度的題目同時要求數值及報告方式。'),sections:[
  {title:apPair('Read where the number came from','先看數值從何而來'),text:apPair('A complete tally explicitly stated to have no omissions can be exact. A unit definition such as 1 m = 100 cm is exact. A length measured and rounded to a ruler division is approximate. Integer or decimal notation alone cannot decide. Use an approximation sign when a different value replaces the original.','題設明言沒有遺漏的完整點算可以是準確值；單位定義如 1 米 = 100 厘米也是準確的。量度後按尺上刻度捨入的長度則是近似值。不能單靠整數或小數記法判斷。用不同數值代替原值時，應用近似等號。')},
  {title:apPair('Decimal places start at the point','小數位從小數點後開始數'),text:apPair('12.3450 rounded to two decimal places is 12.35: inspect the third digit once. In this nonnegative slice, halfway values round upwards. Keep required trailing zeros: 1.2 reported to two decimal places is 1.20. Round directly from the original; 1.249 to two decimal places is 1.25, while to one decimal place it is 1.2. Rounding in two stages can change the answer.','12.3450 取至兩位小數是 12.35，直接查看第三位。本組只用非負數，中點向上取。須保留末尾零，例如 1.2 以兩位小數報告為 1.20。應由原值直接捨入：1.249 取至兩位是 1.25，取至一位卻是 1.2；分兩次捨入可能改變結果。')},
  {title:apPair('Significant figures start at a nonzero digit','有效數字從非零數字開始'),text:apPair('0.004500 has four significant figures: 4, 5, 0, 0. Its leading zeros locate the value and do not count. To three significant figures it is 0.00450; to three decimal places it is 0.005. A carry can change the place: 0.99995 to two significant figures is 1.0. Separate whole-number place tasks cover nearest tens, hundreds and thousands. Scientific notation and formal measurement-error calculations are later topics.','0.004500 有四位有效數字：4、5、0、0。前面的零表示位值，不計算在內。取至三位有效數字是 0.00450，取至三位小數則是 0.005。進位會改變位值，例如 0.99995 取至兩位有效數字是 1.0。另有整數題練習取至十位、百位及千位；科學記數法及正式量度誤差計算留待之後學習。')},
  {title:apPair('Compare two reports with the plan length','比較兩個近似值與圖上的長度'),text:apPair('A plan specifies a 48.7680 m path. To two significant figures it is 49 m, a difference of 0.232 m. To three it is 48.8 m, a difference of 0.032 m. For a 48.0200 m path, 48 m and 48.0 m are equally close. The final zero shows the finer precision.','圖上的小徑長 48.7680 米。取至兩位有效數字為 49 米，相差 0.232 米。取至三位為 48.8 米，相差 0.032 米。若圖上長度為 48.0200 米，48 米和 48.0 米都相差 0.02 米，末尾的零表示後者取了較多位有效數字。')}],takeaway:apPair('A numerical value and a stated precision are different pieces of information. Read the requested place, round once, and keep meaningful zeros.','數值與所報準確程度是兩種資料。先讀清指定位數，直接捨入一次，並保留有意義的零。'),next:apPair('Next, compare nearest, upward and downward rounding.','下一課比較捨入、上捨入及下捨入。')},
 {id:'AP-L2',families:['AP05','AP06'],title:apPair('Choose the rounding direction','選對捨入方向'),why:apPair('A quick estimate can aim for a nearby value, a cautious high value or a cautious low value. These goals lead to different replacements.','快速估算可以求接近原值，也可以刻意取較高或較低值。不同目的會用不同替代數。'),before:apPair('Find neighbouring multiples and perform exact arithmetic.','能找相鄰倍數及作準確運算。'),goals:apPair(['Compare rounding off, up and down.','Keep an exact multiple unchanged.','Calculate the result of an explicitly stated estimation strategy.'],['比較捨入、上捨入及下捨入。','原數已是指定倍數時保持不變。','按明示策略求估算結果。']),readiness:apPair('To multiples of ten, what can 47 become? What about exactly 40?','若取十的倍數，47 可以變成哪些值？準確的 40 又如何？'),readinessAnswer:apPair('Nearest and up give 50; down gives 40. For exactly 40, all three give 40. Rounding up does not always increase the value strictly.','47 捨入及上捨入都是 50，下捨入是 40。原數正好是 40 時，三種方法都得 40；上捨入不一定嚴格增加數值。'),sections:[
  {title:apPair('State the allowed multiples','先說明取哪些倍數'),text:apPair('Nearest selects the closer allowed multiple, with halfway upward here. Rounding up selects the least allowed multiple not smaller than the original; rounding down selects the greatest not larger. Up/down can leave an exact multiple unchanged. Always state the place or step, rather than saying only “round it”.','捨入取較接近的指定倍數，本組中點向上；上捨入取不小於原數的最小指定倍數，下捨入取不大於原數的最大指定倍數。原數已是倍數時不變。須說明位或步長，不能只說「取近似值」。')},
  {title:apPair('Replace first, calculate second','先替代，再運算'),text:apPair('For a prescribed nearest-ten estimate of 47 + 28, replace the inputs by 50 and 30, giving 80. The exact sum is 75; it answers a different question. Likewise, 47 ÷ 28 becomes 50 ÷ 30 = 5/3 under that rule. Do not round this result again unless instructed.','按先把各原數取至最接近十位的規則，47 + 28 用 50 + 30 估為 80。準確和 75 是另一問題的答案。同一規則下，47 ÷ 28 用 50 ÷ 30 = 5/3 估算。除非題目要求，否則不要把結果再捨入。')},
  {title:apPair('Do not assume every operation preserves a direction','不能假設所有運算都保留方向'),text:apPair('Rounding each positive addend up gives a sum at least as large. For a quotient, increasing the numerator and the denominator has competing effects: the result need not be a guaranteed upper estimate. A fixed-strategy answer is automatically checkable; the claim that it is useful or cautious needs reasoning.','把每個正加數上捨入，和不會減少。但分數的分子和分母同時增大，影響互相競爭，商未必保證較大。按指定步驟所得的值可核對；它是否適用或留有餘量，仍須解釋。')}],takeaway:apPair('Name the step and direction, show the replacements, then interpret what the estimated result can support.','說清步長與方向，寫出替代數，再判斷結果能支持甚麼結論。'),next:apPair('Next, use a decision requirement to choose a whole-number answer.','下一課依決策要求選整數答案。')},
 {id:'AP-L3',families:['AP07','AP10'],title:apPair('Enough, affordable or close?','足夠、付得起，還是接近？'),why:apPair('One rounding rule cannot serve every decision. A bus with too few seats and a purchase above budget fail in different directions.','同一捨入法不能解決所有決策。座位不足與購物超支，分別是向不同方向出錯。'),before:apPair('Divide positive quantities and interpret remainders.','能作正數除法及解釋餘數。'),goals:apPair(['Decide when rounded prices are enough to settle a budget.','Choose a minimum sufficient whole count.','Choose a maximum affordable whole count.','Explain why the direction fits the exact decision constraint.'],['判斷何時用售價的近似值足以確定預算是否足夠。','選足夠的最少整數數目。','選付得起的最多整數數目。','按準確限制解釋取整方向。']),readiness:apPair('61 passengers need seats on buses of capacity 30. Is 2 the closest useful answer?','61 人要坐最多載 30 人的巴士。2 雖然較接近商，卻是有用的答案嗎？'),readinessAnswer:apPair('No. Two buses have only 60 seats, so three are needed. The requirement is enough seats, not closeness to the quotient.','不是。兩輛只有 60 個座位，須三輛才足夠。要求是座位足夠，不是最接近商。'),sections:[
  {title:apPair('Minimum sufficient: round up','最少而足夠：向上取整'),text:apPair('For 61 people and 30 seats per bus, 61/30 is between 2 and 3. Three buses suffice and two do not. If there are exactly 60 people, two suffice; do not add an unnecessary bus. The count is exact under the model even though a rounding operation is used.','61 人、每輛 30 座，61/30 介乎 2 與 3；三輛足夠，兩輛不足。若正好 60 人，兩輛已夠，毋須多加一輛。雖然用了取整運算，模型下所求的最少輛數仍是準確答案。')},
  {title:apPair('Maximum affordable: round down','最多而付得起：向下取整'),text:apPair('With HK$100 and tickets costing exactly HK$24, four cost 96 while five cost 120. Four is the maximum affordable count. A budget smaller than one ticket can give zero. Verify both the chosen count and the next one.','預算 HK$100、每票準確售 HK$24，四張共 96，五張共 120，所以最多四張。預算不足一張時答案可以是零。應檢查所選張數及再多一張的費用。')},
  {title:apPair('Exact constraints and uncertain data differ','準確限制與不確定資料不同'),text:apPair('These tasks give exact passenger counts, capacities, prices and budgets. A real event with uncertain attendance needs assumptions and perhaps an allowance. Do not call a provisional upper planning figure a guaranteed attendance bound. The optional next lesson asks you to design and review such estimates.','本組題目的人數、容量、價錢及預算均為準確資料。真實活動若人數未確定，則須列假設，並可能預留餘量。不能把暫定較高計劃數當成出席人數的保證上界。選修下一課會讓你自行設計及檢視這類估算。')}],takeaway:apPair('The direction comes from the decision: enough seats, affordable tickets or a nearby report. Verify the count against the actual requirement.','取整方向取決於決策：座位足夠、張數付得起，或報告接近原值。最後按實際要求檢查答案。'),next:apPair('The core path is complete. Try the core check, or open the optional investigation.','核心路徑至此完成。可做核心題的檢查，或開啟選修探究。')},
 {id:'AP-L4',families:['AP08'],optional:true,title:apPair('Design an estimate (optional)','設計估算（選修增潤）'),why:apPair('When data are uncertain, a useful estimate includes assumptions and a purpose. Several well-justified answers may work.','資料不確定時，有用的估算須交代假設及用途；多個有理由的答案都可能適用。'),before:apPair('Compare rounding strategies and explain a decision.','能比較捨入策略並解釋決策。'),goals:apPair(['Choose a strategy and precision for a stated purpose.','Give a plausible alternative or range.','Judge reasonableness and explain limitations; all responses are manually reviewed.'],['按用途選策略及準確程度。','給合理的另一估算或範圍。','判斷合理性及說明限制；全題由人工評閱。']),readiness:apPair('For drink supplies, should a central attendance estimate always be your order quantity?','準備飲品時，中央出席人數估計一定應等於訂購量嗎？'),readinessAnswer:apPair('Not necessarily. Too few supplies and wasted surplus have different consequences. State a justified allowance and what information you would confirm.','未必。供應不足與剩餘浪費的後果不同。應交代有理由的餘量，以及還須確認甚麼資料。'),sections:[
  {title:apPair('Start with the decision','從決策需要出發'),text:apPair('For 20 classes with roughly 27–33 learners each, a central estimate might use 30 per class: about 600 learners. A provisional higher planning figure is 660. Choosing between them depends on the consequences and whether the class estimates are reliable. This is JS-3-4 optional enrichment, not a requirement to unlock the core path.','20 班、每班約 27–33 人，可暫按每班 30 人估約 600 人，較高的暫定計劃數為 660。選哪個取決於後果及班級估計是否可靠。本課屬 JS-3-4 選修增潤，不影響核心課程的存取。')},
  {title:apPair('Check an alternative','比較另一種估法'),text:apPair('Try a different reasonable rounding choice, a rough model range or a small sample. Compare how much the decision changes. A crowd estimate can be reasonable without being an exact tally. Fractions in an intermediate model may help arithmetic; the final report should use a precision appropriate to the uncertainty.','可比較另一合理捨入法、粗略模型範圍或少量抽樣，看看決策改變多少。人群估計可以合理，卻不是準確點算。中途模型可用分數方便運算，但最後報告須配合不確定程度。')},
  {title:apPair('Review the whole argument','檢視整個論證'),text:apPair('A reviewer considers purpose, assumptions, a valid method, a useful estimate, a reasonableness check and limitations. The worked example is one possible response. No numeric tolerance or automatic score can certify an open strategy. Recording or self-reviewing an answer does not make it independently verified.','評閱者會看用途、假設、方法是否有效、估計是否有用、合理性檢查及限制。示例只是其中一種作答，不能用數值容差或自動分數核實開放策略。記錄或自行檢視答案不代表已獲獨立驗證。')}],takeaway:apPair('A useful estimate states its purpose, assumptions, method, precision and limits. Defend a decision, not just a number.','有用的估算須交代用途、假設、方法、準確程度及限制；要解釋決策，而不只給數字。'),next:apPair('Return to the core path or save your investigation for manual discussion. The next curriculum scope will be planned separately.','可返回核心路徑，或保留探究作人工討論。下一個課程主題會另作範圍規劃。')}
];
const estimationLessonExamples=l=>l.families.map((id,i)=>generateEstimation(id,l.id+':model-'+i));
const apFixed={
 'AP-L1':[['AP09',{kind:'plan-length',n:487680,scale:4,figures:3}],['AP09',{kind:'plan-length',n:480200,scale:4,figures:3}],...['count','defined','measured','rounded'].map(report=>['AP01',{kind:'report',report,n:30}]),['AP02',{kind:'decimal-places',n:123450,scale:4,dp:2}],['AP02',{kind:'decimal-places',n:12000,scale:4,dp:2}],['AP03',{kind:'significant',n:45000,scale:7,figures:3}],['AP03',{kind:'significant',n:99995,scale:5,figures:2}]],
 'AP-L2':[...['nearest','up','down'].flatMap(mode=>[47,40].map(n=>['AP05',{kind:'strategy',n,step:10,mode}])),...['add','divide'].map(op=>['AP06',{kind:'prescribed',a:47,b:28,op}])],
 'AP-L3':[...[27,29,30].map(budget=>['AP10',{kind:'shopping',prices:[1240,1630],budget}]),['AP07',{kind:'context',mode:'capacity',people:61,capacity:30}],['AP07',{kind:'context',mode:'capacity',people:60,capacity:30}],['AP07',{kind:'context',mode:'budget',budget:100,price:24}]],
 'AP-L4':['supplies','crowd','travel'].map(scenario=>['AP08',{kind:'investigation',scenario,n:20}])
};
function recordedEstimationExamples(studied){return estimationLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(l=>[...estimationLessonExamples(l),...apFixed[l.id].map(([id,model])=>({id,exposureKey:estimationExposureKey(id,model)}))]);}

// src/lessons/ratios.mjs

const rpPair=(en,zh)=>({en,zh});
const ratioLessons=[
 {id:'RP-L1',families:['RP01','RP02','RP09'],title:rpPair('Compare like with like','統一單位，依序比較'),why:rpPair('A recipe gives a ratio, but your containers use different units. What must match before you can compare or share?','食譜列出一個比，容器卻用不同單位。比較或分配前，要先統一甚麼？'),before:rpPair('Convert kg and g; simplify fractions; add ratio parts.','能換算公斤與克、約分，並計算總份數。'),goals:rpPair(['Keep quantity order and common units.','Distinguish an equivalent ratio from its simplest form.','Share a total and combine two ratios using a common term.'],['依照量的次序，統一單位。','分清等值比與最簡比。','按比分配總量，並利用共同比項合併兩個比。']),readiness:rpPair('A is 1/2 kg and B is 750 g. Is A:B equal to 1:1500?','A 是 1/2 公斤，B 是 750 克。A:B 是 1:1500 嗎？'),readinessAnswer:rpPair('No. Convert A to 500 g: 500:750 = 2:3. The two terms must use the same unit.','不是。A 是 500 克，所以 500:750 = 2:3。兩項須使用相同單位。'),sections:[
  {title:rpPair('Order carries meaning','次序有意義'),text:rpPair('A:B compares A with B. Reversing the order gives B:A. The notation 2:7 means the quantities share a common scale factor, not necessarily that they equal 2 and 7. A mathematical two-term ratio corresponds to a fraction with a nonzero second term; a football score such as 1:0 uses the colon differently. These practice quantities are positive.','A:B 是 A 與 B 的比較；倒轉次序就是 B:A。2:7 表示兩個量有共同倍數，未必分別等於 2 和 7。數學上的兩項比可用分母非零的分數表示；足球比數 1:0 的冒號另有意思。本組練習使用正數量。')},
  {title:rpPair('Scale every term together','每一項同乘或同除'),text:rpPair('500:750, 4:6 and 2:3 are equivalent ratios. Only 2:3 is in simplest whole-number form. Multiplying or dividing all terms by the same nonzero number preserves the comparison. Changing just one term does not. Write common units first to avoid comparing a kg number with a g number.','500:750、4:6 和 2:3 是等值的比，只有 2:3 是最簡整數比。所有項同乘或同除以同一非零數，才保持原有比較。只改一項便不同。先寫成相同單位，避免直接比較公斤與克的數值。')},
  {title:rpPair('Give B the same number of parts','把 B 化為相同份數'),text:rpPair('Three bags contain counters. A:B = 2:3 and B:C = 4:5. The two B terms name the same bag. Multiply 2:3 by 4 to get 8:12, and 4:5 by 3 to get 12:15. Now A:B:C = 8:12:15. Reading 2:3:5 would give the wrong B:C ratio.','三袋籌碼的數目之比為 A:B = 2:3 和 B:C = 4:5。兩個 B 都指同一袋。把 2:3 的兩項同乘 4 得 8:12，再把 4:5 的兩項同乘 3 得 12:15。因此 A:B:C = 8:12:15。若直接寫成 2:3:5，後兩項的比就不符合 B:C。')},
  {title:rpPair('The whole includes every part','整體包含所有份數'),text:rpPair('Share 90 litres in A:B:C = 2:3:4. The total is 9 parts, so each part is 10 litres and B receives 30 litres. Dividing by 2+4 would omit B from the total. Fractional litres can be valid; the sum of the allocated amounts must reconstruct the original total.','把 90 公升按 A:B:C = 2:3:4 分配。共 9 份，每份 10 公升，B 得 30 公升。只用 2+4 作分母會漏掉 B。份額可以是分數公升，但相加後必須等於原有總量。')}],takeaway:rpPair('Name the quantities in order, unify the units, then scale every part together. A ratio compares parts; a share also needs the whole.','先依序列出各量，統一單位，再把所有比項一同縮放。比用來比較各部分；分配還須知道整體。'),next:rpPair('Next, compare an amount per one unit of another quantity.','下一課學習一個量相對另一個量每一單位的多少。')},
 {id:'RP-L2',families:['RP03','RP04'],title:rpPair('Read the “per”','讀懂「每一單位」'),why:rpPair('A small pack may look cheaper. A faster part of a journey may be short. Unit rates reveal what a fair comparison needs.','小包裝總價可能較低；較快的一段路程也可能很短。公平比較需要甚麼基準？'),before:rpPair('Divide exact quantities; convert g/kg and minutes/hours.','能準確相除，並換算克／公斤、分鐘／小時。'),goals:rpPair(['Calculate price per kg.','Convert km/h and m/s in both directions.','Calculate average speed from total distance and time.'],['計算每公斤單價。','雙向換算公里／小時與米／秒。','以總路程及總時間求平均速率。']),readiness:rpPair('A 250 g pack costs HK$18. Is its unit price HK$18 per kg?','250 克的一包貨品售 HK$18，是否每公斤 HK$18？'),readinessAnswer:rpPair('No. 250 g is 1/4 kg; HK$18 divided by 1/4 kg is HK$72/kg.','不是。250 克是 1/4 公斤，18 ÷ (1/4) = 72，單價為每公斤 HK$72。'),sections:[
  {title:rpPair('Keep both units','保留分子和分母單位'),text:rpPair('A rate compares quantities per one unit of the denominator quantity: price per kg, distance per hour or words per minute. Convert the denominator before dividing. A rate has units; it is different from a same-unit ratio in which the units cancel. Compare like rates, not just the displayed totals.','率表示分母量每一單位所對應的分子量，例如每公斤價錢、每小時路程或每分鐘字數。先換算分母量的單位再相除。率帶有單位；同單位的比則可把單位約去。比較時應看相同單位的率，而非只看總數。')},
  {title:rpPair('Convert distance and time','路程和時間都要換算'),text:rpPair('72 km/h means 72000 m in 3600 s, which is 20 m/s. Conversely, 20 m/s × 3600/1000 = 72 km/h. Multiplying by 1000 alone changes distance units but leaves the hour unchanged. Derive the conversion from 1 km = 1000 m and 1 h = 3600 s.','72 公里／小時是 3600 秒行 72000 米，即 20 米／秒。反過來，20 米／秒 × 3600/1000 = 72 公里／小時。只乘 1000 只換了路程，時間仍是小時。應由 1 公里 = 1000 米、1 小時 = 3600 秒推算。')},
  {title:rpPair('Average speed weights the time','平均速率要考慮時間'),text:rpPair('Travel at 60 km/h for 30 min, then 30 km/h for 60 min. Distances are 30 km and 30 km; total time is 1.5 h. Average speed = 60/1.5 = 40 km/h. The arithmetic mean 45 km/h ignores the longer slower stage. For two different speeds, the arithmetic mean works when the travel times are equal. At a single constant speed, the average is that speed for any duration.','先以 60 公里／小時行 30 分鐘，再以 30 公里／小時行 60 分鐘。兩段各行 30 公里，總時間 1.5 小時，所以平均速率 = 60/1.5 = 40 公里／小時。直接取平均得 45，忽略了較慢的一段所用時間較長。若兩段速率不同，只有行駛時間相等才可直接取算術平均。若速率相同，全程平均速率自然也是該速率。')}],takeaway:rpPair('A rate needs a numerator, a denominator and units. For an entire journey, add distances and times before dividing.','率須清楚列出分子量、分母量及單位。求全程平均速率時，先分別把路程和時間相加，再相除。'),next:rpPair('Next, decide whether changes follow the same ratio or a reciprocal ratio.','下一課分辨相同倍數與倒數倍數的變化。')},
 {id:'RP-L3',families:['RP05','RP06','RP07','RP10'],title:rpPair('Choose the proportional model','先判斷比例關係'),why:rpPair('More workers may shorten a job, but “more means less” is not a mathematical model. State what stays fixed.','工人增加，時間可能縮短；但「一增一減」還不是數學模型。甚麼保持不變？'),before:rpPair('Compare ratios and use the unitary method.','能比較比值及使用歸一法。'),goals:rpPair(['Use equal ratios to find a missing amount from a difference.','Use reciprocal ratios for inverse proportion.','Reject increasing/decreasing trends as sufficient proof.'],['用等比及已知差量求未知量。','用倒數比處理反比例。','理解同增或一增一減不足以證明比例關係。']),readiness:rpPair('A fixed fee is added to every purchase. If twice as much is bought, must the total cost double?','每次購買都加固定費，買雙倍數量時總價一定加倍嗎？'),readinessAnswer:rpPair('No. A fixed fee breaks the same-ratio relationship. A charge of 10 plus 3 per unit gives 13 for one unit and 16 for two.','不一定。固定費會破壞同倍數關係。固定費 10、每單位 3 時，一單位收 13，兩單位收 16。'),sections:[
  {title:rpPair('Direct: the same factor','正比例：相同倍數'),text:rpPair('With a fixed unit price and no extra fee, cost follows the mass ratio. If 3 kg costs 24, then 5 kg costs 24 × 5/3 = 40. The proportional premise is supplied; a few matching purchases alone would not prove that every possible purchase follows the same rule.','單價固定且沒有額外收費時，總價按質量的相同倍數改變。3 公斤售 24，5 公斤便售 24 × 5/3 = 40。這裡正比例是題設條件；幾次購買的數據吻合，不能單獨證明所有購買量都依同一規則。')},
  {title:rpPair('Use the change to find one unknown','用差量求一個未知量'),text:rpPair('At a steady rate a printer produces 14 more pages in 5 minutes than in 3 minutes. The extra 2 minutes account for 14 pages, so the printer produces 7 pages per minute. It prints 21 pages in 3 minutes and 35 in 5. If x is the first count, the same rate gives x/3 = (x + 14)/5. Two solid blocks of the same uniform material can be compared similarly using mass per unit volume.','打印機以固定速率列印，5 分鐘比 3 分鐘多印 14 頁。多出的 2 分鐘印了 14 頁，所以每分鐘印 7 頁。3 分鐘印 21 頁，5 分鐘印 35 頁。設前者為 x 頁，則 x/3 = (x + 14)/5。同一均勻材料的兩塊實心物塊，也可用每單位體積的質量作類似比較。')},
  {title:rpPair('Inverse: the reciprocal factor','反比例：倒數倍數'),text:rpPair('For a fixed job with identical constant productivity and no interference, 4 workers taking 6 hours means 8 workers take 3 hours. The worker count doubles and the time halves; both cases require 24 worker-hours. The same idea links speed and time for a fixed distance. Real jobs need not satisfy these assumptions.','固定工作若每人生產力相同且固定、互不干擾，4 人需 6 小時，8 人便需 3 小時。人數加倍，時間減半，兩種情況都是 24 人時。固定路程的速率與時間也有相同關係。真實工作未必符合這些假設。')},
  {title:rpPair('A trend is not a proportion','有趨勢，未必有比例'),text:rpPair('Square side lengths 1, 2, 4 give areas 1, 4, 16: both grow, but the area does not follow the same ratio. Removing 1, 2, 4 litres from 10 leaves 9, 8, 6: the output falls, but it does not follow the reciprocal ratio. For classification, use the stated rule and a contrasting pair. This junior topic uses ratios and tables; formal variation notation and proportion graphs belong to later study.','正方形邊長為 1、2、4 時，面積為 1、4、16；兩者同增，卻不是相同倍數。從 10 公升取走 1、2、4 公升後，剩 9、8、6；剩餘量遞減，卻不是倒數倍數。判斷時應用題設規則及對比例子。本初中主題以比及表格處理；正式變分記法及比例關係的圖像留待較後學習。')}],takeaway:rpPair('Direct proportion uses the same ratio; inverse proportion uses its reciprocal. Name the fixed condition and test the relationship.','正比例用相同的比，反比例用倒數比。先說清固定條件，再檢查關係。'),next:rpPair('Next, apply a stated length ratio to a scale plan.','下一課把已知長度比用於比例尺平面圖。')},
 {id:'RP-L4',families:['RP08','RP11'],title:rpPair('Move between plan and reality','從圖上長度到實際長度'),why:rpPair('A plan may be enlarged on a screen. Its labelled scale still describes a mathematical relationship; the screen size cannot replace the given lengths.','平面圖在螢幕上可能被放大；比例尺描述的是數學關係，不能用螢幕大小代替題設長度。'),before:rpPair('Read ordered ratios; convert centimetres and metres.','能依序理解比，並換算厘米與米。'),goals:rpPair(['Derive a 1:n scale from a known pair of lengths.','Find an actual length or recover a plan length.','Use labels rather than measuring a schematic drawing.'],['把一對已知長度換成共同單位，再求 1:n 的比例尺。','求實際長度或反求圖上長度。','使用標示數值，不量度示意圖。']),readiness:rpPair('A plan uses scale 1:200. What does 3 cm on the plan represent?','平面圖比例尺是 1:200，圖上 3 厘米代表多少實際長度？'),readinessAnswer:rpPair('3 × 200 = 600 cm = 6 m in reality. The factor compares the same length units.','實際為 3 × 200 = 600 厘米，即 6 米。倍數比較的是同單位長度。'),sections:[
  {title:rpPair('Read both sides of the scale','讀清比例尺兩邊'),text:rpPair('Scale 1:200 means 1 cm on the plan represents 200 cm in reality, or 1 mm represents 200 mm. The units must match on both sides. It does not mean 1 cm represents 200 m. This is a length comparison; area and similar-figure applications are separate topics.','1:200 表示圖上 1 厘米代表實際 200 厘米，也可說圖上 1 毫米代表實際 200 毫米。兩邊單位須相同，不是圖上 1 厘米代表實際 200 米。這裡比較長度；面積及相似圖形的應用屬另外的主題。')},
  {title:rpPair('Multiply outward, divide back','向實際乘，回圖上除'),text:rpPair('At 1:200, a labelled 3 cm line represents 600 cm = 6 m. Conversely, a real 6 m length is 600 cm, so it becomes 600/200 = 3 cm on the plan. Write the conversion step before applying the scale when the given actual length is in metres.','比例尺 1:200 下，標示 3 厘米代表 600 厘米，即 6 米。反過來，實際 6 米是 600 厘米，所以圖上為 600/200 = 3 厘米。若實際長度以米給出，應先寫出單位換算，再用比例尺。')},
  {title:rpPair('Use the given dimensions','用題設尺寸作答'),text:rpPair('The plan diagram provides a labelled length or a question mark and a scale. It is schematic and may resize on mobile or paper. Calculate from the stated information; do not measure the screen or printed drawing. Check the recovered length by multiplying back and restoring the requested units.','圖中標出長度或問號及比例尺。它是示意圖，在手機或紙上可能改變大小。應按題設資料計算，不量度螢幕或紙上圖形。把答案乘回去，並還原所需單位，可檢查結果。')}],takeaway:rpPair('A scale is an ordered ratio of lengths in common units. Keep the direction and unit conversion visible.','比例尺是同單位長度的有序比；運算方向及單位換算都要寫清楚。'),next:rpPair('Try all eleven question sets together or make a worksheet. The next S1 unit is Algebraic expressions.','可綜合練習全部十一類題目或製作練習紙。下一個中一單元是代數式。')}
];
const ratioLessonExamples=l=>l.families.map((id,i)=>generateRatio(id,l.id+':model-'+i));
const rpFixed={
 'RP-L1':[['RP09',{kind:'linked-ratios',left:[2,3],right:[4,5]}],['RP01',{kind:'common-unit-ratio',gramsA:500,gramsB:750}],['RP02',{kind:'sharing',parts:[2,3,4],total:90,target:1}]],
 'RP-L2':[['RP03',{kind:'unit-rate',mode:'price',grams:250,price:18}],['RP03',{kind:'unit-rate',mode:'kmh-to-ms',speed:72}],['RP03',{kind:'unit-rate',mode:'ms-to-kmh',speed:20}],['RP04',{kind:'average-speed',v1:60,v2:30,t1:30,t2:60}]],
 'RP-L3':[...['small','large'].map(target=>['RP10',{kind:'proportion-gap',context:'printer',small:3,large:5,extra:14,target}]),['RP05',{kind:'direct',mass1:3,cost1:24,mass2:5}],['RP06',{kind:'inverse',workers1:4,hours1:6,workers2:8}],...['direct','inverse','offset','square','decrease'].map(rule=>['RP07',{kind:'classification',rule,k:3,c:10}])],
 'RP-L4':[...['ground','plan'].map(mode=>['RP11',{kind:'plan-key',referenceCm:4,referenceMetres:20,mode,given:mode==='ground'?2.5:12.5}]),['RP08',{kind:'scale',scale:200,planTenths:30,mode:'actual'}],['RP08',{kind:'scale',scale:200,planTenths:30,mode:'plan'}]]
};
function recordedRatioExamples(studied){return ratioLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(l=>[...ratioLessonExamples(l),...rpFixed[l.id].map(([id,model])=>({id,exposureKey:ratioExposureKey(id,model)}))]);}

// src/lessons/percentages.mjs

const pcPair=(en,zh)=>({en,zh});
const percentageLessons=[
 {id:'PC-L1',families:['PC01','PC02','PC03','PC09'],title:pcPair('Start with the original','先找原值'),why:pcPair('A shop price rises and then falls by the same percentage. Will you pay the original price? The reference quantity decides.','售價先增加、再減少相同百分率，會回到原價嗎？關鍵在於基準量。'),before:pcPair('Convert percentages to fractions or decimals; calculate exact fractions.','能把百分數化成分數或小數，並作準確運算。'),goals:pcPair(['Identify the original quantity as 100%.','Calculate signed percentage change and a new value.','Recover an original value by dividing by a nonzero multiplier.'],['把原值視為 100%。','計算有正負號的百分變化及新值。','除以非零倍數求原值。']),readiness:pcPair('A quantity changes from 100 to 120. Is the reverse change also 20%?','一個量由 100 變成 120，反過來也是改變 20% 嗎？'),readinessAnswer:pcPair('Forward: 20/100 × 100 = +20%. Reverse: -20/120 × 100 = -50/3%. The size of the difference is the same; the base changes.','正向為 20/100 × 100 = +20%；反向為 −20/120 × 100 = −50/3%。改變量的大小相同，但基準量不同。'),sections:[
  {title:pcPair('Name the base and the sign','說清基準及正負號'),text:pcPair('Percentage change is also called percentage of change. Percentage change = (new - original)/original × 100%. The original must be nonzero; this slice uses positive originals. Increases are positive, decreases negative, and no change is 0%. A rise from 80 to 100 is 25%, although the difference is only 20 units. A percentage change and a change in percentage points answer different questions.','百分變化亦稱百分改變、百分增減或改變的百分數。百分變化 =（新值 − 原值）÷ 原值 × 100%。原值不能為零；這組題目使用正原值。增加用正數，減少用負數，不變為 0%。80 增至 100 是增加 25%，雖然只多了 20 單位。百分變化與百分點的改變是不同的問題。')},
  {title:pcPair('Use one multiplier','用一個倍數表示變化'),text:pcPair('A 20% increase leaves 120% of the original: multiply by 1.2. A 20% decrease leaves 80%: multiply by 0.8. Thus 200 becomes 240 or 160. Growth and depreciation use the same relationship. A 100% decrease gives zero; a 125% increase multiplies by 2.25.','增加 20% 後是原值的 120%，乘 1.2；減少 20% 後是原值的 80%，乘 0.8。因此 200 分別變成 240 或 160。增長和折舊都用同一關係。減少 100% 得零；增加 125% 則乘 2.25。')},
  {title:pcPair('Reverse by dividing','倒過來要用除法'),text:pcPair('After a 20% discount a price is 160. The original satisfies original × 0.8 = 160, so original = 160/0.8 = 200. Adding 20% to 160 gives 192 and does not undo the discount. Recovery questions require a nonzero multiplier: after a 100% decrease, many originals lead to zero. Keep exact fractions when a decimal repeats.','減價 20% 後是 160。原值 × 0.8 = 160，所以原值 = 160/0.8 = 200。向 160 加 20% 得 192，不能還原。求唯一原值須有非零倍數；減少 100% 後，很多原值都會變成零。小數循環時保留準確分數。')}],takeaway:pcPair('Name the original, encode the signed change as a multiplier, then multiply forward or divide backward. Check by substitution.','先找原值，再把有正負號的變化化成倍數；向前用乘法，還原用除法，最後代入檢查。'),next:pcPair('Use the same relationship with cost, marked price and selling price.','下一課把同一關係用於成本、標價及售價。')},
 {id:'PC-L2',families:['PC04','PC05','PC10'],title:pcPair('Track a changing base','追蹤改變中的基準'),why:pcPair('Two promotional percentages can describe different steps. Follow the money through each step before comparing offers.','兩個優惠百分率可能屬於不同步驟；先逐步追蹤金額，再比較優惠。'),before:pcPair('Find new and original values using multipliers.','能用倍數求新值及原值。'),goals:pcPair(['Distinguish cost, marked price and selling price.','Use cost as the profit/loss reference.','Combine successive changes by multiplying factors.'],['分清成本、標價和售價。','以成本為盈虧百分率的基準。','把連續增減的倍數相乘。']),readiness:pcPair('An item costs 200, is marked up by 25%, then discounted by 20%. Is it sold at a profit?','貨品成本 200，先加價 25%，再減價 20%，售出時有盈利嗎？'),readinessAnswer:pcPair('Marked price = 200 × 1.25 = 250; selling price = 250 × 0.8 = 200. There is neither profit nor loss. Subtracting 20 from 25 would give the wrong result.','標價 = 200 × 1.25 = 250；售價 = 250 × 0.8 = 200，沒有盈利或虧損。不能直接用 25 減 20。'),sections:[
  {title:pcPair('Three names, three roles','三個名稱，各有作用'),text:pcPair('Cost is what the seller pays; marked price is the displayed price; selling price is what the customer actually pays. A discount applies to marked price. In Hong Kong usage, 八折 means paying 80% of marked price: 20% off. 八五折 means paying 85%: 15% off. Read the amount paid and the amount removed separately.','成本是賣方付出的金額，標價是展示的價格，售價是顧客實付的金額。折扣以標價計算。八折表示付標價的 80%，即減價 20%；八五折表示付 85%，即減價 15%。要分清付出多少及減去多少。')},
  {title:pcPair('Profit and loss return to cost','盈虧回到成本比較'),text:pcPair('Signed profit/loss percentage = (selling - cost)/cost × 100%. A sale at 180 when cost is 200 has a 10% loss, recorded here as -10. Dividing by 180 instead would describe a different ratio. A discount can reduce a markup without necessarily creating a loss.','有正負號的盈虧百分率 =（售價 − 成本）÷ 成本 × 100%。成本 200、售價 180 是虧損 10%，本題用 −10 記錄。除以 180 是另一個比率。打折會減少加價所得，但未必導致虧損。')},
  {title:pcPair('A second change has a new base','第二次有新基準'),text:pcPair('From 200, a 20% rise gives 240; a subsequent 20% fall gives 192. The combined multiplier is 1.2 × 0.8 = 0.96, so the overall change is -4%. Opposite rates do not generally cancel. For growth or depreciation over several periods, apply each stated multiplier to the previous value.','200 增加 20% 成 240，再減少 20% 成 192。合併倍數為 1.2 × 0.8 = 0.96，整體減少 4%。相反的百分率一般不會抵銷。多期增長或折舊都應把每個題設倍數乘以上一期的值。')}],takeaway:pcPair('Write a labelled chain of values. Multiply successive factors; compare the final result with the initial reference quantity.','寫出有名稱的數值鏈，把各步倍數相乘，再以最初的基準量比較結果。'),next:pcPair('Next, compare repeated interest with changes in separate components.','下一課比較重複計息與不同成分的改變。')},
 {id:'PC-L3',families:['PC06','PC07','PC11'],title:pcPair('Repeat or combine?','重複變化，還是合併成分？'),why:pcPair('A yearly return and two departments growing separately need different models. Decide what changes over time and what is added.','每年計息與兩個部門各自增長，需要不同模型；先分清隨時間變化及相加的量。'),before:pcPair('Multiply percentage factors; add exact quantities.','能相乘百分率倍數及相加準確數量。'),goals:pcPair(['Distinguish principal, interest, rate, term and amount.','Compare simple interest with annual compounding.','Combine component changes using original sizes.','Trace repeated growth or depreciation forwards and backwards.'],['分清本金、利息、利率、年期及本利和。','比較單利息及每年複利。','按原成分大小合併變化。','順推或逆推多期增長與折舊。']),readiness:pcPair('HK$1000 earns 10% per year for two years. Does every model give the same interest?','HK$1000 按年利率 10% 存兩年，所有計息方法都得相同利息嗎？'),readinessAnswer:pcPair('Simple interest: 100 each year, interest 200, amount 1200. Annual compound interest: balances 1100 then 1210, interest 210.','單利息每年 100，利息共 200，本利和 1200；年複利結餘先是 1100，再是 1210，利息共 210。'),sections:[
  {title:pcPair('Keep principal and interest separate','分清本金及利息'),text:pcPair('Principal is the initial deposit. The annual rate describes one year and the term states how many years. Amount means principal plus interest. With simple interest, each year uses the original principal: interest = principal × annual rate × years. These hypothetical exercises have no fees or additional payments.','本金是最初存款；年利率描述一年的利息比率，年期表示多少年。本利和是本金加利息。單利息每年以原本金計算：利息 = 本金 × 年利率 × 年數。這些假設題目沒有費用或額外款項。')},
  {title:pcPair('Compounding changes the balance','複利改變計息基準'),text:pcPair('Annual compounding adds each year’s interest to the balance before the next year. Multiply by the same factor once per year. For 1000 at 10% over two years, 1000 × 1.1 × 1.1 = 1210. Subtract 1000 only if interest alone is requested. An exact fraction is acceptable; do not round intermediate balances.','每年複利先把利息加入結餘，再用於下一年計息；每年乘一次相同倍數。1000 按 10% 存兩年為 1000 × 1.1 × 1.1 = 1210。只求利息時才減去 1000。可用準確分數，不把中途結餘取近似值。')},
  {title:pcPair('Work backwards through depreciation','逆推折舊前的價值'),text:pcPair('A camera loses 20% of its value each year. After two years it is worth HK$640. One year earlier it was worth 640 ÷ 0.8 = HK$800. At purchase it was worth 800 ÷ 0.8 = HK$1,000. Check the two falls from 1,000 to 800 and then to 640.','相機每年按年初價值折舊 20%，兩年後價值為 640 港元。一年前價值為 640 ÷ 0.8 = 800 港元，購入時為 800 ÷ 0.8 = 1,000 港元。順推核對，價值由 1,000 降至 800，再降至 640 港元。')},
  {title:pcPair('Components are weighted by size','成分須按大小計算'),text:pcPair('A has 100 units and grows 20%; B has 300 and stays unchanged. The total goes from 400 to 420, a 5% rise. Averaging 20% and 0% gives 10%, which ignores the unequal original sizes. Change each component separately, add the new amounts and compare with the original total.','A 有 100 單位並增加 20%；B 有 300 單位且不變。總量由 400 變成 420，增加 5%。直接平均 20% 和 0% 得 10%，忽略了原成分大小不同。應分別計算新成分、相加，再與總原值比較。')}],takeaway:pcPair('Time steps multiply balances. Separate components add amounts. Identify the structure before selecting a formula.','時間上的變化逐次乘倍數；不同成分則把數量相加。先分辨結構，再選計法。'),next:pcPair('Finally, apply percentages to a complete supplied tax schedule.','最後用完整的題設稅表練習百分法。')},
 {id:'PC-L4',families:['PC08'],title:pcPair('Read a schedule before calculating','先讀規則，再計算'),why:pcPair('A tiered charge applies different rates to different portions. Reading the rule is part of the mathematics.','分階收費對不同部分用不同率；理解規則也是數學的一部分。'),before:pcPair('Subtract allowances, split amounts and find a percentage of each part.','能扣除免稅額、分開金額並計各部分的百分數。'),goals:pcPair(['Use only the supplied fictional tax rules.','Keep taxable income nonnegative.','Apply each rate to its own band and explain the total.'],['只用題目提供的虛構稅制。','應課稅收入最低為零。','按各稅階計算並解釋總額。']),readiness:pcPair('Does entering a higher band mean all income uses the higher rate?','進入較高稅階後，所有收入都按較高率計算嗎？'),readinessAnswer:pcPair('Not in the marginal schedule used here. Each rate applies only to its own stated portion.','本課的分階制度不是這樣；每個稅率只適用於所列部分。'),sections:[
  {title:pcPair('Use the stated model','依照題設模型'),text:pcPair('These exercises use a fictional classroom salaries-tax schedule dated 22 November 2026. It is not current Hong Kong tax law. Allowance is 100000; taxable income is max(0, income - allowance). The first 50000 of taxable income uses 2%; the remainder uses 6%. No other rules apply.','本課使用日期為 2026 年 11 月 22 日的虛構課堂薪俸稅表，並非現行香港稅法。免稅額 100000；應課稅收入為 max(0, 收入 − 免稅額)。首 50000 應課稅收入按 2%，餘額按 6%，沒有其他規則。')},
  {title:pcPair('Split, then add','先分階，再相加'),text:pcPair('For income 175000, taxable income is 75000. Tax = 50000 × 0.02 + 25000 × 0.06 = 2500. Applying 6% to all 75000 would overstate tax. Income 80000 gives taxable income zero and tax zero; the allowance does not create negative tax.','收入 175000 的應課稅收入是 75000。稅款 = 50000 × 0.02 + 25000 × 0.06 = 2500。把全部 75000 都乘 6% 會多算。收入 80000 時應課稅收入及稅款均為零；免稅額不會產生負稅款。')},
  {title:pcPair('Explain what each percentage measures','解釋每個百分率的意思'),text:pcPair('A band rate measures tax on that portion, while an average tax percentage would divide total tax by a stated whole such as annual income. These questions request the tax amount only. Show the allowance, each band amount and its tax before adding. Reverse salary-from-tax problems are outside this bounded slice.','稅階率描述某部分的稅款；平均稅率則須把總稅款除以清楚指定的整體，例如年收入。本組只求稅款。先列免稅額、各階收入及相應稅款，再相加。本組不包括由稅款反求年薪的題目。')}],takeaway:pcPair('Read the whole rule, split the base correctly and add the charges. A correct total still needs an explanation of the model.','讀完整規則、分對基準金額，再相加各部分稅款。總額正確仍須說明模型。'),next:pcPair('Try the full topic check or make a worksheet. Continue with rates, ratios and proportions.','可用主題檢查或練習紙綜合所學。可繼續學習率、比及比例。')}
];
function percentageLessonExamples(lesson){return lesson.families.map((id,i)=>generatePercentage(id,lesson.id+':model-'+i));}
// Fixed numerical examples visible in explanations are exposure too.
const pcStaticModels={
 'PC-L1':[['PC09',{kind:'return',original:100,current:120}],['PC01',{kind:'change',original:100,next:'120'}],['PC01',{kind:'change',original:120,next:'100'}],['PC01',{kind:'change',original:80,next:'100'}],['PC02',{kind:'new',original:200,rate:20}],['PC02',{kind:'new',original:200,rate:-20}],['PC03',{kind:'original',next:'160',rate:-20}]],
 'PC-L2':[...[80,85].map(paidA=>['PC10',{kind:'offers',marked:200,paidA,offB:20}]),['PC04',{kind:'retail',cost:200,markup:25,discount:20,mode:'selling'}],['PC04',{kind:'retail',cost:200,markup:25,discount:20,mode:'profit-rate'}],...['new','overall'].map(mode=>['PC05',{kind:'successive',original:200,r1:20,r2:-20,mode}])],
 'PC-L3':[['PC11',{kind:'periods',context:'camera',rate:-20,periods:2,target:'start',given:640}],...['simple','compound'].flatMap(mode=>['amount','interest'].map(target=>['PC06',{kind:'interest',principal:1000,rate:10,years:2,mode,target}])),['PC07',{kind:'components',a:100,b:300,ra:20,rb:0}]],
 'PC-L4':[80000,175000].map(income=>['PC08',{kind:'tax',schedule:'fictional-classroom-2026-11-22',income,allowance:100000,band:50000,r1:2,r2:6}])
};
function recordedPercentageExamples(studied){return percentageLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(l=>[...percentageLessonExamples(l),...pcStaticModels[l.id].map(([id,model])=>({id,exposureKey:percentageExposureKey(id,model)}))]);}

// src/lessons/basic.mjs

const bcPair=(en,zh)=>({en,zh});
const basicLessons=[
 {id:'BC-L1',families:['BC01','BC02'],title:bcPair('Read digits. Read powers.','理解數位與乘方'),why:bcPair('A short notation carries a precise instruction. Learn what to inspect before calculating.','簡短的記法也有準確的意思；先理解，再計算。'),before:bcPair('Know whole-number multiplication, division, remainders, and place value.','認識整數乘除、餘數與位值。'),goals:bcPair(['Apply the tests for divisibility by 4, 6, 8 and 9.','Evaluate a positive integer power.','Recover a positive exponent when the base and value are given.'],['運用 4、6、8、9 的整除性判別方法。','計算正整數的乘方。','由給定的底數及值找出正整數指數。']),readiness:bcPair('Is 372 divisible by 4? What part of the number would you inspect?','372 能被 4 整除嗎？你會檢查哪部分？'),readinessAnswer:bcPair('Its last two digits form 72. Since 72 is divisible by 4, so is 372. We apply the test; proving the general rule is not required here.','末兩位數字組成 72。72 能被 4 整除，所以 372 也可以。這裡要求運用判別方法，不要求證明一般規則。'),sections:[
  {title:bcPair('Choose the right digit test','選對整除性判別方法'),text:bcPair('For 4 inspect the last two digits; for 8 inspect the last three. A shorter number can be read with leading zeros. For 9 add all digits and test the sum. Each test must also identify numbers that fail it.','4 看末兩位，8 看末三位；位數較少時可在前面補零。9 看各位數字的和。每種方法都要能判斷「可整除」及「不可整除」。')},
  {title:bcPair('Both conditions matter for 6','6 的兩個條件缺一不可'),text:bcPair('A number is divisible by 6 exactly when it is even and its digit sum is divisible by 3. The factors 2 and 3 are coprime. Checking 2 and 4 does not similarly test 8: 12 passes both tests but is not divisible by 8.','一個數能被 6 整除，當且僅當它是偶數，而且各位數字的和能被 3 整除。2 與 3 互質。同樣檢查 2 和 4 並不能判斷 8 的整除性：12 能被 2 和 4 整除，卻不能被 8 整除。')},
  {title:bcPair('The exponent counts factors','指數表示相同因數的個數'),text:bcPair('3⁴ means 3 × 3 × 3 × 3 = 81, rather than 3 × 4. Reading in reverse, 81 = 3⁴ has base 3 and exponent 4. An exponent of 1 means one factor. These questions use positive integer bases and exponents; laws of indices and zero or negative exponents are later topics.','3⁴ 表示 3 × 3 × 3 × 3 = 81，不是 3 × 4。反過來，81 = 3⁴ 的底數是 3，指數是 4。指數 1 表示只有一個因數。這組題目只用正整數底數及指數；指數定律、零及負指數留待之後學習。')}],takeaway:bcPair('Divisibility tests inspect place value or digit sums. Powers count repeated equal factors. State which instruction you are using.','整除性判別利用位值或數字和；乘方表示重複相同的因數。清楚指出你所用的方法。'),next:bcPair('Next, use powers to record prime factorisation and compare several numbers.','下一課用乘方記錄質因數分解，並比較多個數。')},
 {id:'BC-L2',families:['BC03','BC04','BC05'],title:bcPair('Factor, then compare','先分解，再比較'),why:bcPair('The same prime factors explain both shared divisors and shared multiples. The exponent choice changes with the question.','同一組質因數可以幫助找公因數及公倍數；關鍵在於如何選指數。'),before:bcPair('Multiply positive integers, read powers, and distinguish factors from multiples.','能計算正整數乘法、理解乘方，並分辨因數與倍數。'),goals:bcPair(['Recognise a complete prime factorisation.','Find GCD/HCF by the smallest exponent across every input.','Find LCM by the largest exponent across every input, including three numbers.'],['辨認完整的質因數分解。','以每個數中最小的指數找最大公因數。','以每個數中最大的指數找最小公倍數，包括三個數的情況。']),readiness:bcPair('Is 72 = 4 × 18 already a prime factorisation?','72 = 4 × 18 已經是質因數分解嗎？'),readinessAnswer:bcPair('No. Both 4 and 18 are composite. Continue splitting: 72 = 2³ × 3². All bases are now prime.','不是。4 及 18 都是合成數。繼續分解可得 72 = 2³ × 3²，所有底數都是質數。'),sections:[
  {title:bcPair('Stop only at primes','直到質因數才停止'),text:bcPair('A prime has exactly two positive factors, 1 and itself. The number 1 is neither prime nor composite. A factor tree or repeated division can organise the work; its final product must reconstruct the input. Collect repeated prime factors using powers. Different factor orders are acceptable.','質數只有兩個正因數，就是 1 及本身。1 既不是質數，也不是合成數。可用因數樹或連除整理過程；最後的乘積必須等於原數。用乘方表示重複的質因數；排列次序可以不同。')},
  {title:bcPair('Shared factors: use the minimum','共同因數取最小指數'),text:bcPair('12 = 2² × 3 and 18 = 2 × 3². A divisor of both cannot use more copies of a prime than either input supplies. Their GCD is 2 × 3 = 6. An absent prime has exponent zero. For three inputs, compare all three: the GCD of 6, 10 and 15 is 1, even though each pair shares a prime.','12 = 2² × 3，18 = 2 × 3²。公因數所用的某質因數個數不能超過任何一個原數所含的個數，因此最大公因數是 2 × 3 = 6。未出現的質因數指數視作零。三個數要一起比較：6、10、15 的最大公因數是 1，雖然每一對都有共同質因數。')},
  {title:bcPair('Enough factors: use the maximum','包含全部因數取最大指數'),text:bcPair('A common multiple must contain enough copies for every input. The LCM of 12 and 18 is 2² × 3² = 36. The LCM of 6, 10 and 15 is 2 × 3 × 5 = 30; multiplying all three inputs would repeat unnecessary factors. With short division on three numbers, a prime may divide only some of the current numbers: carry the others unchanged.','公倍數必須包含每個原數所需的所有質因數。12 和 18 的最小公倍數是 2² × 3² = 36。6、10、15 的最小公倍數是 2 × 3 × 5 = 30；直接把三個數相乘會重複計入不必要的因數。三個數用短除法時，某個質數可以只整除其中部分數，其餘數照寫。')}],takeaway:bcPair('Prime factorisation is a shared representation. GCD uses each minimum exponent; LCM uses each maximum. Check every input.','質因數分解提供共同的表示方式。最大公因數取最小指數；最小公倍數取最大指數。必須檢查所有原數。'),next:bcPair('Next, write a prime product and try short division.','下一課寫出質因數分解，再試用短除法。')},
 {id:'BC-L4',families:['BC09','BC10','BC11'],modelSeeds:['BC-L4:model-2','BC-L4:model-6','BC-L4:model-5'],title:bcPair('Build a prime product and a short-division ladder','寫出質因數分解，逐行做短除法'),
  why:bcPair('Compare two ways of keeping track of the prime factors in a group of numbers.','比較兩種記錄一組數的質因數的方法。'),
  before:bcPair('Recognise prime numbers and read a power as a repeated factor.','辨認質數，並能用乘方表示相同因數的連乘。'),
  goals:bcPair(['Write your own prime factorisation using powers.','Use short division for the GCD and LCM of two or three numbers.','Explain when a number is carried down and why the ladder can stop.'],
    ['用乘方寫出一個數的質因數分解。','用短除法求兩個或三個數的最大公因數和最小公倍數。','解釋何時把原數照寫，以及何時可停止短除。']),
  readiness:bcPair('A pupil writes 60 = 4 × 15. How would you complete the factorisation?','有同學寫出 60 = 4 × 15。你會怎樣完成質因數分解？'),
  readinessAnswer:bcPair('Split 4 into 2 × 2 and 15 into 3 × 5. Collecting the twos gives 60 = 2² × 3 × 5. Reversing the order of the factors gives the same product.','把 4 分解為 2 × 2，把 15 分解為 3 × 5。合併兩個 2，得 60 = 2² × 3 × 5。改變質因數的排列次序，乘積仍相同。'),
  sections:[
   {title:bcPair('Finish the prime product','完成質因數分解'),text:bcPair('Split each composite factor until every remaining factor is prime. Write each distinct prime once, using its number of occurrences as the exponent. Multiply back to check.','把每個合成數繼續分解，直至餘下的因數全是質數。每個不同的質數只寫一次，以出現次數作指數，再把各項相乘核對。')},
   {title:bcPair('For a GCD, divide every column','求最大公因數時，每一欄都要可整除'),text:bcPair('Write 12, 18 and 20 in a row. Divide all three by 2 to get 6, 9 and 10. No prime divides all three entries now. The left divisor gives GCD = 2. If there is no shared prime in the starting row, the GCD is 1.','橫寫 12、18、20，全行同除以 2，下一行是 6、9、10。現已沒有質數能同時整除三個數，所以最大公因數是左欄的 2。如果起初便沒有共同質因數，最大公因數就是 1。')},
   {title:bcPair('For an LCM, carry the other entries','求最小公倍數時，不能整除的數照寫'),text:bcPair('Choose a prime that divides at least two current entries. Write their quotients and carry each other entry down. When no pair has a common prime, multiply the left divisors and every bottom entry. Each row keeps one copy of the chosen prime in the final multiple.','選一個能整除當行至少兩個數的質數。可整除的數寫商，其他數照寫。當任意兩數都互質，便把左欄除數和末行各數相乘。每做一行便在最終的公倍數中保留一個所選的質因數。')}
  ],takeaway:bcPair('A prime used for the GCD must divide every entry. An LCM ladder can also use a prime shared by just two entries and retains the remaining prime factors in its last row.','求最大公因數時，所用的質數須整除當行所有數。求最小公倍數時，亦可選只整除其中兩數的質數，並把末行餘下的因數計入。'),
  next:bcPair('Use these factor skills to keep fraction calculations exact.','運用質因數的知識，準確進行分數運算。')},
 {id:'BC-L3',families:['BC06','BC07','BC08'],title:bcPair('Keep the grouping. Keep the value.','保留組合，保持準確'),why:bcPair('A long calculation becomes manageable when each line preserves the grouping and the exact value.','每一步都保留括號的組合及準確值，較長的計算也能有條理地完成。'),before:bcPair('Add and multiply fractions; read terminating decimals and nested brackets.','能作分數加法及乘法，並理解有限小數及多重括號。'),goals:bcPair(['Work from inner brackets outwards.','Apply multiplication/division left to right, then addition/subtraction left to right.','Mix integers, fractions and decimals without premature rounding.'],['由內至外處理括號。','同級乘除由左至右，再處理同級加減。','整數、分數及小數混合運算時保持準確，不提早取近似值。']),readiness:bcPair('In 14 + [9 - (6 - 2)], which operation comes first?','14 + [9 - (6 - 2)] 應先算哪一步？'),readinessAnswer:bcPair('Start with 6 - 2 = 4, then 9 - 4 = 5, then 14 + 5 = 19.','先算 6 - 2 = 4，再算 9 - 4 = 5，最後 14 + 5 = 19。'),sections:[
  {title:bcPair('Brackets override the outside order','括號決定先後'),text:bcPair('Parentheses, square brackets and braces can show layers of grouping. Finish the innermost group first and rewrite the surrounding expression accurately. Multiplication and division have equal priority and run left to right; addition and subtraction also share priority. A bracket around a whole divisor must stay intact.','圓括號、方括號及花括號可以表示不同層次的組合。先完成最內層，再準確重寫外面的算式。乘除同級，由左至右；加減亦同級。若除數是一整個括號，必須先把整個除數算好。')},
  {title:bcPair('Fractions preserve exact values','分數保留準確值'),text:bcPair('For (1/3 + 2/5) ÷ (2 - 1/4), the brackets give 11/15 and 7/4. Dividing by 7/4 means multiplying by 4/7, so the result is 44/105. Add fractions with a common denominator; do not add their denominators. Denominators above 12 and more than three operands can occur.','(1/3 + 2/5) ÷ (2 - 1/4) 的兩個括號分別是 11/15 和 7/4。除以 7/4 等於乘以 4/7，結果是 44/105。分數加法要通分，不能把分母相加。題目可以有大於 12 的分母及多於三個運算數。')},
  {title:bcPair('A decimal can be an exact fraction','小數也能準確表示'),text:bcPair('In (1.2 + 0.35) × 0.4 ÷ 2, the bracket is 1.55 = 31/20. Then (31/20) × (2/5) ÷ 2 = 31/100 = 0.31. Convert a terminating decimal using place value when it helps. The checker accepts an equivalent final fraction or decimal, and does not round to match a nearby answer. Written working is reviewed separately.','(1.2 + 0.35) × 0.4 ÷ 2 中，括號是 1.55 = 31/20，再算 (31/20) × (2/5) ÷ 2 = 31/100 = 0.31。可按位值把有限小數化成分數。檢查器接受等值的最終分數或小數，不會把鄰近答案當作相同；書寫過程另行檢視。')}],takeaway:bcPair('Respect grouping, preserve operation order and retain exact values. Choose a useful representation instead of rounding early.','尊重括號、依照運算次序，並保留準確值。選擇方便的表示方式，不提早取近似值。'),next:bcPair('Continue with directed numbers to extend these operations across zero. Continue with percentages to track reference quantities.','繼續學習有向數，把運算延伸至零的兩側。可繼續學習百分法，追蹤基準量。')}
];
function basicLessonExamples(lesson){return lesson.families.map((id,i)=>generateBasic(id,lesson.modelSeeds?.[i]??lesson.id+':model-'+i));}
const basicStaticModels={
 'BC-L1':[['BC01',{kind:'divisibility',n:372,divisor:4}],['BC01',{kind:'divisibility',n:12,divisor:8}],['BC02',{kind:'power',mode:'value',base:3,exponent:4}],['BC02',{kind:'power',mode:'exponent',base:3,value:81}]],
 'BC-L2':[['BC09',{n:72}],['BC03',{kind:'prime-factorisation',powers:[3,2,0]}],...['BC04','BC05'].flatMap(id=>[[id,{kind:id==='BC04'?'gcd':'lcm',numbers:[12,18]}],[id,{kind:id==='BC04'?'gcd':'lcm',numbers:[6,10,15]}]])],
 'BC-L4':[['BC09',{n:60}],['BC10',{numbers:[12,18,20]}],['BC11',{numbers:[12,18,20]}]],
 'BC-L3':[['BC06',{kind:'nested',mode:'nested-add',a:14,b:9,c:6,d:2}],['BC07',{kind:'fractions',a:'1/3',b:'2/5',c:2,d:'1/4',operation:'divide'}],['BC08',{kind:'decimals',mode:'decimal',a:12,b:35,c:4,d:2}]]
};
function recordedBasicExamples(studied){return basicLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(l=>[...basicLessonExamples(l),...basicStaticModels[l.id].map(([id,model])=>({id,exposureKey:basicExposureKey(id,model)}))]);}

// src/lessons/signed.mjs


const signedLessons=[
 {id:'SN-L1',families:['SN01','SN02'],title:{en:'Where is zero?',zh:'零在哪裏？'},why:{en:'A reference point lets us describe opposite directions and compare values accurately.',zh:'先定基準，才能準確描述相反方向和比較數值。'},
  before:{en:'Read equally spaced ticks and compare positive numbers. You can revisit arithmetic at any time.',zh:'能讀等距刻度、比較正數；需要時可隨時重溫計算。'},
  goals:{en:['Explain positive, negative and zero relative to a stated reference.','Place and compare directed numbers, including fractions.'],zh:['按已知基準解釋正數、負數與零。','在數線上表示及比較有向數，包括分數。']},
  readiness:{en:'A thermometer reads 2 °C below zero. Before calculating, which side of zero should you use?',zh:'溫度計顯示低於零度 2 °C。未計算前，應選零的哪一側？'},
  readinessAnswer:{en:'The negative side: −2 °C. The reference is 0 °C, not the first temperature you happen to see.',zh:'應選負數的一側，即 −2 °C。基準是 0 °C，並不是隨意看到的第一個氣溫。'},
  sections:[
   {title:{en:'Name the reference first',zh:'先說清基準'},text:{en:'Zero marks the reference. Values above it are positive; values below it are negative. Zero itself is neither positive nor negative. A thermometer uses 0 °C; a net balance can use no gain or loss. State the convention before attaching a sign.',zh:'零標示基準。高於基準用正數，低於基準用負數；零本身既不是正數，也不是負數。氣溫可用 0 °C 作基準，淨收支可用沒有盈虧作基準。加正負號前，先說清約定。'}},
   {title:{en:'Order is position, not unsigned digits',zh:'大小取決於位置，不是忽略符號後的數字'},text:{en:'On an equally spaced number line, values increase to the right. Thus −3 is greater than −7, although 3 is smaller than 7. Distance from zero answers a different question. Opposite numbers such as −4 and 4 are equally far from zero on opposite sides.',zh:'在等距數線上，數值向右增加。因此 −3 大於 −7，雖然 3 小於 7。離零多遠是另一個問題。相反數如 −4 和 4，位於零的兩側，距離相同。'}},
   {title:{en:'Fractions use the same scale',zh:'分數沿用同一刻度'},text:{en:'−1/2 lies between −1 and 0. Compare numbers using the same reference and tick scale; an exact fraction and its exact decimal name the same point. You do not need to memorise a separate ordering rule for fractions.',zh:'−1/2 位於 −1 與 0 之間。比較時要用相同基準與刻度；準確分數和相應準確小數表示同一個點，不用另背一套分數大小規則。'}}],
  takeaway:{en:'State the reference, keep the sign, then compare positions. Zero is neither positive nor negative.',zh:'先定基準、保留符號，再比較位置；零既不是正數，也不是負數。'},
  next:{en:'Next, use movement and inverse operations to add and subtract directed numbers.',zh:'下一步，用移動與逆運算理解有向數的加減法。'}},
 {id:'SN-L2',families:['SN03','SN04'],title:{en:'Moves, inverses and sign patterns',zh:'移動、逆運算與符號規律'},why:{en:'Inverse relationships explain sign rules and give a reliable way to check a calculation.',zh:'逆運算能解釋符號規律，也能幫助檢驗計算。'},
  before:{en:'Know what the signs mean and how values are ordered. Revisit “Where is zero?” if needed.',zh:'能理解正負號和數值大小；需要時可重溫「零在哪裏？」。'},
  goals:{en:['Interpret addition and subtraction as directed movement.','Use multiplication patterns and inverse products to check signs.'],zh:['以有向移動理解加減法。','用乘法規律和逆運算檢驗乘除符號。']},
  readiness:{en:'Starting at −4, would adding 7 move left or right? What changes if the operation is subtracting −7?',zh:'從 −4 出發，加 7 應向左還是向右？如果改為減去 −7，又會怎樣？'},
  readinessAnswer:{en:'Adding 7 moves right. Subtracting −7 also moves right, because subtraction adds the opposite: −4−(−7)=−4+7=3.',zh:'加 7 向右移；減去 −7 也向右移，因為減去一個數即加上其相反數：−4−（−7）=−4+7=3。'},
  sections:[
   {title:{en:'Keep the operation and the operand separate',zh:'分清運算符號與數的正負號'},text:{en:'The first number gives the starting position. Adding a positive moves right; adding a negative moves left. Subtracting a number means adding its opposite. For example, 5−(−2)=5+2=7, whereas 5+(−2)=3. Read the operation before choosing the direction.',zh:'第一個數是起點。加正數向右移，加負數向左移；減去一個數即加上其相反數。例如 5−（−2）=5+2=7，但 5+（−2）=3。先讀清運算，再選方向。'}},
   {title:{en:'Explain the sign with a pattern',zh:'用規律解釋符號'},text:{en:'The products 3×2=6, 3×1=3 and 3×0=0 decrease by 3, so continuing gives 3×(−1)=−3. Likewise, (−3)×2=−6, (−3)×1=−3, (−3)×0=0 increase by 3, so (−3)×(−1)=3. These patterns explain why two negative factors have a positive product.',zh:'3×2=6、3×1=3、3×0=0 的結果每次減 3，繼續便得 3×（−1）=−3。同樣，（−3）×2=−6、（−3）×1=−3、（−3）×0=0 的結果每次加 3，所以（−3）×（−1）=3。這解釋了兩個負因數相乘為何得正數。'}},
   {title:{en:'Check division with multiplication',zh:'用乘法檢驗除法'},text:{en:'Since (−3)×2=−6, we have (−6)÷(−3)=2. For nonzero factors or quotients, equal signs give a positive result and different signs give a negative result. A zero factor gives a zero product, and 0 divided by a nonzero number is 0. Division by 0 is not defined.',zh:'因為（−3）×2=−6，所以（−6）÷（−3）=2。非零數相乘或相除，同號得正、異號得負。因數為零，積為零；零除以非零數，商為零。除以零沒有定義。'}}],
  takeaway:{en:'Read the operation, add the opposite when subtracting, and check division using an inverse product.',zh:'讀清運算；減法可改成加上相反數；除法可用乘法檢驗。'},
  next:{en:'Next, combine these operations in brackets and distinguish a change from a final value.',zh:'下一步，把運算放進括號，並分清變化與最後數值。'}},
 {id:'SN-L3',families:['SN05','SN06'],title:{en:'A change is not a final value',zh:'變化不等於最後數值'},why:{en:'Correct operation order and a clear model prevent plausible calculations from answering the wrong question.',zh:'運算次序和清楚的模型，能避免算式看似合理卻答非所問。'},
  before:{en:'Add, subtract, multiply and divide directed numbers; use exact fractions. Revisit the previous session if sign handling is uncertain.',zh:'能進行有向數四則運算，並使用準確分數；如正負號仍不穩，可重溫上一節。'},
  goals:{en:['Calculate a bracketed expression in the correct order.','Find and interpret final minus initial, then check by addition.'],zh:['按正確次序計算含括號的算式。','求並解釋「最後減最初」，再用加法檢驗。']},
  readiness:{en:'A temperature goes from −4 °C to 3 °C. Is 3 °C the final temperature or the change?',zh:'氣溫由 −4 °C 變為 3 °C。3 °C 是最後氣溫，還是氣溫變化？'},
  readinessAnswer:{en:'It is the final temperature. The change is 3−(−4)=+7 °C, a rise of 7 °C.',zh:'它是最後氣溫。變化是 3−（−4）=+7 °C，即上升 7 °C。'},
  sections:[
   {title:{en:'Let the bracket define a whole quantity',zh:'把括號內看成整個量'},text:{en:'In [−3+2×(−4)]÷(−2), first multiply inside the brackets: 2×(−4)=−8. Then add: −3+(−8)=−11. Finally divide the whole result: (−11)÷(−2)=11/2=5.5. A fraction is an exact answer; no rounding is needed.',zh:'在［−3+2×（−4）］÷（−2）中，先算括號內乘法：2×（−4）=−8；再相加：−3+（−8）=−11；最後把整個結果相除：（−11）÷（−2）=11/2=5.5。分數是準確答案，不用取近似值。'}},
   {title:{en:'Name the initial value, change and final value',zh:'分清最初數值、變化與最後數值'},text:{en:'Initial + change = final, so change = final − initial. For a temperature from −4 °C to 3 °C, the change is +7 °C. For the reverse journey from 3 °C to −4 °C, it is −7 °C. The size of the change is the same, but its direction differs.',zh:'最初數值 + 變化 = 最後數值，所以變化 = 最後數值 − 最初數值。由 −4 °C 變為 3 °C，變化為 +7 °C；反過來由 3 °C 變為 −4 °C，變化為 −7 °C。變化的幅度相同，方向不同。'}},
   {title:{en:'Check the model, then explain the sign',zh:'檢驗模型，再解釋符號'},text:{en:'Substitute your change back into initial + change = final. State the unit and whether the quantity rises or falls. A correct final number checks one part of the work; a written explanation still needs self or teacher review. Use a fresh check to see whether you can choose the method without a model beside it.',zh:'把變化代回「最初數值 + 變化 = 最後數值」檢驗，再說明單位和上升或下降。最終數值正確只核對了部分作答；書面解釋仍需自行或由教師評閱。可透過沒有參考例子的新題檢視是否能自行選擇方法。'}}],
  takeaway:{en:'Follow the bracket structure. In context, answer the requested quantity and verify initial + change = final.',zh:'按括號結構計算；在情境中求題目指定的量，並檢驗「最初數值 + 變化 = 最後數值」。'},
  next:{en:'Use these directed values when reading algebraic expressions and solving equations. The next lesson uses a number line and lift journeys to practise these ideas.',zh:'之後可用有向數理解代數式和解方程；下一課用數線和升降機行程練習這些概念。'}},
 {id:'SN-L4',families:['SN07','SN08','SN09'],
  title:{en:'Plot a point and follow a signed change',zh:'標示數線上的點，追蹤有向變化'},
  why:{en:'Use a number line, a bracketed calculation and a lift journey to decide what a signed answer represents.',zh:'用數線、多重括號算式和升降機行程，說明有向數答案的意義。'},
  before:{en:'Read an equally spaced scale and add or subtract a negative number.',zh:'能讀等距刻度，並加上或減去負數。'},
  goals:{en:['Place a directed fraction relative to zero.','Keep the sign when substituting an inner bracket result.','Work forwards or backwards from two signed moves.'],zh:['以零為基準，在數線上標示有向分數。','代入內層括號的結果時保留正負號。','按兩次有向移動順推或逆推樓層。']},
  readiness:{en:'Each tick is half a unit. How many intervals separate −3/2 and zero, and on which side is −3/2?',zh:'每一小格是半個單位。−3/2 和零相隔多少小格？它在零的哪一側？'},
  readinessAnswer:{en:'Three half-unit intervals. The negative sign places −3/2 to the left of zero.',zh:'相隔三個半單位的小格。負號表示 −3/2 位於零的左側。'},
  sections:[
   {title:{en:'Read the scale before counting',zh:'先讀刻度，再數小格'},text:{en:'Find the origin and check the value of one interval. For −3/2 on a half-unit scale, move three intervals left from zero. Its opposite, +3/2, lies the same distance to the right.',zh:'先找原點，確定一小格代表多少。在每格半個單位的數線上，從零向左數三小格就是 −3/2。它的相反數 +3/2 位於零的右側，與零的距離相同。'}},
   {title:{en:'Replace the innermost operation first',zh:'先算最內層的運算'},text:{en:'In 2 − [3 × (−4 + 1)], the inner sum is −3. The square brackets now give 3 × (−3) = −9. Subtract the whole bracket, so 2 − (−9) = 11.',zh:'在 2 − [3 × (−4 + 1)] 中，內層相加得 −3。方括號內變為 3 ×（−3）= −9。減去整個方括號，得 2 −（−9）= 11。'}},
   {title:{en:'Recover the starting floor',zh:'逆推起始樓層'},text:{en:'Ground is 0. A lift goes up 4 floors, then down 1, and finishes on floor 2. Its overall change is +3, so it began at 2 − 3 = −1. Check the journey from −1 to 3 to 2.',zh:'以地面為 0 樓。升降機先上升 4 層，再下降 1 層，最後到達 2 樓。總變化是 +3 層，所以起始樓層是 2 − 3 = −1 樓。沿行程核對，由 −1 樓到 3 樓，再到 2 樓。'}}
  ],
  takeaway:{en:'A point names a position. A move has a direction. A final floor combines the starting position with all the moves.',zh:'點表示位置，移動有方向。起始樓層加上所有移動的有向變化，就是最終樓層。'},
  next:{en:'Continue with algebraic expressions to use the same sign and bracket rules with letters.',zh:'繼續學習代數式，把相同的正負號與括號規則應用到含字母的算式。'}}
];
const signedModelSeeds={'SN-L1':['SN-L1:model-0:0','SN-L1:model-1:7'],'SN-L2':['SN-L2:model-0:2','SN-L2:model-1:2'],'SN-L3':['SN-L3:model-0:0','SN-L3:model-1:0'],'SN-L4':['SN-L4:plot','SN-L4:brackets-1','SN-L4:lift']};
function lessonExamples(lesson){return lesson.families.map((id,i)=>generateCurriculum(id,signedModelSeeds[lesson.id][i]));}
const lessonExposureModels={
 'SN-L1':[['SN01',{kind:'reference',magnitude:2,direction:-1}],['SN02',{kind:'comparison',a:'-7',b:'-3'}]],
 'SN-L2':[['SN03',{kind:'movement',a:-4,b:7,operation:'add'}],['SN03',{kind:'movement',a:-4,b:-7,operation:'subtract'}],['SN03',{kind:'movement',a:5,b:-2,operation:'subtract'}],['SN03',{kind:'movement',a:5,b:-2,operation:'add'}],...[[3,2],[3,1],[3,0],[3,-1],[-3,2],[-3,1],[-3,0],[-3,-1]].map(([a,b])=>['SN04',{kind:'product',a,b,operation:'multiply'}]),['SN04',{kind:'product',a:-6,b:-3,operation:'divide'}]],
 'SN-L4':[['SN07',{kind:'placement',denominator:2,offset:-3}],['SN07',{kind:'placement',denominator:2,offset:3}],['SN08',{kind:'nested-directed',form:'subtract-product',a:'2',b:3,c:'-4',d:'1'}],['SN09',{kind:'lift',initial:-1,first:4,second:-1,asked:'initial'}]],
 'SN-L3':[['SN05',{kind:'mixed',a:-3,b:2,c:-4,d:-2}],['SN06',{kind:'change',initial:-4,final:3}],['SN06',{kind:'change',initial:3,final:-4}]]
};
function recordedLessonExamples(studied){return signedLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(l=>[...lessonExamples(l),...lessonExposureModels[l.id].map(([id,model])=>({id,exposureKey:directedExposureKey(id,model)}))]);}

// src/lessons/expressions.mjs


const expressionLessons=[
 {id:'EX-L1',families:['EX01','EX02','EX03','EX07'],title:{en:'Say it, group it, write it',zh:'說清、分組、寫成式'},why:{en:'Symbols help you describe a relationship precisely, provided the order and grouping keep their meaning.',zh:'符號能準確表達關係，但運算次序和分組必須保留原意。'},
  before:{en:'Use directed arithmetic, read a letter as a quantity and recall basic area formulas. Revisit signed numbers whenever useful.',zh:'能進行有向數運算、以字母表示量，並重溫基本面積公式；需要時可返回有向數課題。'},
  goals:{en:['Translate words into an expression and read the expression back.','Use brackets and multiplication notation accurately.','Represent a two-quantity formula and explain it through manual review.'],zh:['把文字寫成代數式，也能把代數式說成文字。','準確使用括號和乘法記法。','用兩個量寫公式，並透過人工評閱解釋其意思。']},
  readiness:{en:'Compare “three times the sum of x and 2” with “the sum of three times x and 2”. Do they describe the same operation?',zh:'比較「x 與 2 的和的三倍」和「x 的三倍與 2 的和」，它們是否表示相同運算？'},
  readinessAnswer:{en:'The first is 3(x+2); the second is 3x+2. At x=1 they give 9 and 5, so their meanings differ.',zh:'前者是 3(x+2)，後者是 3x+2。當 x=1 時，兩者分別為 9 和 5，意思不同。'},
  sections:[
   {title:{en:'Keep the whole quantity together',zh:'把整個量放在一起'},text:{en:'In 3(x+2), the sum x+2 is one whole factor. In “five less than three times x”, first form 3x, then subtract 5 to obtain 3x−5. “Subtract three times x from five” reverses the order: 5−3x. Reading an expression back into words is a useful check. You may use an equivalent expression; expansion is not required here.',zh:'在 3(x+2) 中，x+2 這個和是整個因數。「x 的三倍減去五」先形成 3x，再減去 5，得 3x−5；「五減去 x 的三倍」則是 5−3x，次序相反。把代數式讀回文字可幫助檢驗；此處接受等價式，不要求展開。'}},
   {title:{en:'Letters and the fraction bar',zh:'字母與分數線'},text:{en:'bh means b×h, the product of two quantities. It does not join digits into a two-digit number. The expression bh/2 means half the product. A fraction bar or explicit brackets makes division clearer: 4/(2b) should not be written ambiguously as 4÷2b. Reading notation accurately comes before manipulating it.',zh:'bh 表示 b×h，是兩個量的積，並不是把數字拼成兩位數。bh/2 表示積的一半。分數線或清楚的括號可避免除法含糊，例如 4/(2b) 不應含糊地寫成 4÷2b。準確讀懂記法，是運算之前的重要一步。'}},
   {title:{en:'What does the square apply to?',zh:'哪個量要平方？'},text:{en:'Let a = 2 and b = 3. Squaring the sum gives (2 + 3)² = 25. Squaring each number first gives 2² + 3² = 13. When reading a fraction, look above and below the bar in the same way. In a/(b + 4), the whole sum b + 4 is the divisor.',zh:'取 a = 2、b = 3。若先求和再平方，得 (2 + 3)² = 25；若先把兩數各自平方再相加，得 2² + 3² = 13。讀分式時也要留意分數線上、下各有哪些量。在 a/(b + 4) 中，整個和 b + 4 是除數。'}},
   {title:{en:'A formula expresses a relationship',zh:'公式表達量之間的關係'},text:{en:'For a rectangle of length b and width h, area A=bh. For a triangle of base b and perpendicular height h, A=bh/2: two congruent copies form a parallelogram with area bh. Both lengths are positive and the area uses square units. In these tasks the formula and its explanation are recorded for manual review; the one-variable checker does not decide whether a formula in b and h is correct.',zh:'長方形的長為 b、闊為 h，面積 A=bh。三角形的底為 b、垂直高度為 h，面積 A=bh/2：兩個全等的三角形可拼成面積為 bh 的平行四邊形。兩個長度均為正，面積使用平方單位。這類題目的公式和解釋會記錄待人工評閱，不會由只處理一個變量的核對器判定 b、h 公式是否正確。'}}],
  takeaway:{en:'Read both ways, preserve grouping and define each quantity. An expression is not an equation, and a recorded formula is not an automatically verified response.',zh:'要能雙向理解，保留運算分組，並定義每個量。代數式不等於方程；已記錄的公式亦不代表已自動核實。'},
  next:{en:'Next, distinguish a proposed sequence pattern from a supplied rule that fixes a particular term.',zh:'下一步，分清提出的數列規律和能確定指定項的已知規則。'}},
 {id:'EX-L2',families:['EX04','EX05','EX08'],title:{en:'A pattern is a proposal',zh:'規律是一個有理由的提議'},why:{en:'A short pattern suggests possibilities; an explicit general term gives a different kind of information.',zh:'短短幾項可提示可能的規律；已給通項則提供另一種資訊。'},
  before:{en:'Read grouped expressions and substitute a number for a letter. Keep the term position separate from its value.',zh:'能讀含括號的代數式，並以數值代入字母；要分清項的位置和項的值。'},
  goals:{en:['Suggest a continuation with a rule fitting every given term.','Recognise that a finite prefix alone need not determine a unique next term.','Evaluate a given general term and write a rule for a growing design.'],zh:['提出延伸，並說明符合所有已知項的規律。','認識有限的已知項未必能確定唯一下一項。','由已知通項求指定項，並為按規則增長的圖案寫出代數式。']},
  readiness:{en:'For 1, 3, 6, 10, one learner suggests 15. What reason could support it? Does that reason make every other continuation impossible?',zh:'對 1、3、6、10，有同學提出下一項為 15。有甚麼理由支持？這是否表示其他延伸都不可能？'},
  readinessAnswer:{en:'The differences 2,3,4 can continue with 5, giving 15. This is one consistent rule; a different rule can agree with the first four terms and then differ.',zh:'相鄰項的差為 2、3、4，若下一個差取 5，便得 15。這是一個一致的規律，但其他規律也可符合前四項，之後才不同。'},
  sections:[
   {title:{en:'Explain what you are continuing',zh:'說清延伸哪個規律'},text:{en:'Consecutive odd numbers increase by 2, as do consecutive even numbers with a different starting value. Square numbers 1,4,9,16 count square arrays. Triangular numbers 1,3,6,10 count triangular arrays with one more row each time. These are useful patterns, but an unlabelled finite list does not require the next shape or rule to keep changing in the same way. Your explanation must fit every given term and your proposal.',zh:'連續奇數每次增加 2；連續偶數也一樣，但起點不同。正方形數 1、4、9、16 可數正方形點陣；三角形數 1、3、6、10 可數每次多一行的三角形點陣。這些規律很有用，但若題目只給有限項，並沒有規定之後必須沿用同一變化。解釋須符合所有已知項及你提出的下一項。'}},
   {title:{en:'A stated general term changes the task',zh:'給定通項，題目便不同'},text:{en:'If aₙ=n(n+1)/2 is supplied for positive integers n, the sixth term is fixed: replace n by 6 to get 6×7/2=21. The 6 is the position; 21 is the term value. There is no guessing of a rule in this question. The familiar rules 2n−1, 2n, n² and n(n+1)/2 generate odd, even, square and triangular numbers respectively.',zh:'若已給 aₙ=n(n+1)/2，且 n 為正整數，第六項便確定：把 n 換成 6，得 6×7/2=21。6 是位置，21 是項值；這題不用猜規則。2n−1、2n、n²、n(n+1)/2 分別產生奇數、偶數、正方形數和三角形數。'}},
   {title:{en:'Count what grows and what stays fixed',zh:'分開數出增加和固定的部分'},text:{en:'A bead design has x columns with 3 filled beads in each. Two open beads sit at each end. There are 3x filled beads and 4 open beads altogether, so design x has 3x + 4 beads. Design 3 has 13. The construction tells you how to make every design.',zh:'一款珠飾有 x 直行實心珠，每行 3 粒，兩端各有 2 粒空心珠。實心珠共 3x 粒，空心珠共 4 粒，所以第 x 款共有 3x + 4 粒。第 3 款有 13 粒。製作規則說明每一款圖案怎樣組成。'}},
   {title:{en:'Use the right kind of review',zh:'用合適的方法檢視'},text:{en:'A numerical term from a supplied rule can be checked exactly. A proposed continuation with an explanation stays a manual response. A different coherent rule is not wrong merely because it differs from the illustrative model. Comparing your response with a rubric is self-review, not independent verification. No algebraic recurrence notation is needed.',zh:'由已知規則求得的數值可準確核對；提出延伸並解釋則屬人工評閱。合理一致的規律，不會只因不同於參考例子而算錯。按評準自行比較不等於已獲獨立核實；此處不需要代數遞推記法。'}}],
  takeaway:{en:'A prefix invites an explained proposal; a supplied general term determines the requested term. Keep index and value separate.',zh:'有限項要求有理由的提議；已知通項則決定指定項。要分清位置與項值。'},
  next:{en:'Next, use the same idea of a stated rule in input–processing–output machines.',zh:'下一步，把已知規則的概念用於輸入—處理—輸出機器。'}},
 {id:'EX-L3',families:['EX06','EX05','EX09'],title:{en:'Follow the processing rule',zh:'依規則處理輸入'},why:{en:'Tables, formulas and processing steps can describe the same dependable relationship.',zh:'表格、公式和處理步驟可表達同一個明確關係。'},
  before:{en:'Substitute into a supplied expression and handle negative inputs with brackets.',zh:'能把數值代入已知代數式，並用括號處理負的輸入。'},
  goals:{en:['Identify input, processing and output as different roles.','Follow a stated affine or square-plus rule in the specified order.','Connect a sequence index to an input and its term to the output.'],zh:['分辨輸入、處理和輸出三種作用。','按指定次序處理一次運算鏈或平方後加減的規則。','把數列位置連到輸入，把項值連到輸出。']},
  readiness:{en:'A machine squares its input, then adds 1. With input −2, is the first result −4 or 4?',zh:'機器先把輸入平方，再加 1。輸入 −2，第一步應得 −4 還是 4？'},
  readinessAnswer:{en:'Square the whole input: (−2)²=4. Then add 1, so the output is 5.',zh:'要把整個輸入平方：（−2）²=4；再加 1，輸出為 5。'},
  sections:[
   {title:{en:'Keep the order written in the rule',zh:'保留規則指定的次序'},text:{en:'For “multiply by 3, then add 2”, input 4 gives 3×4+2=14. Adding 2 first would give 3×(4+2)=18, a different rule. The processing card describes the operations; the output is the result after all of them.',zh:'按「先乘以 3，再加 2」，輸入 4 得 3×4+2=14。若先加 2，便得 3×(4+2)=18，那是另一個規則。處理卡描述運算，輸出則是全部處理完成後的結果。'}},
   {title:{en:'Use the whole signed input',zh:'使用整個有向輸入值'},text:{en:'For x²+1 with input −2, write (−2)²+1=5. Squaring the whole negative input gives a positive square. The same input through another rule can give a different output; the same input through the same stated rule gives the same output.',zh:'對 x²+1，輸入 −2 時寫成（−2）²+1=5。把整個負數平方會得正的平方值。相同輸入經不同規則可得不同輸出；同一規則對同一輸入則有相同輸出。'}},
   {title:{en:'Connect the table back to the rule',zh:'把表格連回規則'},text:{en:'A sequence general term also processes an input: its positive integer position n. For n², position 3 gives term 9. A square’s area x² can use a positive length that is not an integer, so its allowed inputs differ from a sequence’s positions. We use these rules informally here; formal definitions of functions belong to later study.',zh:'數列通項也會處理輸入，即正整數位置 n。對 n²，位置 3 的項值為 9。但正方形面積 x² 可使用非整數的正長度，與數列位置的容許輸入不同。此處先直觀理解規則，正式函數定義留待之後學習。'}}],
  takeaway:{en:'Identify the input, follow the exact rule and report the output. Use brackets for negative substitutions and distinguish allowed inputs in context.',zh:'先辨輸入，依照規則，再報輸出；代入負數要用括號，並按情境分清容許的輸入。'},
  next:{en:'In Unit 8, use expressions on both sides of an equals sign to write a linear equation in one unknown.',zh:'第 8 單元會用等號連接兩個代數式，建立一元一次方程。'}}
].map(lesson=>({...lesson,studyVersion:2}));
function expressionLessonExamples(lesson,studyVersion=lesson.studyVersion){
 const ids=studyVersion===1?lesson.families.filter(id=>id<='EX06'):lesson.families;
 return ids.map((id,i)=>generateExpression(id,lesson.id+':model-'+i,studyVersion===1?1:undefined));
}
const expressionStaticModels={
 'EX-L1':[['EX01',{kind:'words',a:3,b:2,mode:'scale-sum'}],['EX01',{kind:'words',a:3,b:5,mode:'less-than'}],['EX01',{kind:'words',a:3,b:5,mode:'subtract-from'}],['EX02',{kind:'reading',mode:'grouped',a:3,b:2}],['EX02',{kind:'reading',mode:'two-variables'}],['EX03',{kind:'area-formula',shape:'triangle'}],['EX03',{kind:'area-formula',shape:'rectangle'}]],
 'EX-L2':[['EX04',{kind:'open-sequence',rule:'triangular',start:1,terms:[1,3,6,10]}],['EX04',{kind:'open-sequence',rule:'square',start:1,terms:[1,4,9,16]}],['EX05',{kind:'general-term',rule:'triangular',n:6}]],
 'EX-L3':[['EX06',{kind:'machine',rule:'square-plus',b:1,input:-2}],['EX06',{kind:'machine',rule:'affine',a:3,b:2,input:4}],['EX05',{kind:'general-term',rule:'square',n:3}]]
};
const expressionUnitTitle={en:'Algebraic expressions',zh:'代數式'};
function expressionPaperTitle(paper,lang){
 return localizedPaperTitle(paper,lang,'EX',[expressionUnitTitle,...expressionLessons.map(lesson=>lesson.title)]);
}
const squareStudyInputs=[6,3,0,-4];
const expressionReviewModels={
 'EX-L1':[['EX07',{kind:'grouped-reading',reading:'whole-square'}],['EX07',{kind:'grouped-reading',reading:'two-squares'}],['EX07',{kind:'grouped-reading',reading:'divisor',k:4}]],
 'EX-L2':[['EX08',{kind:'bead-pattern',perColumn:3,perEnd:2}]],
 'EX-L3':squareStudyInputs.map(halves=>['EX09',{kind:'square-contexts',halves}])
};
function recordedExpressionExamples(studied){
 return expressionLessons.flatMap(lesson=>{
  const prefix='lesson:'+lesson.id+':v';
  const version=studied.includes(prefix+lesson.studyVersion)?lesson.studyVersion:1;
  if(!studied.includes(prefix+version))return [];
  const authored=version===1?expressionStaticModels[lesson.id]:[...expressionStaticModels[lesson.id],...expressionReviewModels[lesson.id]];
  return [...expressionLessonExamples(lesson,version),...authored.map(([id,model])=>({id,exposureKey:expressionExposureKey(id,model)}))];
 });
}

// src/lessons/equations.mjs

const equationLessons=[
 {id:'EQ-L1',families:['EQ01','EQ02'],title:{en:'What counts as a solution?',zh:'怎樣才算是方程的解？'},why:{en:'A value becomes a solution by making the original sides equal. Inverse operations help find that value.',zh:'能令原方程兩邊相等的數值才是解；逆運算則幫助我們找出這個值。'},before:{en:'Read expressions, substitute signed values and use exact fractions. Revisit directed numbers and expressions when helpful.',zh:'能讀代數式、代入有向數並使用準確分數；需要時可重溫有向數和代數式。'},goals:{en:['Test a candidate in the original equation.','Apply the same subtraction or nonzero division to both sides.','Solve an affine equation and substitute back to check.'],zh:['把所提的值代入原方程檢驗。','兩邊同減一數，或同除以非零數。','解一次方程，並代回原方程檢查。']},readiness:{en:'Does x=−2 make 3x+1=−5 true? Compare both sides before trying to solve it.',zh:'x=−2 能否令 3x+1=−5 成立？先比較兩邊，再考慮解法。'},readinessAnswer:{en:'The left side is 3(−2)+1=−5 and the right side is −5. They agree, so −2 is a solution.',zh:'左邊為 3(−2)+1=−5，右邊也是 −5，所以 −2 是方程的解。'},sections:[
  {title:{en:'An equation asserts equality',zh:'方程說明兩邊相等'},text:{en:'An expression describes a quantity. An equation states that two expressions have the same value. A solution is a value for the unknown that makes that statement true; a nearby value need not work. Test the proposed value in the original equation, not only a later line.',zh:'代數式描述一個量；方程表示兩個代數式的值相同。解是能令這句說話成立的未知數值，鄰近的值未必可行。須把所提的值代入原方程，不應只檢查後來改寫的一行。'}},
  {title:{en:'Undo the chain in reverse order',zh:'按相反次序逆轉運算鏈'},text:{en:'In ax+b=c, subtract b from both sides to get ax=c−b, then divide both sides by the nonzero a. For −3x+5=17, subtract 5 to obtain −3x=12 and divide by −3 to obtain x=−4. “Move and change sign” is only shorthand for the same operation on both sides.',zh:'在 ax+b=c，兩邊同減 b，得 ax=c−b，再同除以非零的 a。對 −3x+5=17，先同減 5 得 −3x=12，再同除以 −3 得 x=−4。「移項變號」只是兩邊同作運算的簡寫。'}},
  {title:{en:'Check the original statement',zh:'檢查原來的等式'},text:{en:'For x=−4, the original left side is −3(−4)+5=17, matching the right side. Retain an exact fraction when division does not give an integer. The final-number checker checks the submitted value; unseen working or a written comparison still needs review.',zh:'當 x=−4，原左邊為 −3(−4)+5=17，與右邊相同。除法不整除時應保留準確分數。數值核對器只檢查所交數值，沒有展示的步驟或書面比較仍需評閱。'}}],takeaway:{en:'A solution makes both original sides equal. Find it by preserving equality, then check it by substitution.',zh:'解須令原方程兩邊相等；求解時保持等式成立，最後代入檢驗。'},next:{en:'Next, preserve equality when brackets and variable terms appear on both sides.',zh:'下一節，把保持等式成立的方法用於括號和兩邊均有未知數的情況。'}},
 {id:'EQ-L2',families:['EQ03','EQ04','EQ07'],title:{en:'Keep every step equal',zh:'每一步都保持相等'},why:{en:'A correct final number is stronger when each transformation preserves the original relationship.',zh:'每次改寫都保留原來關係，才能有根據地得到最終數值。'},before:{en:'Use the distributive law in a simple bracket and solve an affine chain. This lesson applies those tools to one-unknown equations.',zh:'能在簡單括號中使用分配律，並解基本一次方程；本節把這些工具用於一元一次方程。'},goals:{en:['Explain why a bracket factor multiplies every term.','Collect variable terms while applying the same operation to both sides.','Clear constant denominators and check an exact root in both original expressions.'],zh:['解釋括號外的因數為何須乘以每一項。','把兩邊同作運算，再合併未知數項。','消去常數分母，再把準確的解代回原來兩個代數式檢驗。']},readiness:{en:'From 2(x−3)=10, a learner writes 2x−3=10. Which term missed the factor?',zh:'某同學由 2(x−3)=10 寫成 2x−3=10，哪一項漏乘了因數？'},readinessAnswer:{en:'The −3 term also needs multiplication by 2, so a correct line is 2x−6=10.',zh:'−3 這一項也須乘以 2，所以正確的一行是 2x−6=10。'},sections:[
  {title:{en:'Distribute to every signed term',zh:'把因數分配到每個帶號項'},text:{en:'The factor in a(x+b) multiplies x and b. Keep the sign of each term. An error in distribution changes the equation; the new equation may have a root that does not solve the original. Explain the specific invalid step rather than only giving another answer.',zh:'在 a(x+b)，a 須同時乘以 x 和 b，並保留每項的正負號。分配錯誤會改變方程，新方程的解未必符合原式。應解釋哪一步為何不成立，而不只另交一個答案。'}},
  {title:{en:'Collect without losing equality',zh:'合併時不失去相等關係'},text:{en:'For 2(x−3)+1=x+4, expand to 2x−5=x+4. Subtract x from both sides and add 5 to both sides, giving x=9. You could instead subtract 2x first; different valid routes can give the same root.',zh:'對 2(x−3)+1=x+4，展開得 2x−5=x+4。兩邊同減 x，再同加 5，得 x=9。也可先同減 2x；不同的有效步驟可得到相同的解。'}},
  {title:{en:'Clear both denominators',zh:'消去兩邊的分母'},text:{en:'For (x + 3)/2 = (x + 1)/3, multiply both whole sides by 6. This gives 3(x + 3) = 2(x + 1), then 3x + 9 = 2x + 2, so x = −7. In the original fractions, (−7 + 3)/2 and (−7 + 1)/3 both equal −2.',zh:'對 (x + 3)/2 = (x + 1)/3，把等式兩邊同乘 6，得 3(x + 3) = 2(x + 1)。展開得 3x + 9 = 2x + 2，所以 x = −7。代回原式，(−7 + 3)/2 和 (−7 + 1)/3 的值均為 −2。'}},
  {title:{en:'Use the declared scope',zh:'留意本課題的範圍'},text:{en:'The pilot generates linear equations with exactly one solution. After collecting, the coefficient of x is nonzero, so dividing by it is valid. Equations with no solution or infinitely many solutions, variable denominators and quadratic equations are outside this slice. For the worked x=9 example, both original sides equal 13.',zh:'此試點只產生恰有一個解的一次方程；合併後 x 的系數不為零，所以可同除以它。無解、無限多解、分母含未知數及二次方程均不在本節範圍。上述 x=9 的例子，代回原式兩邊均為 13。'}}],takeaway:{en:'Distribute to the whole bracket, apply the same operations to both sides, and verify the root in the original equation.',zh:'因數乘以整個括號、兩邊同作運算，並把解代回原方程檢驗。'},next:{en:'Next, build an equation from a situation before solving and interpreting it.',zh:'下一節，先從情境建立方程，再求解和解釋。'}},
 {id:'EQ-L3',families:['EQ05','EQ06','EQ08','EQ09'],title:{en:'Model, solve, interpret',zh:'建模、求解、解釋'},why:{en:'An equation connects quantities; its solution must also make sense under the situation’s units and rules.',zh:'方程把各個量連起來；所得的解也須符合情境的單位和規定。'},before:{en:'Distinguish a fixed fee from a rate and solve a one-unknown equation. Read whether fractional units are allowed.',zh:'能分清固定費用和單位費用，並解一元一次方程；留意情境是否容許非整數單位。'},goals:{en:['Define an unknown with its unit.','Write an equation for charges, a transfer or a perimeter.','Check the solution and give the requested quantity with its unit.'],zh:['定義未知數及其單位。','由費用、數量轉移或周界建立方程。','把解代回檢驗，求出所問的量並註明單位。']},readiness:{en:'Entry is $8 once and each game is $3. With total $23, does x count games or dollars?',zh:'一次入場費 $8，每局 $3，總費用 $23。若 x 是遊戲局數，它的單位是局還是元？'},readinessAnswer:{en:'x counts games. The cost of those games is 3x dollars, so 3x+8=23 models the situation.',zh:'x 的單位是局；遊戲費用為 3x 元，所以可用 3x+8=23 表示情境。'},sections:[
  {title:{en:'Define before writing',zh:'先定義，再寫方程'},text:{en:'State what x measures. A one-time fee is added once, while the per-unit rate is multiplied by x. Keep all money amounts in the same currency and all durations in the stated unit. A cost table lists givens; you still decide how they form an equality.',zh:'先說清 x 代表甚麼。一次費用只加一次，每單位費用才乘以 x。金額使用相同貨幣，時間使用題目指定的單位。費用表只列已知資料，仍須判斷如何以等式把它們連起來。'}},
  {title:{en:'Solve the model and test it',zh:'解模型並檢驗'},text:{en:'For a rental of $12 once plus $4 per hour and total $30, let x be hours. Then 12+4x=30, giving x=18/4=9/2 hours. Substitute back: 12+4×(9/2)=30. Dividing the whole $30 by $4 would incorrectly treat the fixed fee as time.',zh:'一次租用費 $12、每小時 $4、總費用 $30，設時間為 x 小時，則 12+4x=30，得 x=18/4=9/2 小時。代回：12+4×(9/2)=30。把整個 $30 除以 $4，會錯把一次費用也計作時間。'}},
  {title:{en:'Follow two changing quantities',zh:'追蹤兩個數量的變化'},text:{en:'The lower shelf starts with 10 books. Move 3 from the upper shelf to the lower shelf so the counts match. If x is the original upper count, the two new counts give x − 3 = 10 + 3. The upper shelf started with 16. After the move each holds 13.',zh:'下層原有 10 本書。從上層移 3 本到下層後，兩層的數目相同。設上層原有 x 本，移動後可列方程 x − 3 = 10 + 3，得上層原有 16 本。移動後兩層各有 13 本。'}},
  {title:{en:'Return to the requested length',zh:'求出題目所問的長度'},text:{en:'A rectangle has perimeter 26 cm and is 3 cm longer than it is wide. Let x be its width in cm. The perimeter gives 2x + 2(x + 3) = 26, so x = 5. The requested length is 8 cm. Two sides of 5 cm and two of 8 cm total 26 cm.',zh:'長方形的周界為 26 厘米，長比闊多 3 厘米。設闊為 x 厘米，由周界得 2x + 2(x + 3) = 26，所以 x = 5。所求的長為 8 厘米。兩條 5 厘米和兩條 8 厘米的邊合共 26 厘米。'}},
  {title:{en:'Interpret the allowed units',zh:'按容許的單位解釋'},text:{en:'If half-hours are allowed proportionally, 9/2 hours is permitted: it is nine half-hours and is positive. A whole-game count would need an integer. Do not round a root without checking the context. Here numerical correctness is automatic; the equation, units, check and interpretation are manually reviewed.',zh:'若容許按比例計費的半小時，9/2 小時便可接受，因為它是九個半小時，且為正數。完整遊戲局數則須為整數。不可不看情境就把解四捨五入。此處只自動核對最終數值；方程、單位、檢驗與解釋另作人工評閱。'}}],takeaway:{en:'Define the unknown, form an equality, solve exactly, substitute back and interpret the allowed units.',zh:'定義未知數、建立等式、準確求解、代回檢驗，並按容許的單位解釋。'},next:{en:'Use these equations to connect earlier expression work to later geometry. Continue with the angles and parallel-lines path.',zh:'用方程把之前的代數式連到之後的幾何；接著可學習角與平行線。'}}
].map(lesson=>({...lesson,studyVersion:2}));
function equationLessonExamples(lesson,version=lesson.studyVersion){
 const ids=version===1?lesson.families.slice(0,2):lesson.families;
 return ids.map((id,i)=>generateEquation(id,lesson.id+':model-'+i,version===1?1:undefined));
}
const equationStaticModels={
 'EQ-L1':[['EQ01',{kind:'candidate',a:3,b:1,c:'-5',candidate:'-2'}],['EQ02',{kind:'affine',a:-3,b:5,c:'17'}]],
 'EQ-L2':[['EQ03',{kind:'repair',a:2,b:3,c:10}],['EQ04',{kind:'both-sides',a:2,b:-3,c:1,d:1,e:'4'}]],
 'EQ-L3':[['EQ05',{kind:'model-choice',fixed:8,rate:3,total:'23'}],['EQ06',{kind:'rental',fixed:12,rate:4,total:'30'}]]
};
const equationUnitTitle={en:'Linear equations in one unknown',zh:'一元一次方程'};
const equationStudyCandidates=[3,4,5];
const equationReviewModels={
 'EQ-L1':equationStudyCandidates.map(candidate=>['EQ01',{kind:'candidate',a:2,b:3,c:'11',candidate:String(candidate)}]),
 'EQ-L2':[['EQ07',{kind:'constant-denominators',a:2,b:3,s:3,t:1}]],
 'EQ-L3':[['EQ08',{kind:'shelf-transfer',lower:10,moved:3}],['EQ09',{kind:'perimeter-length',extra:3,perimeter:'26'}]]
};
function recordedEquationExamples(studied){
 const seen=new Map();
 for(const lesson of equationLessons){
  const prefix='lesson:'+lesson.id+':v';
  for(const version of [1,lesson.studyVersion]){
   if(!studied.includes(prefix+version))continue;
   const authored=version===1?equationStaticModels[lesson.id]:[...equationStaticModels[lesson.id],...equationReviewModels[lesson.id]];
   for(const [id,model] of authored){
    const exposureKey=id+':'+JSON.stringify(model);seen.set(exposureKey,{id,exposureKey});
   }
   for(const q of equationLessonExamples(lesson,version))seen.set(q.exposureKey,q);
  }
 }
 return [...seen.values()];
}

// src/lessons/angles.mjs

const angleUnitTitle={en:'Angles and parallel lines',zh:'角和平行線'};
const angleBoundaryCases=[89,90,91].map(B=>({A:48,B,C:132-B,exterior:48+B}));
const angleLessons=[
 {id:'GE-L1',families:['GE01','GE02','GE07'],title:{en:'Name the relation before calculating',zh:'先辨關係，再作計算'},why:{en:'A local angle fact and an angle-pair name play different roles. Identify what is given before deciding what follows.',zh:'局部角性質與角對名稱的作用不同；先辨認已知條件，再判斷可推出甚麼。'},before:{en:'Recognise a right angle, a straight angle and a full turn. Identify vertices, lines and rays.',zh:'能辨認直角、平角和周角，並分清頂點、直線與射線。'},goals:{en:['Derive vertically opposite angles and the full-turn sum from straight angles.','Classify corresponding, alternate interior and same-side interior pairs.','Avoid inferring parallelism or equality from a pair name alone.'],zh:['由直線上的平角推導對頂角相等及同頂角之和。','辨認同位角、內錯角和同旁內角。','不單憑角對名稱便推斷平行或相等。']},readiness:{en:'An angle of 48° is adjacent to x on a straight line. Would x still have the same value if it were vertically opposite the 48° angle instead?',zh:'48° 的角與 x 相鄰並在同一直線上；若 x 改為與 48° 的角對頂，其值會相同嗎？'},readinessAnswer:{en:'On the straight line x=180−48=132°. In the vertically opposite case x=48°. The relationship changes the rule.',zh:'在直線上 x=180−48=132°；若是對頂角，則 x=48°。關係不同，所用性質也不同。'},sections:[
  {title:{en:'State the local fact',zh:'先說清局部性質'},text:{en:'Adjacent angles filling a straight angle sum to 180°; sectors making one complete turn sum to 360°. Complementary angles sum to 90° and supplementary angles to 180°. Vertically opposite angles formed by two intersecting straight lines are equal. At a crossing, p + r and r + q each fill a straight angle. Subtract the shared r to obtain p = q. Adding the two straight angles on opposite sides of one line gives 360°. Two angles can also be complementary or supplementary when they have different vertices.',zh:'鄰角合成平角時總和為 180°，一周角的各角區域總和為 360°。餘角之和為 90°，補角之和為 180°；兩直線相交的對頂角相等。兩線相交時，p + r 和 r + q 都是一個平角。兩式同減 r 得 p = q。把同一直線兩旁的平角相加，可得同頂角之和為 360°。兩角即使頂點不同，也可以互餘或互補。'}},
  {title:{en:'Locate a pair at two intersections',zh:'在兩交點定位角對'},text:{en:'A transversal meets two lines at distinct points. Corresponding angles occupy the same relative position. Alternate interior angles lie inside and on opposite sides of the transversal; same-side interior angles lie inside on the same side. The text descriptions use the directed transversal from B towards A, so left and right still make sense after rotating the diagram.',zh:'截線在兩個不同點與兩線相交。同位角位於相同的相對位置；內錯角在內側、分居截線兩方；同旁內角在內側、位於截線同一方。文字以由 B 指向 A 的截線方向定義左右，旋轉圖形後仍可按此方向辨認。'}},
  {title:{en:'A position name is not an equality',zh:'位置名稱不等於相等關係'},text:{en:'These pair names apply even when the two lines are not parallel. Equality of corresponding/alternate interior angles, or a 180° same-side interior sum, needs an appropriate parallel premise or can be used as a parallel test. Do not silently add parallel arrows or a right-angle assumption to an unmarked sketch.',zh:'即使兩線不平行，仍可使用這些角對名稱。同位角或內錯角相等、同旁內角和為 180°，須有適當的平行條件，或可用來判定平行。不可自行在未標示的圖上加上平行或直角的假設。'}}],takeaway:{en:'Name the relation, list the givens and then choose the justified equality or sum. A number alone does not verify its geometric reason.',zh:'先辨關係、列出已知，再選用有根據的相等或總和；數值本身不能核實幾何理由。'},next:{en:'Next, distinguish using parallel lines from establishing that lines are parallel.',zh:'下一節，分清運用已知平行線和判定兩線平行。'}},
 {id:'GE-L2',families:['GE03','GE04','GE08'],title:{en:'Given parallel, or proving parallel?',zh:'已知平行，還是要判定平行？'},why:{en:'A property uses an existing premise; a parallel test establishes the premise from angle data.',zh:'性質以已知條件推論；平行判定則由角資料建立平行條件。'},before:{en:'Identify angle pairs and use straight-angle sums. Read the given and requested conclusion separately.',zh:'能辨認角對並使用平角總和；把已知條件和所求結論分開閱讀。'},goals:{en:['Draw a parallel through a bend and use the two transversals to find the angle there.','Apply the correct converse condition to test parallelism.','Distinguish a failed condition from insufficient information.'],zh:['過折點作平行線，用兩條截線求折點的夾角。','用正確的逆向條件判定平行。','分清條件不成立和資料不足。']},readiness:{en:'Same-side interior angles at two intersections are 112° and 68°. Do they establish parallel lines? What changes if 68° is replaced by 67°?',zh:'兩交點的同旁內角為 112° 和 68°，是否足以判定兩線平行？若把 68° 改為 67°，又如何？'},readinessAnswer:{en:'112+68=180, so the same-side interior condition establishes parallelism. With 112+67=179, that condition fails and parallel lines are ruled out for this specified pair.',zh:'112+68=180，所以同旁內角互補的條件可判定平行。若 112+67=179，這個指定角對不符合條件，可排除兩線平行。'},sections:[
  {title:{en:'Use the given premise',zh:'運用已知條件'},text:{en:'When l ∥ m is explicitly given, corresponding and alternate interior angles are equal; same-side interior angles sum to 180°. For corresponding angles P=68° and Q=x, x=68°. A target adjacent to the corresponding angle may need a second straight-angle step. If a broken line meets the parallels at 34° and 47° and turns back between them, draw a parallel ray through the bend inside the smaller angle. Each segment is a transversal. The parts add to 34° + 47° = 81°.',zh:'明確已知 l ∥ m 時，同位角及內錯角相等，同旁內角之和為 180°。若同位角 P=68°、Q=x，則 x=68°。若所求角與同位角相鄰，可能還須使用平角；若一條折線與兩條平行線分別成 34° 和 47°，並在兩線之間折返，可在折點的較小角內作平行射線。以兩段折線分別為截線，得到兩個內錯角，故折點的夾角為 34° + 47° = 81°。'}},
  {title:{en:'Reverse the reasoning carefully',zh:'小心逆向推理'},text:{en:'If a transversal gives equal corresponding or alternate interior angles, the two lines are parallel. The same-side interior test instead needs a sum of 180°. The pair must be the named pair at the two different intersections. Equal but unrelated angles do not establish the condition.',zh:'截線形成相等的同位角或內錯角，可判定兩線平行；同旁內角的判定則要求總和為 180°。必須是兩個不同交點的指定角對，兩個沒有相關位置的角即使相等，也不足以建立條件。'}},
  {title:{en:'No and insufficient are different',zh:'「否」與「資料不足」不同'},text:{en:'For a specified corresponding pair with different sizes, parallelism is ruled out: parallel lines would force equality. But vertically opposite angles at A are equal for every direction of the second target line. Without any linking information at B, those local equal angles leave parallelism undecided. Never use the drawing’s slant as an extra premise.',zh:'若指定的同位角不相等，便可排除平行，因平行必會令它們相等。但 A 的對頂角本來就相等，不論另一條目標線方向如何都一樣；若 B 沒有可連起兩線的資料，便未能判定平行。不可把圖形看起來的斜度加作已知條件。'}}],takeaway:{en:'Write the direction of the argument: parallel premise to angle conclusion, or angle condition to parallel conclusion.',zh:'說清推理方向：由平行條件推角的結果，或由角的條件推平行結論。'},next:{en:'Next, use a constructed parallel line to justify triangle angle rules.',zh:'下一節，透過所作的平行線證明三角形角定理。'}},
 {id:'GE-L3',families:['GE05','GE06','GE09'],title:{en:'From a diagram to a deduction',zh:'由圖形走向演繹推論'},why:{en:'A geometric theorem needs a chain of reasons that applies beyond one measured sketch.',zh:'幾何定理需要有理由的推理鏈，而不只是量度一幅圖。'},before:{en:'Use parallel-line and straight-angle facts. Distinguish the interior angle at C from the exterior sector after BC is extended.',zh:'能使用平行線與平角性質，並分清 C 的內角和 BC 延長後的外角區域。'},goals:{en:['Use an exterior angle to recover the interior angles and classify the triangle.','Prove the triangle-sum theorem using a constructed parallel.','Derive the exterior-angle result without circular reasoning.'],zh:['由外角求內角，並按內角把三角形分類。','利用所作的平行線證明三角形內角和定理。','不用循環論證推導外角結果。']},readiness:{en:'In triangle ABC, A=47° and B=68°. Is the interior C equal to 65° or 115°? Which sector would have the other value?',zh:'在三角形 ABC，A=47°、B=68°。內角 C 是 65° 還是 115°？另一個值屬於哪個角區域？'},readinessAnswer:{en:'C=180−47−68=65°. The exterior angle between CA and CD, after BC is extended beyond C, is 115°.',zh:'C=180−47−68=65°。BC 越過 C 延長至 D 後，CA 與 CD 之間的外角為 115°。'},sections:[
  {title:{en:'Identify the requested sector',zh:'辨認所求角區域'},text:{en:'An interior angle is inside the triangle. Extending BC beyond C creates the exterior angle ACD, adjacent to the interior angle at C. Those two sectors form a straight angle. The exterior angle equals the sum of the two remote interior angles, so subtracting one remote interior angle from the exterior angle gives the other. Compare the largest interior angle with 90° to classify the triangle as acute-angled, right-angled or obtuse-angled.',zh:'內角在三角形內部；把 BC 越過 C 延長，便形成與 C 內角相鄰的外角 ACD。這兩角合成平角；外角等於兩個不相鄰內角之和，因此可從外角減去一個內對角，求出另一個內對角。把最大內角與 90° 比較，便可把三角形分為銳角、直角或鈍角三角形。'}},
  {title:{en:'Construct and justify',zh:'作輔助線並給理由'},text:{en:'Construct uAv through A parallel to BC. With the labels in the proof figure, p=β and q=γ by alternate interior angles. Along the straight line at A, p+α+q=180°. Substitution gives α+β+γ=180°. The construction and each reason must be stated; the triangle-sum theorem cannot be used as its own starting proof.',zh:'過 A 作 uAv ∥ BC。按證明圖的標記，內錯角相等，故 p=β、q=γ。在 A 的平角上，p+α+q=180°；代入便得 α+β+γ=180°。須交代作圖和每個理由，不能以三角形內角和定理作為證明它自己的起點。'}},
  {title:{en:'Derive and review the exterior rule',zh:'推導並評閱外角定理'},text:{en:'Because B,C,D lie on one straight line, E+γ=180°. Compare this with α+β+γ=180° and obtain E=α+β. The proof uses the same relationships for any nondegenerate triangle. A typed number, a diagram measurement or a self-reviewed outline is not automatically a verified proof; the whole argument needs manual review.',zh:'因 B、C、D 共線，E+γ=180°；與 α+β+γ=180° 比較，得 E=α+β。相同關係適用於任何非退化三角形。單一數值、量角結果或自行比較過的提綱，都不會自動成為已核實證明；整個論證須人工評閱。'}}],takeaway:{en:'Name the angles, list the givens, justify each new relationship and distinguish calculation from proof.',zh:'說清各角、列出已知、逐步給理由，並分清計算和證明。'},next:{en:'Next, use triangle angle sums to work out the interior angle sum of a polygon.',zh:'下一步，把多邊形分成三角形，利用三角形內角和求多邊形的內角和。'}}
].map(lesson=>({...lesson,studyVersion:2}));
function angleLessonExamples(lesson,version=lesson.studyVersion){
 const ids=version===1?lesson.families.slice(0,2):lesson.families;
 return ids.map((id,i)=>generateAngle(id,lesson.id+':model-'+i));
}
const angleStaticModels={
 'GE-L1':[['GE01',{kind:'local-angles',mode:'straight',a:48,b:0}],['GE01',{kind:'local-angles',mode:'vertical',a:48,b:0}],['GE02',{pair:'corresponding',p:0,q:0}]],
 'GE-L2':[['GE04',{kind:'parallel-test',pair:'same',p:2,q:1,phiA:-22,phiB:-22,vertical:false,parallelGiven:false}],['GE04',{kind:'parallel-test',pair:'same',p:2,q:1,phiA:-22,phiB:-23,vertical:false,parallelGiven:false}],['GE03',{kind:'parallel-property',pair:'corresponding',p:0,q:0,phiA:22,phiB:22,vertical:false,parallelGiven:true}]],
 'GE-L3':[['GE05',{kind:'triangle-angles',A:47,B:68,C:65,target:'interior'}],['GE05',{kind:'triangle-angles',A:47,B:68,C:65,target:'exterior'}],['GE06',{kind:'triangle-proof'}]]
};
const angleReviewModels={
 'GE-L1':[['GE07',{mode:'opposite'}],['GE07',{mode:'turn'}]],
 'GE-L2':[['GE08',{kind:'parallel-bend',a:34,b:47}]],
 'GE-L3':angleBoundaryCases.map(({A,B,C})=>['GE09',{kind:'triangle-classification',A,B,C}])
};
function recordedAngleExamples(studied){
 const seen=new Map();
 for(const lesson of angleLessons){
  const prefix='lesson:'+lesson.id+':v';
  const revised=studied.includes(prefix+lesson.studyVersion);
  if(!revised&&!studied.includes(prefix+'1'))continue;
  const models=revised?[...angleStaticModels[lesson.id],...angleReviewModels[lesson.id]]:angleStaticModels[lesson.id];
  for(const [id,model] of models){
   const exposureKey=angleExposureKey(id,model);
   seen.set(exposureKey,{id,exposureKey});
  }
  for(const q of angleLessonExamples(lesson,revised?lesson.studyVersion:1))seen.set(q.exposureKey,q);
 }
 return [...seen.values()];
}

// src/renderers/basic-diagrams.mjs

// Only givens are pictured. A reverse power never reveals a factor count.
function basicDiagram(q,lang='en'){
 const d=q.diagram,z=lang==='zh';if(d?.type!=='basic-model')return '';
 let values,caption;
 if(d.kind==='digits'){values=[...String(d.n)];caption=z?`給定數 ${d.n}；檢查能否被 ${d.divisor} 整除。`:`Given number ${d.n}; test divisibility by ${d.divisor}.`;
  const width=d.divisor===4?2:d.divisor===8?3:0;
  if(width&&values.length<width)caption+=z?` 此數不足 ${width} 位，檢查整個數即可。`:` This number has fewer than ${width} digits, so use the whole number.`;
 }
 else if(d.kind==='power'){values=d.exponent===null?[`${z?'底數':'Base'}: ${d.base}`,`${z?'值':'Value'}: ${d.value}`,`${z?'指數':'Exponent'}: ?`]:[`${z?'底數':'Base'}: ${d.base}`,`${z?'指數':'Exponent'}: ${d.exponent}`];caption=z?'底數與指數的角色不同。':'The base and exponent have different roles.';}
 else if(d.kind==='split'){values=[String(d.n),`${d.left} × ${d.right}`];caption=z?'這是一次分拆；仍須檢查每個因數是否為質數。':'This is one split; check whether every factor is prime.';}
 else {values=d.numbers.map(String);caption=z?`求全部 ${d.numbers.length} 個給定數的${d.operation==='GCD'?'最大公因數':'最小公倍數'}。`:`Find the ${d.operation} for all ${d.numbers.length} given numbers.`;}
 return `<figure class="basic-figure"><div class="basic-cards" role="group" aria-label="${escape(caption)}">${values.map(v=>`<span>${escape(v)}</span>`).join('')}</div><figcaption>${escape(caption)}</figcaption></figure>`;
}

// src/renderers/basic-ladder.mjs


function bcLadderTable(numbers,operation,lang,worked,reverse=false){
  const z=lang==='zh',blank='____';
  const caption=worked?(z?'短除法示例':'One short-division method'):(z?'短除法記錄表（可自行加行）':'Short-division record (add rows as needed)');
  const {rows,bottom}=worked?shortDivision(numbers,operation,reverse):{rows:[],bottom:[]};
  const lines=worked?[...rows.map(r=>[r.divisor,...r.values]),[z?'末行':'Last row',...bottom]]:
    [[blank,...numbers],...Array.from({length:3},()=>[blank,...numbers.map(()=>blank)])];
  return `<table class="bc-ladder" data-ladder="${worked?'worked':'record'}"><caption>${caption}</caption><thead><tr><th scope="col">${z?'質數除數':'Prime divisor'}</th>${numbers.map((_,i)=>`<th scope="col">${z?`第 ${i+1} 欄`:`Column ${i+1}`}</th>`).join('')}</tr></thead><tbody>${lines.map(([divisor,...values])=>`<tr><th scope="row">${escape(divisor)}</th>${values.map(v=>`<td>${escape(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

function basicLadderDiagram(q,lang,worked=false){
  return bcLadderTable(q.model.numbers,q.model.operation,lang,worked);
}
function basicLadderResult(first,lang){
  if(!['2','3'].includes(String(first)))throw Error('Choose 2 or 3 as the first divisor.');
  const z=lang==='zh';
  return bcLadderTable([12,18,20],'lcm',lang,true,String(first)==='3')+
    `<p>${z?'兩條路徑的末行都是 1、3、5。左欄除數的乘積為 12，再乘以 1 × 3 × 5，得到最小公倍數 180。':'Both paths finish with 1, 3, 5. The left divisors multiply to 12. Multiplying by 1 × 3 × 5 gives the LCM, 180.'}</p>`;
}
function basicLadderExplorer(first,lang){
  const z=lang==='zh';
  return `<section class="panel"><h2>${z?'先除以 2 還是 3？':'What changes if you divide by 3 first?'}</h2><p>${z?'用短除法求 12、18、20 的最小公倍數。試兩個不同的起步點，留意哪些數照寫。':'Find the LCM of 12, 18 and 20. Try both starting divisors and watch which entries carry down unchanged.'}</p>
    <label for="bc-first">${z?'第一個質數除數':'First prime divisor'}</label> <select id="bc-first">${[2,3].map(p=>`<option${Number(first)===p?' selected':''}>${p}</option>`).join('')}</select>
    <div id="bc-ladder-result" aria-live="polite">${basicLadderResult(first,lang)}</div></section>`;
}

// src/renderers/percentage-diagrams.mjs

function percentageWorkTable(q,lang,worked=false){
 const zh=lang==='zh',m=q.model;
 let caption,headings,rows;
 if(q.diagram.type==='percentage-offers'){
  caption=zh?'兩店的折扣優惠':'Shop offers';
  headings=zh?['店舖','招牌','售價（港元）']:['Shop','Sale sign','Selling price (HK$)'];
  const [a,b]=percentagePrices(m);
  rows=[
   [zh?'甲店':'Shop A',`<span lang="zh-Hant">${percentageSaleSigns[m.paidA]}</span>`,worked?percentageDollars(a):''],
   [zh?'乙店':'Shop B',`<span lang="en">${m.offB}% off</span>`,worked?percentageDollars(b):'']
  ];
 }else{
  const growth=m.context==='archive',unit=growth?'GB':(zh?'港元':'HK$');
  caption=growth?(zh?'影片檔案庫的容量':'Video archive size'):(zh?'相機的價值':'Camera value');
  headings=[zh?'時間':'Time',unit];
  const known=m.target==='start'?m.periods:0;
  rows=percentagePeriodValues(m).map((value,i)=>{
   const period=i===0?(zh?'最初':'Start'):(zh?`第 ${i} ${growth?'學期':'年'}末`:`End of ${growth?'term':'year'} ${i}`);
   return [period,worked||i===known?value:''];
  });
 }
 return `<table class="pc-worktable" data-pc-table="${worked?'worked':'pupil'}"><caption>${caption}</caption><thead><tr>${headings.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([label,...cells])=>`<tr><th scope="row">${label}</th>${cells.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

// Only supplied information and reference structure appear before reveal.
function percentageDiagram(d,lang='en'){
 const z=lang==='zh';
 if(d.kind==='timeline'){
  const label=z?`先改變 ${d.r1}%，再以第一次改變後的值為基準改變 ${d.r2}%；最終值未知。`:`First change ${d.r1}%, then ${d.r2}% based on the changed value; final value unknown.`;
  return `<svg class="percentage-model" viewBox="0 0 480 140" role="img" aria-label="${label}"><g fill="#e0efeb" stroke="#176d65" stroke-width="2"><rect x="10" y="60" width="105" height="45" rx="8"/><rect x="185" y="60" width="105" height="45" rx="8"/><rect x="365" y="60" width="105" height="45" rx="8"/><path d="M120 82H178M170 75L178 82L170 89M295 82H358M350 75L358 82L350 89" fill="none"/></g><g fill="#173349" text-anchor="middle" font-size="17"><text x="62" y="88">${z?'原值':'Original'}</text><text x="237" y="88">${z?'新基準':'New base'}</text><text x="417" y="88">?</text><text x="149" y="40">${d.r1}%</text><text x="327" y="40">${d.r2}%</text></g></svg>`;
 }
 const label=z?'原值就是 100% 的基準量；此圖不顯示所求值。':'The original is the 100% reference; this diagram does not show the requested value.';
 return `<svg class="percentage-model" viewBox="0 0 480 115" role="img" aria-label="${label}"><rect x="30" y="45" width="420" height="32" rx="5" fill="#e0efeb" stroke="#176d65" stroke-width="2"/><g stroke="#176d65">${[1,2,3,4,5,6,7,8,9].map(i=>`<path d="M${30+i*42} 45V77"/>`).join('')}</g><g fill="#173349" text-anchor="middle" font-size="19"><text x="240" y="30">${z?'原值 = 100%':'Original = 100%'}</text><text x="240" y="105">${z?'先說清基準量':'Name the reference quantity first'}</text></g></svg>`;
}

// src/renderers/ratio-diagrams.mjs

function ratioWorkTable(q,lang,worked=false){
 const zh=lang==='zh',m=q.model;
 let caption,headings,rows,plan='';
 if(q.diagram.type==='ratio-link'){
  caption=zh?'統一 B 的份數':'Match the two B terms';
  headings=[zh?'比較':'Comparison','A','B','C'];
  rows=[['A:B',m.left[0],m.left[1],'—'],['B:C','—',m.right[0],m.right[1]],
   ['A:B:C',...(worked?linkedRatioTerms(m):['','',''])]];
 }else{
  caption=zh?'公園平面圖的長度':'Lengths on the park plan';
  headings=[zh?'線段或小徑':'Feature',zh?'圖上（厘米）':'Plan (cm)',zh?'實際（米）':'Ground (m)'];
  const values=planKeyValues(m);
  rows=[[zh?'參考線':'Reference line',m.referenceCm,m.referenceMetres],
   [zh?'小徑':'Path',worked||m.mode==='ground'?values.plan:'',worked||m.mode==='plan'?values.ground:'']];
  const planCm=m.mode==='ground'?m.given:m.given*m.referenceCm/m.referenceMetres;
  const pixelsPerCm=145/Math.max(m.referenceCm,planCm);
  const referenceWidth=m.referenceCm*pixelsPerCm,pathLength=planCm*pixelsPerCm;
  const left=105-referenceWidth/2,right=105+referenceWidth/2;
  // Four equal legs. The diagonals use a 3:4:5 triangle, so the whole path
  // and the reference line keep their labelled length ratio at every zoom.
  const pathStart=310-.45*pathLength;
  const pathPoints=[[0,0],[.2,-.15],[.45,-.15],[.65,0],[.9,0]]
   .map(([x,y])=>(pathStart+x*pathLength).toFixed(3)+','+(58+y*pathLength).toFixed(3)).join(' ');
  plan=`<svg class="rp-plan" viewBox="0 0 420 80" role="img" aria-label="${zh?'公園示意圖，長度見下表。':'Schematic park plan. The table gives the labelled lengths.'}"><rect x="1" y="1" width="418" height="78" rx="5" fill="#f2f7f5" stroke="#9cb6ac"/><g fill="none" stroke="#235b55" stroke-width="3"><line data-rp-reference x1="${left}" x2="${right}" y1="51" y2="51"/><path d="M${left} 46v10M${right} 46v10"/><polyline data-rp-path points="${pathPoints}"/></g><g fill="#183a38" font-size="14" text-anchor="middle"><text x="105" y="23">${zh?'參考線':'Reference line'}</text><text x="310" y="23">${zh?'小徑':'Path'}</text></g></svg>`;
 }
 return plan+`<table class="rp-worktable" data-rp-table="${worked?'worked':'pupil'}"><caption>${caption}</caption><thead><tr>${headings.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([label,...cells])=>`<tr><th scope="row">${label}</th>${cells.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

function ratioDiagram(d,lang='en'){
 const z=lang==='zh';
 if(d.kind==='parts'){
  const total=d.parts.reduce((a,b)=>a+b,0),unit=400/total;let x=40;
  const groups=d.parts.map((n,i)=>{const rects=Array.from({length:n},(_,j)=>`<rect x="${x+j*unit}" y="45" width="${unit}" height="32" fill="${['#d4eae4','#f5e3c4','#dce8f1'][i]}" stroke="#176d65"/>`).join(''),label=`<text x="${x+n*unit/2}" y="30">${'ABC'[i]}: ${n}</text>`;x+=n*unit;return label+rects;}).join('');
  return `<svg class="ratio-model" viewBox="0 0 480 110" role="img" aria-label="${z?'分配份數':'Ratio parts'}: ${d.parts.join(':')}. ${z?'未標出所求體積。':'The requested volume is not shown.'}"><g text-anchor="middle" font-size="18" fill="#173349">${groups}<text x="240" y="104">${z?'同一大小的份':'Equal-sized parts'}</text></g></svg>`;
 }
 if(d.kind==='table'){
  const labels={workers:['workers','人數'],input:['input','輸入'],output:['output','輸出']},label=s=>labels[s]?.[z?1:0]||s,height=50+d.rows.length*38;
  return `<svg class="ratio-model" viewBox="0 0 480 ${height}" role="img" aria-label="${label(d.left)} / ${label(d.right)}: ${d.rows.map(r=>r.join(' / ')).join('; ')}"><g fill="none" stroke="#8eaaa5"><rect x="60" y="4" width="360" height="${height-8}" rx="6"/><path d="M240 4V${height-4}M60 43H420"/>${d.rows.slice(1).map((_,i)=>`<path d="M60 ${81+i*38}H420"/>`).join('')}</g><g text-anchor="middle" fill="#173349" font-size="19"><text x="150" y="30">${label(d.left)}</text><text x="330" y="30">${label(d.right)}</text>${d.rows.map(([a,b],i)=>`<text x="150" y="${70+i*38}">${a}</text><text x="330" y="${70+i*38}">${b}</text>`).join('')}</g></svg>`;
 }
 return `<svg class="ratio-model" viewBox="0 0 480 150" role="img" aria-label="${z?'示意平面圖，不按螢幕比例；標示長度':'Schematic plan, not to screen scale; labelled length'} ${d.label}, 1:${d.scale}"><path d="M70 55H410V100H70Z" fill="#e0efeb" stroke="#176d65" stroke-width="2"/><path d="M70 30H410M70 23V37M410 23V37" fill="none" stroke="#173349"/><g text-anchor="middle" font-size="18" fill="#173349"><text x="240" y="22">${d.label}</text><text x="240" y="80">1:${d.scale}</text><text x="240" y="136">${z?'只用標示數值，不要量度':'Use labels; do not measure'}</text></g></svg>`;
}

// src/renderers/estimation-diagrams.mjs

function estimationReceipt(d,lang,worked=false){
 const zh=lang==='zh',prices=d.prices;
 const {down,up,lower,upper,total}=estimationReceiptTotals(prices);
 const cells=(a,b)=>worked?`<td>${a}</td><td>${b}</td>`:'<td></td><td></td>';
 const labels=zh?['貨品','售價','下捨入','上捨入']:['Item','Price','Round down','Round up'];
 const items=zh?['文件夾','一包標籤']:['Folder','Packet of labels'];
 return `<table class="ap-receipt" data-ap-receipt="${worked?'worked':'pupil'}"><caption>${zh?'文具售價（港元）':'Stationery prices (HK$)'}</caption><thead><tr>${labels.map(label=>`<th scope="col">${label}</th>`).join('')}</tr></thead><tbody>${prices.map((price,i)=>`<tr><th scope="row">${items[i]}</th><td>${estimationDecimal(price,2)}</td>${cells(down[i],up[i])}</tr>`).join('')}</tbody><tfoot><tr><th scope="row">${zh?'總額':'Total'}</th><td>${worked?estimationDecimal(total,2):''}</td>${cells(lower,upper)}</tr></tfoot></table>`;
}

function estimationDiagram(d,lang='en'){
 const z=lang==='zh',lo=Math.floor(d.n/d.step)*d.step,hi=lo+d.step,mid=(lo+hi)/2,x=40+(d.n-lo)*400/d.step;
 return `<svg class="estimation-model" viewBox="0 0 480 120" role="img" aria-label="${z?'原值':'Original'} ${d.n}; ${z?'相鄰倍數':'neighbouring multiples'} ${lo}, ${hi}; ${z?'中點':'midpoint'} ${mid}. ${z?'尚未標示捨入結果。':'No rounded result is selected.'}"><path d="M40 65H440M40 56V74M240 56V74M440 56V74" fill="none" stroke="#176d65" stroke-width="2"/><circle cx="${x}" cy="65" r="5" fill="#c77e43"/><g fill="#173349" text-anchor="middle" font-size="18"><text x="40" y="100">${lo}</text><text x="240" y="100">${mid}</text><text x="440" y="100">${hi}</text><text x="240" y="25">${z?'原值':'Original'} ${d.n}</text></g></svg>`;
}

// src/renderers/rational-diagrams.mjs
// Authored root/recurring notation is kept separate from the legacy polynomial renderer.
const riEscape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function rationalMath(text){
 const root=String(text).match(/^(-?)root\(([2-5]),(-?\d+)\)$/),recurring=String(text).match(/^rec\((\d+),(\d+)\)$/);
 let body;
 if(root){const radicand=`<mn>${root[3]}</mn>`;body=(root[1]?'<mo>−</mo>':'')+(root[2]==='2'?`<msqrt>${radicand}</msqrt>`:`<mroot>${radicand}<mn>${root[2]}</mn></mroot>`);}
 else if(recurring)body=`<mn>${recurring[1]}</mn><mo>.</mo><mover accent="true"><mn>${recurring[2]}</mn><mo>¯</mo></mover>`;
 else return null;
 const label=root?`${root[1]?'negative ':''}${root[2]==='2'?'square':root[2]==='3'?'cube':root[2]+'th'} root of ${root[3]}`:`${recurring[1]} point ${recurring[2]} recurring`;
 return `<math xmlns="http://www.w3.org/1998/Math/MathML" aria-label="${riEscape(label)}"><mrow>${body}</mrow></math>`;
}
function rationalDiagram(d,lang='en'){
 const z=lang==='zh';
 if(d.kind==='square'){
  const caption=z?`正方形面積為 ${d.area} 平方單位。邊長是未知量；圖形只表示正方形，並非按未知邊長的比例繪製。`:`A square has area ${d.area} square units. Its side is unknown; the figure shows the square relationship, not a measured side length.`;
  return `<figure class="rational-figure"><svg viewBox="0 0 440 140" role="img" aria-label="${riEscape(caption)}"><rect x="165" y="18" width="105" height="105" rx="2" fill="#e0f0ec" stroke="#196c65" stroke-width="2"/><text x="218" y="75">${d.area}</text><text x="145" y="75">?</text></svg><figcaption>${riEscape(caption)}</figcaption></figure>`;
 }
 if(d.kind==='line'){
  const caption=z?'等距整數刻度只供參考；未知數的位置尚未標出。請先比較平方，再畫出大約位置。':'Equally spaced integer marks are reference points. The unknown position is not marked. Compare squares, then sketch an approximate position.';
  const ticks=Array.from({length:d.max-d.min+1},(_,i)=>d.min+i).map(n=>{const x=35+(n-d.min)/(d.max-d.min)*370;return `<path d="M${x} 42v14"/><text x="${x}" y="82">${n}</text>`;}).join('');
  return `<figure class="rational-figure"><svg viewBox="0 0 440 105" role="img" aria-label="${riEscape(caption)}"><path d="M20 49H420" fill="none" stroke="#173349" stroke-width="2"/><g fill="none" stroke="#173349" stroke-width="2">${ticks}</g></svg><figcaption>${riEscape(caption)}</figcaption></figure>`;
 }
 return '';
}

// src/renderers/surds.mjs

const suEscape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Render only expressions accepted by the bounded parser. Preview preserves the
// entered expression rather than simplifying it and giving away a transformation.
function surdMath(input){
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
function surdPreview(input,lang='en'){
 if(!String(input).trim())return '';
 try{parseSurd(input);}catch{return lang==='zh'?'預覽暫不可用；可使用 2*sqrt(3) 或 sqrt(2)+sqrt(3)。':'Preview unavailable; try 2*sqrt(3) or sqrt(2)+sqrt(3).';}
 return surdMath(input)||`<span>${suEscape(input)}</span>`;
}

// src/renderers/construction.mjs
function constructionDiagram(d,lang='en'){
 const z=lang==='zh',worked=d.phase==='worked';
 const alt=worked?(z?'示意圖：AB 和 BC 均為單位長度，兩者垂直；M 是 AB 的中點，P 在射線 AB 上且位於 B 以外，BP 等於 AC。':'Illustration: AB and BC are perpendicular unit segments; M is the midpoint of AB; P lies beyond B on ray AB with BP equal to AC.'):(z?'已知線段 AB，指定為單位長度 1。沒有給出構作結果。':'Given segment AB is assigned unit length 1. No constructed target is shown.');
 const content=worked?`<path d="M30 145H319.71M150 145V25L30 145" class="construction-line"/><path d="M138 145V133H150" class="construction-line"/><path d="M90 139V151" class="construction-line"/><text x="30" y="171">A</text><text x="150" y="171">B</text><text x="90" y="171">M</text><text x="150" y="18">C</text><text x="319.71" y="171">P</text><text x="90" y="132">1</text><text x="169" y="88">1</text>`:`<path d="M40 45H160M40 39V51M160 39V51" class="construction-line"/><text x="40" y="73">A</text><text x="160" y="73">B</text><text x="100" y="34">1</text>`;
 const caption=worked?(z?'由構作可知 AM = 1/2；由畢氏定理 AC = sqrt(2)；用圓規取 BP = AC，故 AP = 1+sqrt(2)。顯示位置只作示意，不能用像素或尺量結果評定正確性。':'Construction gives AM = 1/2; Pythagoras gives AC = sqrt(2). A compass transfers BP = AC, so AP = 1+sqrt(2). Display coordinates are illustrative and are never used to mark a drawing.'):(z?'AB = 1 是指定的準確單位，並非畫面上的厘米讀數。用無刻度直尺和圓規繼續構作。':'AB = 1 is the given exact unit, not a centimetre measurement on the screen. Continue with an unmarked straightedge and compass.');
 return `<figure class="construction-figure" data-phase="${worked?'worked':'unit'}"><svg viewBox="0 0 ${worked?'350 185':'220 85'}" role="img" aria-label="${alt}">${content}</svg><figcaption>${caption}</figcaption></figure>`;
}

// src/renderers/inequality-diagrams.mjs
// Coordinates illustrate bounded exact rational data; answer checks never use pixels.
const liEscape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function inequalityLine(d,lang='en'){
 if(d?.type!=='inequality-line')return '';
 const b=Number(d.boundary.n)/Number(d.boundary.d),min=Math.floor(b)-2,max=Math.ceil(b)+2,pos=v=>35+(v-min)*370/(max-min),x=pos(b),left=['<','≤'].includes(d.relation),closed=['≤','≥'].includes(d.relation),z=lang==='zh';
 const exact=d.boundary.d==='1'?d.boundary.n:d.boundary.n+'/'+d.boundary.d;
 const description=z?`臨界值 ${exact}，${closed?'實心':'空心'}端點，射線向${left?'左':'右'}無限延伸。`:`Boundary ${exact}, ${closed?'filled':'open'} endpoint, ray extends ${left?'left':'right'} without bound.`;
 return `<span class="inequality-option"><svg class="inequality-line" viewBox="0 0 440 106" role="img" aria-label="${liEscape(description)}" data-boundary="${liEscape(exact)}" data-included="${closed}" data-direction="${left?'left':'right'}"><path d="M20 55H420M20 55l7 -4m-7 4l7 4M420 55l-7 -4m7 4l-7 4" fill="none" stroke="#173349" stroke-width="1.5"/>${Array.from({length:max-min+1},(_,i)=>{const v=min+i;return `<path d="M${pos(v)} 50v10" stroke="#173349"/><text x="${pos(v)}" y="82" text-anchor="middle">${v}</text>`;}).join('')}<path class="inequality-ray" d="M${x} 55H${left?20:420}l${left?9:-9} -7m${left?-9:9} 7l${left?9:-9} 7" fill="none" stroke="#176d65" stroke-width="4"/><circle class="inequality-endpoint" cx="${x}" cy="55" r="6" fill="${closed?'#176d65':'white'}" stroke="#176d65" stroke-width="3"/><text x="${x}" y="28" text-anchor="middle">${liEscape(exact)}</text></svg></span>`;
}

// src/renderers/index-math.mjs
// This is a notation preview, not evaluation. The typed string remains the accessible name.
function ixEscape(x){return String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function indexMath(input){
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

// src/lessons/polygons.mjs

const polygonPaperTitles = {
  foundation: polygonText('Polygons (Foundation)', '多邊形（基礎）'),
  all: polygonText('Polygons', '多邊形')
};

const polygonLessonTurns = [44, 45, 46];

const polygonLessons = [
  {
    id: 'PG-L1', studyVersion: 2, classification: 'foundation', families: ['PG01', 'PG10'],
    title: polygonText('What makes a polygon regular?', '怎樣判斷正多邊形？'),
    intro: polygonText('Decide what you need to know about a tile before calling it regular.', '拿起一塊磚，要知道哪些資料，才能判斷它是否正多邊形？'),
    think: polygonText('A square frame has four hinged corners. Push one corner sideways without changing the lengths of the rods. Which property can change?', '正方形框架的四角裝有活動鉸鏈。保持四根桿的長度，把一個角推向一旁。甚麼性質會改變？'),
    reveal: polygonText('The four lengths stay equal, but the corners can open or close. The new rhombus is regular only when all its angles are equal too.', '四邊仍然等長，但角可以張開或收窄。所得菱形還須四角相等，才是正多邊形。'),
    steps: [
      polygonText('A regular polygon has equal side lengths and equal interior angles. Rotate it or change its size and both conditions still hold.', '正多邊形的各邊等長，各內角也相等。把它旋轉、放大或縮小，這兩項性質仍然成立。'),
      polygonText('A square passes both checks. A rectangle whose adjacent sides differ passes only the angle check. A rhombus with an acute corner passes only the side check.', '正方形符合兩個條件。長和闊不同的長方形只有各角相等。有銳角的菱形則只有各邊相等。'),
      polygonText('Join an equilateral triangle to the top edge of a square with the same side length. Trace the five sides of the outside boundary. All five sides are equal, yet the roof angle is 60° and the base angles are 90°. A hexagon can have six 120° angles while its sides alternate between 3 cm and 5 cm. Each shape gives a counterexample to a different claim about regularity.', '把等邊三角形的一邊與同邊長正方形的上邊拼合，沿兩個圖形的外圍描出五邊形。五邊等長，但屋頂角為 60°，底部兩角各為 90°。六邊形也可以有六個 120° 內角，而邊長 3 cm 和 5 cm 交替排列。這兩個圖形分別可用作反例，檢驗有關正多邊形的兩種說法。')
    ]
  },
  {
    id: 'PG-L2', studyVersion: 2, classification: 'foundation', families: ['PG02', 'PG03', 'PG11'],
    title: polygonText('Cut a polygon into triangles', '把多邊形分成三角形'),
    intro: polygonText('Use a triangle’s 180° to find a whole angle sum, then decide when you can find one angle.', '利用三角形的 180° 求出內角和，再判斷何時可以求其中一角。'),
    think: polygonText('Imagine a rectangle with a smaller rectangle cut out of one corner, leaving an L shape. Trace the outline. How many corners count, including the inward one?', '想像從長方形的一角剪去一個較小的長方形，留下 L 形。沿邊界數一圈，把凹角也算在內，共有多少個頂點？'),
    reveal: polygonText('The L has six corners. Draw diagonals from the inward corner to its three non-neighbouring vertices. The four triangles account for all the angles, including the reflex angle.', 'L 形有六個頂點。從凹頂點連到三個不相鄰的頂點，所得四個三角形的角剛好組成全部內角，包括該反角。'),
    figure: {type: 'polygon-model', kind: 'outline', outline: 'l-hexagon', n: 6},
    steps: [
      polygonText('In a convex n-sided polygon, draw the diagonals from one vertex. They split the interior into n − 2 triangles. Each triangle contributes 180°, so the interior angle sum is (n − 2) × 180°.', '在凸 n 邊形內，從一個頂點畫出所有對角線，便得到 n − 2 個三角形。每個三角形的內角和是 180°，所以多邊形內角和是 (n − 2) × 180°。'),
      polygonText('For an inward corner, choose cuts that lie inside the outline. A simple concave polygon has the same sum as a convex polygon with the same number of sides. The inward corner contributes its full interior angle, which exceeds 180°.', '圖形有凹頂點時，選取完全在圖內的對角線。沒有自相交的凹多邊形與邊數相同的凸多邊形有相同的內角和，凹頂點要計入整個大於 180° 的內角。'),
      polygonText('You can divide the sum by n to find the size of each angle when all the angles are equal. A regular polygon meets this condition. If the angles differ, that division gives their mean.', '若各內角相等，把總和除以 n 便得到每個內角的度數。正多邊形符合這個條件。若各角大小不同，同樣的除法只會得到平均角度。'),
      polygonText('At an inward corner, the interior is on the filled side of the boundary. Find that angle by subtracting the other interior angles from the total. Check that your result is between 180° and 360°.', '凹頂點的內角在圖形有陰影的一側。從內角和減去其餘內角，再檢查答案是否介乎 180° 與 360° 之間。')
    ]
  },
  {
    id: 'PG-L3', studyVersion: 2, classification: 'foundation', families: ['PG04', 'PG12'],
    title: polygonText('Walk the exterior angles', '沿邊界走一圈看外角'),
    intro: polygonText('Think of an exterior angle as the change of direction when you reach a corner.', '走到頂點時，轉向下一條邊所轉的角度，就是外角。'),
    think: polygonText('Walk anticlockwise around a convex polygon and stop facing your starting direction. How far have you turned altogether?', '沿凸多邊形逆時針走一圈，最後再次面向出發時的方向。合共轉了多少度？'),
    reveal: polygonText('The boundary makes you turn left at every vertex. One complete circuit gives one complete turn, 360°.', '每到一個頂點，你都向左轉。沿邊界走完一圈，剛好轉了一周，即 360°。'),
    figure: {type: 'polygon-model', kind: 'exterior'},
    steps: [
      polygonText('Extend the side you arrived on straight ahead. The angle between that extension and the next side is the exterior turn. It adds to the adjacent interior angle to give 180°.', '把剛走過的邊沿前進方向延長。延長線與下一條邊之間的夾角就是轉向的外角。這個角與相鄰的內角合共為 180°。'),
      polygonText('Take one such exterior angle at each vertex of a convex n-sided polygon. All n pairs add to n × 180°. Subtract the interior angle sum (n − 2) × 180°. The difference is 360° for every n.', '在凸 n 邊形每個頂點各取一個這樣的外角，n 對內、外角合共 n × 180°。減去內角和 (n − 2) × 180°，無論邊數多少，餘下都是 360°。'),
      polygonText('A regular polygon shares that turn equally, giving 360° ÷ n at each corner. On an irregular route, subtract the known turns from 360° to find a missing turn.', '正多邊形的各外角相等，每次轉向 360° ÷ n。在各轉角大小不同的路線上，可用 360° 減去已知轉角，求出餘下的一角。')
    ]
  },
  {
    id: 'PG-L4', classification: 'non-foundation', families: ['PG05', 'PG06'],
    title: polygonText('Which tiles fit together?', '哪些磚塊能密鋪平面？'),
    intro: polygonText('Look for a patch that meets at a point and repeats in two directions.', '先看磚塊能否在一點拼合，再看拼好的圖案能否向兩個方向延展。'),
    think: polygonText('Three regular pentagons meet at a point. Each contributes 108°. How much of a turn is left?', '把三個正五邊形的頂點拼在一起，每個內角是 108°。還剩多少度的空隙？'),
    reveal: polygonText('Three corners fill 324°, leaving 36°. A fourth corner would overlap. A regular pentagon cannot tile the plane edge to edge by itself.', '三個內角佔 324°，留下 36° 空隙。再加一塊就會重疊，所以單用正五邊形不能逐邊相接密鋪平面。'),
    steps: [
      polygonText('Identical regular tiles meeting edge to edge must fit a whole number of their interior angles around a point. Six equilateral triangles, four squares or three regular hexagons fill a turn. Rows of these tiles extend across the plane.', '用同一款正多邊形逐邊相接密鋪，必須能以整數個內角圍滿一點。六個等邊三角形、四個正方形或三個正六邊形各可圍成一周，且可排列成行，密鋪平面。'),
      polygonText('A regular polygon with seven or more sides has each angle greater than 120° and less than 180°. Two leave space and three overlap. The remaining case, the regular pentagon, also leaves a gap.', '正七邊形或邊數更多的正多邊形，每個內角都大於 120° 而小於 180°。兩塊會留空隙，三塊則重疊。餘下的正五邊形也不能剛好拼合。'),
      polygonText('Every triangle tiles in congruent pairs that form parallelograms. Copies of any simple quadrilateral also tile. Half-turns about side midpoints fit whole edges together and bring its four different corners around a point.', '任何三角形都能用兩個全等複本拼成平行四邊形，再密鋪平面。任何沒有自相交的四邊形也可密鋪：繞邊的中點旋轉半周，複本的整條邊便能重合，原圖的四個角正好拼在一點周圍。')
    ]
  },
  {
    id: 'PG-L5', classification: 'non-foundation', families: ['PG07', 'PG08'],
    title: polygonText('One compass opening, two constructions', '同一圓規張幅，兩種作圖'),
    intro: polygonText('Use equal radii to construct an equilateral triangle and a regular hexagon.', '利用相等的半徑作等邊三角形和正六邊形。'),
    think: polygonText('A chord of a circle has the same length as its radius. Join the two ends to the centre. What can you say about all three sides?', '圓內有一條弦與半徑等長。把弦的兩端連至圓心，所得三角形的三邊有甚麼關係？'),
    reveal: polygonText('The two radii and the chord have the same length. The triangle is equilateral, so the angle at the centre is 60°.', '兩條半徑和弦的長度相等，所得的是等邊三角形，所以圓心角為 60°。'),
    steps: [
      polygonText('To build on a segment AB, put the compass point at A, open it to B and draw an arc. Keep the opening, switch centres to B and draw a second arc. Join either intersection to A and B.', '以線段 AB 為邊作圖時，把圓規尖端放在 A，張開至 B 畫弧。保持張幅，改以 B 為圓心再畫弧。把任一交點分別連至 A 及 B。'),
      polygonText('To build in a circle, transfer its radius as a chord. After marking the first chord, each new compass arc meets the original circle at the previous point and the next point. Always choose the next point, moving in the same direction.', '在圓內作圖時，以半徑為弦長。截取第一條弦後，每次所畫圓弧與原來的圓有兩個交點：上一點和下一點。每次選下一點，沿同一方向前進。'),
      polygonText('Use the unmarked straightedge to join points. Keep your arcs on the page so a reader can follow how you made each new point.', '用無刻度直尺連接所取各點。保留圖上的圓弧，讓別人看得出各點是如何作成的。')
    ]
  },
  {
    id: 'PG-L6', classification: 'enrichment', families: ['PG09'],
    title: polygonText('Find the chord of a regular pentagon', '找出正五邊形的弦長'),
    intro: polygonText('Explore how a midpoint and two circles give an exact side for five equal steps.', '探究如何利用一個中點和兩個圓，作出正五邊形的準確邊長。'),
    think: polygonText('A hexagon uses a radius-length chord. An inscribed regular pentagon has fewer sides. Should its chord be longer or shorter?', '正六邊形的弦長等於半徑。正五邊形的邊數較少，在同一個圓上，它的弦應較長還是較短？'),
    reveal: polygonText('Longer. Each pentagon chord spans 72° at the centre, compared with 60° for a hexagon chord.', '較長。每條正五邊形的邊在圓心所對的角是 72°，正六邊形的則是 60°。'),
    steps: [
      polygonText('Draw a horizontal diameter through O with right endpoint A. Construct its perpendicular bisector to get the upper point T of the circle. To bisect a segment, draw equal arcs from its endpoints above and below it, using a radius greater than half the segment. Join the two arc intersections.', '過圓心 O 作水平直徑，右端點為 A。作這條直徑的垂直平分線，與圓周上方交於 T。作垂直平分線時，以線段兩端為圓心、用大於線段一半的相同半徑，分別在兩側畫弧，連接兩個弧的交點。'),
      polygonText('Use that same bisector construction on OA to locate its midpoint M. Draw an arc centred at M through T. Where it crosses the horizontal diameter to the left of O, mark X. Transfer TX as a chord on the original circle, taking five steps from T in the same direction.', '用同一作圖方法找出 OA 的中點 M。以 M 為圓心、MT 為半徑畫弧，與水平直徑在 O 左方交於 X。以 TX 為原圓的弦長，從 T 起沿同一方向依次截取五次。'),
      polygonText('For an optional length check, take the radius as 1. Pythagoras gives MT = √5/2, so OX = (√5 − 1)/2. In right triangle TOX, TX² = (5 − √5)/2. This equals the squared chord for a 72° central angle, since that chord has square 2 − 2 cos 72° and cos 72° = (√5 − 1)/4.', '可選做弦長驗算：取半徑為 1。由畢氏定理，MT = √5/2，所以 OX = (√5 − 1)/2。在直角三角形 TOX 中，TX² = (5 − √5)/2。72° 圓心角所對弦長的平方是 2 − 2 cos 72°。代入 cos 72° = (√5 − 1)/4，正好得到同一結果。')
    ]
  }
];

function polygonLessonExamples(lesson, version = lesson.studyVersion || 1) {
  const families = version === 1 ? lesson.families.filter(id => !['PG10', 'PG11', 'PG12'].includes(id)) : lesson.families;
  return families.map(id => generatePolygon(id, lesson.id + '-example-' + id));
}

function recordedPolygonExamples(studied) {
  const examples = [];
  for (const lesson of polygonLessons) {
    const prefix = 'lesson:' + lesson.id + ':v';
    const version = lesson.studyVersion && studied.includes(prefix + lesson.studyVersion) ? lesson.studyVersion : 1;
    if (!studied.includes(prefix + version)) continue;
    examples.push(...polygonLessonExamples(lesson, version));
    if (lesson.id === 'PG-L1') {
      for (const shape of ['square', 'rectangle', 'rhombus']) examples.push({exposureKey: 'PG01:' + shape});
      if (version === 2) examples.push({exposureKey: 'PG10:equal-sides'}, {exposureKey: 'PG10:equal-angles'});
    }
    if (lesson.id === 'PG-L2') examples.push({exposureKey: 'PG02:l-hexagon:6'});
    if (lesson.id === 'PG-L3' && version === 2) {
      for (const turn of polygonLessonTurns) examples.push({exposureKey: 'PG12:' + turn});
    }
    if (lesson.id === 'PG-L4') {
      for (const n of [3, 4, 5, 6]) examples.push({exposureKey: 'PG05:' + n});
      examples.push({exposureKey: 'PG-drawing:triangleTile'}, {exposureKey: 'PG-drawing:quadTile'});
    }
  }
  return examples;
}

// src/lessons/coordinates.mjs

const coordinateUnitTitle = coordinateText('Rectangular coordinates','直角坐標');
const coordinateMirrors = [-2,-1,0,1];

function coordinateMirrorExample(k) {
  if (!coordinateMirrors.includes(k)) throw Error('Unknown mirror line.');
  const original = [-2,1], image = [2*k-original[0],1];
  return {diagram:{type:'coordinate-grid',kind:'reflect',original,image,mirror:{axis:'x',k},inverse:false},
    exposureKey:`RC-transform:reflect:${original}:${image}:x${k}`};
}

const coordinateLessons = [
  {
    id:'RC-L1', families:['RC01','RC02'],
    title:coordinateText('Find a meeting point on a map', '在地圖上找集合點'),
    intro:coordinateText('Use two crossing axes to give a place an address. Read a point from a grid, then place a point from its ordered pair.', '用兩條相交的坐標軸表示位置。先讀出格點的坐標，再按序偶在方格上標點。'),
    think:coordinateText('A friend gives you two numbers to find a seat. What else must you agree on before those numbers locate one seat?', '朋友給你兩個數字，要你找出一個座位。你們還要先約定甚麼，才可以確定位置？'),
    reveal:coordinateText('Agree on a starting point, the directions, the scale and the order. Switching the row and column usually takes you to a different seat.', '先約定起點、方向、刻度和次序。把行和列調換，通常會走到另一個座位。'),
    steps:[
      coordinateText('The horizontal x-axis and vertical y-axis meet at right angles at the origin O, with coordinates (0, 0). Check how much one grid interval represents.', '水平的 x 軸和鉛垂的 y 軸在原點 O 垂直相交。原點的坐標是 (0, 0)。先看相鄰兩條格線之間代表多少個單位。'),
      coordinateText('In (x, y), the first number measures horizontal displacement, positive to the right. The second measures vertical displacement, positive upwards. A zero means there is no move in that direction.', '序偶 (x, y) 的第一個數表示橫向位移，向右為正。第二個數表示鉛垂位移，向上為正。某個坐標是零，表示沿該方向沒有移動。'),
      coordinateText('To read a point, project it onto each axis and read the scales. To plot one, do the reverse. The signs in quadrants I, II, III and IV are (+,+), (−,+), (−,−) and (+,−). Points on the axes lie outside the four quadrants.', '要讀出坐標，從該點分別向兩軸作垂線，再讀刻度。標點時反過來做。第一至第四象限的坐標符號依次是 (+,+)、(−,+)、(−,−)、(+,−)。軸上的點不屬於任何象限。')
    ]
  },
  {
    id:'RC-L2', studyVersion:2, families:['RC03','RC09'],
    title:coordinateText('Measure along a row or column', '沿同一行或同一列量距離'),
    intro:coordinateText('Use the coordinate that changes to measure a horizontal or vertical segment.', '找出改變了的坐標，量度水平或鉛垂線段的長度。'),
    think:coordinateText('Walk from one grid point to another on the same row, then walk back. Which changes when you turn around, the direction or the distance?', '沿同一行從一個格點走到另一個，再沿原路折返。改變的是方向還是距離？'),
    reveal:coordinateText('The return walk has the opposite direction and covers the same number of intervals. Distance measures the length of the journey.', '折返的方向相反，經過的間隔數相同。距離量度的是路程的長度。'),
    steps:[
      coordinateText('On a horizontal line the y-coordinates agree. Read the two x-coordinates and subtract the smaller from the larger.', '在水平線上，兩點的 y 坐標相同。讀出兩個 x 坐標，用較大的減去較小的。'),
      coordinateText('On a vertical line the x-coordinates agree. Compare the y-coordinates in the same way. For a segment that crosses an axis, count the distance on both sides of it.', '在鉛垂線上，兩點的 x 坐標相同。用相同方法比較 y 坐標。線段若跨過一條軸，軸兩旁的距離都要計算。'),
      coordinateText('Check by counting intervals on the grid. Counting both endpoint dots gives one too many. Read the scale before converting intervals to units.', '數一數方格的間隔以核對答案。若把兩端的點都算入，會多算一個。把間隔數換算成長度前，先看刻度。'),
      coordinateText('To place a missing endpoint, start at the given point. Divide the distance by the units per interval, count that many intervals in the stated direction, and keep the other coordinate fixed.', '要標示另一個端點，先從已知的點出發。把距離除以每格的單位數，沿指定方向移動所得的格數，另一個坐標保持不變。')
    ]
  },
  {
    id:'RC-L3', studyVersion:2, families:['RC04','RC05','RC10'],
    title:coordinateText('Build an area from simpler shapes', '把圖形分拆或填補來求面積'),
    intro:coordinateText('Use horizontal and vertical distances to measure a base and its perpendicular height. Fill a missing corner to handle a more complex outline.', '利用水平與鉛垂距離量出底和相應的垂直高度。遇到較複雜的輪廓，可先補上缺角。'),
    think:coordinateText('A tent-shaped triangle sits on a horizontal base. If its top slides sideways along a horizontal line, what happens to its height and its area?', '一個帳篷形的三角形以水平線段為底。若頂點沿水平線向旁邊移動，高和面積有甚麼變化？'),
    reveal:coordinateText('The perpendicular gap from the top to the base line stays the same. With the same base and height, the area stays the same even though the sloping sides can change.', '頂點至底所在直線的垂直距離相同。底和高不變，面積也不變，即使斜邊的長度可能改變。'),
    steps:[
      coordinateText('For a rectangle, find its horizontal and vertical lengths from coordinate differences. Their product counts unit squares.', '對於長方形，利用坐標之差求水平及鉛垂長度。兩者相乘，就是單位正方形的數目。'),
      coordinateText('For a triangle on a horizontal base, take the vertical gap to the opposite vertex. For a vertical base, use the horizontal gap. The area is half the base times its perpendicular height.', '三角形的底若是水平的，便量度對頂點與底之間的鉛垂距離。底若是鉛垂的，就量度水平距離。面積等於底乘相應的高，再除以二。'),
      coordinateText('For a cut-out corner, complete an outer rectangle and subtract the missing rectangle or right triangle. Alternatively, split the shaded region into pieces that meet along their edges and add their areas.', '遇到缺角時，可先補成外接長方形，再減去缺角處的長方形或直角三角形面積。也可把陰影部分分成沿邊相接的小塊，將各塊面積相加。'),
      coordinateText('When all three sides of a triangle slope, draw the smallest rectangle around it with sides along grid lines. Label the outside pieces and subtract each of their areas once.', '若三角形的三條邊都是斜的，沿格線畫出剛好包圍它的最小長方形。標示外面的各塊，逐一減去它們的面積。')
    ]
  },
  {
    id:'RC-L4', studyVersion:2, families:['RC06','RC11'],
    title:coordinateText('Move a point and retrace its steps', '平移一點，再沿原路返回'),
    intro:coordinateText('Describe a translation by its horizontal and vertical moves. Use the image to work backwards to the original.', '以橫向和鉛垂位移描述平移，並由像逆推原來的點。'),
    think:coordinateText('A map marker slides west, then north. Which move changes its x-coordinate? How would you retrace the journey?', '地圖上的標記先向西、再向北移。哪一步改變 x 坐標？怎樣沿原路返回？'),
    reveal:coordinateText('West changes x and north changes y. To retrace exactly, go south the same distance and then east the same distance.', '向西移改變 x 坐標，向北移改變 y 坐標。要沿原路返回，先向南，再向東，兩段各走回相應的距離。'),
    steps:[
      coordinateText('Call the starting point P and its image P′. A right or upward move adds to the relevant coordinate. A left or downward move subtracts.', '把原來的點記為 P，像記為 P′。向右或向上移會增加相應坐標，向左或向下移會令它減少。'),
      coordinateText('Track the two moves separately. Moving only horizontally leaves y fixed, and moving only vertically leaves x fixed.', '分別記錄兩個方向的位移。只橫向移動時，y 坐標不變；只沿鉛垂方向移動時，x 坐標不變。'),
      coordinateText('When P′ is given, reverse each move before reading P. Check by applying the stated translation to your proposed original point.', '若已知 P′，把每段位移反向，找出 P，再把題目所述的平移施於所得的點來核對。'),
      coordinateText('If a pair A and A′ shows the translation, subtract each coordinate of A from the corresponding coordinate of A′. Apply both signed changes to any other original point, or reverse them from its image.', '若以 A 和 A′ 表示平移，把 A′ 的兩個坐標分別減去 A 的相應坐標。對其他原來的點施以這兩個有向位移，若由像出發，則反向還原。')
    ]
  },
  {
    id:'RC-L5', studyVersion:2, families:['RC07'],
    title:coordinateText('Reflect across a grid line', '對一條格線作反射'),
    intro:coordinateText('Use the mirror line as your reference. The image is the same perpendicular distance on the other side.', '以反射軸為基準，在另一側取相同的垂直距離，找出像。'),
    think:coordinateText('Fold graph paper along a vertical line away from the y-axis. How could you find the mirror image of a dot without folding?', '沿一條與 y 軸相隔幾格的鉛垂線對摺方格紙。若不摺紙，可以怎樣找出一點的像？'),
    reveal:coordinateText('Stay on the same row. Count across to the fold, then continue the same number of intervals beyond it. A dot on the fold stays in place.', '留在同一行，數出到摺線的格數，再越過摺線數相同的格數。摺線上的點留在原位。'),
    steps:[
      coordinateText('A line x = k is vertical. Reflecting in it keeps y fixed. A line y = k is horizontal. Reflecting in it keeps x fixed.', '直線 x = k 是鉛垂線，對它反射時 y 坐標不變。直線 y = k 是水平線，對它反射時 x 坐標不變。'),
      coordinateText('Measure from the specified mirror line, including when it is offset from an axis. When the mirror is the y-axis, x changes sign. When the mirror is the x-axis, y changes sign.', '從題目指定的反射軸開始量距離，尤其要留意它是否與坐標軸相隔數格。以 y 軸為反射軸時，x 坐標變號；以 x 軸為反射軸時，y 坐標變號。'),
      coordinateText('Reflecting the image in the same line returns the original. Check that the two points lie on a perpendicular to the mirror and are equally far from it.', '把像對同一直線再反射，便得到原來的點。核對兩點是否位於反射軸的同一條垂線上，並與反射軸等距。')
    ]
  },
  {
    id:'RC-L6', families:['RC08'],
    title:coordinateText('Make quarter-turns about the origin', '繞原點作四分之一周旋轉'),
    intro:coordinateText('Trace 90° turns about O in either direction, and reverse a rotation to recover the original point.', '沿順時針或逆時針方向繞 O 逐次轉 90°，也可逆轉找回原來的點。'),
    think:coordinateText('A point starts on the positive x-axis. Which axis does it reach after a quarter-turn anticlockwise? Where would a clockwise quarter-turn take it?', '一點從 x 軸的正半軸出發。逆時針轉四分之一周後到達哪條半軸？若順時針轉，又會到達哪裏？'),
    reveal:coordinateText('Anticlockwise takes the point to the positive y-axis. Clockwise takes it to the negative y-axis. The point stays the same distance from O throughout.', '逆時針轉會到達 y 軸的正半軸，順時針轉則到達 y 軸的負半軸。旋轉期間，點與 O 的距離一直不變。'),
    steps:[
      coordinateText('Trace the ray from O to P with your finger. An anticlockwise quarter-turn sends a rightward move upwards and an upward move leftwards. Thus (x, y) becomes (−y, x).', '用手指沿着由 O 指向 P 的射線。逆時針轉四分之一周，向右變成向上，向上變成向左。因此 (x, y) 變成 (−y, x)。'),
      coordinateText('A clockwise quarter-turn sends (x, y) to (y, −x). Two quarter-turns send both coordinates to their opposites, whichever direction you turn. Four quarter-turns complete one revolution.', '順時針轉四分之一周，(x, y) 變成 (y, −x)。無論向哪個方向，連轉兩個直角後，兩個坐標都變成各自的相反數。轉四個直角就是一周。'),
      coordinateText('For a larger multiple of 90°, remove any full turns and trace the rest. To find P from P′, keep the angle and reverse the direction of rotation.', '若角度是較大的 90° 倍數，先扣去完整的周數，再處理餘下的轉動。由 P′ 求 P 時，角度相同，旋轉方向相反。')
    ]
  }
];

function coordinateLessonExamples(lesson, version = lesson.studyVersion || 1) {
  // Choose contrasting worked diagrams, including a forward and inverse case for each transformation.
  const seeds = {RC01:[2], RC02:[3], RC03:[3,4], RC04:[0,8], RC05:[1,2], RC06:[3,0], RC07:[3,7], RC08:[3,1]};
  if (version >= 2) Object.assign(seeds,{RC09:[1,2], RC10:[4], RC11:[0,5]});
  return lesson.families.flatMap(id=>(seeds[id] || []).map(n=>generateCoordinate(id,`${lesson.id}-example-${id}-${n}`)));
}

function recordedCoordinateExamples(studied) {
  const visited = coordinateLessons.filter(l => studied.includes('lesson:'+l.id+':v1') || studied.includes('lesson:'+l.id+':v'+(l.studyVersion || 1)));
  const examples = visited.flatMap(l => coordinateLessonExamples(l, studied.includes('lesson:'+l.id+':v2') ? 2 : 1));
  if (studied.includes('lesson:RC-L5:v2')) examples.push(...coordinateMirrors.map(coordinateMirrorExample));
  if (visited.some(l=>l.id==='RC-L1')) {
    for (const tick of [1,2]) examples.push({exposureKey:`RC-location:${tick}:0,0`});
  }
  return examples;
}

// src/lessons/organisation.mjs

const organisationUnitTitle=dataText('Organisation of data','數據的組織');

const organisationLessons = [
  {
    id:'OD-L1',studyVersion:2,classification:'foundation',families:['OD01','OD09'],
    title:dataText('What values are possible?', '數據可以有哪些取值？'),
    intro:dataText('Distinguish a count or a fixed-step score from a measurement by considering how the observation is made.', '從取得記錄的方法，分辨點算或按固定級距所得的數值，以及量度所得的數值。'),
    think:dataText('Two records both say 12. One counts chairs. The other gives the length of a pencil in centimetres, rounded to the nearest centimetre. Could the quantity in either case have been 12.3?', '兩項記錄都是 12：一項是椅子數目，另一項是鉛筆長度，四捨五入至最接近的厘米。哪一項的實際數值可以是 12.3？'),
    reveal:dataText('A pencil could be 12.3 cm long and be recorded as 12 cm. A count of complete chairs advances from 12 to 13 in one step.', '鉛筆實際可以長 12.3 厘米，記錄為 12 厘米。以整張椅子為單位點算時，12 的下一個可能數值是 13。'),
    steps:[
      dataText('Name the variable and one observation. For example, each shelf supplies one count of books. Two shelves may supply the same count.', '先說清楚變量和每項記錄的意思。例如，每一層書架提供一個書本數目，兩層書架的書本數目可以相同。'),
      dataText('Discrete data take separate possible values. Counting usually produces whole numbers. A score awarded in half-point steps is also discrete because there are gaps between the permitted scores.', '離散數據只可取某些相隔的數值。點算通常得出整數。每半分為一級的得分也是離散數據，因為相鄰的可取得分之間有間隔。'),
      dataText('A continuous quantity can take intermediate values throughout an interval. Time, length and mass are examples. Recording to a fixed precision can make several different measurements appear as the same number.', '連續的量可以取一個區間內的任何中間值，例如時間、長度和質量。按指定精確程度記錄時，幾個不同的量度值可以記成同一個數。'),
      dataText('Two lists may have exactly the same numbers. Ask what was counted or measured and how the value was recorded before you classify the variable.','兩列記錄的數字可以完全相同。判斷變量類別前，先問清點算或量度的對象，以及數值的記錄方法。')
    ],
    examples:[['OD01',6],['OD01',0]], addedExamples:[['OD09',2]]
  },
  {
    id:'OD-L2',studyVersion:2,classification:'foundation',families:['OD02','OD03','OD10'],
    title:dataText('Turn a list into a frequency table', '把一列記錄整理成頻數分佈表'),
    intro:dataText('Keep one row for each distinct recorded value. Its frequency tells you how many observations share that value.', '把每個不同的記錄值各列一行。該行的頻數表示有多少項記錄取這個值。'),
    think:dataText('Four pupils return 2, 0, 2 and 1 books. How many observations are there? How many different values need rows?', '四名學生分別歸還 2、0、2 和 1 本書。共有多少項記錄？表中要為多少個不同數值設行？'),
    reveal:dataText('There are four observations and three distinct values. The row for 2 books has frequency 2 because two pupils returned two books each. The row for 0 books has frequency 1.', '有四項記錄，但只有三個不同的數值。兩名學生各還兩本書，所以「2 本」一行的頻數是 2。有一名學生沒有還書，所以「0 本」一行的頻數是 1。'),
    steps:[
      dataText('Put the distinct recorded values in order. Use the same unit and precision throughout. An ungrouped table can also list measured values recorded to a stated precision.', '把不同的記錄值順序排列，整個表使用相同的單位及精確程度。按指定精確程度記錄的量度值也可以不分組列出。'),
      dataText('Read the original list once from left to right. Give each observation one tally in its own row. Convert the tallies to frequencies.', '從左至右逐項查看原始記錄，每項都在所屬的一行劃一筆，再把劃記轉為頻數。'),
      dataText('Add all row frequencies and compare the total with the number of observations. If one frequency is missing and the total is known, subtract the known frequencies from the total.', '把各行頻數相加，與原始記錄的項數核對。若已知總數而遺漏了一行頻數，從總數減去已知頻數的總和即可求得。'),
      dataText('If a recorded value is corrected, move one tally from its old row to its new row. The number of observations stays the same. Keep a requested row when its frequency becomes zero.','若要修正一項記錄，把一筆劃記從原來的一行移到正確的一行。記錄總數不變。若題目要求保留某行，即使其頻數變成零，也要列出。')
    ],
    examples:[['OD02',0],['OD02',2],['OD03',3]], addedExamples:[['OD10',6]]
  },
  {
    id:'OD-L3',classification:'foundation',families:['OD04','OD05','OD06'],
    title:dataText('Give each observation one class', '讓每項記錄恰好屬於一組'),
    intro:dataText('Set out group limits before you tally. Check the shared boundaries and leave space for groups with zero frequency.', '點算前先訂明各組的界限，留意兩組的交界，並保留頻數為零的組別。'),
    think:dataText('A pupil labels two waiting-time classes “0 to 5 minutes” and “5 to 10 minutes”. Where would a recorded time of exactly 5 minutes go?', '一名學生把兩組輪候時間寫成「0 至 5 分鐘」及「5 至 10 分鐘」。剛好 5 分鐘應該放在哪一組？'),
    reveal:dataText('The labels leave the boundary unclear. Use 0 ≤ t < 5 and 5 ≤ t < 10. Now the reading 5 belongs to the second class only.', '原來的文字沒有說清楚交界的歸屬。寫成 0 ≤ t < 5 和 5 ≤ t < 10 後，讀數 5 只屬於第二組。'),
    steps:[
      dataText('For whole-number counts, classes such as 0–4 and 5–9 include both displayed endpoints. They are adjacent for whole numbers. For measurements, explicit inequalities show which class includes each boundary.', '對整數計數，0–4 及 5–9 這兩組都包括各自兩端的整數，兩組之間沒有遺漏任何整數。對量度數據，可用不等式清楚標明每個組界屬於哪一組。'),
      dataText('Check that the smallest and largest observations fit, then check the joins between classes. Every observation must fit exactly one class. Use equal class widths as a usual starting point.', '先檢查最小值和最大值所屬的組別，再檢查相鄰組別的交界。每項記錄都必須恰好屬於一組，一般可先選用相同組距。'),
      dataText('Tally each observation into one row. A class can be empty even when the grouping is valid. Write zero for its frequency and check the sum of all frequencies.', '把每項記錄歸入一行。即使分組正確，個別組別也可能沒有記錄，該行頻數應填零。最後核對總頻數。')
    ],
    examples:[['OD04',2],['OD05',1],['OD06',5]]
  },
  {
    id:'OD-L4',studyVersion:2,classification:'foundation',families:['OD07','OD08','OD11'],
    title:dataText('Choose a grouping that answers the question', '選用能回答問題的組別'),
    intro:dataText('Regroup the same records and see which details remain visible when the classes get wider.', '用不同組距整理同一批記錄，觀察組別變闊後仍能讀出哪些資料。'),
    think:dataText('A group contains pupils who read from 0 to 5 pages. Can its frequency alone tell you how many read exactly 1 page?', '某組包括閱讀 0 至 5 頁的學生。若組內有學生，單憑該組頻數，能確定有多少人恰好閱讀 1 頁嗎？'),
    reveal:dataText('An occupied class gives one total for all six possible page counts. To find the frequency of exactly 1 page you need a separate row for 1 or the original records.', '有記錄的一組只給出六個可能頁數的總人數。要找出恰好閱讀 1 頁的人數，需要「1 頁」的獨立一行或原始記錄。'),
    steps:[
      dataText('When a wider class is a union of whole narrower classes, add their frequencies. The same observations are present, so the overall total must agree in both tables.', '若一個較闊的組別恰好由數個完整的較窄組別組成，便把這些窄組的頻數相加。兩表記錄的是同一批數據，總頻數必須相同。'),
      dataText('Very wide classes can hide a difference you want to see. Very narrow classes can make a long table with many empty rows. Choose a manageable number of classes for the spread of the data and the question you need to answer.', '組別太闊可能掩蓋想觀察的差異；組別太窄則可能令表格很長，並出現很多空行。按數據的分佈和要回答的問題，選取合適的組數。'),
      dataText('To find an exact count below a cut-off, check whether the cut-off falls at a class boundary. If it splits an occupied class, return to the original values or use a finer table that separates the two sides.', '要求小於某個分界值的確實項數，先看分界值是否組界。若它位於有記錄的組別之內，可查看原始數值，或選用能把兩側數據分開的較細分組。'),
      dataText('To design equal classes, start at the given lower limit and step forward by one class width for each row. For classes that exclude their upper limit, the last limit must pass the largest record. Test the next smaller permitted width before you tally.','設計等距組別時，從已知下界開始，每一行向前推一個組距。若各組不包括上界，最後的上界必須大於最大記錄值。點算前，可試選下一個較小的容許組距作比較。')
    ],
    examples:[['OD07',0],['OD08',1]], addedExamples:[['OD11',0],['OD11',6]]
  }
];

function organisationLessonExamples(lesson,version=lesson.studyVersion || 1) {
  const examples=version===1?lesson.examples:lesson.examples.concat(lesson.addedExamples || []);
  return examples.map(([id,n])=>generateOrganisation(id,`lesson-${id}-${n}`));
}

function recordedOrganisationExamples(studied) {
  return organisationLessons.flatMap(lesson=>{
    const prefix='lesson:'+lesson.id+':v';
    if(lesson.studyVersion && studied.includes(prefix+lesson.studyVersion))return organisationLessonExamples(lesson);
    return studied.includes(prefix+'1')?organisationLessonExamples(lesson,1):[];
  });
}

// src/lessons/central-tendency.mjs


const centralUnitTitle=dataText('Measures of central tendency','集中趨勢的度量');

const centralLessons=[
  {
    id:'CT-L1',classification:'foundation',studyVersion:2,families:['CT01','CT02','CT09'],
    title:dataText('The mean as a fair share','平均數與平均分配'),
    intro:dataText('What would each person get if the total were shared equally? Use that idea in both directions.','若把總量平均分配，每人會分得多少？利用這個想法求平均數，也可以反過來求總量。'),
    think:dataText('Four pupils have 0, 2, 3 and 7 stickers. How many would each receive if they pooled them and shared equally? Does the pupil with no stickers count?','四名學生分別有 0、2、3 和 7 張貼紙。若把貼紙集中再平均分配，每人有多少張？原先沒有貼紙的學生算不算在內？'),
    reveal:dataText('There are 12 stickers and four pupils. Each receives 3. The zero contributes nothing to the total and still represents one pupil.','共有 12 張貼紙和四名學生，每人分得 3 張。零不會增加總數，但仍代表一名學生。'),
    steps:[
      dataText('Add the recorded values, keeping their units and signs. Divide by the number of observations. An average need not occur in the original list.', '把記錄值相加，留意單位和正負號，再除以記錄項數。算出的平均數可以與原來的每一項都不同。'),
      dataText('Keep the exact share. For example, three pupils borrowed 7 books altogether. The mean is 7/3 books per pupil. No one needs to have borrowed part of a book.', '保留準確值。例如三名學生合共借了 7 本書，每人平均借閱 7/3 本。即使各人借閱的書本數目都是整數，也可以有這個平均數。'),
      dataText('To work backwards, multiply the mean by the number of observations. Subtract the sum of the known entries to recover one missing value.', '反過來，把平均數乘以記錄項數可得總和。從總和減去已知各項的總和，就可找出一個遺漏值。'),
      dataText('Use the stem-and-leaf key to read each wait. A repeated leaf represents another pupil. In an ungrouped frequency table, multiply each wait by its frequency, add the products and divide by the total frequency.','按幹葉圖的圖例讀取各個時間。每片重複的葉都代表另一名學生。使用不分組頻數表時，把各時間乘以相應頻數，把乘積相加，再除以總頻數。')
    ],examples:[['CT01',0],['CT01',1],['CT02',1]],addedExamples:[['CT09',7],['CT09',6]]
  },{
    id:'CT-L2',classification:'foundation',studyVersion:2,families:['CT03','CT04','CT10'],
    title:dataText('Locate the median','找出中位數的位置'),
    intro:dataText('Find the centre of an ordered list, including when a frequency table stands for many observations.','找出一列有序數據的中間位置，並從頻數表讀出該位置的數值。'),
    think:dataText('Five journeys took 12, 3, 20, 4 and 6 minutes. The third entry in the notebook is 20. Is that the median?', '五次車程分別用了 12、3、20、4 和 6 分鐘。記錄簿上第三項是 20，中位數就是 20 嗎？'),
    reveal:dataText('Sort the times to get 3, 4, 6, 12, 20. The third value in order is 6 minutes. Two values lie on each side of its position.', '把時間排列為 3、4、6、12、20。排列後第 3 項是 6 分鐘，該位置的左右各有兩項。'),
    steps:[
      dataText('Arrange the individual values from smallest to largest, retaining repetitions. With an odd number of records, take the value at position (n + 1)/2, counting from 1.', '把各項由小至大排列，重複值要保留。項數 n 是奇數時，從第 1 項開始數，取第 (n + 1)/2 項。'),
      dataText('For an even number of records, locate positions n/2 and n/2 + 1. Average the two values there. For 2, 4, 7, 10 the median is (4 + 7) ÷ 2 = 5.5.', '項數是偶數時，找出第 n/2 和第 n/2 + 1 項，取兩個數值的平均數。例如 2、4、7、10 的中位數是 (4 + 7) ÷ 2 = 5.5。'),
      dataText('In an ungrouped frequency table, one row gives one exact value. If its frequency is 3, it occupies three positions. Add frequencies as you move down the rows to locate the middle.', '在不分組頻數表中，每行代表一個確實的數值。頻數為 3 的一行佔三個位置。把各行頻數順序累加，找出中間位置所屬的一行。'),
      dataText('When one wait is missing, insert each proposed time and sort again. Several candidates can leave the same value in the middle. Check the entire list before giving your answer.','當一項記錄遺漏，逐一填入候選時間並重新排列。不同候選值可以使同一數值居中。作答前要檢查全部候選值。')
    ],examples:[['CT03',5],['CT03',0],['CT04',5]],addedExamples:[['CT10',0]]
  },{
    id:'CT-L3',classification:'foundation',families:['CT05','CT06'],
    title:dataText('Read a mode or a modal class','解讀眾數和眾數組'),
    intro:dataText('Frequency identifies the most common values. When the report groups values into intervals, it gives a different level of detail.', '頻數可指出最常見的數值。若報告把數值分組，能讀出的資料便有所不同。'),
    think:dataText('Two pupils choose size 28, three choose 30 and three choose 32. What would you tell a shop that wants the most popular size?', '兩名學生選 28 碼，三名選 30 碼，另有三名選 32 碼。若商店想知道最受歡迎的尺碼，你會怎樣回答？'),
    reveal:dataText('Sizes 30 and 32 are joint modes. Their frequency is 3 each. Reporting only one of them would hide the tie.', '30 碼和 32 碼並列為眾數，各自的頻數為 3。只報告其中一個尺碼會漏去並列的情況。'),
    steps:[
      dataText('Count the occurrences of each distinct value. Record every value with the greatest frequency. A frequency is a count, whereas a mode is one of the observed values.', '點算每個不同數值出現的次數，列出所有頻數最高的數值。頻數是出現次數，眾數則是實際出現的數值。'),
      dataText('When every value occurs just once, report no mode in these exercises. Zero can itself be a mode when it occurs most often. If 5, 5, 5 are recorded, 5 is the mode.', '在這些練習中，若每個數值只出現一次，便填「沒有眾數」。若零出現最多次，零本身就是眾數。若記錄是 5、5、5，眾數就是 5。'),
      dataText('A reported modal class is an interval with the greatest frequency. If it covers journeys from 10 to 14 whole minutes, it tells you about that whole interval. You still need individual times to identify an exact mode.', '已知的眾數組是頻數最高的組別。例如該組涵蓋 10 至 14 整分鐘的車程，它描述的是整個區間。要判斷確實的眾數，仍須有各程的個別時間。')
    ],examples:[['CT05',2],['CT05',1],['CT06',0]]
  },{
    id:'CT-L4',classification:'foundation',studyVersion:2,families:['CT07','CT08','CT11'],
    title:dataText('Which average supports the claim?','哪個度量支持這項說法？'),
    intro:dataText('Choose the measure that answers the question, then test what a report says about the sample.', '按問題選取合適的度量，再用樣本查證報告中的說法。'),
    think:dataText('A shop sold 5 small, 6 medium and 5 large shirts. Its sign says “Most buyers chose medium”. What do “most popular” and “more than half” mean here?', '一間店售出 5 件細碼、6 件中碼及 5 件大碼上衣。店內的告示寫着「過半數買家選中碼」。這裏的「最受歡迎」和「過半數」各是甚麼意思？'),
    reveal:dataText('Medium is the single best-selling size. It accounts for 6 of 16 sales. More than half would require at least 9 sales. State the count so readers can see how narrow the lead is.', '中碼是銷量最高的單一尺碼，佔 16 件中的 6 件。過半數至少要有 9 件。列出實際銷量，讀者就能看出領先幅度。'),
    steps:[
      dataText('Use the mean for an equal share, the median for the middle of ordered observations, and the mode for the most common choice. Give the purpose and the unit when you report a value.', '求平均分配的份量可用平均數，求排列後的中間數值可用中位數，求最常見的選項可用眾數。報告時說明用途和單位。'),
      dataText('An exceptionally long wait can raise the mean while the middle position keeps the same value. If a changed observation crosses the middle of a list, the median can also move. Try both changes below.', '一次特別長的輪候可以拉高平均數，而中間位置的數值仍然相同。如果改動後的數值跨過中間位置，中位數也可能改變。試試以下兩種情況。'),
      dataText('Support claims about a majority with counts. With repeated middle values, fewer than half may be strictly below the median. A modal value or interval can lead by just one observation.', '用實際項數查證有關「過半數」的說法。若中間的數值重複出現，嚴格小於中位數的項數可以少於一半。眾數或眾數組的頻數也可能只領先一項。'),
      dataText('To test a claim about every group with the same mean, keep the number of pupils and the total waiting time fixed. Can you rearrange the minutes among pupils so the middle changes? One such group disproves the claim.','要查證有關所有相同平均數組別的說法，保持學生人數和輪候時間總和不變。你能重新分配時間，使排列後的中間數值改變嗎？一個這樣的組別就足以推翻該說法。')
    ],examples:[['CT07',2],['CT08',6],['CT08',2]],addedExamples:[['CT11',0]]
  }
];

function centralLessonExamples(lesson,version=lesson.studyVersion || 1){
  const examples=version===1?lesson.examples:lesson.examples.concat(lesson.addedExamples || []);
  return examples.map(([id,n])=>generateCentral(id,`lesson-${id}-${n}`));
}

function recordedCentralExamples(studied){
  return centralLessons.flatMap(lesson=>{
    const prefix='lesson:'+lesson.id+':v';
    if(lesson.studyVersion&&studied.includes(prefix+lesson.studyVersion))return centralLessonExamples(lesson);
    return studied.includes(prefix+'1')?centralLessonExamples(lesson,1):[];
  });
}

// src/lessons/measurement.mjs


const measurementLessons=[
  {
    id:'ME-L1',classification:'foundation',families:['ME01','ME02'],
    title:dataText('What does a reading tell you?','一個讀數能告訴你甚麼？'),
    intro:dataText('Read the marks on a ruler and find the lengths that could produce the same reading.','觀察尺上的刻度，找出哪些長度可能產生相同的讀數。'),
    think:dataText('A ribbon measures 18 cm to the nearest centimetre. Could it actually be 17.5 cm? What about 18.5 cm?','一條絲帶的長度取至最接近的厘米是 18 厘米。實際長度可以是 17.5 厘米嗎？18.5 厘米呢？'),
    reveal:dataText('With halfway values rounded up, 17.5 rounds to 18 while 18.5 rounds to 19. Every length from 17.5 cm up to, but excluding, 18.5 cm gives the same reading.','剛好在中點時向上取，17.5 取至 18，18.5 則取至 19。從 17.5 厘米起至小於 18.5 厘米的每個長度，都會得出同一讀數。'),
    steps:[
      dataText('Record the unit and the spacing between adjacent marks. A digital display that rounds to 1 g can show 24 g for several different masses, just as a marked scale can.','記下單位和相鄰刻度之間的間距。數碼磅若取至最接近的 1 克，幾個不同的質量都可以顯示為 24 克。有刻度的工具也有同樣的情況。'),
      dataText('Here all positive measurements round to the nearest graduation, with exact ties rounded up. The midpoint below the reading is included. The midpoint above it belongs to the next reading.','各題的正數量度值均取至最接近的刻度，剛好在中點時向上取。讀數下方的中點包括在其範圍內，上方的中點則屬於下一個讀數。'),
      dataText('The actual error depends on the unknown actual value. In a simulation we can reveal it. If the actual length is 17.8 cm and the reading is 18 cm, their distance is 0.2 cm. That distance is the absolute error.','實際誤差取決於未知的實際值。模擬器可以顯示實際值。例如實際長度為 17.8 厘米，讀數為 18 厘米，兩者相距 0.2 厘米，這個距離就是絕對誤差。')
    ],examples:[['ME01',0],['ME02',0]]
  },{
    id:'ME-L2',classification:'foundation',families:['ME03','ME04','ME05'],
    title:dataText('Three ways to describe precision','描述量度準確度的三種方法'),
    intro:dataText('Use half a graduation to put an error bound into units, a ratio and a percentage.','從半個刻度間距出發，用原來的單位、比值及百分數表示量度的準確度。'),
    think:dataText('A balance rounds to the nearest 2 g. It reads 40 g for one bag and 200 g for another. How much can each reading be off by? Which has the smaller percentage error?','一個磅把讀數取至最接近的 2 克。兩袋物件的讀數分別為 40 克和 200 克。各讀數最多可與實際值相差多少？哪一袋的百分誤差較小？'),
    reveal:dataText('Each reading has a maximum absolute error of 1 g. For 40 g, 1 ÷ 40 = 0.025, or 2.5%. For 200 g, 1 ÷ 200 = 0.005, or 0.5%. A gram is a smaller share of the heavier bag.','每個讀數的最大絕對誤差均為 1 克。40 克的相對誤差是 1 ÷ 40 = 0.025，即 2.5%。200 克的是 1 ÷ 200 = 0.005，即 0.5%。相對於較重的一袋，1 克所佔的份額較小。'),
    steps:[
      dataText('For rounding to the nearest graduation, the maximum absolute error is half the graduation spacing. It has the same unit as the reading. The actual error in a particular reading can be smaller or zero.','取至最接近的刻度時，最大絕對誤差是刻度間距的一半，單位與讀數相同。某一次讀數的實際絕對誤差可以較小，甚至為零。'),
      dataText('To describe measurement precision here, divide the maximum absolute error by the positive measured value. Use the same unit for both. This ratio is the relative error and has no unit.','本單元用最大絕對誤差除以正的量度值來描述量度的準確度。兩者須用相同單位。所得比值就是相對誤差，沒有單位。'),
      dataText('Write the relative error as a percentage by multiplying the ratio by 100%. For example, 1/40 = 2.5%. A smaller percentage error means a tighter bound relative to the measured quantity.','把相對誤差乘以 100%，便得百分誤差，例如 1/40 = 2.5%。百分誤差愈小，誤差界限佔量度值的比例就愈小。')
    ],examples:[['ME03',4],['ME04',0],['ME05',0]]
  },{
    id:'ME-L3',classification:'foundation',families:['ME06','ME07','ME08'],
    title:dataText('From readings to upper and lower limits','從讀數求取值界限'),
    intro:dataText('Compare two measurements, recover a length limit, then find how small or large a rectangular area could be.','比較兩個量度結果、還原長度的界限，再求長方形面積的上下限。'),
    think:dataText('A card measures 8 cm by 5 cm, with each side rounded to the nearest centimetre. Is 40 cm² the only possible area?','一張卡紙的長和闊分別量得 8 厘米和 5 厘米，兩者均取至最接近的厘米。面積是否一定為 40 平方厘米？'),
    reveal:dataText('The length can be 7.5 cm and the width 4.5 cm, giving 33.75 cm². At the other end the sides approach 8.5 cm and 5.5 cm. The upper area limit is 46.75 cm². The rounded readings exclude that endpoint.','長可以是 7.5 厘米，闊可以是 4.5 厘米，面積便是 33.75 平方厘米。另一端，長和闊可分別接近 8.5 厘米和 5.5 厘米，面積上限為 46.75 平方厘米。按此捨入方法，上限不包括在取值範圍內。'),
    steps:[
      dataText('To compare measurements of different sizes, calculate each relative error. For 20 cm to the nearest 1 cm and 80 cm to the nearest 2 cm, the ratios are 0.5/20 and 1/80. The second has the smaller relative error.','比較大小不同的量度值時，可分別計算相對誤差。20 厘米取至最接近的 1 厘米，80 厘米取至最接近的 2 厘米，兩者的相對誤差分別為 0.5/20 和 1/80，後者較小。'),
      dataText('If a 60 cm reading has a percentage error of 2.5%, its maximum absolute error is 60 × 0.025 = 1.5 cm. Subtract and add that amount. The actual length x satisfies 58.5 ≤ x < 61.5 in centimetres.','若讀數 60 厘米的百分誤差為 2.5%，則最大絕對誤差是 60 × 0.025 = 1.5 厘米。從讀數減去和加上此值，以厘米計，實際長度 x 滿足 58.5 ≤ x < 61.5。'),
      dataText('For a rectangle with positive side lengths, increasing either side increases the area. Multiply both lower side limits for the lower area limit. Multiply both upper side limits for the upper area limit.','長方形的長和闊均為正數，增大其中一邊會令面積增大。把兩邊的下限相乘得到面積下限，把兩邊的上限相乘得到面積上限。')
    ],examples:[['ME06',0],['ME07',0],['ME08',2]]
  },{
    id:'ME-L4',classification:'enrichment',families:['ME09','ME10'],
    title:dataText('Measure a stack of identical objects','量度一疊相同的物件'),
    intro:dataText('Plan a measurement for an object thinner than one scale division and check whether the estimate makes sense.','物件的厚度小於一個刻度間距時，試設計量度方法，並檢查估算是否合理。'),
    think:dataText('Your ruler has millimetre marks. How could it help you estimate the thickness of one sheet of card more precisely than measuring a single sheet?','你的尺以毫米為刻度。怎樣用它估算一張硬卡紙的厚度，使結果比只量一張更準確？'),
    reveal:dataText('Count equal sheets, line them up without gaps or squeezing, measure the whole stack, then divide by the count. A 0.5 mm rounding allowance for a stack of 50 sheets gives 0.01 mm per sheet.','點算厚度相同的硬卡紙，疊齊並避免空隙或擠壓。量度整疊的厚度，再除以張數。若有 50 張，整疊的捨入誤差界限為 0.5 毫米，則每張分攤 0.01 毫米。'),
    steps:[
      dataText('Choose a batch large enough to give a clear reading and small enough for the instrument. Check its zero mark and count the objects. Explain why they can be treated as equal.','選取足夠多的物件，使總讀數清楚，同時不超出工具的量度範圍。檢查零刻度並點算物件，說明為何可視各件的量為相同。'),
      dataText('Divide the rounded total by the count to estimate one item. Divide the half-division allowance by the same count. This improvement assumes the main uncertainty comes from rounding one reading of the whole batch.','把總讀數除以件數，估算每一件的量，再把半個刻度間距除以相同件數。這個改善是假設主要的不確定性來自整批物件的一次讀數捨入。'),
      dataText('Compare the estimate with a separate reference range. If it looks unusual, recount, check units and repeat with another batch. Unequal items, trapped air or a balance with a zero offset can affect the result.','把估算與另一個參考範圍比較。若結果不尋常，重新點算、核對單位，並用另一批物件重做。物件大小不一、紙張間有空隙或磅的零點有偏差，都會影響結果。')
    ],examples:[['ME09',0],['ME10',0]]
  }
];

function measurementExamples(lesson){
  return lesson.examples.map(([id,n])=>generateMeasurement(id,`lesson-${id}-${n}`));
}

function recordedMeasurementExamples(studied){
  return measurementLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(measurementExamples);
}

// src/lessons/presentation.mjs


const presentationUnitTitle=dataText('Presentation of data','數據的表達');

const presentationLessons=[
  {id:'PD-L1',classification:'foundation',families:['PD01','PD02'],
    title:dataText('Keep each journey in a stem-and-leaf diagram','用幹葉圖保留每次車程的時間'),
    intro:dataText('Two pupils both took 24 minutes. Draw their journeys separately and recover the original times from the diagram.','兩名學生的車程同為 24 分鐘。在圖上保留兩項記錄，再利用幹葉圖找回原來的時間。'),
    think:dataText('With the key 2 | 4 = 24 minutes, what journeys does the row 2 | 0 4 4 9 record?','若圖例為 2 | 4 代表 24 分鐘，2 | 0 4 4 9 這一行記錄了哪些車程？'),
    reveal:dataText('20, 24, 24 and 29 minutes. The zero is an observation and the two fours represent two pupils.','20、24、24 和 29 分鐘。0 也是一片葉，兩片 4 代表兩名學生。'),
    steps:[
      dataText('Write the tens in order down the left side of a dividing line. Keep an empty row if a whole decade has no times.','在分隔線左方由小至大寫出十位數字。如某個十位範圍沒有記錄，該行留空。'),
      dataText('For each time add its units digit once. Put the leaves of each row in increasing order. Add a title and a key showing the unit.','每項車程的個位數字寫一次，各行的葉由小至大排列。加上標題及註明單位的圖例。'),
      dataText('Count leaves across successive rows to find an ordered position. Nine leaves have their median at position five. Check the number of leaves against the number of journeys.','按幹的次序逐行數葉，可找出指定位置。共有九片葉時，中位數在第五個位置。把葉數與車程總數核對。')
    ]},
  {id:'PD-L2',studyVersion:2,classification:'foundation',families:['PD03','PD04','PD11'],
    title:dataText('Draw and read an equal-width histogram','繪畫及解讀等組距直方圖'),
    intro:dataText('A queue survey reports time intervals. Make the interval boundaries and the number of pupils in each interval visible.','一項排隊調查把時間分組。用直方圖顯示組界及每段時間內的人數。'),
    think:dataText('The intervals are 0 ≤ t < 5 and 5 ≤ t < 10 minutes. Where does a wait of exactly 5 minutes belong?','若兩組分別是 0 ≤ t < 5 和 5 ≤ t < 10 分鐘，剛好 5 分鐘的記錄屬哪一組？'),
    reveal:dataText('It belongs to the second interval. The two intervals share the boundary at 5 and each observation has just one class.','它屬於第二組。兩組共用 5 這個組界，每項記錄只屬一組。'),
    steps:[
      dataText('Mark every class boundary on a horizontal time axis using a uniform scale. Label its unit and give the chart a title.','在橫軸上按均勻刻度標出各個組界，寫上時間單位和圖表標題。'),
      dataText('For equal-width classes, use frequency on the vertical axis. Start at zero and choose a regular step that fits the highest frequency. Draw each bar across its whole interval.','各組組距相等時，縱軸可表示頻數。由零開始選用均勻刻度，使最高頻數也能顯示。每條柱覆蓋整個組距。'),
      dataText('Neighbouring class rectangles meet at their boundary. Keep the horizontal space for an empty class. Compare heights for the modal class, or add frequencies over complete intervals. The exact times inside a class are unknown.','相鄰的柱在組界相接。頻數為零的組別也要保留橫軸空間。可比較柱高找眾數組，或把完整區間的頻數相加。組內每人的確實時間無從得知。'),
      dataText('With individual waits, tally each record before drawing. For 3, 5, 5 and 8 minutes the classes 0 ≤ t < 5 and 5 ≤ t < 10 have heights 1 and 3. Both fives count in the second bar.','從個別輪候時間作圖時，先逐項點算。例如 3、5、5、8 分鐘分別落在 0 ≤ t < 5 和 5 ≤ t < 10 兩組，柱高依次是 1、3。兩項 5 分鐘都屬於第二組。')
    ]},
  {id:'PD-L3',studyVersion:2,classification:'foundation',families:['PD05','PD06','PD12'],
    title:dataText('Read rain and temperature on two axes','用兩條縱軸讀取雨量和氣溫'),
    intro:dataText('A weather chart puts monthly rain and mean temperature side by side. Follow one month vertically and each quantity horizontally to its own scale.','同一張氣象圖展示每月雨量和平均氣溫。先對準月份，再水平移向各自的刻度讀數。'),
    think:dataText('A temperature point appears level with the top of a rainfall bar. What can you conclude about their numerical values?','氣溫折線上的一點與雨量棒的頂端一樣高。這表示兩個數值有甚麼關係？'),
    reveal:dataText('Read each axis separately. The heights share a position on the page, while the values have different scales and units.','須分別讀取兩條軸。兩者在紙上的高度相同，但數值所用的刻度和單位各有不同。'),
    steps:[
      dataText('Read the title and legend. In the simulated weather report, the bars use rainfall in millimetres on the left and the open circles use mean temperature in °C on the right.','先讀標題及圖例。模擬氣象圖中的棒對應左軸的雨量（毫米），折線上的空心圓對應右軸的平均氣溫（°C）。'),
      dataText('For a question about the warmest month, first locate the highest point on the line. Stay in that month’s column and read the top of its bar from the rainfall axis.','要找最暖月份的雨量，先找出折線的最高點。對準同一月份，從雨量軸讀取棒頂的數值。'),
      dataText('For a temperature difference, find both months using the condition in the question, then subtract two temperature readings. Cite the months and give the difference in °C.','要求氣溫相差，先按題目的條件找出兩個月份，再把兩個氣溫讀數相減。列明月份，以 °C 表示相差。'),
      dataText('At a point halfway between labelled gridlines, halve the gap on each scale separately. The same position can mark 15 mm between 10 and 20 mm and 21 °C between 20 and 22 °C.','讀取兩條刻度線正中間的位置時，分別把兩軸各自的刻度差減半。同一個高度可以在 10 與 20 毫米之間代表 15 毫米，又在 20 與 22 °C 之間代表 21 °C。')
    ]},
  {id:'PD-L4',classification:'foundation',families:['PD07','PD08'],
    title:dataText('Choose a chart for the question','按問題選用統計圖'),
    intro:dataText('A club poll can show the gap between two counts or each club’s share of the vote. Decide which comparison your reader needs.','學會選舉可展示兩會相差的票數，也可展示各會佔總票數的比例。先決定讀者需要作哪種比較。'),
    think:dataText('Out of 30 votes, Art receives 6, Music 9 and Sport 15. Which feature would show immediately that Sport took half?','30 票中，美術得 6 票、音樂得 9 票、體育得 15 票。哪種圖形特徵可讓人一眼看出體育佔一半？'),
    reveal:dataText('A semicircle. A pie chart turns 15 of 30 into a 180° sector. For the three-vote gap between Music and Art, a common bar scale is easier to read.','一個半圓。圓形圖把 30 票中的 15 票畫成 180° 的扇形。要比較音樂與美術相差的 3 票，可用棒形圖的共用刻度。'),
    steps:[
      dataText('Use separate bars to compare named categories. Use a pie when the categories divide one whole. Find a sector angle by multiplying the category count divided by the total by 360°.','用分開的棒比較類別。若各類別組成一個整體，可用圓形圖。以該類的數量除以總量，再乘 360°，便得扇形的圓心角。'),
      dataText('For successive dates, a broken line graph follows change over time. Connecting unrelated categories would give their order a meaning they do not have.','按日期排列的記錄可用折線圖追蹤變化。把互不相干的類別依次連接，會令人誤以為次序有意義。'),
      dataText('A stem-and-leaf diagram preserves individual values in a small numerical sample. A histogram displays the distribution of measurements in intervals and can use data already grouped.','幹葉圖可保留一小批數值記錄中每項的原值。直方圖顯示量度值在各區間的分佈，適合已經分組的數據。')
    ]},
  {id:'PD-L5',studyVersion:2,classification:'foundation',families:['PD09','PD10','PD13'],
    title:dataText('Check the headline against the chart','用圖中數據查證標題'),
    intro:dataText('A library notice and a recycling poster both report a rise. Use their numbers to decide whether the picture gives a fair impression.','圖書館告示及回收海報都指數量上升。利用數值判斷圖像給人的印象是否合理。'),
    think:dataText('A chart starts its vertical scale at 40. It shows 45 books last week and 50 this week. Why does one bar look twice as tall?','一幅縱軸從 40 本開始的圖顯示上星期借出 45 本書，本星期借出 50 本。為何一條棒看來高一倍？'),
    reveal:dataText('Only the portions above 40 are drawn. Their heights represent 5 and 10 books. The actual loan counts differ by 5 books.','圖中只畫出超過 40 的部分，棒高代表 5 本和 10 本。實際借閱量相差 5 本。'),
    steps:[
      dataText('Read the unit, tick spacing and baseline before trusting bar lengths. Verify words such as “doubled” by calculating the ratio of the two actual counts.','比較棒長前先讀單位、刻度間距和基線。遇到「增至兩倍」等字眼，要用兩個實際數值的比核實。'),
      dataText('When a picture doubles in both width and height, it covers four times the area. A reader comparing areas can get a different impression from the count printed below it.','圖像的闊和高若同時變為兩倍，面積便變為四倍。若按面積比較，讀者的印象可能跟圖下注明的實際數量有出入。'),
      dataText('Redraw counts with a common zero baseline or with identical symbols and a clear key. Write a headline that quotes the counts or their actual change.','可用共用零基線的棒，或配有圖例的等大符號重畫數據。標題可引述實際數量或增減幅度。'),
      dataText('Check what counts as the whole. If 20 pupils each tick two clubs, there are 40 selections. A club with 10 ticks has 25% of the selections and was chosen by 50% of the pupils. A bar for each club can show the percentage of pupils who chose it.','先看清整體指甚麼。若 20 名學生每人選兩個學會，選擇總人次為 40。某會有 10 人選，佔選擇總人次的 25%，但佔受訪學生的 50%。可用棒形圖顯示選擇各會的學生百分比。')
    ]}
];

function presentationExamples(lesson,version=lesson.studyVersion||1){
  // The first two families were the examples shown in the original five lessons.
  const ids=version===1?lesson.families.slice(0,2):lesson.families;
  return ids.map(id=>generatePresentation(id,'lesson-'+id+'-1'));
}
function recordedPresentationExamples(studied){
  return presentationLessons.flatMap(lesson=>{
    const version=lesson.studyVersion||1,prefix='lesson:'+lesson.id+':v';
    if(studied.includes(prefix+version))return presentationExamples(lesson,version);
    return studied.includes(prefix+'1')?presentationExamples(lesson,1):[];
  });
}

// src/lessons/inquiry.mjs


const inquiryLessons=[
  {id:'IQ-L1',classification:'integrated-statement',families:['IQ01','IQ02'],connection:'expressions',
    connectionLabel:dataText('Return to algebraic expressions','重溫代數式'),
    title:dataText('How many seats fit around the tables?','桌子四周可以設多少個座位？'),
    intro:dataText('Help set up a school fair. Join square tables and investigate how changing their arrangement affects the number of seats.','為校園同樂日布置場地。把正方形桌子拼合，研究桌子的排列如何影響座位數目。'),
    think:dataText('Each exposed edge seats one person. Two separate square tables seat eight. Before counting, predict how many people can sit there when the tables share a whole edge.','每條外露桌邊可坐一人。兩張分開的正方形桌子可坐八人。如果把它們沿整條桌邊拼合，先預測現在能坐多少人。'),
    reveal:dataText('Six. Two edges that used to face a visitor now face each other. You can check by tracing the outside of the joined tables.','六人。原本可坐人的兩條邊相接後都藏在裏面。沿着拼合後的外圍走一圈，便可核對。'),
    steps:[
      dataText('Use paper squares or sketches. Pick a layout and record what stays fixed, such as the number of seats per exposed edge. Write your prediction before you count.','可用正方形紙片或草圖。選一種排列，記下保持不變的條件，例如每條外露桌邊可設多少個座位。先寫預測，再點算。'),
      dataText('Make two different cases and keep a record another pupil can reproduce. Include a case that might break your first rule.','設計兩個不同的例子，記錄須足以讓同學重做。選一個可能推翻原先規律的例子。'),
      dataText('Mark the edges counted by each part of your rule. Explain which layouts the argument covers, and revise your claim if you discover an exception.','在圖中標示規律的每一部分點算了哪些邊。說明論證適用的排列，如發現例外，便修訂猜想。')
    ]},
  {id:'IQ-L2',classification:'integrated-statement',families:['IQ03','IQ04'],connection:'coordinates',
    connectionLabel:dataText('Revisit lengths and areas on a grid','重溫方格上的長度與面積'),
    title:dataText('Which garden makes the best use of its fence?','怎樣用圍欄圍出最大的花圃？'),
    intro:dataText('Design a rectangular flower bed for the fair. Use grid paper and a list of possibilities to decide how much you can plant.','為同樂日設計長方形花圃。利用方格紙和一份可能情況的清單，判斷可種植的面積。'),
    think:dataText('Two gardens have sides 1 m by 5 m and 2 m by 4 m. Both use 12 m of fence. Would they give a gardener equal space?','兩個花圃的尺寸分別是 1 米乘 5 米和 2 米乘 4 米。兩者都用了 12 米圍欄，可供種植的空間相同嗎？'),
    reveal:dataText('Their areas are 5 m² and 8 m². This pair settles the equal-space claim. To find the greatest possible area, we still need to account for the other permitted shapes.','兩者的面積分別是 5 和 8 平方米。這一對例子已足以解答面積是否必定相等。要求最大面積，還須交代其他容許的形狀。'),
    steps:[
      dataText('Decide whether the boundary length or the planting area is fixed. Give your side lengths and units, and state whether fractional lengths are allowed.','先決定固定的是周界還是種植面積。寫出邊長和單位，並列明是否容許非整數的邊長。'),
      dataText('Start your list with the smallest shorter side. Make one change at a time, keeping a labelled sketch or a table. Explain how you avoid counting rotated copies twice.','由最小的短邊開始列表，每次只改動一項，並繪製有標示的草圖或表格。說明如何避免把轉向後的同一形狀重複計算。'),
      dataText('For a claim about every design, decide whether one counterexample settles it or whether you need a complete list. Explain why your stopping point is sufficient.','遇到關於所有設計的說法，判斷一個反例已足夠，還是需要完整列表。解釋為甚麼可以在所選位置停止搜尋。')
    ]},
  {id:'IQ-L3',classification:'integrated-statement',families:['IQ05','IQ06'],connection:'central-tendency',
    connectionLabel:dataText('Revisit measures of central tendency','重溫集中趨勢的度量'),
    title:dataText('Which queue would you recommend?','你會建議訪客選哪一條隊？'),
    intro:dataText('Use simulated visitor records to advise the fair organiser. Investigate what one unusually long wait can change and how much five observations can tell you.','利用模擬的訪客記錄向主辦人提出建議。研究一次較長的輪候會影響甚麼，以及五項觀測可支持怎樣的結論。'),
    think:dataText('The waits in minutes were 4, 5, 5, 5 and 6. Suppose the last value was actually 26. Which of the mean and median would move more?','五次輪候時間為 4、5、5、5 和 6 分鐘。若最後一項其實是 26 分鐘，平均數和中位數哪一個改變較多？'),
    reveal:dataText('The mean rises from 5 to 9 minutes because the extra 20 minutes are shared over five records. The middle value is still 5 minutes after sorting.','平均數由 5 分鐘增至 9 分鐘，因為多出的 20 分鐘分攤於五項記錄。重新排序後，中間的數值仍為 5 分鐘。'),
    steps:[
      dataText('Turn “Which is quicker?” into a question you could check. Decide whether the visitor cares about the middle wait, the average wait or another clearly defined feature.','把「哪一條隊較快」寫成可以查證的問題。先訂明是考慮中間的輪候時間、平均輪候時間，還是另一項界定清楚的特徵。'),
      dataText('Use the same definition for both desks. Test a different but plausible record and distinguish what changes in the figures from what changes in your advice.','兩個櫃位須採用同一定義。代入另一項合理記錄，分別說明數值及建議有何改變。'),
      dataText('Tell the organiser what the observations support, one limitation, and what data you would gather next. Another recommendation can be valid if it answers a different stated question.','向主辦人說明記錄支持哪項結論、有甚麼限制，以及下一步會收集哪些數據。若出發的問題不同，另一項建議也可能有理據。')
    ]}
];

function inquiryExamples(lesson){
  return lesson.families.map(id=>generateInquiry(id,'lesson-'+id+'-1'));
}
function recordedInquiryExamples(studied){
  return inquiryLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(inquiryExamples);
}

// src/renderers/polygons.mjs
const pgLabel = (en, zh, lang) => lang === 'zh' ? zh : en;
const pgPoint = ([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`;
const pgLine = (a, b, extra = '') => `<path d="M${pgPoint(a)} L${pgPoint(b)}" ${extra}/>`;
const pgShape = (points, extra = '') => `<polygon points="${points.map(pgPoint).join(' ')}" ${extra}/>`;
const pgCircle = ([x, y], r, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" ${extra}/>`;
const pgLetter = (x, y, text, size = 13) => `<text x="${x}" y="${y}" text-anchor="middle" fill="#173349" stroke="none" style="font:${size}px Arial,sans-serif">${text}</text>`;
const pgMark = ([x, y], text, dx = 0, dy = 0) => pgCircle([x, y], 2.4, 'fill="#173349"') + pgLetter(x + dx, y + dy, text);

function pgCycle(n, r, cx = 124, cy = 74, start = -Math.PI / 2) {
  return Array.from({length: n}, (_, i) => {
    const angle = start + 2 * Math.PI * i / n;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  });
}

function polygonOutline(outline, n) {
  if (outline === 'l-hexagon') return {vertices: [[55, 24], [192, 24], [192, 68], [119, 68], [119, 124], [55, 124]], pivot: 3};
  if (outline === 'notched-pentagon') return {vertices: [[51, 25], [193, 25], [193, 120], [122, 71], [51, 120]], pivot: 3};
  return {vertices: pgCycle(n, 54), pivot: 0};
}

function pgOutlineFigure(d, lang, worked) {
  const {vertices, pivot} = polygonOutline(d.outline, d.n);
  let ink = pgShape(vertices);
  if (worked) {
    for (let offset = 2; offset <= d.n - 2; offset++) {
      ink += pgLine(vertices[pivot], vertices[(pivot + offset) % d.n], 'stroke="#306a72" stroke-dasharray="4 3" fill="none"');
    }
  }
  const en = d.outline === 'convex' ? `Convex outline with ${d.n} sides.` : `A ${d.n}-sided outline with one inward corner.`;
  const zh = d.outline === 'convex' ? `${d.n} 邊的凸多邊形。` : `一個有 ${d.n} 條邊的多邊形，其中一個頂點向內凹。`;
  const caption = worked
    ? pgLabel(`${en} The dashed diagonals divide it into ${d.n - 2} triangles.`, `${zh} 虛線對角線把它分成 ${d.n - 2} 個三角形。`, lang)
    : pgLabel(en, zh, lang);
  return [ink, caption];
}

function pgRegularityFigure(d, lang) {
  const a = d.a, b = a + 2;
  let vertices;
  if (d.shape === 'regular-hexagon') vertices = pgCycle(6, 54);
  else {
    const allSidesEqual = ['square', 'rhombus'].includes(d.shape);
    const right = ['square', 'rectangle'].includes(d.shape);
    const base = allSidesEqual ? 79 : 99, side = base * (allSidesEqual ? 1 : a / b);
    const dx = right ? 0 : side / 2, dy = right ? side : side * Math.sqrt(3) / 2;
    const left = 124 - (base + dx) / 2, bottom = 75 + dy / 2;
    vertices = [[left, bottom], [left + dx, bottom - dy], [left + base + dx, bottom - dy], [left + base, bottom]];
  }
  return [pgShape(vertices), pgLabel('Use the side lengths and angles given in the question.', '請按題目所給的邊長與角度判斷。', lang)];
}

function pgCounterexampleFigure(d, lang, worked) {
  const tiles = ['A', 'B'].map((label, index) => {
    const regular = label !== d.counter, cx = index === 0 ? 62 : 186;
    let vertices;
    if (d.equalSides) {
      const side = 43;
      vertices = regular ? pgCycle(5, side / (2 * Math.sin(Math.PI / 5)), cx, 66)
        : [[cx - side / 2, 106], [cx + side / 2, 106], [cx + side / 2, 106 - side],
           [cx, 106 - side - side * Math.sqrt(3) / 2], [cx - side / 2, 106 - side]];
    } else {
      const points = [[0, 0]];
      for (let i = 0; i < 5; i++) {
        const side = regular ? 32 : i % 2 === 0 ? 24 : 40;
        const [x, y] = points[i], angle = i * Math.PI / 3;
        points.push([x + side * Math.cos(angle), y + side * Math.sin(angle)]);
      }
      const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
      const midX = (Math.min(...xs) + Math.max(...xs)) / 2, midY = (Math.min(...ys) + Math.max(...ys)) / 2;
      vertices = points.map(([x, y]) => [cx + x - midX, 66 + y - midY]);
    }
    return pgShape(vertices, worked && !regular ? 'stroke-width="3.5"' : '') + pgLetter(cx, 129, label, 15);
  });
  const en = d.equalSides ? 'Two five-sided tiles. Compare the stated angles of A and B.' : 'Two six-sided tiles. Compare the stated side lengths of A and B.';
  const zh = d.equalSides ? '兩塊五邊形磚。比較題目所給磚 A 和 B 的角度。' : '兩塊六邊形磚。比較題目所給磚 A 和 B 的邊長。';
  const keyEn = `The heavy outline marks tile ${d.counter}, the counterexample. ${d.equalSides ? 'Its angles differ.' : 'Its side lengths differ.'}`;
  const keyZh = `粗線標示的磚 ${d.counter} 是反例。${d.equalSides ? '它的內角大小不一。' : '它的邊長不一。'}`;
  return [tiles.join(''), pgLabel(worked ? keyEn : en, worked ? keyZh : zh, lang)];
}

function pgReflexFigure(d, lang, worked) {
  const rad = Math.PI / 180, bottom = 119, width = 132;
  const rise = width / (Math.tan(d.c * rad) + Math.tan(d.e * rad));
  const A = [58, 23], B = [190, 23], C = [190, bottom], E = [58, bottom];
  const D = [E[0] + rise * Math.tan(d.e * rad), bottom - rise];
  let ink = pgShape([A, B, C, D, E]);
  if (worked) ink += [A, B].map(vertex => pgLine(D, vertex, 'fill="none" stroke="#306a72" stroke-dasharray="4 3"')).join('');
  const arcPoint = vertex => {
    const dx = vertex[0] - D[0], dy = vertex[1] - D[1], length = Math.hypot(dx, dy);
    return [D[0] + 12 * dx / length, D[1] + 12 * dy / length];
  };
  // Screen y increases downwards. The large, anticlockwise arc runs inside the garden.
  ink += `<path d="M${pgPoint(arcPoint(C))} A12,12 0 1,0 ${pgPoint(arcPoint(E))}" fill="none" stroke="#a34c1a"/>`;
  ink += pgMark(A, 'A', -10, -3) + pgMark(B, 'B', 11, -3) + pgMark(C, 'C', 11, 7)
    + pgMark(D, 'D', 0, 27) + pgMark(E, 'E', -10, 7);
  const caption = worked
    ? pgLabel('The dashed diagonals from D divide the garden into three triangles. The marked arc lies inside the garden.', '從 D 畫出的兩條虛線對角線把花園分成三個三角形。弧線所標示的角位於花園內。', lang)
    : pgLabel('The shaded pentagon is the garden. The marked arc runs inside it at D, the inward corner.', '有陰影的五邊形是花園，弧線標示凹頂點 D 處位於花園內的角。', lang);
  return [ink, caption];
}

function pgTilingFigure(kind, lang, worked) {
  const triangle = kind === 'triangleTile';
  const vertices = triangle ? [[70, 107], [167, 107], [106, 43]] : [[68, 98], [149, 111], [167, 64], [97, 37]];
  if (!worked) return [pgShape(vertices), pgLabel(triangle ? 'A scalene triangular tile to copy.' : 'An irregular four-sided tile to copy.', triangle ? '供複製的不等邊三角形磚。' : '供複製的不規則四邊形磚。', lang)];
  const rotateAtEdge = (tile, edge) => {
    const from = tile[edge], to = tile[(edge + 1) % tile.length];
    return tile.map(([x, y]) => [from[0] + to[0] - x, from[1] + to[1] - y]);
  };
  let tiles;
  if (triangle) {
    const block = [vertices, rotateAtEdge(vertices, 1)];
    tiles = [0, 1].flatMap(row => [0, 1].flatMap(col => block.map(tile =>
      tile.map(([x, y]) => [x + col * 97 + row * 36, y - row * 64]))));
  } else {
    // Half-turns across the two edges incident to vertex A place B and D there.
    // The neighbour across the next edge fills the remaining sector with C.
    const acrossAB = rotateAtEdge(vertices, 0);
    tiles = [vertices, acrossAB, rotateAtEdge(vertices, 3), rotateAtEdge(acrossAB, 1)];
  }
  const pts = tiles.flat(), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const minX = Math.min(...xs), minY = Math.min(...ys);
  const width = Math.max(...xs) - minX, height = Math.max(...ys) - minY;
  const scale = Math.min(214 / width, 125 / height);
  const project = ([x, y]) => [124 + (x - minX - width / 2) * scale, 74 + (y - minY - height / 2) * scale];
  let ink = tiles.map((tile, i) => pgShape(tile.map(project), i % 2 ? 'fill="#f0dac4"' : '')).join('');
  if (triangle) return [ink, pgLabel('Pairs of triangles form repeating parallelograms in two rows.', '每兩個三角形拼成平行四邊形，兩行均可延展。', lang)];
  const junction = vertices[0];
  for (const tile of tiles) {
    const i = tile.findIndex(([x, y]) => x === junction[0] && y === junction[1]);
    const [x, y] = project(junction);
    const directions = [tile[(i + 3) % 4], tile[(i + 1) % 4]].map(point => {
      const dx = point[0] - junction[0], dy = point[1] - junction[1], len = Math.hypot(dx, dy);
      return [dx / len, dy / len];
    });
    const dx = directions[0][0] + directions[1][0], dy = directions[0][1] + directions[1][1], len = Math.hypot(dx, dy);
    ink += pgLetter(x + 15 * dx / len, y + 15 * dy / len + 4, 'ABCD'[i], 11);
  }
  return [ink, pgLabel('A, B, C and D label the four corners of the original tile where four copies meet.', 'A、B、C、D 標示原來一塊磚的四個角。四個複本把這四個角拼於同一頂點。', lang)];
}

function pgCompassArc(centre, point, spread) {
  const dx = point[0] - centre[0], dy = point[1] - centre[1];
  const radius = Math.hypot(dx, dy), angle = Math.atan2(dy, dx);
  const at = t => pgPoint([centre[0] + radius * Math.cos(t), centre[1] + radius * Math.sin(t)]);
  return `<path class="compass-arc" d="M${at(angle - spread)} A${radius},${radius} 0 0,1 ${at(angle + spread)}" fill="none" stroke="#306a72" stroke-dasharray="4 2"/>`;
}

function pgConstructionFigure(kind, lang, worked) {
  if (kind === 'equilateral') {
    const A = [89, 102], B = [158, 102], C = [123.5, 102 - 69 * Math.sqrt(3) / 2];
    let ink = pgLine(A, B);
    if (worked) {
      ink += pgCompassArc(A, C, 0.27) + pgCompassArc(B, C, 0.27);
      ink += pgShape([A, B, C], 'fill="none"') + pgMark(C, 'C', 0, -8);
    }
    ink += pgMark(A, 'A', -12, 20) + pgMark(B, 'B', 12, 20);
    return [ink, pgLabel(worked ? 'C is the intersection of equal-radius arcs centred at A and B.' : 'Starting segment AB. Choose its length on your own paper.', worked ? '以 A、B 為圓心的等半徑圓弧交於 C。' : '起始線段 AB。可在自己的紙上選取長度。', lang)];
  }
  const O = [124, 75], r = 52, A = [176, 75], T = [124, 23];
  let ink = pgCircle(O, r, 'fill="none"') + pgLine(O, A);
  if (kind === 'hexagon' && worked) {
    const vertices = pgCycle(6, r, ...O, 0);
    for (const [i, centre] of vertices.entries()) ink += pgCompassArc(centre, vertices[(i + 1) % 6], 0.17);
    ink += pgShape(vertices, 'fill="none"') + pgLine(O, vertices[1], 'stroke="#306a72" stroke-dasharray="4 3" fill="none"');
  }
  if (kind === 'pentagon' && worked) {
    const M = [150, 75], X = [M[0] - Math.hypot(r / 2, r), 75];
    ink += pgLine([72, 75], A, 'stroke="#306a72" stroke-dasharray="4 3" fill="none"') + pgLine(O, T, 'stroke="#306a72" stroke-dasharray="4 3" fill="none"');
    ink += `<path stroke="#306a72" stroke-dasharray="4 3" fill="none" d="M${pgPoint(T)} A${Math.hypot(r / 2, r)},${Math.hypot(r / 2, r)} 0 0,0 ${pgPoint(X)}"/>`;
    ink += pgLine(T, X, 'stroke="#a34c1a" stroke-width="2.8"') + pgShape(pgCycle(5, r, ...O), 'fill="none"');
    ink += pgMark(M, 'M', 0, 22) + pgMark(X, 'X', 10, 20) + pgMark(T, 'T', -10, -5);
  }
  ink += pgMark(O, 'O', kind === 'pentagon' && worked ? -10 : 0, -6) + pgMark(A, 'A', 12, 4);
  const caption = !worked ? pgLabel('Starting circle, with centre O and point A on the circumference.', '起始圓的圓心為 O，A 在圓周上。', lang)
    : kind === 'hexagon' ? pgLabel('The six short compass arcs mark consecutive radius-length chords. One chord and two radii form an equilateral triangle.', '六段短圓弧依次標示六條與半徑等長的弦。其中一條弦和兩條半徑組成等邊三角形。', lang)
    : pgLabel('M is the midpoint of OA. X lies between O and the left end of the diameter. Transfer chord length TX to the original circle.', 'M 是 OA 的中點。X 在 O 與直徑左端點之間，把 TX 的長度作為原圓的弦長。', lang);
  return [ink, caption];
}

function polygonDiagram(d, lang = 'en', worked = false) {
  let figure;
  if (d.kind === 'properties') figure = pgRegularityFigure(d, lang);
  else if (d.kind === 'counterexample') figure = pgCounterexampleFigure(d, lang, worked);
  else if (d.kind === 'reflex') figure = pgReflexFigure(d, lang, worked);
  else if (d.kind === 'exterior') {
    const ink = pgLine([26, 107], [140, 107]) + pgLine([140, 107], [222, 107], 'stroke-dasharray="4 3"')
      + pgLine([140, 107], [174, 48]) + '<path d="M166,107 A26,26 0 0,0 153,84.5" stroke="#a34c1a" fill="none"/>'
      + '<path d="M92,103 l8,4 -8,4 M157,67 l6,-4 0,8" fill="none"/>'
      + pgMark([140, 107], 'B', 0, 17);
    figure = [ink, pgLabel('Approach B from the left. Turn to the rising side. The arc lies between that side and the dashed forward extension.', '由左方走到 B，沿斜向上的邊轉向。弧線所示的外角位於斜邊與向前延伸的虛線之間。', lang)];
  }
  else if (d.kind === 'outline') figure = pgOutlineFigure(d, lang, worked);
  else if (d.kind === 'triangleTile' || d.kind === 'quadTile') figure = pgTilingFigure(d.kind, lang, worked);
  else figure = pgConstructionFigure(d.kind, lang, worked);
  const [ink, caption] = figure;
  return `<figure class="polygon-figure"><svg viewBox="0 0 248 148" role="img" aria-label="${caption}"><g fill="#ddedeb" stroke="#244956" stroke-width="1.8" stroke-linejoin="round">${ink}</g></svg><figcaption>${caption}</figcaption></figure>`;
}

// src/renderers/coordinates.mjs

const rcGrid = {cx:145, cy:137, step:22, limit:5};
const rcX = (x,tick) => rcGrid.cx + x / tick * rcGrid.step;
const rcY = (y,tick) => rcGrid.cy - y / tick * rcGrid.step;
const rcPixel = ([x,y],tick) => `${rcX(x,tick)},${rcY(y,tick)}`;

function rcPath(points, tick, style) {
  return `<polyline points="${points.map(p => rcPixel(p,tick)).join(' ')}" class="${style}"/>`;
}

function rcLabelOffset([x,y], tick, [dx,dy]) {
  if ((x/tick===rcGrid.limit && dx>0) || (x/tick===-rcGrid.limit && dx<0)) dx=-dx;
  if (y/tick===rcGrid.limit && dy<0) dy=13;
  if (y/tick===-rcGrid.limit && dy>0) dy=-7;
  return [dx,dy];
}

function rcMarker(point, label, tick, offset = [9,-7], image = false) {
  const [x,y] = point, px = rcX(x,tick), py = rcY(y,tick);
  const [dx,dy] = rcLabelOffset(point,tick,offset);
  const marker = image ? `<rect x="${px-3.5}" y="${py-3.5}" width="7" height="7" class="rc-image"/>` :
    `<circle cx="${px}" cy="${py}" r="3.8" class="rc-point"/>`;
  return `<g data-rc-label="${label}">${marker}<text x="${px+dx}" y="${py+dy}" class="rc-name">${label}</text></g>`;
}

function rcArrowHead(x, y, dx, dy) {
  const magnitude = Math.hypot(dx,dy);
  if (!magnitude) return '';
  const ux=dx/magnitude, uy=dy/magnitude;
  const wing = sign => `${x-8*ux+sign*3.5*uy},${y-8*uy-sign*3.5*ux}`;
  return `<polygon points="${x},${y} ${wing(1)} ${wing(-1)}" class="rc-arrow"/>`;
}

function rcWorkedMove(d,tick) {
  const [start,end] = d.inverse ? [d.image,d.original] : [d.original,d.image];
  if (d.kind === 'rotate') {
    const turns = d.inverse ? -d.turns : d.turns, radius = Math.hypot(...start)*rcGrid.step/tick;
    const steps = Math.abs(turns)%4 || 4, sign = Math.sign(turns);
    let [x,y] = start, arcs = '';
    for (let i=0; i<steps; i++) {
      const [u,v] = sign > 0 ? [-y,x] : [y,-x];
      const px=rcX(u,tick), py=rcY(v,tick);
      arcs += `<path class="rc-guide" d="M${rcX(x,tick)},${rcY(y,tick)} A${radius},${radius} 0 0 ${sign>0?0:1} ${px},${py}"/>`;
      // Put each arrowhead halfway around its arc, away from the labelled point.
      const mx=(x+u)/Math.SQRT2, my=(y+v)/Math.SQRT2;
      arcs += rcArrowHead(rcX(mx,tick),rcY(my,tick),-my*sign,-mx*sign);
      x=u; y=v;
    }
    return rcPath([start,[0,0],end],tick,'rc-radius') + arcs;
  }
  const path = d.kind === 'translate' ? [start,[end[0],start[1]],end] : [start,end];
  const line = rcPath(path,tick,'rc-guide');
  const last = [...path].reverse().find(p=>p[0]!==end[0] || p[1]!==end[1]);
  if (!last || d.kind === 'reflect') return line;
  return line + rcArrowHead(rcX((last[0]+end[0])/2,tick),rcY((last[1]+end[1])/2,tick),end[0]-last[0],last[1]-end[1]);
}

const rcSVGStyles = `<style>
.coordinate-plane .rc-gridlines{fill:none;stroke:#c2cfce;stroke-width:0.8}
.coordinate-plane .rc-axes{fill:none;stroke:#283f4e;stroke-width:1.7}
.coordinate-plane text{font:12px 'Segoe UI',sans-serif;text-anchor:middle;fill:#243d4e;stroke:none}
.coordinate-plane .rc-axis-name{font:italic bold 15px Georgia,serif}
.coordinate-plane .rc-name{font-weight:700;paint-order:stroke;stroke:white;stroke-width:3px;stroke-linejoin:round}
.rc-point,.rc-arrow{fill:#174b62}.rc-image{fill:white;stroke:#174b62;stroke-width:2}
.rc-shape{fill:#5ba7a5;fill-opacity:0.32;stroke:#175b62;stroke-width:2}
.rc-segment{fill:none;stroke:#176d65;stroke-width:2.5}
.rc-guide{fill:none;stroke:#8b481d;stroke-width:1.8;stroke-dasharray:3 3}
.rc-radius{fill:none;stroke:#6a7982;stroke-width:1.3}
.rc-mirror{fill:none;stroke:#805139;stroke-width:2.3;stroke-dasharray:9 4}
.rc-selection{fill:#00665c;stroke:white;stroke-width:1.5}
</style>`;

function rcGridMarks(tick) {
  const {cx,cy,limit} = rcGrid, left=rcX(-limit,1), right=rcX(limit,1), top=rcY(limit,1), bottom=rcY(-limit,1);
  let grid='', numbers='';
  for (let i=-limit; i<=limit; i++) {
    const x=rcX(i,1), y=rcY(i,1);
    grid += `M${x},${top}V${bottom} M${left},${y}H${right} `;
    numbers += `<text x="${x}" y="${bottom+16}">${i*tick}</text><text x="${left-14}" y="${y+4}">${i*tick}</text>`;
  }
  return `<path class="rc-gridlines" d="${grid}"/><path class="rc-axes" d="M${left-3},${cy}H${right+8}l-5,-3m5,3l-5,3 M${cx},${bottom+3}V${top-8}l-3,5m3,-5l3,5"/>
    <g class="rc-ticks">${numbers}</g><text x="${right+18}" y="${cy+4}" class="rc-axis-name">x</text><text x="${cx+11}" y="${top-9}" class="rc-axis-name">y</text>`;
}

function rcAltPosition(point,tick,z) {
  const [x,y]=point.map(n=>n/tick);
  const axis = (n,pos,neg,zero) => n === 0 ? zero : z ? `向${n>0?pos:neg} ${Math.abs(n)} 格` :
    `${Math.abs(n)} ${Math.abs(n)===1?'interval':'intervals'} ${n>0?pos:neg}`;
  const h=axis(x,z?'右':'right',z?'左':'left',z?'橫向位移為零':'no horizontal move');
  const v=axis(y,z?'上':'up',z?'下':'down',z?'鉛垂位移為零':'no vertical move');
  return z ? `由原點起，${h}，${v}。` : `From the origin, ${h}, ${v}.`;
}

function rcDirectedSegment(from, to, tick) {
  const middle = from.map((n,i) => (n+to[i])/2);
  return rcPath([from,to],tick,'rc-guide') + rcArrowHead(rcX(middle[0],tick),rcY(middle[1],tick),to[0]-from[0],from[1]-to[1]);
}

function rcSegmentLabels(a, b, names, tick, firstImage = false, secondImage = false) {
  const dx = b[0]-a[0], dy = b[1]-a[1];
  const offset = sign => [dx === 0 ? 10 : 10*Math.sign(dx)*sign, dy === 0 ? -8 : dy*sign > 0 ? -7 : 15];
  return rcMarker(a,names[0],tick,offset(-1),firstImage) + rcMarker(b,names[1],tick,offset(1),secondImage);
}

function rcTriangleBox(d, tick, worked) {
  const [a] = d.points, [k,l,m] = d.corners;
  const xmin = Math.min(a[0],l[0]), xmax = Math.max(a[0],l[0]), ymax = Math.max(a[1],l[1]);
  let ink = `<polygon points="${d.points.map(p=>rcPixel(p,tick)).join(' ')}" class="rc-shape"/>`;
  if (worked) ink += rcPath([a,k,l,m,a],tick,'rc-guide');
  const vertices = worked ? [...d.points,k,l,m] : d.points;
  return ink + vertices.map((p,i) => {
    const dx = p[0]===xmin ? -10 : p[0]===xmax ? 10 : p[0]===0 ? 8 : 0;
    const dy = p[1]===ymax ? -7 : p[1]===Math.min(a[1],l[1]) ? 15 : -6;
    return rcMarker(p,'ABCKLM'[i],tick,[dx,dy]);
  }).join('');
}

function rcReferenceMove(d,tick,worked) {
  const {reference,referenceImage,original,image,inverse} = d;
  let ink = rcDirectedSegment(reference,referenceImage,tick);
  if (worked) ink += inverse ? rcDirectedSegment(image,original,tick) : rcDirectedSegment(original,image,tick);
  ink += rcSegmentLabels(reference,referenceImage,['A','A′'],tick,false,true);
  return ink + (worked ? rcSegmentLabels(original,image,['B','B′'],tick,false,true)
    : rcMarker(inverse ? image : original,inverse ? 'B′' : 'B',tick,[10,-8],inverse));
}

function rcFigureContent(d,tick,worked) {
  if (d.kind==='enclosed-area') return rcTriangleBox(d,tick,worked);
  if (d.kind==='infer-translation') return rcReferenceMove(d,tick,worked);
  if (d.kind==='endpoint') {
    if (!worked) return rcMarker(d.a,'A',tick);
    return rcPath([d.a,d.b],tick,'rc-segment') + rcSegmentLabels(d.a,d.b,['A','B'],tick);
  }
  const p=d.point;
  if (d.kind==='plot' || d.kind==='read') {
    if (d.kind==='plot' && !worked) return '';
    const guides = worked ? rcPath([[0,0],[p[0],0],p],tick,'rc-guide') : '';
    return guides + rcMarker(p,'P',tick);
  }
  if (d.kind==='area' || d.kind==='length') {
    let visual = d.kind === 'area' ? `<polygon points="${d.points.map(p=>rcPixel(p,tick)).join(' ')}" class="rc-shape"/>` : rcPath(d.points,tick,'rc-segment');
    if (worked) for (const guide of d.guides || []) visual += rcPath(guide,tick,'rc-guide');
    const centre = d.points.reduce(([x,y], [a,b])=>[x+a/d.points.length,y+b/d.points.length],[0,0]);
    return visual + d.points.map((p,i) => rcMarker(p,'ABCDEF'[i],tick,[
      p[0] < centre[0] ? -8 : 8, p[1] < centre[1] ? 13 : -6
    ])).join('');
  }
  const original=d.original, image=d.image, given=d.inverse?image:original;
  let visual='';
  if (d.mirror) {
    const {axis,k}=d.mirror;
    visual=rcPath(axis==='x'?[[k,-5],[k,5]]:[[-5,k],[5,k]],tick,'rc-mirror');
  }
  if (!worked) return visual + rcMarker(given,d.inverse?'P′':'P',tick,[9,-7],d.inverse);
  visual += rcWorkedMove(d,tick);
  const fixed = original[0]===image[0] && original[1]===image[1];
  return visual + (fixed ? rcMarker(original,'P = P′',tick,[0,-8]) :
    rcMarker(original,'P',tick,[original[0]<=image[0]?-9:9,-7]) + rcMarker(image,'P′',tick,[original[0]<=image[0]?9:-9,13],true));
}

function coordinateDiagram(d,lang='en',worked=false) {
  const z=lang==='zh', tick=d.tick || 1;
  const scale = z ? `每格代表 ${tick} 個單位。` : `Each grid interval is ${tick} ${tick===1?'unit':'units'}.`;
  const captions = {
    endpoint: worked ? (z?'線段連接起點 A 和所求端點 B。':'The segment joins the given A to the required endpoint B.') : (z?'A 是已知端點。從 A 出發標示 B。':'A is the given endpoint. Start at A to plot B.'),
    'enclosed-area': worked ? (z?'虛線顯示外接長方形 AKLM。三角形 ABC 外有三個直角三角形。':'The dashed rectangle AKLM encloses ABC and three right triangles outside it.') : (z?'陰影部分是三角形 ABC。可在圖上加輔助線。':'The shaded garden is triangle ABC. You can add construction lines to the grid.'),
    'infer-translation': worked ? (d.inverse ? (z?'沿箭咀由 A 至 A′，再由 B′ 反向還原至 B。':'The arrows show A to A′ and the reverse move from B′ to B.') : (z?'兩個箭咀表示由 A 至 A′ 和由 B 至 B′ 的相同位移。':'The two arrows show the same displacement from A to A′ and from B to B′.')) : (z?'箭咀表示由 A 至 A′ 的已知位移。':'The arrow shows the given displacement from A to A′.'),
    read: z?'找出 P 的橫向和鉛垂位置。':'Locate P horizontally and vertically.',
    plot: z?'在格線交點標示 P。':'Mark P at a grid intersection.',
    length: z?'線段連接 A 和 B。':'The segment joins A and B.',
    area: z?'陰影表示所求面積。':'Find the area of the shaded region.',
    translate: z?'沿水平和鉛垂方向追蹤位移。':'Follow the horizontal and vertical moves.',
    reflect: z?'長虛線表示反射軸。':'Long dashes show the mirror line.',
    rotate: z?'旋轉中心是兩條軸的交點 O。':'The centre of rotation O is where the axes cross.'
  };
  const caption = scale + ' ' + captions[d.kind];
  const readAlt = d.kind==='read' ? ' P: '+rcAltPosition(d.point,tick,z) : '';
  const named = (names,points) => ' ' + points.map((p,i)=>names[i]+coordinatePair(p)).join(', ') + '.';
  let description = '';
  if (d.kind==='endpoint') description = worked ? named(['A','B'],[d.a,d.b]) : named(['A'],[d.a]);
  if (d.kind==='enclosed-area') description = named('ABC',d.points) + (worked ? named('KLM',d.corners) : '');
  if (d.kind==='infer-translation') {
    description = named(['A','A′'],[d.reference,d.referenceImage]) + (worked ? named(['B','B′'],[d.original,d.image])
      : named([d.inverse?'B′':'B'],[d.inverse?d.image:d.original]));
  }
  const workedAlt = worked && ['translate','reflect','rotate'].includes(d.kind) ? ` P${coordinatePair(d.original)}, P′${coordinatePair(d.image)}.` : '';
  return `<figure class="coordinate-figure" data-kind="${d.kind}" data-phase="${worked?'worked':'question'}"><svg class="coordinate-plane" viewBox="0 0 285 270" role="img" aria-label="${caption}${readAlt}${workedAlt}${description}" xmlns="http://www.w3.org/2000/svg">${rcSVGStyles}${rcGridMarks(tick)}${d.kind==='rotate' ? `<text x="${rcGrid.cx-10}" y="${rcGrid.cy+14}" class="rc-name">O</text>` : ''}${rcFigureContent(d,tick,worked)}</svg><figcaption>${caption}</figcaption></figure>`;
}

function rcDraftPoint(raw,tick) {
  const m = /^\((-?\d+(?:\.\d+)?), (-?\d+(?:\.\d+)?)\)$/.exec(raw);
  if (!m) return null;
  const point = m.slice(1).map(Number);
  return point.every(n=>Number.isInteger(n/tick) && Math.abs(n/tick)<=rcGrid.limit) ? point : null;
}

function coordinatePlotControl(q,raw,lang) {
  const z=lang==='zh', tick=q.diagram.tick, point=rcDraftPoint(raw,tick);
  const label = q.diagram.kind==='endpoint' ? 'B' : 'P';
  const place = z ? '已標示 '+label : label+' plotted at';
  const status = point ? `${place} ${coordinatePair(point)}` : (z?'尚未標點。方向鍵從原點開始。':'No point placed. Arrow keys start at the origin.');
  const [dx,dy]=rcLabelOffset(point || [0,0],tick,label==='B'?[-9,14]:[9,-8]);
  const marker = `<g data-rc-selection ${point?'':'visibility="hidden"'} transform="translate(${rcPixel(point || [0,0],tick)})"><circle r="5" class="rc-selection"/><text x="${dx}" y="${dy}" class="rc-name">${label}</text></g>`;
  const figure = coordinateDiagram(q.diagram,lang).replace('</svg>',marker+'</svg>');
  const controls = [
    ['left','←',z?'向左':'Left'], ['right','→',z?'向右':'Right'], ['up','↑',z?'向上':'Up'], ['down','↓',z?'向下':'Down'],
    ['origin','O',z?'標示原點':'Place at origin']
  ];
  return `<fieldset class="rc-plot" data-tick="${tick}" data-label="${label}"><legend>${z?'在方格上作答':'Plot your answer'}</legend>
    <p id="rc-plot-help">${z?'點選交點，或把焦點移到方格後用方向鍵逐格移動。Home 鍵可標示原點。':`Choose an intersection, or focus the grid and use arrow keys to move one interval. Home places ${label} at the origin.`}</p>
    <div class="rc-plot-surface" data-rc-surface tabindex="0" role="group" aria-label="${z?'標點方格':'Point plotting grid'}" aria-describedby="rc-plot-help rc-plot-status">${figure}</div>
    <div class="rc-plot-buttons">${controls.map(([action,icon,label])=>`<button type="button" class="secondary" data-rc-move="${action}"><span aria-hidden="true">${icon}</span> ${label}</button>`).join('')}</div>
    <p id="rc-plot-status" aria-live="polite" data-prefix="${place}">${status}</p><input type="hidden" name="answer" value="${point?coordinatePair(point):''}"></fieldset>`;
}

function handleCoordinatePlot(event) {
  const box=event.target.closest('.rc-plot');
  if (!box) return;
  const surface=box.querySelector('[data-rc-surface]'), svg=surface.querySelector('svg'), tick=Number(box.dataset.tick);
  const field=box.querySelector('[name="answer"]'), current=rcDraftPoint(field.value,tick) || [0,0];
  const keys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Home:'origin'};
  let action, point;
  if (event.type==='keydown') {
    if (event.target!==surface || !Object.hasOwn(keys,event.key)) return;
    event.preventDefault();
    action=keys[event.key];
  } else if (event.target.closest('[data-rc-move]')) {
    action=event.target.closest('[data-rc-move]').dataset.rcMove;
  } else if (svg.contains(event.target)) {
    const matrix=svg.getScreenCTM();
    if (!matrix) return;
    const pixel=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
    const i=Math.round((pixel.x-rcGrid.cx)/rcGrid.step), j=Math.round((rcGrid.cy-pixel.y)/rcGrid.step);
    if (Math.abs(i)>rcGrid.limit || Math.abs(j)>rcGrid.limit) return;
    point=[i*tick,j*tick];
  } else return;
  if (!point) {
    const directions={left:[-1,0],right:[1,0],up:[0,1],down:[0,-1]};
    point=action==='origin'?[0,0]:current.map((n,i)=>n+directions[action][i]*tick);
    if (point.some(n=>Math.abs(n/tick)>rcGrid.limit)) return;
  }
  const marker=svg.querySelector('[data-rc-selection]'), status=box.querySelector('#rc-plot-status');
  marker.removeAttribute('visibility');
  marker.setAttribute('transform',`translate(${rcPixel(point,tick)})`);
  const [dx,dy]=rcLabelOffset(point,tick,box.dataset.label==='B'?[-9,14]:[9,-8]);
  marker.querySelector('text').setAttribute('x',dx);
  marker.querySelector('text').setAttribute('y',dy);
  field.value=coordinatePair(point);
  status.textContent=status.dataset.prefix+' '+field.value;
  field.dispatchEvent(new Event('input',{bubbles:true}));
}

// src/renderers/organisation.mjs


function odRawList(context,values,lang) {
  const heading=lang==='zh'?`示例原始記錄（${values.length} 項）`:`Example raw records (${values.length} observations)`;
  return `<div class="od-raw"><p><strong>${heading}</strong> · ${escape(context.label[lang])}</p>
    <ul class="od-values" aria-label="${heading}">${values.map(n=>`<li>${dataValue(context,n)}</li>`).join(' ')}</ul></div>`;
}

function odTable(caption,heading,labels,frequencies,lang,{draft,missing=-1,total}={}) {
  const z=lang==='zh', editing=Array.isArray(draft);
  const rows=labels.map((label,i)=>{
    let cell;
    if(editing){
      cell=`<label class="od-cell-label"><span class="sr-only">${escape(label)} · ${z?'頻數':'Frequency'}</span><input type="text" class="od-count" data-od-row="${i}" inputmode="numeric" maxlength="5" autocomplete="off" spellcheck="false" value="${escape(draft[i])}"></label>`;
    } else if(i===missing || !frequencies) {
      cell=i===missing?`<span class="od-missing" aria-label="${z?'待求頻數':'Missing frequency'}">?</span>`:`<span class="od-blank" aria-label="${z?'填寫頻數':'Space for frequency'}">______</span>`;
    } else cell=String(frequencies[i]);
    return `<tr><th scope="row">${escape(label)}</th><td>${cell}</td></tr>`;
  }).join('');
  const footer=editing?`<tfoot><tr><th scope="row">${z?'已填頻數小計':'Entered subtotal'}</th><td><output data-od-subtotal aria-live="polite">${odSubtotal(draft)}</output></td></tr></tfoot>`:
    total!==undefined?`<tfoot><tr><th scope="row">${z?'總頻數':'Total frequency'}</th><td>${total}</td></tr></tfoot>`:'';
  return `<table class="od-table"><caption>${escape(caption)}</caption><thead><tr><th scope="col">${escape(heading)}</th><th scope="col">${z?'頻數':'Frequency'}</th></tr></thead><tbody>${rows}</tbody>${footer}</table>`;
}

function odSubtotal(cells) {
  const filled=cells.map(v=>v.trim()).filter(Boolean);
  if(!filled.length || filled.some(v=>!/^[0-9０-９]{1,5}$/u.test(v)))return '—';
  return String(filled.reduce((sum,v)=>sum+Number(v.normalize('NFKC')),0));
}

function odPlanLabels(context,start,size,width,lang) {
  if(!width) return Array.from({length:size},(_,i)=>lang==='zh'?`第 ${i+1} 組`:`Class ${i+1}`);
  return dataClasses(start,width*context.scale,size).map(row=>classPlanLabel(context,row));
}

function odPlanTable(q,lang,worked,entry) {
  const m=q.model,context=organisationContexts[m.context],z=lang==='zh';
  const editing=Array.isArray(entry),width=worked?q.contract.width:editing?classWidthValue(entry[0]):null;
  const labels=odPlanLabels(context,m.start,m.rows.length,width,lang);
  const widthLabel=z?'組距':'Class width';
  const prompt=editing?`<label>${widthLabel} <input type="text" data-od-width inputmode="numeric" maxlength="5" autocomplete="off" spellcheck="false" value="${escape(entry[0])}"></label>`:
    `<p>${widthLabel} · ${worked?width:'________'}</p>`;
  const rowLabels=!editing&&!worked?labels.map(label=>label+'  ____________'):labels;
  return prompt+odTable(z?'自訂組距的頻數分佈表':'Frequency table using your class width',z?'組別界限':'Class limits',
    rowLabels,worked?q.contract.counts:null,lang,{draft:editing?entry.slice(1):null,total:worked?m.values.length:undefined});
}

function organisationDiagram(q,lang='en',worked=false,entry=null,includeRecords=true) {
  const m=q.model, context=organisationContexts[m.context], z=lang==='zh';
  if(q.id==='OD09'){
    const shared={scale:1,label:{en:'Recorded numbers in each list',zh:'兩組各自的記錄數值'}};
    return `<div class="od-material" data-phase="${worked?'worked':'question'}">${odRawList(shared,m.values,lang)}</div>`;
  }
  const exact=['OD02','OD03','OD10'].includes(q.id);
  const labelRows=rows=>rows.map(row=>dataRowLabel(context,row,exact));
  const heading=exact?(z?'記錄值':'Recorded value'):(z?'組別':'Class');
  const raw=!includeRecords?'':['OD02','OD05','OD06','OD11'].includes(q.id)?odRawList(context,m.values,lang):`<p class="od-quantity">${escape(context.label[lang])}</p>`;
  let tables;
  if(q.id==='OD10'){
    const labels=labelRows(m.rows);
    const before=odTable(z?'原有的頻數':'Original frequencies',heading,labels,m.before,lang,{total:m.values.length});
    const after=odTable(z?'修正後的頻數':'Corrected frequencies',heading,labels,worked?q.contract.counts:null,lang,
      {draft:entry,total:worked?m.values.length:undefined});
    tables=`<div class="od-table-pair">${before}${after}</div>`;
  } else if(q.id==='OD11'){
    tables=odPlanTable(q,lang,worked,entry);
  } else if(q.id==='OD06'){
    tables=`<div class="od-proposal"><strong>${z?'建議組別':'Proposed classes'}</strong><ol>${labelRows(m.rows).map(label=>`<li>${escape(label)}</li>`).join('')}</ol></div>`;
  } else if(q.id==='OD07'||q.id==='OD08'){
    const fine=odTable(z?'較窄的組別':'Narrower classes',heading,labelRows(m.rows),dataFrequencies(m.values,m.rows),lang,{total:m.values.length});
    const giveWide=q.id==='OD08'||worked;
    const wide=odTable(z?'較闊的組別':'Wider classes',heading,labelRows(m.wideRows),giveWide?dataFrequencies(m.values,m.wideRows):null,lang,
      {draft:entry,total:giveWide?m.values.length:undefined});
    tables=`<div class="od-table-pair">${fine}${wide}</div>`;
  } else {
    const missing=q.id==='OD03'&&!worked?m.missing:-1, show=worked||q.id==='OD03';
    tables=odTable(exact?(z?'不分組頻數分佈表':'Ungrouped frequency table'):(z?'分組頻數分佈表':'Grouped frequency table'),heading,labelRows(m.rows),
      show?dataFrequencies(m.values,m.rows):null,lang,{draft:entry,missing,total:show?m.values.length:undefined});
  }
  return `<div class="od-material" data-phase="${worked?'worked':'question'}">${raw}${tables}</div>`;
}

function frequencyEntry(q,raw,lang) {
  const z=lang==='zh', plan=q.contract.type==='class-plan',size=q.contract.counts.length+(plan?1:0);
  const cells=frequencyDraft(raw,size)||Array(size).fill('');
  const serial=cells.some(v=>v!=='')?JSON.stringify(cells):'';
  const settings=plan?` data-context="${q.model.context}" data-start="${q.model.start}" data-lang="${lang}"`:'';
  const legend=plan?(z?'選擇組距並填寫頻數':'Choose a class width and enter the frequencies'):(z?'填寫各行頻數':'Enter the row frequencies');
  return `<fieldset class="od-entry"${settings}><legend>${legend}</legend>
    ${organisationDiagram(q,lang,false,cells)}<input type="hidden" name="answer" value="${escape(serial)}"></fieldset>`;
}

function updateFrequencyEntry(input) {
  const box=input.closest('.od-entry');
  if(!box)return;
  const cells=[...box.querySelectorAll('[data-od-row]')].map(field=>field.value);
  const width=box.querySelector('[data-od-width]'),entries=width?[width.value,...cells]:cells;
  if(width && input===width){
    const lang=box.dataset.lang,context=organisationContexts[box.dataset.context];
    const labels=odPlanLabels(context,Number(box.dataset.start),cells.length,classWidthValue(width.value),lang);
    box.querySelectorAll('tbody tr').forEach((row,i)=>{
      row.querySelector('th').textContent=labels[i];
      row.querySelector('.sr-only').textContent=labels[i]+' · '+(lang==='zh'?'頻數':'Frequency');
    });
  }
  const answer=box.querySelector('[name="answer"]');
  answer.value=entries.some(v=>v!=='')?JSON.stringify(entries):'';
  box.querySelector('[data-od-subtotal]').textContent=odSubtotal(cells);
  answer.dispatchEvent(new Event('input',{bubbles:true}));
}

function organisationSolution(q,lang) {
  return q.contract.type==='frequency-table'||q.contract.type==='class-plan'||q.id==='OD03'?organisationDiagram(q,lang,true,null,false):'';
}

function organisationAnswerText(q,raw,lang) {
  if(q.options) return q.options.find(option=>option.id===raw)?.label[lang]||'—';
  if(q.contract.type==='class-plan'){
    const cells=frequencyDraft(raw,q.contract.counts.length+1);
    if(!cells?.some(s=>s.trim()))return '—';
    const [width,...counts]=cells.map(v=>v.trim()||'—');
    return lang==='zh'?`組距 ${width}，頻數 ${counts.join('、')}`:`Width ${width} · Frequencies ${counts.join(', ')}`;
  }
  if(q.contract.type!=='frequency-table') return raw||'—';
  const cells=frequencyDraft(raw,q.contract.counts.length);
  return cells?.some(v=>v.trim())?cells.map(v=>v.trim()||'—').join(', '):'—';
}

const odPageRecords=[4,1,8,3,11,2,3,6,8,0,5,1,10,4,2,7,5,2];

function groupingExplorerTable(width,lang) {
  if(![2,3,6].includes(width))throw Error('Unknown class width.');
  const z=lang==='zh', rows=dataClasses(0,width,12/width), context=organisationContexts.pages;
  return odTable(z?`每組涵蓋 ${width} 個整數頁數`:`Groups spanning ${width} consecutive page counts`,
    z?'閱讀頁數':'Pages read',rows.map(r=>dataRowLabel(context,r)),dataFrequencies(odPageRecords,rows),lang,{total:odPageRecords.length});
}

function groupingExplorerReason(width,lang) {
  if(![2,3,6].includes(width))throw Error('Unknown class width.');
  const rows=dataClasses(0,width,12/width),counts=dataFrequencies(odPageRecords,rows);
  let below=0,across=0;
  rows.forEach((row,i)=>{
    if(row.hi<=4)below+=counts[i];
    else if(row.lo<4)across+=counts[i];
  });
  if(!across)return lang==='zh'?`0–1 和 2–3 兩組都在分界值以下。把頻數相加，得 ${counts[0]} + ${counts[1]} = ${below} 人。`:
    `The 0–1 and 2–3 rows are wholly below 4. Add their frequencies to get ${counts[0]} + ${counts[1]} = ${below} pupils.`;
  return lang==='zh'?`有 ${below} 人肯定少於 4 頁。橫跨分界值的一組有 ${across} 人。單看此表，少於 4 頁的人數最少為 ${below}，最多為 ${below+across}。`:
    `${below} pupils are in classes wholly below 4. The class crossing 4 has ${across} pupils. From this table alone the number below 4 could be anywhere from ${below} to ${below+across}.`;
}

function groupingExplorer(lang,width) {
  const z=lang==='zh';
  return `<section class="panel od-explorer"><h2>${z?'同一批記錄，不同組距':'Regroup the same records'}</h2>
    ${odRawList(organisationContexts.pages,odPageRecords,lang)}
    <label for="od-group-width">${z?'每組涵蓋多少個相鄰的整數頁數？':'How many consecutive page counts should each class cover?'}</label>
    <select id="od-group-width">${[2,3,6].map(n=>`<option value="${n}" ${n===width?'selected':''}>${n}</option>`).join('')}</select>
    <div id="od-group-result" aria-live="polite">${groupingExplorerTable(width,lang)}</div>
    <p>${z?'只看分組後的表，哪種組距讓你確定閱讀少於 4 頁的學生人數？試試三種組距。':'Using the grouped table alone, which width lets you count exactly how many pupils read fewer than 4 pages? Try all three widths.'}</p>
    <details><summary>${z?'比較你的推理':'Compare your reasoning'}</summary><p id="od-group-reason" aria-live="polite">${groupingExplorerReason(width,lang)}</p></details></section>`;
}

// src/renderers/central-tendency.mjs



function ctRecordStrip(values,caption,lang,{ranks=[],missing,worked=false}={}){
  const z=lang==='zh';
  const cells=values.map((v,i)=>{
    if(v===null)return worked?`<li><strong>${escape(missing)}</strong></li>`:`<li><span class="ct-missing" aria-label="${z?'遺漏值':'Missing observation'}">?</span></li>`;
    if(ranks.includes(i+1))return `<li class="ct-middle"><strong>${v}</strong><span class="sr-only"> (${z?'中間位置':'middle position'})</span></li>`;
    return `<li>${v}</li>`;
  });
  return `<figure class="ct-records"><figcaption>${escape(caption)}</figcaption><ol class="od-values">${cells.join('')}</ol></figure>`;
}

function ctFrequencyTable(model,lang,withPositions=false){
  const z=lang==='zh',classes=model.kind==='classes';
  const n=model.rows.reduce((sum,r)=>sum+r.count,0),middle=[Math.floor((n+1)/2),Math.ceil((n+1)/2)];
  let last=0;
  const rows=model.rows.map((r,i)=>{
    const first=last+1;last+=r.count;
    const label=classes?`${r.lo}–${r.hi}`:String(r.value);
    const reported=classes&&i===model.reported;
    const positions=first===last?String(first):`${first}–${last}`;
    const centre=withPositions&&middle.some(k=>first<=k&&k<=last);
    return `<tr><th scope="row">${escape(label)}${reported?` <small>(${z?'已知眾數組':'reported modal class'})</small>`:''}</th><td>${r.count}</td>${withPositions?`<td>${centre?`<strong>${positions}</strong>`:positions}</td>`:''}</tr>`;
  });
  return `<table class="od-table ct-table"><caption>${escape(model.caption[lang])}</caption><thead><tr><th scope="col">${classes?(z?'時間組別':'Time interval'):(z?'記錄值':'Recorded value')}</th><th scope="col">${z?'頻數':'Frequency'}</th>${withPositions?`<th scope="col">${z?'排列位置':'Positions in order'}</th>`:''}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
}

function centralWorked(q,lang){
  const z=lang==='zh';
  if(q.id==='CT03'){
    const {sorted,ranks}=centralMeasures(q.model.values);
    return ctRecordStrip(sorted,z?'排列後的記錄（粗體為中間位置）':'Ordered observations (middle positions in bold)',lang,{ranks});
  }
  if(q.id==='CT04')return ctFrequencyTable(q.model,lang,true);
  if(q.id==='CT05'){
    const {rows}=centralMeasures(q.model.values);
    return ctFrequencyTable({kind:'values',caption:{en:'Frequency of each value',zh:'各記錄值的頻數'},rows},lang);
  }
  if(q.id==='CT09'){
    const m=q.model;
    const values=m.kind==='mean-stems'?m.rows.flatMap(r=>r.leaves.map(leaf=>(10*r.stem+leaf)/m.scale)):
      m.rows.flatMap(r=>Array(r.count).fill(r.value));
    return ctRecordStrip(values,z?'逐項排列的輪候時間（分鐘）':'Individual waits in order (minutes)',lang);
  }
  if(q.id==='CT10'){
    const {values,low,high,target}=q.model;
    const rows=ctMedianTrials(values,low,high).map(t=>`<tr><th scope="row">${t.value}</th><td>${t.median}</td><td>${t.median===target?(z?'是':'Yes'):(z?'否':'No')}</td></tr>`);
    return `<table class="od-table ct-table" data-ct="trials"><caption>${z?'逐一檢查候選值':'Check each candidate'}</caption><thead><tr><th scope="col">${z?'候選時間（分鐘）':'Candidate (min)'}</th><th scope="col">${z?'中位數（分鐘）':'Median (min)'}</th><th scope="col">${z?'符合所報的中位數？':'Gives the reported median?'}</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
  }
  if(q.id==='CT11'){
    const first=centralMeasures(q.model.values),second=centralMeasures(q.answer.split(',').map(Number));
    return ctRecordStrip(first.sorted,z?'第一組依次排列（分鐘）':'First group in order (minutes)',lang,first)+
      ctRecordStrip(second.sorted,z?'第二組的一個可行例子，依次排列（分鐘）':'One possible second group in order (minutes)',lang,second);
  }
  return '';
}

function centralDiagram(q,lang='en',worked=false){
  const m=q.model;
  const z=lang==='zh';
  let data;
  if(m.kind==='mean-stems'){
    const {stem,leaves}=m.rows[0],leaf=leaves.find(v=>v>0);
    const value=((stem*10+leaf)/m.scale).toFixed(m.scale===10?1:0);
    const key=z?`圖例　${stem} | ${leaf} 代表 ${value} 分鐘`:`Key　${stem} | ${leaf} represents ${value} ${Number(value)===1?'minute':'minutes'}`;
    data=stemLeafDiagram(m.rows,lang,m.caption[lang],key);
  }else if(m.values){
    data=ctRecordStrip(m.values,m.caption[lang],lang,{missing:q.answer,worked});
    if(m.kind==='missing-wait')data+=ctRecordStrip(Array.from({length:m.high-m.low+1},(_,i)=>m.low+i),z?'候選輪候時間（分鐘）':'Candidate waits (minutes)',lang);
  }else data=ctFrequencyTable(m,lang,worked&&q.id==='CT04');
  const detail=worked&&q.id!=='CT04'?centralWorked(q,lang):'';
  return `<div class="ct-material" data-phase="${worked?'worked':'question'}">${data}${detail}</div>`;
}

const ctFourWaits=[2,4,7,9];
const ctCandidateChoices=[3,4,5,6,7,8];

function ctCandidateResult(value,lang){
  if(!ctCandidateChoices.includes(value))throw Error('Unknown candidate wait.');
  const z=lang==='zh',stats=centralMeasures([...ctFourWaits,value]);
  return ctRecordStrip(stats.sorted,z?'五項輪候時間依次排列（分鐘）':'Five waits in order (minutes)',lang,stats)+
    `<p>${z?`第 3 項是 ${stats.median} 分鐘。`:`The third wait is ${stats.median} minutes.`}</p>`;
}

function ctCandidateExplorer(lang,value=5){
  const z=lang==='zh';
  return `<section class="panel ct-explorer"><h2>${z?'哪些第五項能使中位數為 4 分鐘？':'Which fifth waits give a median of 4 minutes?'}</h2>
    ${ctRecordStrip(ctFourWaits,z?'已知四項輪候時間（分鐘）':'Four known waits (minutes)',lang)}
    <label for="ct-candidate">${z?'選擇第五個輪候時間':'Choose the fifth wait'}</label>
    <select id="ct-candidate">${ctCandidateChoices.map(n=>`<option value="${n}"${n===value?' selected':''}>${n} ${z?'分鐘':'min'}</option>`).join('')}</select>
    <div id="ct-candidate-result" aria-live="polite">${ctCandidateResult(value,lang)}</div></section>`;
}

const ctOriginalWaits=[2,3,4,4,7];
const centralWaitChoices=[1,3,7,37];

function centralComparison(value,lang){
  if(!centralWaitChoices.includes(value))throw Error('Unknown waiting time.');
  const z=lang==='zh',changed=[...ctOriginalWaits.slice(0,-1),value],current=centralMeasures(changed);
  const before=centralMeasures(ctOriginalWaits);
  const cells=(stats,tag)=>`<td data-ct-stat="${tag}-mean">${stats.mean}</td><td data-ct-stat="${tag}-median">${stats.median}</td><td data-ct-stat="${tag}-modes">${centralModeText(stats.modes,lang)}</td>`;
  const explanation={
    7:z?'五項合共 20 分鐘。平均數、中位數和眾數剛好都是 4 分鐘。':'The five waits total 20 minutes. The mean, median and mode all happen to be 4 minutes.',
    37:z?'最後一項增加了 30 分鐘，五人的平均數增加 6 分鐘。排序後第 3 項仍是 4。':'The final wait grew by 30 minutes, raising the mean by 6 minutes across five pupils. The third value in order is still 4.',
    1:z?'原本最長的一項移到最前。排序後第 3 項由 4 變為 3，眾數仍是 4。':'The former longest wait is now first. The third value changes from 4 to 3 while the mode stays 4.',
    3:z?'3 和 4 各出現兩次，兩個都是眾數。排序後第 3 項是 3。':'Both 3 and 4 occur twice, so both are modes. The third ordered wait is 3.'
  };
  return ctRecordStrip(current.sorted,z?'改動後由小至大排列（分鐘）':'Revised waits in order (minutes)',lang,{ranks:current.ranks})+
    `<table class="od-table ct-compare"><caption>${z?'五名學生的輪候時間（分鐘）':'Waiting times for five pupils (minutes)'}</caption>
    <thead><tr><th scope="col">${z?'記錄':'Records'}</th><th scope="col">${z?'平均數':'Mean'}</th><th scope="col">${z?'中位數':'Median'}</th><th scope="col">${z?'眾數':'Mode(s)'}</th></tr></thead>
    <tbody><tr><th scope="row">${z?'原來':'Original'}</th>${cells(before,'original')}</tr><tr><th scope="row">${z?'改動後':'Revised'}</th>${cells(current,'revised')}</tr></tbody></table><p>${explanation[value]}</p>`;
}

function centralExplorer(lang,value=7){
  const z=lang==='zh';
  return `<section class="panel ct-explorer"><h2>${z?'改變一人的輪候時間':'Change one pupil’s wait'}</h2>
    ${ctRecordStrip(ctOriginalWaits,z?'原來五項記錄（分鐘）':'Original five waits (minutes)',lang)}
    <label for="ct-last-wait">${z?'把最後一項 7 分鐘改為':'Replace the final 7-minute wait with'}</label>
    <select id="ct-last-wait">${centralWaitChoices.map(n=>`<option value="${n}"${n===value?' selected':''}>${n} ${z?'分鐘':'min'}</option>`).join('')}</select>
    <div id="ct-comparison" aria-live="polite">${centralComparison(value,lang)}</div></section>`;
}

// src/renderers/measurement.mjs



function meRows(caption,rows){
  return `<table class="od-table me-table"><caption>${escape(caption)}</caption><tbody>${rows.map(([label,value])=>`<tr><th scope="row">${escape(label)}</th><td>${escape(value)}</td></tr>`).join('')}</tbody></table>`;
}

function meRuler(m,lang,worked){
  const z=lang==='zh',u=meUnits[m.unit][lang],{low,high}=meBounds(m);
  const caption=`${z?'讀數':'Reading'} ${meReading(m)} ${u} · ${z?'取至最接近的':'nearest'} ${meFormat(m.step)} ${u}`;
  const ticks=[-1,0,1].map((offset,i)=>{
    const x=44+i*116,label=offset===0?meReading(m):meFormat(m.reading+offset*m.step);
    return `<path d="M${x} 30v18"/><text x="${x}" y="65">${escape(label)}</text>`;
  }).join('');
  const interval=worked?`<path class="me-interval" d="M102 22H218"/><circle class="me-filled" cx="102" cy="22" r="4"/><circle class="me-open" cx="218" cy="22" r="4"/>`:'';
  const detail=worked?`<p class="me-limits">${escape(meRange(m))} (${escape(u)})</p>`:'';
  return `<figure class="me-ruler"><figcaption>${escape(caption)}</figcaption>
    <svg viewBox="0 0 320 71" width="320" height="71" role="img" aria-label="${escape(caption)}"><g text-anchor="middle">
    <path d="M18 40H302"/>${ticks}<path class="me-pointer" d="M154 6h12l-6 12z"/>${interval}</g></svg>${detail}</figure>`;
}

function meRectangle(m,lang){
  const z=lang==='zh',u=meUnits.cm[lang];
  const l=`L = ${meReading(m.length)} ${u}`,w=`W = ${meReading(m.width)} ${u}`;
  const caption=z?'長方形板（示意圖）':'Rectangular panel (sketch)';
  return `<figure class="me-rectangle"><figcaption>${caption}</figcaption>
    <svg viewBox="0 0 320 95" width="320" height="95" role="img" aria-label="${escape(l+', '+w)}"><rect x="25" y="30" width="150" height="52" rx="1"/><path d="M25 72h10v10"/><text x="100" y="21" text-anchor="middle">${escape(l)}</text><text class="me-side-label" x="184" y="60">${escape(w)}</text></svg>
    <p>${z?'長和闊分別取至最接近的':'Round L and W respectively to the nearest'} ${meFormat(m.length.step)} ${u}${z?' 和 ':' and '}${meFormat(m.width.step)} ${u}${z?'，中點向上取。':', with ties rounded up.'}</p></figure>`;
}

function measurementWorked(q,lang){
  const z=lang==='zh',m=q.model;
  if(['reading','reference','accuracy','limits'].includes(m.kind))return meRuler(m.scale,lang,true);
  if(m.kind==='rectangle')return meRows(z?'兩邊的取值範圍（厘米）':'Side intervals (cm)',[
    [z?'長':'Length',meRange(m.length,'L')],[z?'闊':'Width',meRange(m.width,'W')]]);
  return '';
}

function measurementDiagram(q,lang='en',worked=false){
  const m=q.model,z=lang==='zh',s=m.scale,u=s?meUnits[s.unit][lang]:'';
  let body;
  if(m.kind==='reading')body=meRuler(s,lang,worked);
  else if(m.kind==='reference')body=meRows(z?'模擬量度':'Simulated measurement',[
    [z?'儀器讀數':'Instrument reading',`${meReading(s)} ${u}`],[z?'模擬器給出的實際值':'Actual value revealed',`${meFormat(m.actual)} ${u}`]]);
  else if(m.kind==='limits'||m.kind==='accuracy')body=meRows(z?'量度記錄':'Measurement record',[
    [z?'讀數':'Reading',`${meReading(s)} ${u}`],m.kind==='limits'?[z?'實際值的範圍':'Actual-value interval',`${meRange(s)} (${u})`]:[z?'百分誤差':'Percentage error',m.percent+'%']]);
  else if(m.kind==='comparison'){
    const labels=z?['量度','長度讀數','取至最接近的刻度']:['Measurement','Length reading','Rounded to nearest'];
    body=`<table class="od-table me-table"><caption>${z?'兩次長度量度':'Two length measurements'}</caption><thead><tr>${labels.map(v=>`<th scope="col">${v}</th>`).join('')}</tr></thead><tbody>${[m.a,m.b].map((v,i)=>`<tr><th scope="row">${i?'B':'A'}</th><td>${meReading(v)} ${meUnits.cm[lang]}</td><td>${meFormat(v.step)} ${meUnits.cm[lang]}</td></tr>`).join('')}</tbody></table>`;
  }else if(m.kind==='rectangle')body=meRectangle(m,lang);
  else{
    const card=m.context==='card',unit=meUnits[card?'mm':'g'][lang];
    const rows=[[z?'件數':'Count',String(m.n)],[z?'整批讀數':'Batch reading',`${m.total} ${unit}`],[z?'取至最接近的刻度':'Rounded to nearest',`1 ${unit}`]];
    if(m.reference)rows.push([z?'單件的獨立參考範圍':'Independent range for one item',`${meFormat(m.reference[0])}–${meFormat(m.reference[1])} ${unit}`]);
    body=meRows(card?(z?'一疊相同的硬卡紙':'Stack of identical card sheets'):(z?'一批相同的棋子':'Batch of identical counters'),rows);
  }
  return `<div class="me-material" data-phase="${worked?'worked':'question'}">${body}${worked&&m.kind!=='reading'?measurementWorked(q,lang):''}</div>`;
}

const meGraduations=[100,1000,10000];
const meStackCounts=[1,10,50];

function meGraduationResult(step,lang){
  if(!meGraduations.includes(step))throw Error('Unknown ruler graduation.');
  const m={unit:'cm',reading:30000,step},z=lang==='zh';
  return meRuler(m,lang,true)+`<p>${z?'最大絕對誤差':'Maximum absolute error'} <strong data-me-half>${meFormat(step/2)} ${meUnits.cm[lang]}</strong></p>`;
}

function meStackResult(n,lang){
  if(!meStackCounts.includes(n))throw Error('Unknown stack size.');
  const z=lang==='zh',u=meUnits.mm[lang];
  const total=estimationRound(960*n,1000)/1000,estimate=meFormat(total,n),allowance=meFormat(1,2*n);
  const height=2*n,top=113-height;
  const layers=Array.from({length:n-1},(_,i)=>`M32 ${top+2*i+2}h128`).join('');
  const description=z?`${n} 張硬卡紙，整疊讀數為 ${total} 毫米`:`${n} card sheets, stack reading ${total} mm`;
  return `<figure class="me-stack"><svg viewBox="0 0 300 126" width="300" height="126" role="img" aria-label="${escape(description)}"><rect x="32" y="${top}" width="128" height="${height}"/>${layers?`<path class="me-layers" d="${layers}"/>`:''}<path d="M169 ${top}h11m-5 0v${height}m-6 0h12"/><text class="me-side-label" x="189" y="${Math.min(115,top+height/2+4)}">${total} ${u}</text></svg></figure>
    ${meRows(z?'同一把尺的模擬讀數':'Simulated readings with the same ruler',[
      [z?'張數':'Number of sheets',String(n)],[z?'整疊的讀數':'Rounded stack reading',`${total} ${u}`],
      [z?'每張厚度的估算':'Estimated thickness per sheet',`${total} ÷ ${n} = ${estimate} ${u}`],
      [z?'每張分攤的最大捨入誤差':'Rounding allowance per sheet',`0.5 ÷ ${n} = ${allowance} ${u}`]])}`;
}

function measurementExplorer(id,lang,settings){
  const z=lang==='zh';
  if(id==='ME-L1')return `<section class="panel me-explorer"><h2>${z?'同一讀數，不同刻度':'One reading, three rulers'}</h2><p>${z?'三把尺量得的讀數都是 30 厘米。改變刻度間距，找出哪把尺的取值範圍最窄。':'All three rulers give a reading of 30 cm. Change the graduation spacing and find which ruler gives the narrowest interval.'}</p>
    <label for="me-graduation">${z?'刻度間距':'Graduation spacing'}</label><select id="me-graduation">${meGraduations.map(step=>`<option value="${step}"${step===settings.step?' selected':''}>${meFormat(step)} ${meUnits.cm[lang]}</option>`).join('')}</select>
    <div id="me-graduation-result" aria-live="polite">${meGraduationResult(settings.step,lang)}</div></section>`;
  if(id==='ME-L4')return `<section class="panel me-explorer"><h2>${z?'一次量多少張？':'How many sheets at once?'}</h2><p>${z?'這個模擬器把相同的硬卡紙疊齊，總厚度取至最接近的 1 毫米。比較每張分攤多少捨入誤差。':'The simulator stacks equal sheets flat, with their edges aligned, and rounds the total thickness to the nearest 1 mm. Compare how much rounding uncertainty falls on each sheet.'}</p>
    <label for="me-stack-count">${z?'一起量度的張數':'Sheets measured together'}</label><select id="me-stack-count">${meStackCounts.map(n=>`<option${n===settings.count?' selected':''}>${n}</option>`).join('')}</select>
    <div id="me-stack-result" aria-live="polite">${meStackResult(settings.count,lang)}</div></section>`;
  return '';
}

// src/renderers/presentation.mjs


const pdInk='#243e4a',pdFill='#91c6bd',pdLine='#8a4520';
const pdX=45,pdRight=315,pdTop=32,pdBottom=151;
const pdChartWidth=pdRight-pdX,pdChartHeight=pdBottom-pdTop;

function pdText(x,y,value,anchor='middle'){
  return `<text x="${x}" y="${y}" style="text-anchor:${anchor}">${escape(value)}</text>`;
}
function pdSvg(title,body,kind,height=198){
  return `<svg class="pd-plot" data-chart="${kind}" viewBox="0 0 360 ${height}" role="img" aria-label="${escape(title)}"><title>${escape(title)}</title>${body}</svg>`;
}
function pdFigure(title,svg,details=''){
  return `<figure class="pd-figure"><figcaption>${escape(title)}</figcaption>${svg}${details}</figure>`;
}
function pdTable(title,head,rows){
  return `<table class="od-table pd-table"><caption>${escape(title)}</caption><thead><tr>${head.map(h=>`<th scope="col">${escape(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(([first,...rest])=>`<tr><th scope="row">${escape(first)}</th>${rest.map(v=>`<td>${escape(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function pdAlternative(table,lang){
  return `<details class="pd-alternative"><summary>${lang==='zh'?'讀取圖中數據':'Read the plotted values'}</summary>${table}</details>`;
}

function pdGrid(ticks,leftLabel,rightTicks){
  const grid=ticks.map((val,i)=>{
    const y=pdBottom-i*pdChartHeight/(ticks.length-1);
    return `<path d="M${pdX} ${y}H${pdRight}" stroke="#b8c9cc" fill="none"/>`+pdText(pdX-6,y+4,val,'end')+
      (rightTicks?pdText(pdRight+6,y+4,rightTicks[i],'start'):'');
  }).join('');
  return grid+`<path d="M${pdX} ${pdTop}V${pdBottom}H${pdRight}${rightTicks?'V'+pdTop:''}" fill="none" stroke="${pdInk}" stroke-width="1.6"/>`+
    pdText(pdX,18,leftLabel,'start');
}
function pdBars(values,scale,labels,adjacent=false){
  const width=pdChartWidth/values.length,barWidth=adjacent?width:0.50*width;
  return values.map((v,i)=>{
    const mid=pdX+(i+.5)*width,y=scale(v);
    return `<rect class="pd-bar" x="${mid-barWidth/2}" y="${y}" width="${barWidth}" height="${pdBottom-y}" fill="${pdFill}" stroke="${pdInk}" stroke-width="1.5"/>`+
      (labels?pdText(mid,pdBottom+20,labels[i]):'');
  }).join('');
}
function pdTrace(values,scale){
  const points=values.map((v,i)=>[pdX+(i+.5)*pdChartWidth/values.length,scale(v)]);
  return `<polyline class="pd-trace" points="${points.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${pdLine}" stroke-width="2.7"/>`+
    points.map(([x,y])=>`<circle class="pd-point" cx="${x}" cy="${y}" r="4" fill="white" stroke="${pdLine}" stroke-width="2"/>`).join('');
}
const pdScale=(min,max)=>v=>pdBottom-(v-min)*pdChartHeight/(max-min);
const pdTicks=(base,step,n)=>Array.from({length:n+1},(_,i)=>base+step*i);

function pdGraphPaper(lang){
  const title=lang==='zh'?'繪圖區（可自行標示刻度）':'Drawing grid for your own scale';
  const lines=[];
  for(let x=26;x<=334;x+=14)lines.push(`M${x} 16v140`);
  for(let y=16;y<=156;y+=14)lines.push(`M26 ${y}h308`);
  return pdFigure(title,pdSvg(title,`<path d="${lines.join(' ')}" stroke="#c1cdd1" stroke-width="0.75" fill="none"/>`,'blank',174));
}
function pdRawTimes(m,lang){
  const title=m.kind==='raw-hist'?(lang==='zh'?'輪候時間原始記錄（分鐘）':'Individual waiting times (minutes)'):
    (lang==='zh'?'車程記錄（分鐘）':'Recorded journey times (minutes)');
  return `<figure class="pd-figure"><figcaption>${title}</figcaption><ul class="od-values">${m.values.map(n=>`<li>${n}</li>`).join('')}</ul></figure>`;
}
function pdStems(m,lang,blank=false){
  const z=lang==='zh',rows=pdStemRows(m.values),title=z?'車程時間（分鐘）':'Journey times (minutes)';
  const key=blank?(z?'圖例 ____________________':'Key ____________________'):(z?'圖例　2 | 4 代表 24 分鐘':'Key　2 | 4 represents 24 minutes');
  return stemLeafDiagram(rows,lang,title,key,blank);
}

function stemLeafDiagram(rows,lang,title,key,blank=false){
  const z=lang==='zh';
  return `<figure class="pd-figure"><table class="pd-stems" data-chart="${blank?'stem-frame':'stem'}"><caption>${blank?(z?'為幹葉圖加上標題':'Add a title to your diagram'):title}</caption>
    <thead><tr><th scope="col">${z?'幹':'Stem'}</th><th scope="col">${z?'葉':'Leaves'}</th></tr></thead>
    <tbody>${rows.map(r=>`<tr><th scope="row">${r.stem}</th><td>${blank?'':r.leaves.join('　')}</td></tr>`).join('')}</tbody></table><figcaption>${key}</figcaption></figure>`;
}
function pdHistTable(m,lang){
  const z=lang==='zh',title=z?'輪候時間分佈':'Distribution of waiting times';
  return pdTable(title,[z?'輪候時間 t（分鐘）':'Wait t (minutes)',z?'人數（頻數）':'Pupils (frequency)'],
    m.counts.map((n,i)=>[`${m.start+i*m.width} ≤ t < ${m.start+(i+1)*m.width}`,n]));
}
function pdHistogram(m,lang){
  const z=lang==='zh',title=z?'學生輪候時間':'Pupil waiting times',edges=pdTicks(m.start,m.width,m.counts.length);
  const body=pdGrid(pdTicks(0,m.step,5),z?'頻數（人）':'Frequency (pupils)')+
    pdBars(m.counts,pdScale(0,5*m.step),null,true)+edges.map((v,i)=>pdText(pdX+i*pdChartWidth/m.counts.length,pdBottom+19,v)).join('')+
    pdText(180,191,z?'輪候時間（分鐘）':'Waiting time (minutes)');
  return pdFigure(title,pdSvg(title,body,'hist'),pdAlternative(pdHistTable(m,lang),lang));
}

function pdWeatherChart(m,lang,reading=''){
  const z=lang==='zh',title=z?'校園氣象站模擬月報':'School weather station · simulated monthly report';
  const months=pdMonths.map(v=>v[lang]),rainTicks=pdTicks(0,m.rainStep,5),tempTicks=pdTicks(m.base,m.tempStep,5);
  const body=pdGrid(rainTicks,z?'雨量（毫米）':'Rain (mm)',tempTicks)+pdText(pdRight,18,z?'平均氣溫（°C）':'Mean temp. (°C)','end')+
    pdBars(m.rain,pdScale(0,rainTicks.at(-1)),months)+pdTrace(m.temp,pdScale(m.base,tempTicks.at(-1)));
  let guide='';
  if(reading){
    const left=reading==='rain',x=pdX+(m.month+.5)*pdChartWidth/months.length;
    const y=left?pdScale(0,rainTicks.at(-1))(m.rain[m.month]):pdScale(m.base,tempTicks.at(-1))(m.temp[m.month]);
    const end=left?pdX:pdRight;
    guide=`<path class="pd-reading-guide" data-axis="${left?'left':'right'}" d="M${x} ${y}H${end}" fill="none" stroke="${pdInk}" stroke-width="2" stroke-dasharray="5 3"/><circle cx="${end}" cy="${y}" r="3" fill="${pdInk}"/>`;
  }
  const legend=z?'棒形讀左軸（雨量），帶圓點的折線讀右軸（平均氣溫）。':'Bars use the left rainfall axis. The line with open circles uses the right temperature axis.';
  const table=pdTable(title,[z?'月份':'Month',z?'雨量（毫米）':'Rain (mm)',z?'平均氣溫（°C）':'Mean temp. (°C)'],months.map((mon,i)=>[mon,m.rain[i],m.temp[i]]));
  return pdFigure(title,pdSvg(title,body+guide,'weather',180),`<p class="pd-note">${legend}</p>`+pdAlternative(table,lang));
}
function pdVoteTable(m,lang){
  const z=lang==='zh';
  return pdTable(z?'學會選舉票數':'Votes in the club poll',[z?'學會':'Club',z?'票數':'Votes'],pdClubs.map((v,i)=>[v[lang],m.counts[i]]));
}
function pdColumnChart(title,values,labels,axis,baseline,step,kind,maximum=Math.max(...values)){
  const divisions=Math.ceil((maximum-baseline)/step),ticks=pdTicks(baseline,step,divisions);
  const scale=pdScale(baseline,ticks.at(-1)),bars=pdBars(values,scale,labels);
  const readings=kind==='loans'?values.map((v,i)=>pdText(pdX+(i+.5)*pdChartWidth/values.length,scale(v)-6,v)).join(''):'';
  return pdSvg(title,pdGrid(ticks,axis)+bars+readings,kind,180);
}
function pdVotesChart(m,kind,lang){
  const z=lang==='zh',clubs=pdClubs.map(c=>c[lang]),title=z?'學會選舉票數':'Votes in the club poll';
  if(kind==='bar'){
    const step=Math.max(...m.counts)/5;
    return pdFigure(title,pdColumnChart(title,m.counts,clubs,z?'票數':'Votes',0,step,'bar'),pdAlternative(pdVoteTable(m,lang),lang));
  }
  return pdFigure(title,pdPiePlot(m,lang,title),pdAlternative(pdVoteTable(m,lang),lang));
}

function pdPiePlot(m,lang,title){
  const survey=m.kind==='survey',clubs=pdClubs.map(c=>c[lang]);
  const total=m.counts.reduce((a,b)=>a+b,0),cx=survey?102:180,cy=96,r=83;
  const point=(a,radius)=>[cx+radius*Math.cos(a),cy+radius*Math.sin(a)];
  let angle=-Math.PI/2;
  const sectors=m.counts.map((v,i)=>{
    const share=v/total,end=angle+share*2*Math.PI,a=point(angle,r),b=point(end,r),mid=point((angle+end)/2,r*.64);
    const fill=['#dce9e5','#9ec7bc','#eef1d3'][i];
    const path=`M${cx} ${cy} L${a.join(' ')} A${r} ${r} 0 ${share>.5?1:0} 1 ${b.join(' ')} Z`;
    angle=end;
    const letter=String.fromCharCode(65+i),percentage=`${Math.round(share*100)}%`;
    const labels=survey?pdText(mid[0],mid[1]+4,letter)+pdText(205,58+38*i,letter+'  '+clubs[i],'start')+pdText(345,58+38*i,percentage,'end'):
      pdText(mid[0],mid[1],clubs[i])+pdText(mid[0],mid[1]+16,percentage);
    return `<path class="pd-sector" d="${path}" fill="${fill}" stroke="${pdInk}" stroke-width="1.5"/>`+labels;
  }).join('');
  return pdSvg(title,sectors,survey?'survey-pie':'pie',188);
}

function pdSurveyPoster(m,lang){
  const z=lang==='zh',title=z?'海報「選擇各學會的學生百分比」':'Poster “Percentage of pupils choosing each club”';
  const clubs=pdClubs.map(c=>c[lang]),total=m.counts.reduce((sum,v)=>sum+v,0);
  const ballots=pdTable(z?'調查記錄':'Survey records',[z?'學會':'Club',z?'選擇該學會的人數':'Pupils choosing the club'],clubs.map((club,i)=>[club,m.counts[i]]));
  const legend=pdTable(title,[z?'學會':'Club',z?'海報標示的百分比':'Percentage on poster'],clubs.map((club,i)=>[club,`${100*m.counts[i]/total}%`]));
  return ballots+pdFigure(title,pdPiePlot(m,lang,title),pdAlternative(legend,lang));
}

function pdSurveyBars(m,lang){
  const z=lang==='zh',title=z?'選擇各學會的受訪學生百分比':'Percentage of survey respondents choosing each club';
  const clubs=pdClubs.map(c=>c[lang]),percentages=m.counts.map(v=>100*v/m.pupils);
  const plot=pdColumnChart(title,percentages,clubs,z?'學生百分比（%）':'Pupils (%)',0,20,'survey-bars',100);
  const table=pdTable(title,[z?'學會':'Club',z?'受訪學生百分比':'Percentage of pupils'],clubs.map((c,i)=>[c,percentages[i]+'%']));
  return pdFigure(title,plot,pdAlternative(table,lang));
}
function pdTrend(m,lang,draw){
  const z=lang==='zh',title=z?'氣象小組的模擬月平均氣溫':'Simulated monthly mean temperatures',months=pdMonths.map(v=>v[lang]);
  const table=pdTable(title,[z?'月份':'Month',z?'氣溫（°C）':'Temp. (°C)'],months.map((v,i)=>[v,m.values[i]]));
  if(!draw)return table;
  const low=Math.floor(Math.min(...m.values)/2)*2,high=Math.ceil(Math.max(...m.values)/2)*2;
  const body=pdGrid(pdTicks(low,2,(high-low)/2),z?'氣溫（°C）':'Temp. (°C)')+pdTrace(m.values,pdScale(low,high))+
    months.map((v,i)=>pdText(pdX+(i+.5)*pdChartWidth/months.length,pdBottom+20,v)).join('');
  return pdFigure(title,pdSvg(title,body,'line',180),pdAlternative(table,lang));
}
function pdBorrowing(m,lang,corrected=false){
  const z=lang==='zh',title=corrected?(z?'從零開始重畫借閱量':'Loans redrawn from zero'):(z?'圖書館借閱量':'Library loans'),labels=z?['上星期','本星期']:['Last week','This week'];
  const table=pdTable(title,[z?'時段':'Period',z?'本數':'Books'],labels.map((v,i)=>[v,m.counts[i]]));
  // Keep ticks legible even when the first count lies far above zero.
  const step=m.step*Math.ceil((Math.max(...m.counts)-m.baseline)/(6*m.step));
  return pdFigure(title,pdColumnChart(title,m.counts,labels,z?'本數':'Books',m.baseline,step,'loans'),pdAlternative(table,lang));
}

function pdPoster(m,lang,worked){
  const z=lang==='zh',labels=z?['第一次','第二次']:['First collection','Second collection'];
  const title=worked?(z?'用等大符號重畫':'Redrawn with equal symbols'):(z?'鋁罐回收海報':'Can collection poster');
  const circles=m.counts.map((v,i)=>{
    if(worked){
      const count=v/m.unit,y=37+i*50;
      return pdText(6,y+4,labels[i],'start')+Array.from({length:count},(_,j)=>`<circle class="pd-symbol" cx="${135+j*20}" cy="${y}" r="7" stroke="${pdInk}" fill="${pdFill}"/>`).join('');
    }
    const x=98+i*164;
    return `<circle class="pd-symbol" cx="${x}" cy="52" r="${i?13*m.factor:13}" fill="${pdFill}" stroke="${pdInk}" stroke-width="1.5"/>`+
      pdText(x,110,labels[i])+pdText(x,130,`${v} ${z?'個':'cans'}`);
  }).join('');
  const desc=worked?(z?`每個等大的圓代表 ${m.unit} 個鋁罐。`:`Each equal circle represents ${m.unit} cans.`):
    (z?`兩次收集量依次為 ${m.counts.join('、')} 個。海報把第二個圓的直徑畫成第一個的 ${m.factor} 倍。`:`The two counts are ${m.counts.join(' and ')} cans. The poster makes the second circle’s diameter ${m.factor} times the first.`);
  return pdFigure(title,pdSvg(title,circles,worked?'icons':'poster',worked?112:146),`<p class="pd-note">${escape(desc)}</p>`);
}

function presentationWorked(q,lang){
  const m=q.model;
  switch(q.id){
    case 'PD01': return pdStems(m,lang);
    case 'PD03': return pdHistogram(m,lang);
    case 'PD11': return pdHistTable(m,lang)+pdHistogram(m,lang);
    case 'PD13': return pdSurveyBars(m,lang);
    case 'PD07': return m.kind==='hist'?pdHistogram(m,lang):m.kind==='stem'?pdStems(m,lang):m.kind==='trend'?pdTrend(m,lang,true):pdVotesChart(m,q.answer,lang);
    case 'PD08': return pdVotesChart(m,'bar',lang)+pdVotesChart(m,'pie',lang);
    case 'PD09': return m.baseline?pdBorrowing({...m,baseline:0},lang,true):'';
    case 'PD10': return pdPoster(m,lang,true);
    default: return '';
  }
}

function presentationDiagram(q,lang='en',worked=false){
  const m=q.model;
  let content;
  switch(q.id){
    case 'PD01': content=pdRawTimes(m,lang)+(worked?presentationWorked(q,lang):pdStems(m,lang,true));break;
    case 'PD02': content=pdStems(m,lang);break;
    case 'PD03': content=pdHistTable(m,lang)+(worked?presentationWorked(q,lang):pdGraphPaper(lang));break;
    case 'PD04': content=pdHistogram(m,lang);break;
    case 'PD05': case 'PD06': case 'PD12': content=pdWeatherChart(m,lang);break;
    case 'PD11': content=pdRawTimes(m,lang)+(worked?presentationWorked(q,lang):pdGraphPaper(lang));break;
    case 'PD13': content=pdSurveyPoster(m,lang)+(worked?presentationWorked(q,lang):'');break;
    case 'PD07': content=m.kind==='hist'?pdHistTable(m,lang):m.kind==='stem'?pdRawTimes(m,lang):m.kind==='trend'?pdTrend(m,lang,false):pdVoteTable(m,lang);
      if(worked)content+=presentationWorked(q,lang);break;
    case 'PD08': content=pdVoteTable(m,lang)+(worked?presentationWorked(q,lang):pdGraphPaper(lang));break;
    case 'PD09': content=pdBorrowing(m,lang)+(worked?presentationWorked(q,lang):'');break;
    case 'PD10': content=pdPoster(m,lang,false)+(worked?presentationWorked(q,lang):pdGraphPaper(lang));break;
    default: throw Error('Unknown chart task.');
  }
  return `<div class="pd-material" data-phase="${worked?'worked':'question'}">${content}</div>`;
}

function pdExploreResult(activity,value,lang){
  const z=lang==='zh';
  if(activity==='weather'&&['rain','temperature'].includes(value)){
    const m=generatePresentation('PD12','lesson-PD12-1').model,left=value==='rain',month=pdMonths[m.month][lang];
    const v=left?m.rain[m.month]:m.temp[m.month],half=(left?m.rainStep:m.tempStep)/2;
    const note=left?(z?`${month}的棒頂向左對準 ${v-half} 與 ${v+half} 毫米的中點，雨量為 ${v} 毫米。`:`In ${month}, trace the bar top to the left. Halfway between ${v-half} and ${v+half} mm is ${v} mm of rain.`):
      (z?`${month}的折線點向右對準 ${v-half} 與 ${v+half} °C 的中點，平均氣溫為 ${v} °C。`:`In ${month}, trace the open circle to the right. Halfway between ${v-half} and ${v+half} °C is a mean temperature of ${v} °C.`);
    return pdWeatherChart(m,lang,value)+`<p class="pd-reading">${escape(note)}</p>`;
  }
  if(activity==='votes'&&['bar','pie'].includes(value)){
    const chart=pdVotesChart({counts:[6,9,15]},value,lang);
    const note=value==='bar'?(z?'美術與音樂的棒高相差 3 票。共用的零基線讓讀者比較票數差距。':'Art and Music differ by 3 votes. The common zero baseline makes the gap between counts visible.'):
      (z?'體育獲全部 30 票中的 15 票，恰佔半圓。各扇形合成代表全體的一個圓。':'Sport received 15 of the 30 votes and fills exactly half the circle. All the sectors together account for everyone.');
    return chart+`<p>${note}</p>`;
  }
  if(activity==='baseline'&&['0','40'].includes(value)){
    const chart=pdBorrowing({counts:[45,50],baseline:Number(value),step:5},lang);
    const note=value==='40'?(z?'兩棒超出基線的高度分別代表 5 本和 10 本，第二棒看似高一倍。借閱量仍只增加 5 本。':'The visible bar heights represent 5 and 10 books above the baseline. One looks twice as tall, although loans rose by just 5 books.'):
      (z?'從零開始，棒長代表 45 本和 50 本。本星期多借了 5 本。':'Measured from zero, the bar lengths represent 45 and 50 books. This week had 5 more loans.');
    return chart+`<p>${note}</p>`;
  }
  throw Error('Unknown chart exploration.');
}

function pdExplorer(activity,value,lang){
  const z=lang==='zh';
  const activities={
    votes:{title:z?'用兩種圖表達同一批選票':'Show the same votes two ways',label:z?'選擇圖表':'Choose a chart',
      choices:[['bar',pdChartNames.bar[lang]],['pie',pdChartNames.pie[lang]]]},
    baseline:{title:z?'移動基線，觀察相同的借閱量':'Move the baseline for the same loans',label:z?'縱軸起點（本）':'Vertical axis starts at (books)',
      choices:[['0','0'],['40','40']]},
    weather:{title:z?'從重合點找出兩個讀數':'Trace two readings from one point',label:z?'沿虛線讀取':'Follow the guide to read',
      choices:[['rain',z?'雨量（左軸）':'Rainfall (left axis)'],['temperature',z?'平均氣溫（右軸）':'Mean temperature (right axis)']]}
  };
  const {title,label,choices}=activities[activity];
  return `<section class="panel pd-explorer"><h2>${title}</h2><label for="pd-${activity}">${label}</label>
    <select id="pd-${activity}" data-pd-explore="${activity}">${choices.map(([id,text])=>`<option value="${id}"${value===id?' selected':''}>${text}</option>`).join('')}</select>
    <div id="pd-${activity}-result" aria-live="polite">${pdExploreResult(activity,value,lang)}</div></section>`;
}

// src/renderers/inquiry.mjs


function iqTable(caption,heads,rows,kind){
  return `<table class="od-table iq-table" data-iq-table="${kind}"><caption>${escape(caption)}</caption><thead><tr>${heads.map(h=>`<th scope="col">${escape(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr><th scope="row">${escape(row[0])}</th>${row.slice(1).map(v=>`<td>${escape(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

function iqGrid(rows,cols,label){
  const step=18,w=cols*step,h=rows*step;
  const vertical=Array.from({length:cols-1},(_,i)=>`M${(i+1)*step} 0v${h}`);
  const horizontal=Array.from({length:rows-1},(_,i)=>`M0 ${(i+1)*step}h${w}`);
  return `<figure class="iq-grid" data-rows="${rows}" data-cols="${cols}"><svg aria-hidden="true" width="${w+4}" height="${h+4}" viewBox="-2 -2 ${w+4} ${h+4}"><rect width="${w}" height="${h}" fill="white" stroke="#173349" stroke-width="2.4"/><path d="${[...vertical,...horizontal].join(' ')}" fill="none" stroke="#586e78" stroke-width="1" stroke-dasharray="3 2"/></svg><figcaption>${escape(label)}</figcaption></figure>`;
}

function iqArrangement(rows,cols,lang){
  return lang==='zh'?`${rows} 行 ${cols} 列`:`${rows} ${rows===1?'row':'rows'} of ${cols}`;
}

function iqNotebook(q,lang,worked){
  const z=lang==='zh',m=q.model,blank='________',title=worked?(z?'一份可行的研究記錄':'One possible investigation record'):(z?'研究記錄（可自行加行）':'Investigation record (add rows as needed)');
  let heads,rows;
  if(m.kind==='row'||m.kind==='layout'){
    heads=z?['排列','外露桌邊數','座位數']:['Layout','Exposed edges','Seats'];
    const other=z?'自選排列':'Your own layout';
    const cases=m.kind==='row'?[[1,1],[1,2],...(worked?[[1,3]]:[]),[1,m.n]]:[[1,m.rows*m.cols],[m.rows,m.cols]];
    if(worked&&m.kind==='layout'){
      const testCols=m.rows*m.cols===4?3:2;
      cases.push([1,2*testCols],[2,testCols]);
    }
    rows=cases.map(([r,c])=>[iqArrangement(r,c,lang),worked?2*(r+c):blank,worked?2*(r+c)*m.k:blank]);
    if(!worked)rows.push([other,blank,blank]);
  }else if(m.kind==='fence'||m.kind==='area'){
    const fence=m.kind==='fence';
    heads=z?['短邊（米）','另一邊（米）',fence?'面積（平方米）':'圍欄（米）']:['Shorter side (m)','Other side (m)',fence?'Area (m²)':'Fence (m)'];
    rows=worked?iqGardenPairs(m.kind,fence?m.half:m.area).map(([w,l])=>[w,l,fence?w*l:2*(w+l)]):
      [[1,blank,blank],[blank,blank,blank],[blank,blank,blank]];
  }else{
    heads=z?['櫃位及情況','平均數（分鐘）','中位數（分鐘）']:['Desk and case','Mean (min)','Median (min)'];
    const cases=[[z?'甲（原記錄）':'A (original)',m.a],[z?'乙':'B',m.b]];
    if(m.kind==='correction'){
      const replacement=(v)=>m.a.map((x,i)=>i===2?v:x);
      cases.push([z?`甲（改為 ${m.correction}）`:`A (use ${m.correction})`,replacement(m.correction)]);
      if(worked){
        const tie=m.b.reduce((s,x)=>s+x,0)-m.a.reduce((s,x,i)=>s+(i===2?0:x),0);
        cases.push([z?`甲（另試 ${tie}）`:`A (try ${tie})`,replacement(tie)]);
      }
    }
    rows=cases.map(([label,values])=>{const summary=iqWaitSummary(values);return [label,worked?summary.mean:blank,worked?summary.median:blank];});
    if(!worked&&m.kind==='correction')rows.push([z?'甲（自選數值）':'A (your own value)',blank,blank]);
  }
  return iqTable(title,heads,rows,worked?'worked':'record');
}

function inquiryWorked(q,lang){
  return iqNotebook(q,lang,true);
}
function inquiryDiagram(q,lang,worked=false){
  const m=q.model,z=lang==='zh';
  let supplied='';
  if(m.kind==='row'||m.kind==='layout'){
    const shapes=m.kind==='row'?[[1,1],[1,2]]:[[1,m.rows*m.cols],[m.rows,m.cols]];
    supplied=`<div class="iq-grids">${shapes.map(([r,c])=>iqGrid(r,c,iqArrangement(r,c,lang))).join('')}</div>`;
  }else if(m.kind==='waits'||m.kind==='correction'){
    supplied=iqTable(z?'模擬輪候記錄':'Simulated wait records',z?['櫃位','依到達次序記錄的分鐘數']:['Desk','Minutes in arrival order'],
      [[z?'甲':'A',m.a.join(', ')],[z?'乙':'B',m.b.join(', ')]],'records');
  }
  return `<div class="iq-material" data-inquiry="${m.kind}"><p>${escape(q.rule[lang])}</p>${supplied}${iqNotebook(q,lang,worked)}</div>`;
}

const inquiryExplorers={
  'IQ-L1':{values:[1,2,3],label:{en:'Rows for 12 tables',zh:'把 12 張桌子排成多少行'}},
  'IQ-L2':{values:[1,2,3,4,5],label:{en:'Shorter side of a garden with 20 m of fence (m)',zh:'用 20 米圍欄時，花圃較短的邊長（米）'}},
  'IQ-L3':{values:[6,12,26],label:{en:'Last simulated wait (minutes)',zh:'最後一次模擬輪候時間（分鐘）'}}
};

function inquiryExploreResult(id,value,lang){
  const n=Number(value),z=lang==='zh';
  if(!inquiryExplorers[id]?.values.includes(n))throw Error('Unknown investigation case.');
  if(id==='IQ-L1'){
    const cols=12/n,places=2*(cols+n);
    return iqGrid(n,cols,iqArrangement(n,cols,lang))+`<p>${z?`每條外露桌邊設一個座位。兩條長邊和兩條短邊共提供 ${places} 個座位。`:`One seat per exposed edge gives ${places} seats around the four sides.`}</p>`;
  }
  if(id==='IQ-L2'){
    const length=10-n;
    return iqGrid(n,length,z?`${n} 米乘 ${length} 米（每格 1 平方米）`:`${n} m by ${length} m (each square is 1 m²)`)+`<p>${z?`周界 20 米，種植面積 ${n*length} 平方米。`:`Perimeter 20 m. Planting area ${n*length} m².`}</p>`;
  }
  const waits=[4,5,5,5,n],{mean,median}=iqWaitSummary(waits);
  return iqTable(z?'更改一項記錄後':'After changing one record',z?['輪候時間（分鐘）','平均數（分鐘）','中位數（分鐘）']:['Waits (min)','Mean (min)','Median (min)'],[[waits.join(', '),mean,median]],'explorer');
}

function inquiryExplorer(lesson,value,lang){
  const {id}=lesson,cfg=inquiryExplorers[id],z=lang==='zh';
  return `<section class="panel iq-explorer"><h2>${z?'改變一個條件，再作檢驗':'Change one condition and test it'}</h2><label for="iq-case">${escape(cfg.label[lang])}</label>
    <select id="iq-case" data-iq-lesson="${id}">${cfg.values.map(v=>`<option value="${v}"${Number(value)===v?' selected':''}>${v}</option>`).join('')}</select>
    <div id="iq-result" aria-live="polite">${inquiryExploreResult(id,value,lang)}</div>
    <a href="#${lesson.connection}">${escape(lesson.connectionLabel[lang])}</a></section>`;
}

// src/renderers/math.mjs


const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const optionLabel=(o,lang='en')=>typeof o.label==='string'?o.label:o.label?.[lang]||'';
const optionContent=(o,lang='en')=>o.notation==='index'?indexMath(optionLabel(o,lang)):o.diagram?.type==='inequality-line'?inequalityLine(o.diagram,lang)+`<span class="inequality-graph-description">${escape(optionLabel(o,lang))}</span>`:escape(optionLabel(o,lang));
function math(text,id='',lang='en'){
 if (text === '') return '';
 if(id==='EX05'||id==='EX07'){
  const notation=expressionNotation(text,id);
  if(notation)return notation;
 }
 if(id==='EQ07'){
  const fraction=equationFractionMath(text);if(fraction)return fraction;
 }
 if(id==='RP06'){
  const workers=/^(\d+) workers → (\d+) h; (\d+) workers → \?$/.exec(text);
  if(workers){
   const [,first,hours,second]=workers,zh=lang==='zh',label=zh?'人':' workers',hourUnit=zh?'小時':' h';
   const description=zh?`${first} 人需 ${hours} 小時。${second} 人需要多少小時？`:text;
   return `<math xmlns="http://www.w3.org/1998/Math/MathML" aria-label="${escape(description)}"><mrow><mn>${first}</mn><mtext>${label}</mtext><mo>→</mo><mn>${hours}</mn><mtext>${hourUnit}</mtext><mo>;</mo><mn>${second}</mn><mtext>${label}</mtext><mo>→</mo><mo>?</mo></mrow></math>`;
  }
 }
 if(/^(?:IX08|IX09|IX10)$/.test(id))return radixMath(text,lang);
 if(id.startsWith('IX'))return indexMath(text);
 const surdNotation=surdMath(text);if(surdNotation)return surdNotation;
 const rootNotation=rationalMath(text);if(rootNotation)return rootNotation;
 // Render our authored, bounded fixture notation with native MathML; text fallback is its aria-label.
 const tokens=String(text).match(/\d+\/\d+|\d+(?:\.\d+)?|[A-Za-zαβγ]|[^\s]/g)||[],parts=[];
 for(let i=0;i<tokens.length;i++){
  const v=tokens[i];if(v==='²'&&parts.length){parts.push(`<msup>${parts.pop()}<mn>2</mn></msup>`);continue;}if(v==='ₙ'&&parts.length){parts.push(`<msub>${parts.pop()}<mi>n</mi></msub>`);continue;}
  if(v==='^'&&parts.length&&/^[0-9?]$/.test(tokens[i+1]||'')){parts.push(`<msup>${parts.pop()}${tokens[i+1]==='?'?'<mo>?</mo>':'<mn>'+tokens[i+1]+'</mn>'}</msup>`);i++;continue;}
  parts.push(/^\d+\/\d+$/.test(v)?`<mfrac><mn>${v.split('/')[0]}</mn><mn>${v.split('/')[1]}</mn></mfrac>`:/^\d+(?:\.\d+)?$/.test(v)?`<mn>${v}</mn>`:/^[A-Za-zαβγ]$/.test(v)?`<mi>${v}</mi>`:`<mo>${escape(v)}</mo>`);
 }
 const body=parts.join('');
 return `<math xmlns="http://www.w3.org/1998/Math/MathML" aria-label="${escape(text)}"><mrow>${body}</mrow></math>`;
}
function diagram(q,lang='en',worked=false){
 if(!q.diagram)return '';
 const d=q.diagram;
 if (d.type === 'inquiry') return inquiryDiagram(q,lang,worked);
 if (d.type === 'presentation') return presentationDiagram(q,lang,worked);
 if (d.type === 'measurement') return measurementDiagram(q,lang,worked);
 if (d.type === 'central-data') return centralDiagram(q,lang,worked);
 if (d.type === 'organisation-data') return organisationDiagram(q, lang, worked);
 if (d.type === 'coordinate-grid') return coordinateDiagram(d, lang, worked);
 if (d.type === 'polygon-model') return polygonDiagram(d, lang, worked);
 if(d.type==='construction-model')return constructionDiagram(d,lang);
 if(d.type==='rational-model')return rationalDiagram(d,lang);
 if(d.type==='estimation-receipt')return estimationReceipt(d,lang,worked);
 if(d.type==='estimation-model')return estimationDiagram(d,lang);
 if(d.type==='ratio-link'||d.type==='ratio-plan-key')return ratioWorkTable(q,lang,worked);
 if(d.type==='ratio-model')return ratioDiagram(d,lang);
 if(d.type==='percentage-offers'||d.type==='percentage-periods')return percentageWorkTable(q,lang,worked);
 if(d.type==='percentage-model')return percentageDiagram(d,lang);
 if(d.type==='short-division')return basicLadderDiagram(q,lang,worked);
 if(d.type==='basic-model')return basicDiagram(q,lang);
 if(d.type==='angle-geometry')return angleDiagram(q,lang,worked);
 if(['equation-check','equation-steps','equation-balance','fee-table','shelf-transfer','perimeter-length'].includes(d.type))return equationDiagram(q,lang,worked);
 if(['area-formula','sequence-cards','term-table','input-output','bead-pattern'].includes(d.type))return expressionDiagram(q,lang,worked);
 if(d.type==='signed-placement')return signedPlacementDiagram(q,lang,worked);
 if(d.type==='signed-line')return signedNumberLine(q,lang,worked);
 if(d.type==='line'){
  const min=Math.min(-15,d.a,d.a+d.b)-2,max=Math.max(15,d.a,d.a+d.b)+2,pos=n=>30+(n-min)/(max-min)*420;
  const ticks=Array.from({length:max-min+1},(_,i)=>min+i).filter(n=>n%5===0).map(n=>`<path d="M${pos(n)} 43v14"/><text x="${pos(n)}" y="78">${n}</text>`).join('');
  return `<svg viewBox="0 0 480 105" role="img" aria-label="${lang==='zh'?'有向數數線，標示起點。':'Signed number line showing the starting value.'}"><g class="ink"><path d="M25 50H455"/>${ticks}</g><circle cx="${pos(d.a)}" cy="50" r="6" fill="#196c65"/><text x="${pos(d.a)}" y="27" class="start">${d.a}</text></svg>`;
 }
 if(d.type==='angle'){
  // The known angle is measured from the left ray; x occupies the remaining angle.
  const theta=(180-d.a)*Math.PI/180,x=240+135*Math.cos(theta),y=140-135*Math.sin(theta);
  return `<svg viewBox="0 0 480 170" role="img" aria-label="${lang==='zh'?`直線上的兩個鄰角；已知一角為 ${d.a} 度，另一角為 x。`:`Two adjacent angles on a straight line; one is ${d.a} degrees and the other is x.`}"><path d="M35 140H445M240 140L${x} ${y}" class="ink"/><path d="M200 140A40 40 0 0 1 ${240+40*Math.cos(theta)} ${140-40*Math.sin(theta)}" fill="none" stroke="#196c65" stroke-width="2"/><text x="165" y="112">${d.a}°</text><text x="305" y="118">x</text><circle cx="240" cy="140" r="3" fill="#173349"/></svg>`;
 }
 return `<svg viewBox="0 0 480 110" role="img" aria-label="${lang==='zh'?'等式兩邊必須進行相同運算。':'Apply the same operation to both sides of the equation.'}"><path d="M90 45H390M240 45V95M205 95H275M120 45L90 80H150ZM360 45L330 80H390Z" class="ink"/><text x="120" y="28">${d.a}x ${d.b<0?'−':'+'} ${Math.abs(d.b)}</text><text x="360" y="28">${d.c}</text></svg>`;
}

function radixMath(text,lang='en'){
 const parts=/^([01]+)_2$|^([0-9]+)_10$|^([0-9A-Fa-f]+)_16$/.exec(String(text));
 if(!parts)return indexMath(text);
 const base=parts[1]?2:parts[2]?10:16, digits=parts[1]??parts[2]??parts[3];
 const label=lang==='zh'?(base===2?'二進數 ':base===10?'十進數 ':'十六進數 ')+digits:digits+' (base '+base+')';
 return '<math xmlns="http://www.w3.org/1998/Math/MathML" aria-label="'+escape(label)+'"><msub><mn>'+digits+'</mn><mn>'+base+'</mn></msub></math>';
}

// src/renderers/inequality-answer.mjs



function inequalityPreview(input,lang='en'){
 const z=lang==='zh',label=z?'你輸入的不等式（未經求解）':'Your entered inequality (not solved)';
 if(!String(input).trim())return `<p>${z?'輸入完整不等式，例如 x < 3/2。':'Enter a complete inequality, for example x < 3/2.'}</p>`;
 try{
  const parsed=parseLinearInequality(input);
  if(parsed.kind!=='ray')return `<p>${z?'本題請用一個臨界值一側的實數條件表示答案。':'This task requires values on one side of a single boundary.'}</p>`;
  // Show the original supported entry, never the solver's canonical answer.
  return `<p>${label}</p>${math(input.normalize('NFKC').replace(/<=/g,'≤').replace(/>=/g,'≥'))}`;
 }catch{
  const result=markInequality({type:'linear-inequality',version:1,variable:'x',domain:'real',relation:'<',boundary:{n:'0',d:'1'}},input,lang);
  return `<p>${escape(result.message||'')}</p>`;
 }
}
function inequalitySolutionDiagram(q,lang='en'){
 if(q.contract?.type!=='linear-inequality')return '';
 return `<figure class="inequality-solution">${inequalityLine({type:'inequality-line',boundary:q.contract.boundary,relation:q.contract.relation.replace('<=','≤').replace('>=','≥')},lang)}<figcaption>${lang==='zh'?'參考數線；你的繪圖仍須人手評閱。':'Reference number line; your drawing still requires manual review.'}</figcaption></figure>`;
}

// src/renderers/review.mjs
// Presentation guidance is separate from immutable question snapshots so that
// retained version-1 sessions and paper specifications continue to validate.
function reasonGuidance(q,lang='en'){
 const zh=lang==='zh';
 if(q.id==='EX03'&&q.model?.kind==='area-formula'){
  return q.model.shape==='triangle'
   ?(zh?'整份作答需人工評閱：b 是底，h 是相應的垂直高度；公式須等價於 A = bh/2，並以兩個全等三角形組成平行四邊形來解釋一半因數。面積使用平方單位。':'Manual review of the whole response: b is the base and h its perpendicular height; the formula must be equivalent to A = bh/2. Justify the half factor using two congruent triangles forming a parallelogram. Area uses square units.')
   :(zh?'整份作答需人工評閱：b 是長，h 是闊；公式須等價於 A = bh，並解釋兩個互相垂直的長度相乘得到面積。面積使用平方單位。':'Manual review of the whole response: b is the length and h the width; the formula must be equivalent to A = bh. Explain why multiplying the two perpendicular lengths gives the area. Area uses square units.');
 }
 if(q.reasonRubric?.[lang])return q.reasonRubric[lang];
 if(q.id==='angle'&&q.manualReason)return zh?'說明同一直線上的鄰角和為 180°，並展示減法。':'State that adjacent angles on a straight line total 180° and show the subtraction.';
 return '';
}

function markingGuide(item,lang='en'){
 const {question:q,marks:m}=item,zh=lang==='zh';
 if(!Number.isInteger(m)||m<1||m>20)throw Error('Marks must be an integer from 1 to 20.');
 const marks=n=>`${n} ${n===1?'mark':'marks'}`;
 let guidance=reasonGuidance(q,lang);
 if(q.diagram?.type==='inquiry'&&m===5){
  const criteria=zh?'以下五項各佔 1 分：可驗證的問題或猜想、合適方法、已核對的證據、有理據並交代適用範圍的結論，以及讓同學能跟進的記錄。':'Award one mark each for a testable question or conjecture, a suitable method, checked evidence, a justified conclusion with its limits, and a record another pupil can follow. ';
  guidance=criteria+guidance;
 }
 if(q.contract.type==='manual')return (zh?`全題 ${m} 分需人工評閱。`:m===1?'The single mark requires manual review. ':`All ${marks(m)} require manual review. `)+guidance;
 if(q.manualReason||guidance){
  const answer=q.contract.type==='linked-ratio'?(zh?'最簡整數比':'Simplest ratio'):q.contract.type==='median-candidates'?(zh?'所有可行的時間':'All possible waits'):q.contract.type==='mean-counterexample'?(zh?'反例數據':'Counterexample records'):q.contract.type==='mode-list'?(zh?'所有眾數':'All modes'):q.contract.type==='class-plan'?(zh?'組距及各組頻數':'Class width and row frequencies'):q.contract.type==='frequency-table'?(zh?'各行頻數':'Row frequencies'):q.contract.type==='ordered-pair'?(zh?'序偶':'Ordered pair'):q.contract.type==='linear-inequality'?(zh?'實數不等式':'Real inequality'):zh?(q.options?'選項':'數值'):(q.options?'Selection':'Final value');
  if(m===1)return zh?`${answer}：1 分。書面理由仍需人工評閱；本題未另設理由分。${guidance}`:`${answer}: 1 mark. The written reason still requires manual review; no separate reason mark is allocated. ${guidance}`;
  return zh?`${answer}：${Math.ceil(m/2)} 分；理由：${Math.floor(m/2)} 分（人工評閱）。${guidance}`:`${answer}: ${marks(Math.ceil(m/2))}; reason: ${marks(Math.floor(m/2))} (manual review). ${guidance}`;
 }
 if(q.options)return zh?`選對答案：${m} 分。`:`Correct selection: ${marks(m)}.`;
 if(m===1)return zh?'正確答案：1 分。':'Correct final answer: 1 mark.';
 return zh?`正確答案：1 分；有效方法：${m-1} 分。方法分必須有可評閱的步驟證據；接受有效的其他方法。`:`Correct final answer: 1 mark; valid method: ${marks(m-1)}. Method credit requires recorded working; accept valid alternatives.`;
}

// src/renderers/angles.mjs


// The text stays upright when the rays rotate. Check each candidate label box
// against the projected drawing in SVG coordinates, where its font size is fixed.
function touchesBox([a,b],box){
 const dx=(b[0]-a[0])/2,dy=(b[1]-a[1])/2;
 const x=a[0]+dx-box.x,y=a[1]+dy-box.y;
 return Math.abs(x)<=box.w+Math.abs(dx)&&Math.abs(y)<=box.h+Math.abs(dy)&&
  Math.abs(dx*y-dy*x)<=box.h*Math.abs(dx)+box.w*Math.abs(dy);
}
function crossesSegment(from,to,[a,b]){
 const dx=to[0]-from[0],dy=to[1]-from[1],sx=b[0]-a[0],sy=b[1]-a[1];
 const det=dx*sy-dy*sx;
 if(Math.abs(det)<1e-7)return false;
 const ax=a[0]-from[0],ay=a[1]-from[1],t=(ax*sy-ay*sx)/det,u=(ax*dy-ay*dx)/det;
 return t>.001&&t<1&&u>=0&&u<=1;
}
function geometryLabels(lines,strokes){
 const placed=[];
 return (value,cls,candidates,vertex,vertices=[])=>{
  const w=2+Array.from(value).reduce((width,ch)=>width+(ch==='°'?9:/[il]/.test(ch)?6:/[mQ]/.test(ch)?18:14),0)/2;
  let best,penalty=Infinity;
  for(const [x,y] of candidates){
   if(x<35||x>445||y<29||y>301)continue;
   if(vertex&&lines.some(line=>crossesSegment(vertex,[x,y],line)))continue;
   const box={x,y,w,h:15.5};
   const conflict=placed.filter(p=>Math.abs(x-p.x)<w+p.w&&Math.abs(y-p.y)<box.h+p.h).length;
   // Keep a sector label associated with its own vertex when two arcs are close.
   const misplaced=vertex&&vertices.some(p=>Math.hypot(x-p[0],y-p[1])+1<Math.hypot(x-vertex[0],y-vertex[1]));
   const score=conflict*30+(misplaced?20:0)+strokes.reduce((n,line)=>n+Number(touchesBox(line,box)),0);
   if(score<penalty){best=box;penalty=score;}
   if(!score)break;
  }
  if(!best){const [x,y]=candidates[0];best={x:Math.max(35,Math.min(445,x)),y:Math.max(29,Math.min(301,y)),w,h:15.5};}
  placed.push(best);
  return `<text x="${best.x.toFixed(2)}" y="${(best.y+9).toFixed(2)}" class="${cls}">${escape(value)}</text>`;
 };
}
function angleDiagram(question,lang='en',worked=false){
 const m=question.diagram.model,s=geometryScene(m,worked),z=lang==='zh',move=p=>geometryTransform(p,m.rotation,m.reflected),polar=(a,t,r)=>[a[0]+r*Math.cos(t*Math.PI/180),a[1]+r*Math.sin(t*Math.PI/180)];
 const cloud=[...s.segments.flatMap(x=>[x.from,x.to]),...s.labels.map(x=>x.point),...s.arcs.flatMap(a=>[polar(a.center,(a.start+a.end)/2,a.radius+20)])].map(move);
 const xs=cloud.map(p=>p[0]),ys=cloud.map(p=>p[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys),scale=Math.min(390/(maxX-minX||1),255/(maxY-minY||1));
 const project=p=>{const [x,y]=move(p);return [240+(x-(minX+maxX)/2)*scale,170-(y-(minY+maxY)/2)*scale];};
 const pos=p=>project(p).map(x=>x.toFixed(2)).join(' ');
 const lines=s.segments.map(segment=>[project(segment.from),project(segment.to)]),strokes=[...lines];
 const addStroke=points=>{for(let i=1;i<points.length;i++)strokes.push([project(points[i-1]),project(points[i])]);};
 const segments=s.segments.map(a=>`<path d="M${pos(a.from)}L${pos(a.to)}" class="geometry-line" ${a.dashed?'stroke-dasharray="6 5"':''}/>`).join('');
 const arcs=s.arcs.map(a=>{
  const steps=Math.ceil((a.end-a.start)/12);
  const points=Array.from({length:steps+1},(_,i)=>polar(a.center,a.start+(a.end-a.start)*i/steps,a.radius));
  addStroke(points);
  const r=(a.radius*scale).toFixed(2),large=a.end-a.start>180?1:0,sweep=m.reflected?1:0;
  return `<path d="M${pos(points[0])}A${r} ${r} 0 ${large} ${sweep} ${pos(points.at(-1))}" class="geometry-arc"/>`;
 }).join('');
 const marks=s.parallel.map(a=>[0,8].map(offset=>{
  const c=polar(a.point,a.angle,offset),back=polar(c,a.angle+180,9);
  const points=[polar(back,a.angle+90,5),c,polar(back,a.angle-90,5)];
  addStroke(points);return `<path d="M${points.map(pos).join('L')}" class="geometry-parallel"/>`;
 }).join('')).join('');
 const right=s.markers.map(points=>{addStroke(points);return `<path d="M${points.map(pos).join('L')}" class="geometry-arc"/>`;}).join('');
 const place=geometryLabels(lines,strokes);
 const vertices=s.arcs.map(a=>project(a.center));
 const angleText=s.arcs.map(a=>{
  const mid=(a.start+a.end)/2,step=Math.min(14,(a.end-a.start)/6),candidates=[];
  for(const gap of [18,11,25,-17,34,-23,43,54,68,82]){
   for(const offset of [0,-step,step])candidates.push(project(polar(a.center,mid+offset,a.radius+gap/scale)));
  }
  return place(a.label,'geometry-angle-label',candidates,project(a.center),vertices);
 }).join('');
 const pointText=s.labels.map(l=>{
  const anchor=project(l.point),candidates=[anchor];
  for(const radius of [6,12,19,26,34,43])for(let angle=0;angle<360;angle+=30)candidates.push(polar(anchor,angle,radius));
  return place(l.text,'geometry-point-label',candidates);
 }).join('');
 const captions={
  'triangle-proof':z?'p 是 ∠uAB，q 是 ∠CAv。A、B、C 的內角依次為 α、β、γ，外角 E 是 ∠ACD。':'On line uAv, p is ∠uAB and q is ∠CAv. The angles at A, B and C are α, β and γ. Exterior angle E is ∠ACD.',
  'crossing-deduction':z?'兩直線相交於 O，四角依次為 p、r、q、s。':'The lines cross at O. The four sectors in order are p, r, q and s.',
  'parallel-bend':worked?(z?'虛線是過 P 所作的平行射線。':'The dashed ray is the parallel drawn through P.'):(z?'箭咀標示 AU 和 BV 平行。x 位於 PA 和 PB 之間。':'Matching arrows mark AU and BV as parallel. The angle x lies between PA and PB.'),
  'triangle-classification':z?'B、C、D 依次在同一直線上。C 點的外角在 CA 與 CD 之間。':'B, C and D lie in that order on a straight line. The exterior angle at C is between CA and CD.'
 };
 const alternative=captions[m.kind]??(z?'角區域、點及直線以字母標示；完整的已知條件和所求角均見題目。只在已知或所作平行時標上平行記號，勿以外觀代替理由。':'Letters identify sectors, vertices and lines. The question gives the complete conditions and requested angle. Parallel marks appear only for a given or constructed parallel premise; appearance is not a reason.');
 return `<figure class="angle-figure" data-angle-model="${escape(m.kind)}" data-angle-phase="${worked?'worked':'pupil'}"><svg class="angle-geometry" viewBox="0 0 480 340" role="img" aria-label="${escape(alternative)}">${segments}${right}${marks}${arcs}${angleText}${pointText}</svg><figcaption>${alternative}</figcaption></figure>`;
}

// src/renderers/equation-diagrams.mjs

function equationFractionMath(text){
 const parts=/^\(x ([+−]) (\d+)\)\/(\d+) = \(x ([+−]) (\d+)\)\/(\d+)$/.exec(text);
 if(!parts)return '';
 const fraction=(sign,term,den)=>`<mfrac><mrow><mi>x</mi><mo>${sign}</mo><mn>${term}</mn></mrow><mn>${den}</mn></mfrac>`;
 return `<math xmlns="http://www.w3.org/1998/Math/MathML" aria-label="${escape(text)}"><mrow>${fraction(...parts.slice(1,4))}<mo>=</mo>${fraction(...parts.slice(4,7))}</mrow></math>`;
}

function shelfTable(q,zh,worked){
 const {lower,moved}=q.model,upper=lower+2*moved;
 const header=zh?['書架','移動前（本）','移動後（本）']:['Shelf','Before (books)','After (books)'];
 return `<table class="rp-worktable" data-shelf-transfer="${worked?'worked':'pupil'}"><caption>${zh?'兩層書架的書本數目':'Books on the two shelves'}</caption><thead><tr>${header.map(label=>'<th scope="col">'+label+'</th>').join('')}</tr></thead><tbody><tr><th scope="row">${zh?'上層':'Upper'}</th><td>${worked?'x = '+upper:'x'}</td><td>${worked?'x − '+moved+' = '+(lower+moved):'?'}</td></tr><tr><th scope="row">${zh?'下層':'Lower'}</th><td>${lower}</td><td>${worked?lower+' + '+moved+' = '+(lower+moved):'?'}</td></tr></tbody></table>`;
}

function perimeterFigure(q,zh,worked){
 const {extra,perimeter}=q.model;
 const width=worked?(Number(perimeter)-2*extra)/4:'x',length=worked?q.answer:'?';
 const w=(zh?'闊 ':'Width ')+width+' cm',l=(zh?'長 ':'Length ')+length+' cm';
 const caption=zh?`長比闊多 ${extra} 厘米。周界為 ${perimeter} 厘米。示意圖。`:`Length exceeds width by ${extra} cm. Perimeter is ${perimeter} cm. Diagram for reference.`;
 return `<figure class="eq-rectangle" data-perimeter="${worked?'worked':'pupil'}"><svg viewBox="0 0 350 135" aria-label="${escape(l+', '+w)}" role="img"><rect x="40" y="33" width="174" height="79" fill="none" stroke="currentColor" stroke-width="2"/><text x="127" y="23" text-anchor="middle">${escape(l)}</text><text x="277" y="78" text-anchor="middle">${escape(w)}</text></svg><figcaption>${escape(caption)}</figcaption></figure>`;
}

function equationDiagram(q,lang='en',worked=false){
 const d=q.diagram,z=lang==='zh';
 if(d.type==='shelf-transfer')return shelfTable(q,z,worked);
 if(d.type==='perimeter-length')return perimeterFigure(q,z,worked);
 if(d.type==='fee-table')return `<div class="expression-table-wrap"><table class="expression-table"><caption>${z?'費用資料（固定費用只付一次）':'Cost information (fixed charge paid once)'}</caption><tbody><tr><th>${z?'固定費用':'Fixed charge'}</th><td>$${d.fixed}</td></tr><tr><th>${d.unit==='hour'?(z?'每小時':'Per hour'):(z?'每局':'Per game')}</th><td>$${d.rate}</td></tr><tr><th>${z?'總費用':'Total'}</th><td>$${escape(d.total)}</td></tr></tbody></table></div>`;
 if(d.type==='equation-steps'){
  // Keep inverse-operation guidance behind the hint/solution control in fresh checks.
  // Render only the equation's givens here; retained question snapshots stay unchanged.
  const lines=q.id==='EQ02'?[{en:`Original: ${q.math}`,zh:`原式：${q.math}`},{en:`The left side starts with x: multiply by ${q.model.a}, then add ${q.model.b}.`,zh:`左邊由 x 開始：乘以 ${q.model.a}，再加上 ${q.model.b}。`},{en:`The equation asserts that this equals ${q.model.c}.`,zh:`方程表示這個值等於 ${q.model.c}。`}]:d.lines;
  return `<ol class="equation-steps" aria-label="${z?'按次序閱讀的資料':'Information in reading order'}">${lines.map(line=>`<li>${escape(line[lang])}</li>`).join('')}</ol>`;
 }
 if(d.type==='equation-check')return `<div class="equation-panels"><section><h3>${z?'原左邊的代入式':'Original left side after substitution'}</h3>${math(d.left)}</section><section><h3>${z?'原右邊':'Original right side'}</h3>${math(d.right)}</section></div><p class="muted">${z?'先計算，再比較兩邊；這些面板不預先判定相等。':'Calculate, then compare both sides; these panels do not pre-judge equality.'}</p>`;
 return `<div class="equation-panels"><section><h3>${z?'原方程左邊':'Original left side'}</h3>${math(d.left)}</section><section><h3>${z?'原方程右邊':'Original right side'}</h3>${math(d.right)}</section></div><p class="muted">${z?'等號表示相同的值；兩邊須進行相同的有效運算。這不是以正負數當作實物重量的圖。':'Equality means the same value: apply the same valid operation to both sides. These are expression panels, not physical weights for signed quantities.'}</p>`;
}

// src/renderers/signed-placement.mjs


function snTickDescription(index,lang){
 const n=index-4,letter=snTickNames[index],dist=Math.abs(n);
 return lang==='zh'?(n?`${letter}，零${n<0?'左':'右'}方 ${dist} 小格`:`${letter}，原點`):
  (n?`${letter}, ${dist} ${dist===1?'interval':'intervals'} ${n<0?'left':'right'} of zero`:`${letter}, the origin`);
}
function snAxis(model,lang,worked=false){
 const z=lang==='zh',limit=4/model.denominator,step=new Q(1,model.denominator).toString();
 const description=z?`A 至 I 由左至右等距排列。A 是 ${-limit}，E 是 0，I 是 ${limit}。每格 ${step} 個單位。`:
  `Ticks A to I run from left to right in equal intervals of ${step} unit. A is ${-limit}, E is 0 and I is ${limit}.`;
 const x=i=>25+50*i;
 const ticks=[...snTickNames].map((letter,i)=>`<path d="M${x(i)} 35v14" stroke-width="2"/><text x="${x(i)}" y="76">${letter}</text>${i%4===0?`<text x="${x(i)}" y="24">${(i-4)/model.denominator}</text>`:''}`).join('');
 const pos=x(model.offset+4);
 const mark=worked?`<path data-sn-mark="${snTickNames[model.offset+4]}" d="M${pos-6} 36l12 12m0 -12l-12 12" fill="none" stroke="#135d56" stroke-width="3.5"/>`:'';
 const alt=description+(worked?' '+snTickDescription(model.offset+4,lang)+(z?' 已標示。':' is marked.'):'');
 const svg=`<svg viewBox="0 0 450 88" role="img" aria-label="${alt}" style="display:block;width:100%;height:auto"><g stroke="#243d50" stroke-width="2"><path d="M6 42h438m-5 -4l5 4l-5 4"/></g><g fill="#243d50" stroke="#243d50" text-anchor="middle" font-size="17" font-family="sans-serif" style="paint-order:stroke;stroke-width:.35">${ticks}</g>${mark}</svg>`;
 return {svg,description};
}

function signedPlacementDiagram(q,lang,worked=false){
 const {svg,description}=snAxis(q.model,lang,worked);
 return `<figure class="sn-plot" data-sn-axis="${worked?'worked':'blank'}" style="max-width:30rem;margin:.6rem 0">${svg}<figcaption>${description}</figcaption></figure>`;
}

function signedPlacementControl(q,input,lang,name='answer'){
 const {svg,description}=snAxis(q.model,lang);
 return `<fieldset class="sn-point-field"><legend>${lang==='zh'?'在刻度上選點':'Choose a tick on the line'}</legend><p>${description}</p><div class="sn-plot-area">${svg}<div class="sn-point-targets">${[...snTickNames].map((letter,i)=>`<label><input type="radio" name="${name}" value="${letter}" aria-label="${snTickDescription(i,lang)}"${input===letter?' checked':''}><span aria-hidden="true"></span></label>`).join('')}</div></div></fieldset>`;
}
const snStudyModel={kind:'placement',denominator:2,offset:-3};
function signedStudyMessage(selected,lang){
 const i=snTickNames.indexOf(selected);
 if(selected.length!==1||i<0)return lang==='zh'?'請先選一個刻度。':'Choose a tick to try it.';
 const v=new Q(i-4,2).toString();
 return lang==='zh'?`你選了 ${selected}，其數值是 ${v}。${i===1?'正確。從零向左數三小格，每格半個單位，便到達 −3/2。':'從零向左數三小格，每小格是半個單位。'}`:
  `You chose ${selected}, which represents ${v}. ${i===1?'Correct. Three half-unit intervals left of zero reach −3/2.':'Count three half-unit intervals left from zero.'}`;
}
function signedStudyPlacement(selected,lang){
 return `<section class="panel"><h2>${lang==='zh'?'把 −3/2 標在數線上':'Place −3/2 on the line'}</h2>${signedPlacementControl({model:snStudyModel},selected,lang,'sn-study-tick')}<p id="sn-study-result" aria-live="polite">${signedStudyMessage(selected,lang)}</p></section>`;
}

// src/renderers/number-line.mjs


function numberLineModel(q){
 const d=q.diagram,values=d.values.map(v=>Number(scalar(v).n)/Number(scalar(v).d)),all=[0,...values,...(d.bounds||[])];
 if(d.minimum!==undefined)all.push(d.minimum);if(d.maximum!==undefined)all.push(d.maximum);
 const lo=Math.min(...all),hi=Math.max(...all),span=Math.max(hi-lo,2),step=d.tick||[.5,1,2,5,10].find(s=>span/s<=10)||10;
 const minimum=Math.floor((lo-step)/step)*step,maximum=Math.ceil((hi+step)/step)*step;
 const position=v=>28+(v-minimum)/(maximum-minimum)*424;
 const ticks=Array.from({length:Math.round((maximum-minimum)/step)+1},(_,i)=>minimum+i*step);
 return {minimum,maximum,step,ticks,points:values.map((v,i)=>({value:v,label:d.values[i],x:position(v),labelY:116+i%2*24})),movement:d.movement?{start:position(d.movement.start),end:position(d.movement.start+d.movement.delta),delta:d.movement.delta}:null,position};
}
function signedNumberLine(q,lang='en',worked=false){
 const m=numberLineModel(q),movement=q.diagram.movement,end=movement?movement.start+movement.delta:null;
 const description=worked&&movement?(lang==='zh'?`從 ${movement.start} 移至 ${end}。`:`The move starts at ${movement.start} and ends at ${end}.`):movement?.delta===0?(lang==='zh'?`從 ${movement.start} 出發，移動零個單位。`:`Start at ${movement.start} and move zero units.`):q.diagram.description[lang];
 const ticks=m.ticks.map(v=>`<path d="M${m.position(v)} 65v12"/>${movement?.delta&&v===end&&!worked?'':`<text x="${m.position(v)}" y="98">${v}</text>`}`).join('');
 const points=m.points.map(p=>`<circle cx="${p.x}" cy="70" r="5" fill="#176d65"/>${m.ticks.some(t=>Math.abs(t-p.value)<1e-10)?'':`<text x="${p.x}" y="${p.labelY}" class="point-label">${escape(p.label)}</text>`}`).join('');
 let move='';if(m.movement){const {start,end,delta}=m.movement,dir=delta>=0?1:-1;move=delta===0?`<text x="${start}" y="35">${lang==='zh'?'位置不變':'No movement'}</text>`:`<path d="M${start} 55V30H${end}M${end-dir*8} 24L${end} 30L${end-dir*8} 36" fill="none" stroke="#a85d25" stroke-width="3"/><text x="${(start+end)/2}" y="19">${delta>0?'+':''}${delta}</text>`;}
 return `<figure class="signed-line-figure"><svg class="signed-numberline" viewBox="0 0 480 155" role="img" aria-label="${escape(description)}"><g class="ink"><path d="M22 70H458"/>${ticks}</g>${points}${move}</svg><figcaption>${escape(description)}</figcaption></figure>`;
}

// src/renderers/expression-diagrams.mjs

function expressionNotation(text,id){
 const a='<mi>a</mi>',b='<mi>b</mi>',n='<mi>n</mi>',two='<mn>2</mn>',plus='<mo>+</mo>';
 const row=content=>'<mrow>'+content+'</mrow>';
 const bracket=content=>row('<mo>(</mo>'+content+'<mo>)</mo>');
 const fraction=(top,bottom)=>'<mfrac>'+top+bottom+'</mfrac>';
 const power=base=>'<msup>'+base+two+'</msup>';
 let body;
 if(id==='EX07'){
  const k=text.match(/[2-7]$/)?.[0]||text.match(/([2-7])\)$/)?.[1];
  const divisor='<mn>'+k+'</mn>';
  if(/^\(a \+ b\)\/[2-7]$/.test(text))body=fraction(row(a+plus+b),divisor);
  else if(/^a \+ b\/[2-7]$/.test(text))body=a+plus+fraction(b,divisor);
  else if(/^a\/\(b \+ [2-7]\)$/.test(text))body=fraction(a,row(b+plus+divisor));
  else if(text==='(a + b)²')body=power(bracket(a+plus+b));
  else if(text==='a² + b²')body=power(a)+plus+power(b);
  else if(text==='2(a + b)')body=two+bracket(a+plus+b);
 }else if(id==='EX05'){
  const triangular=/^aₙ = n\(n \+ 1\)\/2; n = (\d+)$/.exec(text);
  if(triangular)body='<msub>'+a+n+'</msub><mo>=</mo>'+fraction(row(n+bracket(n+plus+'<mn>1</mn>')),two)+'<mo>;</mo>'+n+'<mo>=</mo><mn>'+triangular[1]+'</mn>';
 }
 return body?`<math xmlns="http://www.w3.org/1998/Math/MathML" aria-label="${escape(text)}">${row(body)}</math>`:'';
}

function expressionBeads(d,lang){
 const zh=lang==='zh',counts=[1,2,3].map(x=>x*d.perColumn+2*d.perEnd);
 const caption=zh?`第 1、2、3 款圖案分別有 ${counts.join('、')} 粒珠。每增加一款，便多一行實心珠，兩端的空心珠數目維持不變。`:
  `Designs 1, 2 and 3 have ${counts[0]}, ${counts[1]} and ${counts[2]} beads. Each new design adds one filled column and keeps the same open beads at both ends.`;
 const column=(x,count,filled)=>Array.from({length:count},(_,r)=>{
  const y=54+(r-(count-1)/2)*15;
  return `<circle cx="${x}" cy="${y}" r="5" stroke="#243f49" stroke-width="1.7" fill="${filled?'#243f49':'white'}"/>`;
 }).join('');
 const designs=[1,2,3].map((size,i)=>{
  const center=68+142*i,first=center-(size+1)*10;
  const dots=Array.from({length:size},(_,j)=>column(first+(j+1)*20,d.perColumn,true)).join('');
  return `<g data-columns="${size}">${column(first,d.perEnd,false)}${dots}${column(first+(size+1)*20,d.perEnd,false)}<text x="${center}" y="119">x = ${size}</text></g>`;
 });
 return `<figure class="expression-figure" data-bead-pattern><svg viewBox="0 0 420 130" role="img" aria-label="${escape(caption)}">${designs.join('')}</svg><figcaption>${escape(caption)}</figcaption></figure>`;
}

function expressionDiagram(q,lang='en',worked=false){
 const d=q.diagram,zh=lang==='zh';
 if(d.type==='bead-pattern')return expressionBeads(d,lang);
 if(d.type==='area-formula'){
  const triangle=d.shape==='triangle',description=triangle?(zh?'底為 b、垂直高度為 h 的三角形；高度垂足有直角記號。':'Triangle with base b and perpendicular height h; the height foot has a right-angle marker.'):(zh?'長為 b、闊為 h 的長方形。':'Rectangle of length b and width h.');
  const shape=triangle?'<path d="M55 155H355L225 35Z"/><path d="M225 35V155" stroke-dasharray="5 4"/><path d="M225 141H239V155"/>':'<path d="M65 40H350V155H65ZM65 141H79V155"/>';
  return `<figure class="expression-figure"><svg viewBox="0 0 420 205" role="img" aria-label="${escape(description)}"><g class="ink">${shape}</g><text x="205" y="185" style="font-size:23px">b</text><text x="${triangle?245:375}" y="100" style="font-size:23px">h</text></svg><figcaption>${escape(description)}</figcaption></figure>`;
 }
 if(d.type==='sequence-cards'){
  const description=worked?(zh?'其中一個可能的延伸為 '+q.answer+'。':'One possible continuation is '+q.answer+'.'):(zh?'已知四項依次為 '+d.terms.join('、')+'；下一項未知。':'The four given terms are '+d.terms.join(', ')+'. The next term is not supplied.');
  return `<figure class="expression-figure"><svg viewBox="0 0 480 100" role="img" aria-label="${escape(description)}">${[...d.terms,worked?q.answer:'?'].map((v,i)=>`<rect x="${8+i*95}" y="20" width="82" height="55" rx="9" fill="#eef5f2" stroke="#9abeb5"/><text x="${49+i*95}" y="55">${v}</text>`).join('')}</svg><figcaption>${escape(description)}</figcaption></figure>`;
 }
 if(d.type==='term-table')return `<div class="expression-table-wrap"><table class="expression-table"><caption>${zh?'分清位置與項值':'Distinguish position from term value'}</caption><thead><tr><th>${zh?'位置 n':'Position n'}</th><th>${zh?'項值 aₙ':'Term aₙ'}</th></tr></thead><tbody><tr><td>${d.n}</td><td>${worked?escape(q.answer):'?'}</td></tr></tbody></table></div>`;
 if(d.type==='input-output')return `<div class="machine-flow" role="group" aria-label="${zh?'輸入、處理、輸出':'Input, processing, output'}"><div><small>${zh?'輸入':'Input'}</small><strong>${d.input}</strong></div><span aria-hidden="true">→</span><div><small>${zh?'處理':'Processing'}</small><span>${escape(d.processing[lang])}</span></div><span aria-hidden="true">→</span><div><small>${zh?'輸出':'Output'}</small><strong>${worked?escape(q.answer):'?'}</strong></div></div>`;
 return '';
}

// src/app/index-views.mjs


function indexHub(lang,studied=[]){
 const z=lang==='zh';
 return '<div class="page-heading"><p class="eyebrow">'+(z?'第十單元 · 基礎 · 作者草稿':'UNIT 10 · FOUNDATION · AUTHOR DRAFT')+'</p><h1>'+(z?'整數指數':'Integral indices')+'</h1><p class="lede">'+(z?'從重複相乘出發，練習辨認底數、判斷括號，並在底數不為零時使用倒數。':'Start with repeated factors, then use brackets and reciprocals to explain what an index means.')+'</p></div><section class="card-grid">'+indicesLessons.filter(l=>!l.classification).map((l,i)=>'<a class="topic-card" href="#lesson/'+l.id+'"><div class="topic-meta"><span>'+(z?'課堂':'LESSON')+' '+(i+1)+'</span><span class="pill subtle">'+(studied.includes('lesson:'+l.id+':v1')?(z?'已開啟':'Opened'):(z?'開始':'Start'))+'</span></div><h2>'+escape(l.title[lang])+'</h2><p>'+escape(l.intro[lang])+'</p></a>').join('')+'</section><section class="panel quiet-panel"><p>'+(z?'下列練習只包括基礎內容。自動核對只檢查答案，解釋仍須人手評閱。':'These practice activities cover Foundation content only. Automatic checking covers the final answer, not a written explanation.')+'</p><div class="question-actions"><button type="button" class="primary" data-action="indices-practice">'+(z?'練習指數':'Practise indices')+'</button><button type="button" class="secondary" data-action="indices-check">'+(z?'獨立檢視':'Independent check')+'</button><button type="button" class="secondary" data-action="indices-paper">'+(z?'製作練習紙':'Make a paper')+'</button></div></section><section class="panel pilot-start"><div><p class="eyebrow">'+(z?'非基礎 · 作者草稿':'NON-FOUNDATION · AUTHOR DRAFT')+'</p><h2>'+(z?'二進制與十進制':'Binary and denary')+'</h2><p>'+(z?'學習按位值在二進數和十進數之間換算。此課不會加入基礎練習。':'Convert in both directions using place value. This lesson is not included in Foundation practice.')+'</p></div><a class="secondary" href="#lesson/IX-L5">'+(z?'開啟二進制換算課':'Open binary conversion')+'</a></section><section class="panel pilot-start"><div><p class="eyebrow">'+(z?'選修增潤 · 作者草稿':'OPTIONAL ENRICHMENT · AUTHOR DRAFT')+'</p><h2>'+(z?'探索十六進制':'Explore hexadecimal')+'</h2><p>'+(z?'認識 A 至 F，運用位值換算。':'Read A to F as digits and convert using place value.')+'</p></div><a class="secondary" href="#lesson/IX-L6">'+(z?'開啟十六進制課':'Open hexadecimal')+'</a></section>';
}
function ixPlaceValue(z){
 const headings=z?['個位','十分位','百分位','千分位','萬分位']:['Ones','Tenths','Hundredths','Thousandths','Ten-thousandths'];
 const row=(label,values)=>'<tr><th scope="row">'+label+'</th>'+values.map(v=>'<td>'+v+'</td>').join('')+'</tr>';
 return '<div class="index-place-table"><table><caption>'+(z?'乘以 10⁻³：每個數字的位值變為原來的千分之一':'Multiply by 10⁻³: each digit’s place value becomes one thousandth as large')+'</caption><thead><tr><th scope="col">'+(z?'數值':'Value')+'</th>'+headings.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+row('4.2',['4','2','0','0','0'])+row('0.0042',['0','0','0','4','2'])+'</tbody></table></div>';
}
function ixBinaryPlaces(z){
 const row=(label,values)=>'<tr><th scope="row">'+label+'</th>'+values.map(v=>'<td>'+v+'</td>').join('')+'</tr>';
 return '<div class="index-place-table"><table><caption>'+(z?'二進數 10110 的位值':'Place values in binary 10110')+'</caption><thead><tr><th scope="col">'+(z?'位值':'Place value')+'</th>'+[16,8,4,2,1].map(n=>'<th scope="col">'+n+'</th>').join('')+'</tr></thead><tbody>'+row(z?'數字':'Digit',[1,0,1,1,0])+row(z?'數字乘位值':'Digit × place',[16,0,4,2,0])+'</tbody></table></div>';
}
function ixHexDigits(z){
 return '<div class="index-place-table"><table><caption>'+(z?'十六進制：用一個數字表示十至十五':'Hexadecimal: a single digit for ten through fifteen')+'</caption><thead><tr><th scope="col">'+(z?'數字':'Digit')+'</th>'+[...'ABCDEF'].map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody><tr><th scope="row">'+(z?'數值':'Value')+'</th>'+[10,11,12,13,14,15].map(n=>'<td>'+n+'</td>').join('')+'</tr></tbody></table></div>';
}
function indexLessonView(id,lang){
 const l=indicesLessons.find(x=>x.id===id);if(!l)return '';
 const z=lang==='zh',binary=l.classification==='non-foundation',hex=l.classification==='enrichment',notation=binary||hex?expr=>radixMath(expr,lang):indexMath;
 return '<a class="back-link" href="#indices">'+(z?'返回指數學習路線':'Back to the indices path')+'</a><div class="page-heading"><p class="eyebrow">'+(hex?(z?'選修增潤 · 作者草稿':'OPTIONAL ENRICHMENT · AUTHOR DRAFT'):binary?(z?'非基礎 · 作者草稿':'NON-FOUNDATION · AUTHOR DRAFT'):(z?'基礎 · 作者草稿':'FOUNDATION · AUTHOR DRAFT'))+'</p><h1>'+escape(l.title[lang])+'</h1><p class="lede">'+escape(l.intro[lang])+'</p><p>'+escape(l.prereq[lang])+'</p></div><section class="panel"><h2>'+(z?'逐步看例子':'Work through the examples')+'</h2>'+(hex?ixHexDigits(z):binary?ixBinaryPlaces(z):id==='IX-L4'?ixPlaceValue(z):'')+'<ol class="step-list">'+l.cards.map(([expr,reason])=>'<li><div>'+notation(expr)+'</div><p>'+escape(reason[lang])+'</p></li>').join('')+'</ol></section><section class="panel quiet-panel"><h2>'+(z?'把方法帶到新題目':'Try transferring the idea')+'</h2><p>'+escape(l.transfer[lang])+'</p><details><summary>'+(z?'查看參考解釋':'Show a model explanation')+'</summary><p>'+escape(l.transferGuide[lang])+'</p></details></section><section class="panel"><h2>'+(z?'先試做，再對照':'Try it before revealing the answer')+'</h2>'+indicesExamples(l).map(q=>'<div class="review-row"><p>'+escape(q.prompt[lang])+'</p><div>'+notation(q.math)+'</div><details><summary>'+(z?'查看答案與解釋':'Show answer and explanation')+'</summary><p>'+escape(q.solution[lang])+'</p></details></div>').join('')+'<div class="question-actions"><button type="button" class="primary" data-action="indices-lesson-practice" data-lesson="'+l.id+'">'+(z?'開始練習':'Start practice')+'</button><button type="button" class="secondary" data-action="indices-lesson-check" data-lesson="'+l.id+'">'+(z?'檢視理解':'Check understanding')+'</button>'+(hex?'<button type="button" class="secondary" data-action="hex-paper">'+(z?'製作十六進制練習紙':'Make a hexadecimal worksheet')+'</button>':binary?'<button type="button" class="secondary" data-action="binary-paper">'+(z?'製作二進制換算練習紙':'Make a binary-conversion paper')+'</button>':'')+'</div></section>';
}

// src/app/inequality-views.mjs






function inequalityHub(lang,studied=[]){
 const z=lang==='zh';return `<div class="page-heading"><p class="eyebrow">${z?'一元一次不等式 · 基礎概念':'LINEAR INEQUALITIES · FOUNDATIONS'}</p><h1>${z?'從大小比較到數線':'From comparisons to the number line'}</h1><p class="lede">${z?'先理解條件所表示的數，再解釋運算如何影響大小關係。':'Understand which values a condition describes, then explain how operations affect order.'}</p></div><p class="notice">${z?'作者草稿，尚待獨立內容審閱。系統核對選項、實數不等式及最終數量；理由須由人手評閱。':'Author draft awaiting independent content review. Selections, real inequalities and final counts are checked automatically; explanations require manual review.'}</p><section class="panel"><h2>${z?'預備知識與方向':'Preparation and direction'}</h2><p>${z?'重溫有向數的大小及簡單代數式；按需要複習分數。四課把含義、大小規則、準確求解及情境中的可行決定連起來。':'Revisit directed-number order and simple expressions; review fractions as needed. The four lessons connect meaning, order rules, exact solving and feasible contextual decisions.'}</p><a href="#signed">${z?'有向數':'Directed numbers'}</a> · <a href="#expressions">${z?'代數式':'Expressions'}</a> · <a href="#equations">${z?'參照方程步驟':'Compare equation steps'}</a></section><div class="lesson-grid">${inequalityLessons.map((l,i)=>`<a class="panel lesson-card" href="#lesson/${l.id}"><p class="eyebrow">${z?'第':'LESSON'} ${i+1} · ${studied.includes('lesson:'+l.id+':v1')?(z?'已開啟':'Opened'):(z?'可開啟':'Ready to open')}</p><h2>${escape(l.title[lang])}</h2><p>${escape(l.why[lang])}</p></a>`).join('')}</div><section class="panel"><h2>${z?'練習與獨立檢視':'Practice and a separate check'}</h2><div class="hero-actions"><button class="primary" data-action="inequalities-practice">${z?'練習四類概念題':'Practise four concept families'}</button><button class="secondary" data-action="inequalities-check">${z?'獨立檢視':'Separate check'}</button><button class="secondary" data-action="inequalities-paper">${z?'製作概念練習紙':'Create a concept paper'}</button></div><h3>${z?'解不等式':'Solve inequalities'}</h3><div class="hero-actions"><button class="primary" data-action="inequality-solving-practice">${z?'練習解不等式':'Practise solving'}</button><button class="secondary" data-action="inequality-solving-check">${z?'獨立檢視解題':'Separate solving check'}</button><button class="secondary" data-action="inequality-solving-paper">${z?'製作解題練習紙':'Create a solving paper'}</button></div><h3>${z?'情境與整數決定':'Contexts and whole-count decisions'}</h3><div class="hero-actions"><button class="primary" data-action="inequality-context-practice">${z?'練習情境建模':'Practise contextual models'}</button><button class="secondary" data-action="inequality-context-check">${z?'獨立檢視情境應用':'Separate context check'}</button><button class="secondary" data-action="inequality-context-paper">${z?'製作情境練習紙':'Create a context paper'}</button><button class="secondary" data-action="inequality-unit-check">${z?'綜合檢視八類題目':'Review all eight families'}</button></div><details><summary>${z?'題目類型與範圍':'Families and scope'}</summary><ul>${[...inequalityConceptFamilies,...inequalitySolvingFamilies,...inequalityContextFamilies].map(f=>`<li>${f.id} · ${escape(f.title[lang])} · ${f.objective}</li>`).join('')}</ul><p>${z?'本批教材涉及 JS-14-1 至 JS-14-4，所有課程覆蓋記錄仍標為規劃中。實數條件不應默認為只限整數。':'This batch addresses JS-14-1 through JS-14-4; all curriculum coverage records remain planned. A real-number condition does not silently restrict values to integers.'}</p></details><a href="#topic/js-14">${z?'學習重點與來源':'Objectives and sources'}</a></section>`;
}
function inequalityLessonView(id,lang){
 const l=inequalityLessons.find(l=>l.id===id);if(!l)return '';const z=lang==='zh',i=inequalityLessons.indexOf(l);
 return `<a class="back-link" href="#inequalities">${z?'不等式學習路線':'Inequalities learning path'}</a><div class="page-heading"><p class="eyebrow">${z?'基礎課 · 作者草稿':'FOUNDATION LESSON · AUTHOR DRAFT'} ${i+1} / ${inequalityLessons.length}</p><h1>${escape(l.title[lang])}</h1><p class="lede">${escape(l.why[lang])}</p></div><nav class="lesson-roadmap" aria-label="${z?'學習路線':'Lesson roadmap'}">${inequalityLessons.map(s=>`<a href="#lesson/${s.id}" ${s.id===id?'aria-current="step"':''}>${escape(s.title[lang])}</a>`).join('')}</nav><section class="panel"><h2>${z?'學習目標':'What will you learn?'}</h2><ul>${l.goals[lang].map(g=>`<li>${escape(g)}</li>`).join('')}</ul><p>${escape(l.before[lang])}</p><p class="muted">${z?'開啟課堂只記錄接觸過教材，並不代表已掌握。':'Opening a lesson records exposure, not mastery.'}</p></section><section class="panel"><h2>${z?'先想一想':'Think first'}</h2><p>${escape(l.readiness[lang])}</p><details><summary>${z?'比較你的想法':'Compare your idea'}</summary><p>${escape(l.readinessAnswer[lang])}</p></details></section>${l.sections.map(s=>`<section class="panel lesson-explanation"><h2>${escape(s.title[lang])}</h2><p>${escape(s.text[lang])}</p></section>`).join('')}${l.countRules?`<section class="panel inequality-count-rules"><h2>${z?'比較整數決定':'Compare whole-count decisions'}</h2><div class="expression-table-wrap"><table class="expression-table"><thead><tr><th>${z?'條件':'Condition'}</th><th>${z?'所求':'Decision'}</th><th>${z?'整數答案':'Whole count'}</th><th>${z?'相鄰數量':'Neighbor'}</th></tr></thead><tbody>${l.countRules.map(row=>`<tr><td>${math(row.condition)}</td><td>${escape(row.decision[lang])}</td><td>${row.count}</td><td>${escape(row.neighbor[lang])}</td></tr>`).join('')}</tbody></table></div></section>`:''}<section class="panel"><h2>${z?'先試做，再比較示例':'Try first, then compare models'}</h2>${inequalityLessonExamples(l).map(q=>`<article class="lesson-model"><h3>${escape(q.prompt[lang])}</h3><div class="math-display">${math(q.math)}</div>${q.options?`<ul>${q.options.map(o=>`<li>${optionContent(o,lang)}</li>`).join('')}</ul>`:''}<details><summary>${z?'查看方法與評閱準則':'Reveal method and review criteria'}</summary><p>${escape(q.hint[lang])}</p><p>${escape(q.solution[lang])}</p>${inequalitySolutionDiagram(q,lang)}<p class="muted">${escape(q.reasonRubric[lang])}</p></details></article>`).join('')}</section><section class="panel lesson-takeaway"><h2>${z?'學習小結':'Takeaway'}</h2><p>${escape(l.takeaway[lang])}</p><p>${escape(l.next[lang])}</p><div class="hero-actions"><button class="primary" data-action="inequalities-lesson-practice" data-lesson="${id}">${z?'引導練習':'Guided practice'}</button><button class="secondary" data-action="inequalities-lesson-check" data-lesson="${id}">${z?'獨立檢視':'Separate check'}</button><a class="secondary" href="${inequalityLessons[i+1]?'#lesson/'+inequalityLessons[i+1].id:'#inequalities'}">${z?'繼續':'Continue'}</a></div></section>`;
}

// src/app/rational-views.mjs








function rationalHub(lang,studied=[]){
 const z=lang==='zh';return `<div class="page-heading"><p class="eyebrow">${z?'有理數與無理數 · 基礎路徑':'RATIONAL AND IRRATIONAL NUMBERS · FOUNDATION'}</p><h1>${z?'從乘方到數線':'From powers to the number line'}</h1><p class="lede">${z?'兩課串連方根的意思、數的分類及準確的大小比較。':'Two lessons connect the meaning of roots, number classification and exact comparisons.'}</p></div><p class="notice">${z?'作者草稿，尚待獨立內容審閱。數值或選項可自動核對；理由及草圖仍須人手審閱。':'Author draft awaiting independent content review. Values/choices are checked automatically; explanations and sketches need manual review.'}</p><section class="panel"><h2>${z?'準備與方向':'Preparation and direction'}</h2><p>${z?'先重溫乘方、分數及有向數。不必先學整數指數律，也沒有成績門檻。':'Revisit powers, fractions and directed numbers. Index laws are not a prerequisite, and no score gate locks the lessons.'}</p><a href="#basic">${z?'重溫基礎計算':'Revisit basic computation'}</a> · <a href="#signed">${z?'重溫有向數':'Revisit directed numbers'}</a></section><div class="lesson-grid">${rationalLessons.map((l,i)=>`<a class="panel lesson-card" href="#lesson/${l.id}"><p class="eyebrow">${z?'第':'LESSON'} ${i+1} · ${studied.includes('lesson:'+l.id+':v1')?(z?'已開啟':'Opened'):(z?'可開始':'Ready to open')}</p><h2>${escape(l.title[lang])}</h2><p>${escape(l.why[lang])}</p><span class="text-link">${z?'開啟課程':'Open lesson'}</span></a>`).join('')}</div><section class="panel"><h2>${z?'練習與獨立檢視':'Practice and a separate check'}</h2><div class="hero-actions"><button class="primary" data-action="rational-practice">${z?'練習四類基礎題':'Practise four foundation families'}</button><button class="secondary" data-action="rational-check">${z?'獨立檢視':'Separate foundation check'}</button><button class="secondary" data-action="rational-paper">${z?'編製基礎練習紙':'Create a foundation paper'}</button></div><details><summary>${z?'題型與範圍':'Families and scope'}</summary><ul>${rationalFamilies.map(f=>`<li>${f.id} · ${escape(f.title[lang])} · ${f.objective}</li>`).join('')}</ul><p>${z?'本路徑只包括 JS-4-1 及 JS-4-2。非基礎根式運算（JS-4-3）已另列於下方；增潤構作探究（JS-4-4）已另列於下方，全部須人手評閱。近似小數不能代替題目要求的準確值。':'This route covers JS-4-1 and JS-4-2 only. Non-foundation surd arithmetic (JS-4-3) is available separately below. Optional constructibility (JS-4-4) is available as a separate, wholly manual investigation below. A decimal approximation cannot replace a requested exact value.'}</p></details></section><section class="panel surd-route"><p class="eyebrow">${z?'非基礎 · JS-4-3':'NON-FOUNDATION · JS-4-3'}</p><h2>${z?'進一步：根式運算':'Go further: exact surd arithmetic'}</h2><p>${z?'完成方根、分數和質因數的準備後，可自由選擇這條額外路線。基礎練習仍只選 RI01–RI04。':'After roots, fractions and prime factors, choose this additional route freely. Foundation practice still selects RI01–RI04.'}</p><div class="lesson-grid">${surdLessons.map(l=>`<a class="lesson-card panel" href="#lesson/${l.id}"><p class="eyebrow">${z?'非基礎':'NON-FOUNDATION'}</p><h3>${escape(l.title[lang])}</h3><p>${escape(l.why[lang])}</p></a>`).join('')}</div><div class="hero-actions"><button class="primary" data-action="surds-practice">${z?'根式練習':'Practise surd arithmetic'}</button><button class="secondary" data-action="surds-check">${z?'獨立根式檢測':'Separate surd check'}</button><button class="secondary" data-action="surds-paper">${z?'建立根式試卷':'Create a surd paper'}</button></div></section><section class="panel construction-route"><p class="eyebrow">${z?'選修 · JS-4-4 · 全部人手評閱':'OPTIONAL · JS-4-4 · ALL MANUAL'}</p><h2>${escape(constructionLessons[0].title[lang])}</h2><p>${z?'從單位線段構作 1/2、sqrt(2) 及 1+sqrt(2)，須保留繪圖、步驟和論證。這項活動不計入自動分數。':'Construct 1/2, sqrt(2) and 1+sqrt(2) from a unit segment. Retain the drawing, steps and justification; this activity is excluded from automatic scores.'}</p><div class="hero-actions"><a class="primary" href="#lesson/RI-L5">${z?'開啟選修探究':'Open optional investigation'}</a><button class="secondary" data-action="construction-paper">${z?'建立構作工作紙':'Create a construction worksheet'}</button></div></section><section class="panel"><h2>${z?'把概念連起來':'Connect the ideas'}</h2><p>${z?'先認清符號所表示的準確數，再分類及比較。圖像有助理解，但不代替數學理由。':'Identify the exact number represented, then classify and compare it. A picture supports the reasoning.'}</p><a href="#topic/js-4">${z?'學習重點與來源':'Objectives and sources'}</a></section>`;
}
function rationalLessonView(id,lang){
 const lessons=[...rationalLessons,...surdLessons,...constructionLessons],l=lessons.find(l=>l.id===id);if(!l)return '';const z=lang==='zh',i=lessons.indexOf(l);
 return `<a class="back-link" href="#rational">${z?'有理數與無理數基礎路徑':'Rational and irrational numbers path'}</a><div class="page-heading"><p class="eyebrow">${l.optional?(z?'選修探究 · 全部人手評閱':'OPTIONAL INVESTIGATION · ALL MANUAL'):l.classification==='non-foundation'?(z?'非基礎課':'NON-FOUNDATION LESSON'):(z?'基礎課':'FOUNDATION LESSON')} ${i+1} / ${lessons.length} · ${z?'作者草稿':'AUTHOR DRAFT'}</p><h1>${escape(l.title[lang])}</h1><p class="lede">${escape(l.why[lang])}</p></div><nav class="lesson-roadmap" aria-label="${z?'學習路線':'Lesson roadmap'}">${lessons.map((s,j)=>`<a href="#lesson/${s.id}" ${s.id===id?'aria-current="step"':''}>${j+1}. ${escape(s.title[lang])}</a>`).join('')}</nav><section class="panel"><h2>${z?'學習目標':'What will you learn?'}</h2><ul>${l.goals[lang].map(g=>`<li>${escape(g)}</li>`).join('')}</ul><p><strong>${z?'準備：':'Preparation: '}</strong>${escape(l.before[lang])}</p>${l.optional?`<p><a href="#topic/js-20">${z?'構作準備':'Construction preparation'}</a> · <a href="#topic/js-25">${z?'畢氏定理':'Pythagoras'}</a></p>`:''}<p class="muted">${z?'開啟本課會記錄接觸過的例子，並不代表已掌握。':'Opening this page records exposure, not mastery.'}</p></section><section class="panel"><h2>${z?'先想一想':'Think first'}</h2><p>${escape(l.readiness[lang])}</p><details><summary>${z?'比較你的想法':'Compare your idea'}</summary><p>${escape(l.readinessAnswer[lang])}</p></details></section>${id==='RI-L3'?`<figure class="panel square-factor-model"><div class="square-factor-grid" aria-hidden="true">${Array.from({length:9},()=>'<span>2</span>').join('')}</div><figcaption>${z?'九個面積為 2 的相同小正方形排成三行三列。總面積是 18，大正方形的邊長是小正方形的三倍：':'Nine equal squares of area 2 form three rows and three columns. Total area is 18; the large square has three times the side length:'} ${math('sqrt(18)')} = ${math('3*sqrt(2)')}</figcaption></figure>`:''}${l.sections.map(s=>`<section class="panel lesson-explanation"><h2>${escape(s.title[lang])}</h2><p>${escape(s.text[lang])}</p></section>`).join('')}<section class="panel"><h2>${z?'先試，再比較例子':'Try first, then compare models'}</h2>${(l.optional?l.families.map(id=>generateConstruction(id,l.id+':model-0')):l.classification==='non-foundation'?l.families.map((id,j)=>generateSurd(id,l.id+':model-'+j)):rationalLessonExamples(l)).map(q=>`<article class="lesson-model"><h3>${escape(q.prompt[lang])}</h3><div class="math-display">${math(q.math)}</div>${diagram(q,lang)}${q.options?`<ul>${q.options.map(o=>`<li>${escape(optionLabel(o,lang))}</li>`).join('')}</ul>`:''}<details><summary>${z?'顯示方法與審閱準則':'Reveal method and review criteria'}</summary><p>${escape(q.hint[lang])}</p><p>${escape(q.solution[lang])}</p>${q.id==='RI09'?constructionDiagram({phase:'worked'},lang):''}<p class="muted">${escape(q.reasonRubric[lang])}</p></details></article>`).join('')}</section><section class="panel lesson-takeaway"><h2>${z?'本課重點':'Takeaway'}</h2><p>${escape(l.takeaway[lang])}</p><p>${escape(l.next[lang])}</p><div class="hero-actions"><button class="primary" data-action="rational-lesson-practice" data-lesson="${id}">${l.optional?(z?'記錄構作探究':'Record a construction'):(z?'引導練習':'Guided practice')}</button><button class="secondary" data-action="rational-lesson-check" data-lesson="${id}">${l.optional?(z?'提交作人手評閱':'Record for manual review'):(z?'獨立檢測':'Separate check')}</button><a class="secondary" href="${i<lessons.length-1?'#lesson/'+lessons[i+1].id:'#rational'}">${i===3?(z?'開啟選修探究':'Open optional investigation'):(z?'繼續':'Continue')}</a></div></section>`;
}

// src/app/estimation-views.mjs




function estimationBudgetStudy(lang){
 const zh=lang==='zh';
 const cases=zh?[
  ['27 港元','下捨入後已要 12 + 16 = 28 港元，超出預算。'],
  ['29 港元','預算介乎 28 和 30 港元之間。按原價相加得 28.70 港元，足夠付款，找回 0.30 港元。'],
  ['30 港元','上捨入後為 13 + 17 = 30 港元，剛好等於預算。原價總額一定付得起。']
 ]:[
  ['HK$27','Rounding down already gives 12 + 16 = HK$28. The budget is too small.'],
  ['HK$29','The budget lies between HK$28 and HK$30. Add the exact prices to get HK$28.70. There is HK$0.30 left.'],
  ['HK$30','Rounding up gives 13 + 17 = HK$30. Even that total fits the budget.']
 ];
 return `<section class="panel" data-ap-budgets><h2>${zh?'哪個預算需要按原價計算？':'Which budget calls for an exact sum?'}</h2><p>${zh?'一個文件夾售 12.40 港元，一包標籤售 16.30 港元。各買一件，先把每項售價分別下捨入及上捨入至整元。逐一判斷以下預算是否足夠，再打開查看。':'A folder costs HK$12.40 and a packet of labels costs HK$16.30. Buy one of each. Round each price down and up to whole dollars. Decide what the estimates tell you for each budget, then open it to compare.'}</p>${cases.map(([title,explanation])=>`<details><summary>${title}</summary><p>${explanation}</p></details>`).join('')}</section>`;
}

function estimationHub(lang,studied=[]){
 const z=lang==='zh';return `<div class="page-heading"><p class="eyebrow">${z?'近似值與估算 · 初中試行':'APPROXIMATION AND ESTIMATION · JUNIOR PILOT'}</p><h1>${z?'要多準確？用來決定甚麼？':'How precise? For which decision?'}</h1><p class="lede">${z?'三課核心教材連結準確程度、捨入策略及生活決策，另有一課選修增潤探究。':'Three core lessons connect precision, rounding strategies and decisions, with a separate optional investigation.'}</p></div><p class="notice">${z?'作者草稿，待獨立內容審閱。核心值與選項可自動核對，理由須人工檢視；選修探究全題由人工評閱。':'Author draft awaiting independent content review. Core values/choices are checked automatically and reasons need manual review; the optional investigation is wholly manual.'}</p><section class="panel"><h2>${z?'準備及方向':'Preparation and direction'}</h2><p>${z?'重溫小數位值、分數及準確運算。所有課堂均可直接開啟。':'Revisit decimal place value, fractions and exact calculation. Every lesson is open without a score gate.'}</p><a href="#basic">${z?'重溫基礎計算':'Revisit basic computation'}</a> · <a href="#ratios">${z?'連結率與比例':'Connect with rates and ratios'}</a></section><div class="lesson-grid">${estimationLessons.map((l,i)=>`<a class="panel lesson-card" href="#lesson/${l.id}"><p class="eyebrow">${l.optional?(z?'選修增潤 · ':'OPTIONAL ENRICHMENT · '):''}${z?'第':'LESSON'} ${i+1} · ${studied.includes('lesson:'+l.id+':v1')?(z?'已開啟':'Opened'):(z?'可開啟':'Ready to open')}</p><h2>${escape(l.title[lang])}</h2><p>${escape(l.why[lang])}</p><span class="text-link">${z?'開啟本課':'Open lesson'}</span></a>`).join('')}</div><section class="panel"><h2>${z?'核心練習及獨立檢查':'Core practice and separate checks'}</h2><div class="hero-actions"><button class="primary" data-action="estimation-practice">${z?'練習九類核心題目':'Practise nine core question sets'}</button><button class="secondary" data-action="estimation-check">${z?'獨立核心檢查':'Separate core check'}</button><button class="secondary" data-action="estimation-paper">${z?'製作核心估算練習紙':'Create a core estimation paper'}</button><a class="secondary" href="#lesson/AP-L4">${z?'選修：設計估算':'Optional: design an estimate'}</a></div><details><summary>${z?'題目及範圍':'Families and scope'}</summary><ul>${estimationFamilies.map(f=>`<li>${f.id} · ${escape(f.title[lang])} · ${f.objective}${f.optional?(z?' · 選修增潤，全題人工評閱':' · optional enrichment, wholly manual'):''}</li>`).join('')}</ul><p>${z?'捨入題使用非負數，中點向上取。小數位及有效數字題須寫出指定準確程度的末尾零。指定策略的結果可核對，但開放策略有多個合理答案，不用任意容差判定唯一正確值。科學記數法及正式誤差界限留待之後學習。':'Rounding uses nonnegative values, halfway upwards. Decimal-place/significant-figure tasks retain required trailing zeros. A prescribed procedure has a checkable result; open strategies have multiple valid responses and no arbitrary numeric tolerance. Scientific notation and formal error bounds are later topics.'}</p></details></section><section class="panel"><h2>${z?'連結所學':'Connect the ideas'}</h2><p>${z?'先決定用途及準確程度，再選替代數或取整方向。近似值並不等於未完成的準確運算。':'Choose the purpose and precision before choosing replacements or a rounding direction. Approximation is a deliberate mathematical choice.'}</p><a href="#topic/js-3">${z?'學習目標及來源':'Objectives and sources'}</a></section>`;
}
function estimationLessonView(id,lang){
 const l=estimationLessons.find(l=>l.id===id);if(!l)return '';const z=lang==='zh',i=estimationLessons.indexOf(l);
 return `<a class="back-link" href="#estimation">${z?'近似值與估算學習路徑':'Approximation and estimation path'}</a><div class="page-heading"><p class="eyebrow">${l.optional?(z?'選修增潤 · ':'OPTIONAL ENRICHMENT · '):''}${z?'第':'LESSON'} ${i+1} / 4 · ${z?'作者草稿':'AUTHOR DRAFT'}</p><h1>${escape(l.title[lang])}</h1><p class="lede">${escape(l.why[lang])}</p></div><nav class="lesson-roadmap" aria-label="${z?'學習路線':'Lesson roadmap'}">${estimationLessons.map((s,j)=>`<a href="#lesson/${s.id}" ${s.id===id?'aria-current="step"':''}>${j+1}. ${escape(s.title[lang])}</a>`).join('')}</nav>${l.optional?`<p class="notice">${z?'JS-3-4 選修增潤，全題人工評閱，不計入自動分數。':'JS-3-4 optional enrichment. The whole response is manually reviewed and excluded from automatic scores.'}</p>`:''}<section class="panel"><h2>${z?'你將學會甚麼？':'What will you learn?'}</h2><ul>${l.goals[lang].map(g=>`<li>${escape(g)}</li>`).join('')}</ul><p><strong>${z?'準備：':'Preparation: '}</strong>${escape(l.before[lang])}</p><p class="muted">${z?'開啟本頁只記錄接觸內容，不代表掌握。':'Opening this page records exposure, not mastery.'}</p></section><section class="panel"><h2>${z?'先想一想':'Think first'}</h2><p>${escape(l.readiness[lang])}</p><details><summary>${z?'比較想法':'Compare your idea'}</summary><p>${escape(l.readinessAnswer[lang])}</p></details></section>${l.id==='AP-L3'?estimationBudgetStudy(lang):''}${l.sections.map((s,j)=>`<section class="panel lesson-explanation"><p class="eyebrow">${j+1}</p><h2>${escape(s.title[lang])}</h2><p>${escape(s.text[lang])}</p></section>`).join('')}<section class="panel"><h2>${z?'先嘗試，再比較模型':'Try first, then compare models'}</h2>${estimationLessonExamples(l).map(q=>`<article class="lesson-model"><h3>${escape(q.prompt[lang])}</h3><div class="math-display">${math(q.math)}</div>${diagram(q,lang)}${q.options?`<ul>${q.options.map(o=>`<li>${escape(optionLabel(o,lang))}</li>`).join('')}</ul>`:''}<details><summary>${z?'顯示方法及檢視準則':'Reveal method and review criteria'}</summary><p>${escape(q.hint[lang])}</p><p>${escape(q.solution[lang])}</p>${q.diagram?.type==='estimation-receipt'?diagram(q,lang,true):''}<p class="muted">${escape(reasonGuidance(q,lang))}</p></details></article>`).join('')}</section><section class="panel lesson-takeaway"><h2>${z?'帶走的重點':'Takeaway'}</h2><p>${escape(l.takeaway[lang])}</p><p>${escape(l.next[lang])}</p><div class="hero-actions"><button class="primary" data-action="estimation-lesson-practice" data-lesson="${id}">${l.optional?(z?'嘗試一項探究':'Try one investigation'):(z?'引導練習':'Guided practice')}</button><button class="secondary" data-action="estimation-lesson-check" data-lesson="${id}">${l.optional?(z?'記錄待評閱的探究':'Record an investigation for review'):(z?'獨立檢查':'Separate check')}</button><button class="secondary" data-action="estimation-lesson-paper" data-lesson="${id}">${l.optional?(z?'製作選修探究練習紙':'Make an optional investigation worksheet'):(z?'製作本課練習紙':'Make this lesson’s worksheet')}</button><a class="secondary" href="${estimationLessons[i+1]?'#lesson/'+estimationLessons[i+1].id:'#estimation'}">${i===2?(z?'選修下一課':'Optional next lesson'):(z?'下一步':'Continue')}</a></div></section>`;
}

// src/app/ratio-views.mjs




function ratioScaleStudy(lang){
 const zh=lang==='zh';
 const choices=[
  ['1:5',zh?'5 是圖上每厘米代表的實際米數。先把 20 米換成厘米，再寫沒有單位的比。':'Five is the number of ground metres per plan centimetre. Convert 20 m to centimetres before writing the unitless ratio.'],
  ['1:500',zh?'正確。20 米 = 2000 厘米，4:2000 = 1:500。圖上 2.5 厘米代表實際 12.5 米。':'Yes. 20 m = 2000 cm, so 4:2000 = 1:500. A 2.5 cm path on the plan represents 12.5 m.'],
  ['1:2000',zh?'2000 厘米對應圖上 4 厘米。把兩項同除以 4，可求圖上 1 厘米代表的長度。':'The 2000 cm ground length goes with 4 cm on the plan. Divide both terms by four to find the length for one plan centimetre.']
 ];
 return `<section class="panel" data-rp-scale-study><h2>${zh?'哪個比例尺符合參考線？':'Which scale fits the reference line?'}</h2><p>${zh?'公園平面圖上 4 厘米代表實際 20 米。先選一個比例尺並說明理由，再打開選項核對。':'On a park plan, 4 cm represents 20 m. Choose a scale and explain it, then open your choice to check.'}</p>${choices.map(([label,explanation])=>`<details><summary>${label}</summary><p>${explanation}</p></details>`).join('')}</section>`;
}
function ratioHub(lang,studied=[]){
 const z=lang==='zh';return `<div class="page-heading"><p class="eyebrow">${z?'率、比及比例 · 初中試行':'RATES, RATIOS AND PROPORTIONS · JUNIOR PILOT'}</p><h1>${z?'比較甚麼？甚麼保持不變？':'What are you comparing? What stays fixed?'}</h1><p class="lede">${z?'四課連結統一單位、分配、率、正反比例及比例尺平面圖。':'Four lessons connect common units, sharing, rates, direct/inverse proportion and scale plans.'}</p></div><p class="notice">${z?'作者草稿，待獨立數學及語文審閱。數值或選項可自動核對；方法及理由須人工檢視。':'Author draft awaiting independent mathematics and language review. Values and choices can be checked automatically; methods and reasons need manual review.'}</p><section class="panel"><h2>${z?'準備及方向':'Preparation and direction'}</h2><p>${z?'重溫分數運算、約分及單位換算。四課均可直接開啟，沒有分數門檻。':'Revisit fractions, simplification and unit conversion. All four lessons are open without a score gate.'}</p><a href="#basic">${z?'重溫基礎計算':'Revisit basic computation'}</a> · <a href="#percentages">${z?'連結百分法':'Connect with percentages'}</a></section><div class="lesson-grid">${ratioLessons.map((l,i)=>`<a class="panel lesson-card" href="#lesson/${l.id}"><p class="eyebrow">${z?'第':'LESSON'} ${i+1} · ${studied.includes('lesson:'+l.id+':v1')?(z?'已開啟':'Opened'):(z?'可開啟':'Ready to open')}</p><h2>${escape(l.title[lang])}</h2><p>${escape(l.why[lang])}</p><span class="text-link">${z?'開啟本課':'Open lesson'}</span></a>`).join('')}</div><section class="panel"><h2>${z?'練習、獨立檢查及練習紙':'Practice, separate checks and papers'}</h2><div class="hero-actions"><button class="primary" data-action="ratios-practice">${z?'練習全部十一類題目':'Practise all eleven question sets'}</button><button class="secondary" data-action="ratios-check">${z?'獨立主題檢查':'Separate topic check'}</button><button class="secondary" data-action="ratios-paper">${z?'製作率與比例練習紙':'Create a rates-and-ratios paper'}</button></div><details><summary>${z?'題目及範圍':'Families and scope'}</summary><ul>${ratioFamilies.map(f=>`<li>${f.id} · ${escape(f.title[lang])} · ${f.objective}</li>`).join('')}</ul><p>${z?'使用正數量；數值題求準確值，不取近似值。比例假設及單位均明示。比例尺圖只用標示數值，不按螢幕大小量度。正反變、比例圖像及相似圖形的面積問題留待之後學習。':'Positive quantities; numerical answers are exact without rounding. Proportional assumptions and units are explicit. Scale drawings use labels, not screen measurements. Formal variations, proportion graphs and similar-figure area problems are later topics.'}</p><p>${z?'分類題的概念種類有限；看過同一規則後會標示為已接觸的練習，不會把換數字當作全新概念。':'Classification has a bounded set of rule types. A previously studied rule stays labelled prior exposure when only its numbers change.'}</p></details></section><section class="panel"><h2>${z?'連結所學':'Connect the ideas'}</h2><p>${z?'先說清比較的量、單位及固定條件，再選相同或倒數的比。下一個中一單元是代數式。':'Name the quantities, units and fixed condition before choosing the same or reciprocal ratio. The next S1 unit is Algebraic expressions.'}</p><a href="#expressions">${z?'下一步：代數式':'Next: algebraic expressions'}</a> · <a href="#topic/js-6">${z?'學習目標及來源':'Objectives and sources'}</a></section>`;
}
function ratioLessonView(id,lang){
 const l=ratioLessons.find(l=>l.id===id);if(!l)return '';const z=lang==='zh',i=ratioLessons.indexOf(l);
 return `<a class="back-link" href="#ratios">${z?'率、比及比例學習路徑':'Rates, ratios and proportions path'}</a><div class="page-heading"><p class="eyebrow">${z?'第':'LESSON'} ${i+1} / 4 · ${z?'作者草稿':'AUTHOR DRAFT'}</p><h1>${escape(l.title[lang])}</h1><p class="lede">${escape(l.why[lang])}</p></div><nav class="lesson-roadmap" aria-label="${z?'學習路線':'Lesson roadmap'}">${ratioLessons.map((s,j)=>`<a href="#lesson/${s.id}" ${s.id===id?'aria-current="step"':''}>${j+1}. ${escape(s.title[lang])}</a>`).join('')}</nav><section class="panel"><h2>${z?'你將學會甚麼？':'What will you learn?'}</h2><ul>${l.goals[lang].map(g=>`<li>${escape(g)}</li>`).join('')}</ul><p><strong>${z?'準備：':'Preparation: '}</strong>${escape(l.before[lang])}</p><p class="muted">${z?'開啟本頁只記錄接觸內容，不代表掌握。':'Opening this page records exposure, not mastery.'}</p></section><section class="panel"><h2>${z?'先想一想':'Think first'}</h2><p>${escape(l.readiness[lang])}</p><details><summary>${z?'比較想法':'Compare your idea'}</summary><p>${escape(l.readinessAnswer[lang])}</p></details></section>${l.sections.map((s,j)=>`<section class="panel lesson-explanation"><p class="eyebrow">${j+1}</p><h2>${escape(s.title[lang])}</h2><p>${escape(s.text[lang])}</p></section>`).join('')}${id==='RP-L4'?ratioScaleStudy(lang):''}<section class="panel"><h2>${z?'先嘗試，再比較模型':'Try first, then compare models'}</h2>${ratioLessonExamples(l).map(q=>`<article class="lesson-model"><h3>${escape(q.prompt[lang])}</h3><div class="math-display">${math(q.math,q.id,lang)}</div>${diagram(q,lang)}${q.options?`<ul>${q.options.map(o=>`<li>${escape(optionLabel(o,lang))}</li>`).join('')}</ul>`:''}<details><summary>${z?'顯示方法及檢視準則':'Reveal method and review criteria'}</summary><p>${escape(q.hint[lang])}</p><p>${escape(q.solution[lang])}</p>${['ratio-link','ratio-plan-key'].includes(q.diagram?.type)?diagram(q,lang,true):''}<p class="muted">${escape(reasonGuidance(q,lang))}</p></details></article>`).join('')}</section><section class="panel lesson-takeaway"><h2>${z?'帶走的重點':'Takeaway'}</h2><p>${escape(l.takeaway[lang])}</p><p>${escape(l.next[lang])}</p><div class="hero-actions"><button class="primary" data-action="ratios-lesson-practice" data-lesson="${id}">${z?'引導練習':'Guided practice'}</button><button class="secondary" data-action="ratios-lesson-check" data-lesson="${id}">${z?'獨立檢查':'Separate check'}</button><button class="secondary" data-action="ratios-lesson-paper" data-lesson="${id}">${z?'本課練習紙':'Lesson worksheet'}</button><a class="secondary" href="${ratioLessons[i+1]?'#lesson/'+ratioLessons[i+1].id:'#ratios'}">${z?'下一步':'Continue'}</a></div></section>`;
}

// src/app/percentage-views.mjs





function percentageOfferStudy(lang){
 const zh=lang==='zh';
 const examples=[
  ['八折','zh-Hant',zh?'付標價的 80%，200 × 0.8 = 160 港元。':'Pay 80% of the marked price. HK$200 × 0.8 = HK$160.'],
  ['八五折','zh-Hant',zh?'付標價的 85%，200 × 0.85 = 170 港元。':'Pay 85% of the marked price. HK$200 × 0.85 = HK$170.'],
  ['20% off','en',zh?'減去標價的 20%，付 80%，售價為 160 港元，與八折相同。':'Take 20% off and pay 80%. The selling price is HK$160, the same as 八折.']
 ];
 return `<section class="panel" data-pc-offer-study><h2>${zh?'哪兩款優惠同價？':'Which two signs give the same price?'}</h2><p>${zh?'書包標價為 200 港元。先按每款優惠算出售價，再打開招牌核對。':'The marked price of a bag is HK$200. Work out the selling price under each offer, then open its sign to check.'}</p>${examples.map(([label,tag,answer])=>`<details><summary><span lang="${tag}">${label}</span></summary><p>${answer}</p></details>`).join('')}</section>`;
}

function percentageHub(lang,studied=[]){
 const z=lang==='zh';return `<div class="page-heading"><p class="eyebrow">${z?'百分法 · 初中試行':'PERCENTAGES · JUNIOR PILOT'}</p><h1>${z?'百分之幾？先問以甚麼為基準。':'Percent of what? Start with the base.'}</h1><p class="lede">${z?'四課連結百分變化、商業情境、利息、成分及分階規則。':'Four lessons connect percentage change, shop prices, interest, components and tiered rules.'}</p></div><p class="notice">${z?'作者草稿，待獨立數學及語文審閱。最終值可自動核對，理由與方法須人工檢視。':'Author draft awaiting independent mathematics and language review. Final values are checked automatically; reasons and methods need manual review.'}</p><section class="panel"><h2>${z?'準備及方向':'Preparation and direction'}</h2><p>${z?'重溫百分數、分數和小數互化，以及準確運算。課堂不設分數門檻。':'Revisit percentages, fractions, decimals and exact arithmetic. Lessons have no score gate.'}</p><a href="#basic">${z?'重溫基礎計算':'Revisit basic computation'}</a>${percentageDiagram({kind:'base'},lang)}</section><div class="lesson-grid">${percentageLessons.map((l,i)=>`<a class="panel lesson-card" href="#lesson/${l.id}"><p class="eyebrow">${z?'第':'LESSON'} ${i+1} · ${studied.includes('lesson:'+l.id+':v1')?(z?'已開啟':'Opened'):(z?'可開啟':'Ready to open')}</p><h2>${escape(l.title[lang])}</h2><p>${escape(l.why[lang])}</p><span class="text-link">${z?'開啟本課':'Open lesson'}</span></a>`).join('')}</div><section class="panel"><h2>${z?'練習與獨立檢查':'Practice and separate checks'}</h2><div class="hero-actions"><button class="primary" data-action="percentages-practice">${z?'練習全部十一類題目':'Practise all eleven question sets'}</button><button class="secondary" data-action="percentages-check">${z?'獨立主題檢查':'Separate topic check'}</button><button class="secondary" data-action="percentages-paper">${z?'製作百分法練習紙':'Create a percentages paper'}</button></div><details><summary>${z?'題目及範圍':'Families and scope'}</summary><ul>${percentageFamilies.map(f=>`<li>${f.id} · ${escape(f.title[lang])} · ${f.objective}</li>`).join('')}</ul><p>${z?'正原值；求唯一原值時倍數非零。所有題目要求準確值，不取近似值。利息採假設規則；稅表是有日期的虛構課堂模型，並非現行香港法例。':'Positive original values; recovery requires a nonzero multiplier. Answers are exact, without rounding. Interest rules are hypothetical. The dated fictional classroom tax schedule is supplied in each task and is not current Hong Kong law.'}</p></details></section><section class="panel"><h2>${z?'把方法連起來':'Connect the methods'}</h2><p>${z?'說清基準、選倍數、追蹤變化，再檢查單位及結果。可繼續學習率、比及比例。':'Name the base, choose a multiplier, track the change, then check units and interpretation. Continue with rates, ratios and proportions.'}</p><a href="#ratios">${z?'下一步：率、比及比例':'Next: rates, ratios and proportions'}</a> · <a href="#topic/js-5">${z?'學習目標及來源':'Objectives and sources'}</a></section>`;
}
function percentageLessonView(id,lang){
 const l=percentageLessons.find(l=>l.id===id);if(!l)return '';const z=lang==='zh',i=percentageLessons.indexOf(l);
 return `<a class="back-link" href="#percentages">${z?'百分法學習路徑':'Percentages learning path'}</a><div class="page-heading"><p class="eyebrow">${z?'第':'LESSON'} ${i+1} / 4 · ${z?'作者草稿':'AUTHOR DRAFT'}</p><h1>${escape(l.title[lang])}</h1><p class="lede">${escape(l.why[lang])}</p></div><nav class="lesson-roadmap" aria-label="${z?'學習路線':'Lesson roadmap'}">${percentageLessons.map((s,j)=>`<a href="#lesson/${s.id}" ${s.id===id?'aria-current="step"':''}>${j+1}. ${escape(s.title[lang])}</a>`).join('')}</nav><section class="panel"><h2>${z?'你將學會甚麼？':'What will you learn?'}</h2><ul>${l.goals[lang].map(g=>`<li>${escape(g)}</li>`).join('')}</ul><p><strong>${z?'準備：':'Preparation: '}</strong>${escape(l.before[lang])}</p><p class="muted">${z?'開啟本頁只記錄接觸內容，不代表掌握。':'Opening this page records exposure, not mastery.'}</p></section><section class="panel"><h2>${z?'先想一想':'Think first'}</h2><p>${escape(l.readiness[lang])}</p><details><summary>${z?'比較想法':'Compare your idea'}</summary><p>${escape(l.readinessAnswer[lang])}</p></details></section>${id==='PC-L2'?percentageOfferStudy(lang):''}${l.sections.map((s,j)=>`<section class="panel lesson-explanation"><p class="eyebrow">${j+1}</p><h2>${escape(s.title[lang])}</h2><p>${escape(s.text[lang])}</p></section>`).join('')}<figure class="panel">${percentageDiagram(id==='PC-L2'?{kind:'timeline',r1:20,r2:-20}:{kind:'base'},lang)}<figcaption>${z?'每個百分率都有自己的基準量。':'Each percentage has its own reference quantity.'}</figcaption></figure><section class="panel"><h2>${z?'比較解題模型':'Compare worked models'}</h2>${percentageLessonExamples(l).map(q=>`<details class="worked-example"><summary>${escape(q.prompt[lang])}</summary><div class="math-display">${math(q.math)}</div>${diagram(q,lang,true)}<p>${escape(q.solution[lang])}</p><p class="muted">${escape(reasonGuidance(q,lang))}</p></details>`).join('')}</section><section class="panel lesson-takeaway"><h2>${z?'帶走的重點':'Takeaway'}</h2><p>${escape(l.takeaway[lang])}</p><p>${escape(l.next[lang])}</p><div class="hero-actions"><button class="primary" data-action="percentages-lesson-practice" data-lesson="${id}">${z?'引導練習':'Guided practice'}</button><button class="secondary" data-action="percentages-lesson-check" data-lesson="${id}">${z?'獨立檢查':'Separate check'}</button><button class="secondary" data-action="percentages-lesson-paper" data-lesson="${id}">${z?'製作本課練習紙':'Make this lesson’s worksheet'}</button>${percentageLessons[i+1]?`<a class="secondary" href="#lesson/${percentageLessons[i+1].id}">${z?'下一課':'Next lesson'}</a>`:`<a class="secondary" href="#percentages">${z?'返回主題':'Return to topic'}</a>`}</div></section>`;
}

// src/app/basic-views.mjs





function basicHub(lang,studied=[]){
 const z=lang==='zh';return `<div class="page-heading"><p class="eyebrow">${z?'中一':'SECONDARY 1'}</p><h1>${z?'基礎計算':'Basic computation'}</h1><p class="lede">${z?'四課連繫整除性、乘方、質因數分解、短除法及準確的混合運算。':'Four lessons connect divisibility, powers, prime factorisation, short division and exact mixed operations.'}</p></div><p class="notice">${z?'作者草稿，待獨立數學及語文審閱。系統會核對數值、選項及質因數分解式。書寫方法與理由由人手檢視。':'Author draft, awaiting independent mathematics and language review. The quiz checks values, choices and prime products. Written methods and reasons need human review.'}</p><section class="panel"><h2>${z?'準備及方向':'Preparation and direction'}</h2><p>${z?'先重溫位值、乘除、餘數及基本分數。可按次序研習以下四課。':'Revisit place value, multiplication, division, remainders and basic fractions. Work through the four lessons below in sequence.'}</p></section><div class="lesson-grid">${basicLessons.map((l,i)=>`<a class="panel lesson-card" href="#lesson/${l.id}"><p class="eyebrow">${z?'第':'LESSON'} ${i+1} · ${studied.includes('lesson:'+l.id+':v1')?(z?'已開啟':'Opened'):(z?'可開啟':'Ready to open')}</p><h2>${escape(l.title[lang])}</h2><p>${escape(l.why[lang])}</p><span class="text-link">${z?'開啟本課':'Open lesson'}</span></a>`).join('')}</div><section class="panel"><h2>${z?'練習、獨立檢查及試卷':'Practice, separate checks and papers'}</h2><div class="hero-actions"><button class="primary" data-action="basic-practice">${z?`練習全部 ${basicFamilies.length} 類題目`:`Practise all ${basicFamilies.length} question sets`}</button><button class="secondary" data-action="basic-check">${z?'獨立主題檢查':'Separate topic check'}</button><button class="secondary" data-action="basic-paper">${z?'製作基礎計算試卷':'Create a basic-computation paper'}</button></div><details><summary>${z?'題目及範圍':'Families and scope'}</summary><ul>${basicFamilies.map(f=>`<li>${f.id} · ${escape(f.title[lang])} · ${f.objective}</li>`).join('')}</ul><p>${z?'整除性要求運用判別方法，不要求證明。乘方只用正整數底數及指數；包括兩個或三個數的最大公因數及最小公倍數。指數定律、一般根式及聯立方程不在本組範圍。':'Apply divisibility tests without a proof requirement. Powers use positive integer bases and exponents. GCD/LCM includes two or three numbers. Laws of indices, general surds and simultaneous equations are outside this slice.'}</p></details></section><section class="panel"><h2>${z?'把方法帶到下一步':'Carry the method forward'}</h2><p>${z?'有向數將準確運算延伸至負數。可繼續學習百分法，追蹤基準量。':'Directed numbers extend exact operations to negative values. Continue with percentages to track reference quantities.'}</p><a href="#signed">${z?'下一步：有向數':'Next: directed numbers'}</a> · <a href="#topic/js-1">${z?'目標及來源':'Objectives and sources'}</a></section>`;
}
function basicLessonView(id,lang,firstDivisor=2){
 const l=basicLessons.find(l=>l.id===id);if(!l)return '';const z=lang==='zh',i=basicLessons.indexOf(l);
 return `<a class="back-link" href="#basic">${z?'基礎計算學習路徑':'Basic-computation learning path'}</a><div class="page-heading"><p class="eyebrow">${z?'第':'LESSON'} ${i+1} / ${basicLessons.length} · ${z?'作者草稿':'AUTHOR DRAFT'}</p><h1>${escape(l.title[lang])}</h1><p class="lede">${escape(l.why[lang])}</p></div><nav class="lesson-roadmap" aria-label="${z?'學習路線':'Lesson roadmap'}">${basicLessons.map((s,j)=>`<a href="#lesson/${s.id}" ${s.id===id?'aria-current="step"':''}>${j+1}. ${escape(s.title[lang])}</a>`).join('')}</nav><section class="panel"><h2>${z?'你將學會甚麼？':'What will you learn?'}</h2><ul>${l.goals[lang].map(g=>`<li>${escape(g)}</li>`).join('')}</ul><p><strong>${z?'準備：':'Preparation: '}</strong>${escape(l.before[lang])}</p><p class="muted">${z?'開啟本頁只記錄接觸內容，不代表掌握。':'Opening this page records study exposure, not mastery.'}</p></section><section class="panel"><h2>${z?'先想一想':'Think first'}</h2><p>${escape(l.readiness[lang])}</p><details><summary>${z?'比較想法':'Compare your idea'}</summary><p>${escape(l.readinessAnswer[lang])}</p></details></section>${l.sections.map((s,j)=>`<section class="panel lesson-explanation"><p class="eyebrow">${j+1}</p><h2>${escape(s.title[lang])}</h2><p>${escape(s.text[lang])}</p></section>`).join('')}${id==='BC-L4'?basicLadderExplorer(firstDivisor,lang):''}${id==='BC-L2'?`<figure class="panel basic-lesson-tree"><svg viewBox="0 0 400 180" role="img" aria-label="${z?'72 分成 8 乘 9；8 分成三個 2，9 分成兩個 3。':'72 splits into 8 and 9; 8 splits into three twos, and 9 into two threes.'}"><g fill="none" stroke="#176d65" stroke-width="2"><path d="M200 35L100 85M200 35L300 85M100 100L40 145M100 100L100 145M100 100L160 145M300 100L260 145M300 100L340 145"/></g><g fill="#173349" text-anchor="middle" font-size="20"><text x="200" y="25">72</text><text x="100" y="95">8</text><text x="300" y="95">9</text><text x="40" y="170">2</text><text x="100" y="170">2</text><text x="160" y="170">2</text><text x="260" y="170">3</text><text x="340" y="170">3</text></g></svg><figcaption>${z?'72 = 2³ × 3²；底層全部是質數。':'72 = 2³ × 3²; every leaf is prime.'}</figcaption></figure>`:''}<section class="panel"><h2>${z?'先嘗試，再比較示例':'Try first, then compare worked models'}</h2>${basicLessonExamples(l).map(q=>`<article class="lesson-model"><h3>${escape(q.prompt[lang])}</h3><div class="math-display">${math(q.math)}</div>${diagram(q,lang)}${q.options?`<ul>${q.options.map(o=>`<li>${escape(optionLabel(o,lang))}</li>`).join('')}</ul>`:''}<details><summary>${z?'顯示方法及檢視準則':'Reveal method and review criteria'}</summary><p>${escape(q.hint[lang])}</p><p>${escape(q.solution[lang])}</p>${q.diagram?.type==='short-division'?diagram(q,lang,true):''}${q.reasonRubric?`<p>${escape(reasonGuidance(q,lang))}</p>`:''}</details></article>`).join('')}</section><section class="panel lesson-takeaway"><h2>${z?'連結所學':'Connect the ideas'}</h2><p>${escape(l.takeaway[lang])}</p><p>${escape(l.next[lang])}</p><div class="hero-actions"><button class="primary" data-action="basic-lesson-practice" data-lesson="${id}">${z?'引導練習':'Try guided practice'}</button><button class="secondary" data-action="basic-lesson-check" data-lesson="${id}">${z?'獨立檢查':'Try a separate check'}</button><button class="secondary" data-action="basic-lesson-paper" data-lesson="${id}">${z?'製作本課練習紙':'Make a lesson worksheet'}</button><a href="${i+1<basicLessons.length?'#lesson/'+basicLessons[i+1].id:'#signed'}">${z?'下一步':'Continue'} →</a></div><p class="muted">${z?'正確數值並不驗證書寫方法；自我檢視不是獨立驗證。':'A correct value does not verify written working; self-review is not independent verification.'}</p></section>`;
}

// src/app/signed-views.mjs





const signedText=(v,lang)=>v[lang];
function signedHub(lang,studied=[]){
 const zh=lang==='zh';return `<div class="page-heading"><p class="eyebrow">${zh?'有向數 · 初中試點教材':'DIRECTED NUMBERS · JUNIOR PILOT'}</p><h1>${zh?'從基準到有向變化':'From a reference to a directed change'}</h1><p class="lede">${zh?'先理解正負號，再用運算與情境鞏固。四節課可依次閱讀，也可直接選擇。':'Understand signs first, then connect operations and contexts. Follow the four sessions or choose one directly.'}</p></div><p class="notice">${zh?'試點初稿：已實作，尚待獨立數學及語文評閱。學習紀錄不代表已掌握課題。':'Pilot draft: implemented, awaiting independent mathematics and language review. Study records do not establish mastery.'}</p><section class="panel"><h2>${zh?'開始前與學習方向':'Before you start and where this leads'}</h2><p>${zh?'預備：讀等距刻度、正數大小、分數及小數四則運算。需要時可重溫，不會限制你開始學習。':'Preparation: equal number-line ticks, positive-number order, and fraction/decimal arithmetic. Revisit these when helpful; access remains open.'}</p><p>${zh?'目標：表示及比較有向數、進行四則混合運算，並解釋情境中的變化（JS2.1–2.3）。':'Goals: represent and compare directed numbers, calculate mixed operations and explain contextual changes (JS2.1–2.3).'}</p></section><div class="lesson-grid">${signedLessons.map((l,i)=>`<a class="panel lesson-card" href="#lesson/${l.id}"><p class="eyebrow">${zh?'第':'SESSION'} ${i+1} · ${studied.includes('lesson:'+l.id+':v1')?(zh?'曾開啟':'Opened'):(zh?'可開始':'Ready to open')}</p><h2>${escape(l.title[lang])}</h2><p>${escape(l.why[lang])}</p><span class="text-link">${zh?'開啟課節':'Open session'} →</span></a>`).join('')}</div><section class="panel"><h2>${zh?'練習與獨立檢視':'Practice and a separate check'}</h2><p>${zh?'練習可隨時查看提示；獨立檢視會分開記錄未看提示的首次作答。溫度和樓層變化的書面理由仍需人工評閱。':'Practice offers hints. A separate check records first unrevealed answers distinctly. Written explanations of temperature and lift journeys still need manual review.'}</p><div class="hero-actions"><button class="primary" data-action="signed-practice">${zh?'九類混合練習':'Practise all nine question sets'}</button><button class="secondary" data-action="signed-check">${zh?'九類獨立檢視':'Check all nine question sets'}</button><button class="secondary" data-action="signed-paper">${zh?'製作有向數練習紙':'Make a Directed Numbers worksheet'}</button></div><details><summary>${zh?'九類題目與課程連結':'Nine question sets and curriculum links'}</summary><ul>${curriculumFamilies.map(f=>`<li>${f.id} · ${escape(f.title[lang])} · ${f.objective}</li>`).join('')}</ul></details></section><section class="panel"><h2>${zh?'帶到下一個課題':'Carry this forward'}</h2><p>${zh?'在代數式和方程中，你仍需讀清正負號與運算。接著學習代數式，再連接方程及幾何推理。':'Expressions and equations also require careful reading of signs and operations. Continue with expressions next, then connect equations and geometric reasoning.'}</p><a href="#expressions">${zh?'下一步：代數式':'Next: expressions'}</a> <a href="#topic/js-2">${zh?'查看正式學習目標及資料來源':'View the mapped objectives and sources'}</a></section>`;
}
function signedLessonView(id,lang,studyPoint=''){
 const l=signedLessons.find(l=>l.id===id);if(!l)return '';
 const zh=lang==='zh',index=signedLessons.indexOf(l),models=lessonExamples(l);
 return `<a class="back-link" href="#signed">${zh?'有向數學習路線':'Directed-number learning path'}</a><div class="page-heading"><p class="eyebrow">${zh?'第':'SESSION'} ${index+1} / ${signedLessons.length} · ${zh?'試點初稿':'PILOT DRAFT'}</p><h1>${escape(l.title[lang])}</h1><p class="lede">${escape(l.why[lang])}</p></div><nav class="lesson-roadmap" aria-label="${zh?'課節路線':'Session roadmap'}">${signedLessons.map((s,i)=>`<a href="#lesson/${s.id}" ${s.id===id?'aria-current="step"':''}>${i+1}. ${escape(s.title[lang])}</a>`).join('')}</nav><section class="panel"><h2>${zh?'這節學甚麼？':'What will you learn?'}</h2><ul>${l.goals[lang].map(g=>`<li>${escape(g)}</li>`).join('')}</ul><p><strong>${zh?'預備：':'Preparation: '}</strong>${escape(l.before[lang])}</p><p class="muted">${zh?'開啟本頁只記錄曾閱讀，不會標示為已掌握。':'Opening this page records study exposure only; it does not mark the topic mastered.'}</p></section><section class="panel"><h2>${zh?'先想一想':'Think first'}</h2><p>${escape(l.readiness[lang])}</p><details><summary>${zh?'比較想法':'Compare your idea'}</summary><p>${escape(l.readinessAnswer[lang])}</p></details></section>${l.sections.map((s,i)=>`<section class="panel lesson-explanation"><p class="eyebrow">${i+1}</p><h2>${escape(s.title[lang])}</h2><p>${escape(s.text[lang])}</p></section>`).join('')}${id==='SN-L4'?signedStudyPlacement(studyPoint,lang):''}<section class="panel"><h2>${zh?'試做及比較例題':'Try the worked examples'}</h2><p>${zh?'先讀題，試想方法，再開啟步驟。這些例子會視為已看過，不算新題的獨立作答。':'Read each question and choose an approach before opening its working. These models count as exposed examples, not fresh independent tasks.'}</p>${models.map(q=>`<article class="lesson-model"><h3>${escape(q.prompt[lang])}</h3><div class="math-display">${math(q.math)}</div>${diagram(q,lang)}<details><summary>${zh?'查看方法與答案':'Reveal the method and answer'}</summary><p>${escape(q.hint[lang])}</p><p>${escape(q.solution[lang])}</p>${q.diagram?.type==='signed-placement'?diagram(q,lang,true):''}${q.reasonRubric?`<p>${escape(reasonGuidance(q,lang))}</p>`:''}</details></article>`).join('')}</section><section class="panel lesson-takeaway"><h2>${zh?'把重點連起來':'Connect the ideas'}</h2><p>${escape(l.takeaway[lang])}</p><p>${escape(l.next[lang])}</p><div class="hero-actions"><button class="primary" data-action="lesson-practice" data-lesson="${id}">${zh?'先做引導練習':'Try guided practice'}</button><button class="secondary" data-action="lesson-check" data-lesson="${id}">${zh?'另做未看過的新題':'Try a separate fresh check'}</button><button class="secondary" data-action="signed-lesson-paper" data-lesson="${id}">${zh?'製作本課練習紙':'Make a lesson worksheet'}</button>${index+1<signedLessons.length?`<a href="#lesson/${signedLessons[index+1].id}">${zh?'下一節':'Next session'} →</a>`:`<a href="#signed">${zh?'返回課題路線':'Return to the topic path'}</a>`}</div><p class="muted">${zh?'引導研習、使用提示的練習、首次獨立作答及自行評閱會分開記錄。':'Study, assisted practice, first-independent answers and self-review remain separate records.'}</p></section>`;
}

// src/app/expression-views.mjs





function squareInputStudy(lang){
 const zh=lang==='zh';
 const cards=squareStudyInputs.map(halves=>{
  const {input,square,position,side}=squareInputResults(halves);
  const term=position?(zh?'項值為 '+square:'Term value '+square):(zh?'數列的位置須為正整數。':'Sequence positions are positive whole numbers.');
  const area=side?(zh?'面積為 '+square+' 平方厘米。':'Area '+square+' cm².'):(zh?'正方形的邊長須為正數。':'A square needs a positive side length.');
  return `<details><summary>x = ${input}</summary><p>${escape(term)} · ${escape(area)}</p></details>`;
 });
 return `<section class="panel" data-square-study><h2>${zh?'同一個平方規則，哪些輸入適用？':'Which inputs work in each setting?'}</h2><p>${zh?'用 x² 求數列的第 x 項，或求邊長 x 厘米的正方形面積。先預測哪些情況適用，再選一個輸入值查看結果。':'Use x² to find term x of the square-number sequence or the area of a square with side x cm. Predict which settings accept each input, then open it to see the results.'}</p>${cards.join('')}</section>`;
}
function expressionHub(lang,studied=[]){
 const z=lang==='zh';return `<div class="page-heading"><p class="eyebrow">${z?'代數式 · 初中試點教材':'EXPRESSIONS · JUNIOR PILOT'}</p><h1>${z?'用符號把意思說清楚':'Make meaning clear with symbols'}</h1><p class="lede">${z?'由文字和公式，走到數列及輸入輸出規則。三節課把相同的「關係」概念連起來。':'Move from words and formulas to sequences and input–output rules. Three sessions connect different ways of describing a relationship.'}</p></div><p class="notice">${z?'作者初稿，尚待獨立數學及語文評閱。兩變量公式與開放數列解釋會記錄待人工評閱，不會自動標示正確。':'Author draft, awaiting independent mathematics/language review. Two-variable formulas and open sequence explanations are recorded for manual review, never automatically labelled correct.'}</p><section class="panel"><h2>${z?'開始前與目標':'Preparation and goals'}</h2><p>${z?'預備：有向數、基本面積公式、字母表示數量。目標：雙向理解文字與代數式，提出及評估規律，並按已知規則求指定值（JS7.1–7.4）。':'Preparation: directed numbers, basic area formulas and letters representing quantities. Goals: translate between words and expressions, explain a proposed pattern, and evaluate supplied rules (JS7.1–7.4).'}</p><a href="#signed">${z?'需要時重溫有向數':'Revisit directed numbers when helpful'}</a></section><div class="lesson-grid">${expressionLessons.map((l,i)=>`<a class="panel lesson-card" href="#lesson/${l.id}"><p class="eyebrow">${z?'第':'SESSION'} ${i+1} · ${studied.some(key=>key==='lesson:'+l.id+':v1'||key==='lesson:'+l.id+':v'+l.studyVersion)?(z?'曾開啟':'Opened'):(z?'可開始':'Ready to open')}</p><h2>${escape(l.title[lang])}</h2><p>${escape(l.why[lang])}</p><span class="text-link">${z?'開啟課節':'Open session'} →</span></a>`).join('')}</div><section class="panel"><h2>${z?'練習、檢視與人工評閱':'Practice, checks and manual review'}</h2><p>${z?'自動核對只涵蓋已聲明的數值、選擇和單變量代數式。書面規律或公式的自行評閱會另外記錄；其他一致的數列延伸亦可能有效。':'Automatic checks cover declared numbers, choices and one-variable expressions. Self-review of a written rule or formula stays separate; another consistent sequence continuation may be valid.'}</p><div class="hero-actions"><button class="primary" data-action="expressions-practice">${z?'練習全部九類題目':'Practise all nine question types'}</button><button class="secondary" data-action="expressions-check">${z?'另做檢視題目':'Separate topic check'}</button><button class="secondary" data-action="expressions-paper">${z?'建立代數式練習紙':'Create an expressions paper'}</button></div><details><summary>${z?'題型與範圍':'Families and scope'}</summary><ul>${expressionFamilies.map(f=>`<li>${f.id} · ${escape(f.title[lang])} · ${f.objective}${f.contract==='manual'?' · '+(z?'人工評閱':'manual review'):''}</li>`).join('')}</ul><p>${z?'合併同類項及展開多項式屬第 11 單元，不會用舊開發示例當作本課題已完成。':'Collecting like terms and polynomial expansion belong to unit 11; the retained development fixture is not unit-7 completion.'}</p></details></section><section class="panel"><h2>${z?'把關係帶到下一步':'Carry the relationship forward'}</h2><p>${z?'在第 8 單元，用等號連接兩個代數式，建立一元一次方程。':'In Unit 8, you will join two expressions with an equals sign to form a linear equation in one unknown.'}</p><a href="#equations">${z?'下一步：學習方程':'Next: learn equations'}</a> <a href="#topic/js-7">${z?'查看學習目標及資料來源':'View mapped objectives and sources'}</a></section>`;
}
function expressionLessonView(id,lang){
 const l=expressionLessons.find(l=>l.id===id);if(!l)return '';const z=lang==='zh',i=expressionLessons.indexOf(l),models=expressionLessonExamples(l);
 return `<a class="back-link" href="#expressions">${z?'代數式學習路線':'Expressions learning path'}</a><div class="page-heading"><p class="eyebrow">${z?'第':'SESSION'} ${i+1} / 3 · ${z?'作者初稿':'AUTHOR DRAFT'}</p><h1>${escape(l.title[lang])}</h1><p class="lede">${escape(l.why[lang])}</p></div><nav class="lesson-roadmap" aria-label="${z?'課節路線':'Session roadmap'}">${expressionLessons.map((s,j)=>`<a href="#lesson/${s.id}" ${s.id===id?'aria-current="step"':''}>${j+1}. ${escape(s.title[lang])}</a>`).join('')}</nav><section class="panel"><h2>${z?'這節學甚麼？':'What will you learn?'}</h2><ul>${l.goals[lang].map(g=>`<li>${escape(g)}</li>`).join('')}</ul><p><strong>${z?'預備：':'Preparation: '}</strong>${escape(l.before[lang])}</p><p class="muted">${z?'開啟本頁只記錄研習曝光，不會認證已掌握。':'Opening this page records study exposure, not mastery.'}</p></section><section class="panel"><h2>${z?'先想一想':'Think first'}</h2><p>${escape(l.readiness[lang])}</p><details><summary>${z?'比較想法':'Compare your idea'}</summary><p>${escape(l.readinessAnswer[lang])}</p></details></section>${id==='EX-L3'?squareInputStudy(lang):''}${l.sections.map((s,j)=>`<section class="panel lesson-explanation"><p class="eyebrow">${j+1}</p><h2>${escape(s.title[lang])}</h2><p>${escape(s.text[lang])}</p></section>`).join('')}<section class="panel"><h2>${z?'看例子，並比較方法':'Compare worked models'}</h2><p>${z?'先讀題和試想方法，再開啟參考例子。人工題目的參考例子不是唯一答案。':'Read and choose an approach before revealing a model. A manual task’s illustration need not be its only valid response.'}</p>${models.map(q=>`<article class="lesson-model" data-expression-family="${q.id}"><h3>${escape(q.prompt[lang])}</h3><div class="math-display">${math(q.math,q.id,lang)}</div>${diagram(q,lang)}${q.options?`<ul>${q.options.map(o=>`<li>${escape(optionLabel(o,lang))}</li>`).join('')}</ul>`:''}<details><summary>${z?'查看方法與評準':'Reveal the method and review criteria'}</summary><p>${escape(q.hint[lang])}</p><p>${escape(q.solution[lang])}</p>${q.reasonRubric?`<p>${escape(reasonGuidance(q,lang))}</p>`:''}</details></article>`).join('')}</section><section class="panel lesson-takeaway"><h2>${z?'把重點連起來':'Connect the ideas'}</h2><p>${escape(l.takeaway[lang])}</p><p>${escape(l.next[lang])}</p><div class="hero-actions"><button class="primary" data-action="expression-lesson-practice" data-lesson="${id}">${z?'先做引導練習':'Try guided practice'}</button><button class="secondary" data-action="expression-lesson-check" data-lesson="${id}">${z?'另做檢視題目':'Try a separate check'}</button><button class="secondary" data-action="expression-lesson-paper" data-lesson="${id}">${z?'製作本課練習紙':'Create this lesson’s worksheet'}</button>${i<2?`<a href="#lesson/${expressionLessons[i+1].id}">${z?'下一節':'Next session'} →</a>`:`<a href="#expressions">${z?'返回課題路線':'Return to the topic path'}</a>`}</div><p class="muted">${z?'公式、規律與理由需人工評閱；自行比較不會變成自動正確或獨立認證。':'Formulas, rules and explanations need manual review; self-comparison does not become automatic correctness or independent verification.'}</p></section>`;
}

// src/app/equation-views.mjs




function equationCandidateStudy(lang){
 const zh=lang==='zh';
 const choices=equationStudyCandidates.map(value=>{
  const left=2*value+3,sign=left===11?'=':'≠';
  const verdict=left===11?(zh?'兩邊相等，這個值是解。':'The sides are equal, so this value is a solution.'):(zh?'兩邊數值不同。':'The two sides have different values.');
  return `<details><summary>x = ${value}</summary><p>${math('2 × '+value+' + 3 = '+left)} · ${math(left+' '+sign+' 11')}</p><p>${verdict}</p></details>`;
 });
 return `<section class="panel" data-equation-candidates><h2>${zh?'哪些值令等式成立？':'Which value makes the equation true?'}</h2>${math('2x + 3 = 11')}<p>${zh?'先預測，再開啟各個候選值，核對兩邊。':'Predict the result, then open each value to compare the two sides.'}</p>${choices.join('')}</section>`;
}
function equationHub(lang,studied=[]){
 const z=lang==='zh';return `<div class="page-heading"><p class="eyebrow">${z?'方程 · 初中試點':'EQUATIONS · JUNIOR PILOT'}</p><h1>${z?'保持相等，找出未知數':'Preserve equality. Find the unknown.'}</h1><p class="lede">${z?'三節課連起檢驗、求解、建模和解釋。':'Three sessions connect testing, solving, modelling and interpretation.'}</p></div><p class="notice">${z?'作者初稿，尚待獨立數學及語文評閱。本試點的方程均恰有一個解；書面理由與自動數值核對分開處理。':'Author draft, awaiting independent mathematics/language review. Every equation in this slice has exactly one solution; written reasons remain separate from automatic answer checks.'}</p><section class="panel"><h2>${z?'預備知識與目標':'Preparation and goals'}</h2><p>${z?'重溫有向數、分數、代入和簡單分配律；目標是保持等式成立、建立情境模型並按單位解釋（JS8.1–8.3）。':'Revisit directed numbers, fractions, substitution and simple distribution. Preserve equality, form a contextual model and interpret the units (JS8.1–8.3).'}</p><a href="#expressions">${z?'重溫代數式':'Revisit expressions'}</a></section><div class="lesson-grid">${equationLessons.map((l,i)=>`<a class="panel lesson-card" href="#lesson/${l.id}"><p class="eyebrow">${z?'第':'SESSION'} ${i+1} · ${[1,l.studyVersion].some(v=>studied.includes('lesson:'+l.id+':v'+v))?(z?'已開啟':'Opened'):(z?'可開始':'Ready to open')}</p><h2>${escape(l.title[lang])}</h2><p>${escape(l.why[lang])}</p><span class="text-link">${z?'開啟課節':'Open session'}</span></a>`).join('')}</div><section class="panel"><h2>${z?'練習、檢視和理由評閱':'Practice, checks and reasoning review'}</h2><p>${z?'數值和選項可自動核對；建立的模型、推理步驟和情境解釋另作人工評閱。':'Numbers and choices can be checked automatically; models, working and contextual interpretations require manual review.'}</p><div class="hero-actions"><button class="primary" data-action="equations-practice">${z?'練習全部九類題目':'Practise all nine question types'}</button><button class="secondary" data-action="equations-check">${z?'另做課題檢視':'Separate topic check'}</button><button class="secondary" data-action="equations-paper">${z?'製作方程練習紙':'Create an equations paper'}</button></div><details><summary>${z?'題型與範圍':'Families and scope'}</summary><ul>${equationFamilies.map(f=>`<li>${f.id} · ${escape(f.title[lang])} · ${f.objective}</li>`).join('')}</ul><p>${z?'本試點不含無解、無限多解、分母含未知數、二次方程或自由輸入的方程等價核對。':'No-solution and infinitely-many-solution cases, variable denominators, quadratics and free equation-equivalence marking are outside this slice.'}</p></details></section><section class="panel"><h2>${z?'把方法帶到下一步':'Carry the method forward'}</h2><p>${z?'把方程用於幾何關係；接著可使用角與平行線學習路線。':'Use equations to describe geometric relationships. Continue with the angles and parallel-lines path.'}</p><a href="#angles">${z?'下一步：角與平行線':'Next: angles and parallel lines'}</a> <a href="#topic/js-8">${z?'查看學習重點及來源':'View mapped objectives and sources'}</a></section>`;
}
function equationLessonView(id,lang){
 const l=equationLessons.find(l=>l.id===id);if(!l)return '';const z=lang==='zh',i=equationLessons.indexOf(l),models=equationLessonExamples(l);
 return `<a class="back-link" href="#equations">${z?'方程學習路線':'Equations learning path'}</a><div class="page-heading"><p class="eyebrow">${z?'第':'SESSION'} ${i+1} / 3 · ${z?'作者初稿':'AUTHOR DRAFT'}</p><h1>${escape(l.title[lang])}</h1><p class="lede">${escape(l.why[lang])}</p></div><nav class="lesson-roadmap" aria-label="${z?'課節路線':'Session roadmap'}">${equationLessons.map((s,j)=>`<a href="#lesson/${s.id}" ${s.id===id?'aria-current="step"':''}>${j+1}. ${escape(s.title[lang])}</a>`).join('')}</nav><section class="panel"><h2>${z?'這節學甚麼？':'What will you learn?'}</h2><ul>${l.goals[lang].map(g=>`<li>${escape(g)}</li>`).join('')}</ul><p><strong>${z?'預備：':'Preparation: '}</strong>${escape(l.before[lang])}</p><p class="muted">${z?'開啟本頁只記錄研習曝光，不會認證已掌握。':'Opening this page records study exposure, not mastery.'}</p></section><section class="panel"><h2>${z?'先想一想':'Think first'}</h2><p>${escape(l.readiness[lang])}</p><details><summary>${z?'比較想法':'Compare your idea'}</summary><p>${escape(l.readinessAnswer[lang])}</p></details></section>${id==='EQ-L1'?equationCandidateStudy(lang):''}${l.sections.map((s,j)=>`<section class="panel lesson-explanation"><p class="eyebrow">${j+1}</p><h2>${escape(s.title[lang])}</h2><p>${escape(s.text[lang])}</p></section>`).join('')}<section class="panel"><h2>${z?'看例子，並比較方法':'Compare worked models'}</h2><p>${z?'先讀題並試想方法，再開啟參考例子。數值或選項正確不代表書面理由已獲核實。':'Read and try an approach before revealing a model. A correct value or selection does not verify written reasoning.'}</p>${models.map(q=>`<article class="lesson-model" data-equation-family="${q.id}"><h3>${escape(q.prompt[lang])}</h3><div class="math-display">${math(q.math,q.id,lang)}</div>${diagram(q,lang)}${q.options?`<ul>${q.options.map(o=>`<li>${escape(optionLabel(o,lang))}</li>`).join('')}</ul>`:''}<details><summary>${z?'查看方法與評準':'Reveal the method and review criteria'}</summary><p>${escape(q.hint[lang])}</p><p>${escape(q.solution[lang])}</p>${q.reasonRubric?`<p>${escape(reasonGuidance(q,lang))}</p>`:''}</details></article>`).join('')}</section><section class="panel lesson-takeaway"><h2>${z?'把重點連起來':'Connect the ideas'}</h2><p>${escape(l.takeaway[lang])}</p><p>${escape(l.next[lang])}</p><div class="hero-actions"><button class="primary" data-action="equation-lesson-practice" data-lesson="${id}">${z?'先做引導練習':'Try guided practice'}</button><button class="secondary" data-action="equation-lesson-check" data-lesson="${id}">${z?'另做檢視題目':'Try a separate check'}</button><button class="secondary" data-action="equation-lesson-paper" data-lesson="${id}">${z?'製作本課練習紙':'Create this lesson’s worksheet'}</button>${i<2?`<a href="#lesson/${equationLessons[i+1].id}">${z?'下一節':'Next session'} →</a>`:`<a href="#equations">${z?'返回課題路線':'Return to the topic path'}</a>`}</div><p class="muted">${z?'書面步驟、模型與解釋需人工評閱；自行比較不等於獨立認證。':'Written working, models and interpretations need manual review; self-comparison is not independent verification.'}</p></section>`;
}

// src/app/angle-views.mjs




function angleHub(lang,studied=[]){
 const z=lang==='zh';return `<div class="page-heading"><p class="eyebrow">${z?'角與平行線 · 初中試點':'ANGLES AND PARALLEL LINES · JUNIOR PILOT'}</p><h1>${z?'先看已知，再給理由':'Start with the givens. Give a reason.'}</h1><p class="lede">${z?'三節課連起局部角關係、平行判定，以及三角形的演繹推論。':'Three sessions connect local angle facts, parallel-line tests and triangle deductions.'}</p></div><p class="notice">${z?'作者初稿，尚待獨立數學及語文評閱。圖形外觀不是額外已知條件；數值核對不代表理由或證明已獲核實。':'Author draft, awaiting independent mathematics/language review. Appearance is not an extra premise; checking a number does not verify a reason or a proof.'}</p><section class="panel"><h2>${z?'預備知識與目標':'Preparation and goals'}</h2><p>${z?'重溫度量、直線、射線與基本減法；辨認角對，分清已知平行與判定平行，最後建立三角形角定理的理由（JS19.1–19.5）。':'Revisit degrees, lines, rays and subtraction. Identify pairs, distinguish given parallelism from a parallel test, then justify triangle angle rules (JS19.1–19.5).'}</p><a href="#equations">${z?'重溫方程與推理':'Revisit equations and reasoning'}</a></section><div class="lesson-grid">${angleLessons.map((l,i)=>`<a class="panel lesson-card" href="#lesson/${l.id}"><p class="eyebrow">${z?'第':'SESSION'} ${i+1} · ${[1,l.studyVersion].some(version=>studied.includes('lesson:'+l.id+':v'+version))?(z?'已開啟':'Opened'):(z?'可開始':'Ready to open')}</p><h2>${escape(l.title[lang])}</h2><p>${escape(l.why[lang])}</p><span class="text-link">${z?'開啟課節':'Open session'}</span></a>`).join('')}</div><section class="panel"><h2>${z?'計算、分類與證明':'Calculate, classify and justify'}</h2><p>${z?'角度和分類可自動核對；幾何理由另作評閱。一般證明整題均須人工評閱，不會加入自動分數的分母。旋轉或反射同一題不會變成新的獨立作答證據。':'Angle values and classifications can be checked automatically; geometric reasons remain separate. The general proof task is wholly manual and excluded from the automatic-score denominator. Rotating or reflecting the same task does not make it fresh independent evidence.'}</p><div class="hero-actions"><button class="primary" data-action="angles-practice">${z?'練習全部九類題目':'Practise all nine question types'}</button><button class="secondary" data-action="angles-check">${z?'另做課題檢視':'Separate topic check'}</button><button class="secondary" data-action="angles-paper">${z?'製作角的練習紙':'Create an angles paper'}</button></div><details><summary>${z?'題型與範圍':'Families and scope'}</summary><ul>${angleFamilies.map(f=>`<li>${f.id} · ${escape(f.title[lang])} · ${f.objective}${f.contract==='manual'?' · '+(z?'全題人工評閱':'wholly manual proof'):''}</li>`).join('')}</ul><p>${z?'只在已知或所作平行時標上平行記號；一般證明不以量度或單一數值代替。':'Parallel marks appear only for given or constructed parallelism. Measurement or a single number does not replace a general proof.'}</p></details></section><section class="panel"><h2>${z?'運用三角形的性質':'Use triangle angle sums'}</h2><p>${z?'從凸多邊形的一個頂點作對角線，把它分成三角形，再求多邊形的內角和。':'Draw diagonals from one vertex of a convex polygon. Use the resulting triangles to find the sum of the polygon’s interior angles.'}</p><a href="#polygons">${z?'多邊形課節':'Polygons lessons'}</a> <a href="#topic/js-19">${z?'查看學習重點與資料來源':'View mapped objectives and sources'}</a> <a href="#home">${z?'返回整體學習路線':'Return to the learning overview'}</a></section>`;
}
function triangleBoundaryActivity(lang){
 const zh=lang==='zh';
 const examples=angleBoundaryCases.map(({A,B,C,exterior},i)=>{
  const type=zh?['銳角三角形','直角三角形','鈍角三角形'][i]:['acute-angled','right-angled','obtuse-angled'][i];
  return `<details><summary>∠ACD = ${exterior}°</summary><p>∠ABC = ${exterior}° − ${A}° = ${B}°. ∠ACB = 180° − ${exterior}° = ${C}°.</p><p>${zh?`最大內角為 ${B}°，所以這是${type}。`:`The largest interior angle is ${B}°, so the triangle is ${type}.`}</p></details>`;
 }).join('');
 return `<section class="panel" data-triangle-boundary><h2>${zh?'一度之差會改變三角形的類別嗎？':'Can one degree change the type of triangle?'}</h2><p>${zh?'∠BAC 固定為 48°。BC 越過 C 延長至 D。分別考慮以下三個外角，先預測三角形的類別，再展開核對。':'Keep ∠BAC at 48° and extend BC beyond C to D. For each exterior angle below, predict the triangle type before opening the result.'}</p>${examples}</section>`;
}
function angleLessonView(id,lang){
 const l=angleLessons.find(l=>l.id===id);if(!l)return '';const z=lang==='zh',i=angleLessons.indexOf(l),models=angleLessonExamples(l);
 return `<a class="back-link" href="#angles">${z?'角的學習路線':'Angles learning path'}</a><div class="page-heading"><p class="eyebrow">${z?'第':'SESSION'} ${i+1} / 3 · ${z?'作者初稿':'AUTHOR DRAFT'}</p><h1>${escape(l.title[lang])}</h1><p class="lede">${escape(l.why[lang])}</p></div><nav class="lesson-roadmap" aria-label="${z?'課節路線':'Session roadmap'}">${angleLessons.map((s,j)=>`<a href="#lesson/${s.id}" ${s.id===id?'aria-current="step"':''}>${j+1}. ${escape(s.title[lang])}</a>`).join('')}</nav><section class="panel"><h2>${z?'這節學甚麼？':'What will you learn?'}</h2><ul>${l.goals[lang].map(g=>`<li>${escape(g)}</li>`).join('')}</ul><p><strong>${z?'預備：':'Preparation: '}</strong>${escape(l.before[lang])}</p><p class="muted">${z?'開啟本頁只記錄研習曝光，不會認證已掌握。':'Opening this page records study exposure, not mastery.'}</p></section><section class="panel"><h2>${z?'先想一想':'Think first'}</h2><p>${escape(l.readiness[lang])}</p><details><summary>${z?'比較想法':'Compare your idea'}</summary><p>${escape(l.readinessAnswer[lang])}</p></details></section>${l.sections.map((s,j)=>`<section class="panel lesson-explanation"><p class="eyebrow">${j+1}</p><h2>${escape(s.title[lang])}</h2><p>${escape(s.text[lang])}</p></section>`).join('')}<section class="panel"><h2>${z?'看例子，並比較方法':'Compare worked models'}</h2><p>${z?'先讀題並試想方法，再開啟參考例子。數值或選項正確不代表書面理由已獲核實。':'Read and try an approach before revealing a model. A correct value or selection does not verify written reasoning.'}</p>${models.map(q=>`<article class="lesson-model"><h3>${escape(q.prompt[lang])}</h3><div class="math-display">${math(q.math)}</div>${diagram(q,lang)}${q.options?`<ul>${q.options.map(o=>`<li>${escape(optionLabel(o,lang))}</li>`).join('')}</ul>`:''}<details><summary>${z?'查看方法與評準':'Reveal the method and review criteria'}</summary><p>${escape(q.hint[lang])}</p><p>${escape(q.solution[lang])}</p>${q.reasonRubric?`<p>${escape(reasonGuidance(q,lang))}</p>`:''}${['GE08','GE09'].includes(q.id)?diagram(q,lang,true):''}</details></article>`).join('')}</section>${id==='GE-L3'?triangleBoundaryActivity(lang):''}<section class="panel lesson-takeaway"><h2>${z?'把重點連起來':'Connect the ideas'}</h2><p>${escape(l.takeaway[lang])}</p><p>${escape(l.next[lang])}</p><div class="hero-actions"><button class="primary" data-action="angle-lesson-practice" data-lesson="${id}">${z?'先做引導練習':'Try guided practice'}</button><button class="secondary" data-action="angle-lesson-check" data-lesson="${id}">${z?'另做檢視題目':'Try a separate check'}</button><button class="secondary" data-action="angle-lesson-paper" data-lesson="${id}">${z?'製作本節練習紙':'Create this lesson’s worksheet'}</button>${i<2?`<a href="#lesson/${angleLessons[i+1].id}">${z?'下一節':'Next session'} →</a>`:`<a href="#angles">${z?'返回課題路線':'Return to the topic path'}</a>`}</div><p class="muted">${z?'書面步驟、模型與解釋需人工評閱；自行比較不等於獨立認證。':'Written working, models and interpretations need manual review; self-comparison is not independent verification.'}</p></section>`;
}

// src/app/polygon-views.mjs




const pgScopeNames = {
  foundation: polygonText('Foundation', '基礎'),
  'non-foundation': polygonText('Non-foundation', '非基礎'),
  enrichment: polygonText('Optional enrichment', '選修增潤')
};

function pgActions(lang, lesson) {
  const z = lang === 'zh', target = lesson ? ` data-lesson="${lesson.id}"` : '';
  const words = lesson
    ? [z ? '練習本課題目' : 'Practise this lesson', z ? '檢視本課所學' : 'Check this lesson', z ? '製作本課練習紙' : 'Make a lesson worksheet']
    : [z ? '基礎練習' : 'Practise Foundation questions', z ? '基礎檢視' : 'Check Foundation questions', z ? '製作基礎練習紙' : 'Make a Foundation worksheet'];
  return `<div class="hero-actions">${['practice', 'check', 'paper'].map((action, i) =>
    `<button type="button" class="${i === 0 ? 'primary' : 'secondary'}" data-action="polygons-${action}"${target}>${words[i]}</button>`).join('')}</div>`;
}

function polygonHub(lang, studied = []) {
  const z = lang === 'zh';
  const groups = Object.keys(pgScopeNames).map(scope => {
    const lessons = polygonLessons.filter(lesson => lesson.classification === scope);
    return `<section class="section"><h2>${pgScopeNames[scope][lang]}</h2><div class="lesson-grid">${lessons.map(lesson =>
      `<a class="panel lesson-card" href="#lesson/${lesson.id}"><h3>${escape(lesson.title[lang])}</h3><p>${escape(lesson.intro[lang])}</p><span class="text-link">${[1, lesson.studyVersion].some(v => studied.includes('lesson:' + lesson.id + ':v' + v)) ? (z ? '重溫課節' : 'Revisit lesson') : (z ? '開啟課節' : 'Open lesson')} →</span></a>`).join('')}</div></section>`;
  }).join('');
  return `<a class="back-link" href="#year/S1">${z ? '中一學習路線' : 'S1 learning route'}</a>
    <div class="page-heading"><h1>${z ? '多邊形' : 'Polygons'}</h1>
    <p class="lede">${z ? '先用邊和角辨認正多邊形，再把圖形分成三角形，或沿邊界走一圈，解釋角度公式。' : 'Start with sides and corners. Cut the shape into triangles or walk around its boundary to explain the angle rules.'}</p>
    <a href="#lesson/GE-L3">${z ? '重溫三角形的內角和外角' : 'Revisit triangle interior and exterior angles'}</a></div>
    ${groups}<section class="panel"><h2>${z ? '練習多邊形的角度' : 'Practise polygon angles'}</h2>${pgActions(lang)}
    <p>${z ? '密鋪及作圖練習可在相應課節中選取。' : 'Open the tiling or construction lesson to practise those activities.'}</p>
    <button type="button" class="secondary" data-action="polygons-mixed-paper">${z ? '製作綜合練習紙（含密鋪、作圖及增潤題）' : 'Make a mixed worksheet with tiling, constructions and enrichment'}</button></section>
    <p><a href="#coordinates">${z ? '下一個中一課題：直角坐標' : 'Next S1 topic · Rectangular coordinates'}</a></p>
    <a href="#topic/js-20">${z ? '查看第 20 單元的課程重點' : 'View the Unit 20 curriculum objectives'}</a>`;
}

function pgWorkedExample(q, lang) {
  const z = lang === 'zh';
  const visual = q.diagram && ['outline', 'reflex', 'counterexample', 'triangleTile', 'quadTile', 'equilateral', 'hexagon', 'pentagon'].includes(q.diagram.kind)
    ? polygonDiagram(q.diagram, lang, true) : '';
  return `<article class="lesson-model"><h3>${escape(q.prompt[lang])}</h3>${diagram(q, lang)}
    ${q.options ? `<ul>${q.options.map(o => `<li>${escape(optionLabel(o, lang))}</li>`).join('')}</ul>` : ''}
    <details><summary>${z ? '查看解法' : 'Show the worked solution'}</summary><p>${escape(q.solution[lang])}</p>${visual}</details></article>`;
}

function polygonTurnResult(turn, lang) {
  const n = Math.floor(360 / turn), used = n * turn;
  if (used === 360) return lang === 'zh' ? `${n} × ${turn}° = 360°。走完 ${n} 條等長的邊，剛好圍成正 ${n} 邊形。`
    : `${n} × ${turn}° = 360°. With ${n} equal edges the path closes as a regular ${n}-sided polygon.`;
  return lang === 'zh' ? `轉 ${n} 次合共 ${used}°，還差 ${360 - used}°。轉 ${n + 1} 次則達 ${used + turn}°。這個轉角無法剛好圍成一圈。`
    : `${n} turns give ${used}°, leaving ${360 - used}°. With ${n + 1} turns the total is ${used + turn}°. These turns cannot complete exactly one circuit.`;
}

function pgTurnExplorer(lang, turn) {
  const z = lang === 'zh';
  return `<section class="panel"><h2>${z ? '等長的邊能否圍成一圈？' : 'Can the path close?'}</h2>
    <p>${z ? '花圃的邊長相等，每次向左轉的角度也相等。先預測 44°、45° 和 46° 中哪些轉角可以圍成凸正多邊形，再逐一試算。' : 'A garden has equal edges and equal left turns. Predict which of 44°, 45° and 46° could make a regular convex polygon, then test each turn.'}</p>
    <label for="pg-turn">${z ? '每個頂點的左轉角' : 'Left turn at each vertex'}</label>
    <select id="pg-turn">${polygonLessonTurns.map(value => `<option value="${value}"${value === turn ? ' selected' : ''}>${value}°</option>`).join('')}</select>
    <p id="pg-turn-result" aria-live="polite">${polygonTurnResult(turn, lang)}</p></section>`;
}

function polygonLessonView(lesson, lang, turn = 45) {
  const z = lang === 'zh', pos = polygonLessons.indexOf(lesson), next = polygonLessons[pos + 1];
  const nextLink = next ? `<a href="#lesson/${next.id}">${z ? '下一課' : 'Next lesson'} · ${escape(next.title[lang])}</a>` : `<a href="#polygons">${z ? '返回多邊形課題' : 'Return to Polygons'}</a>`;
  return `<a class="back-link" href="#polygons">${z ? '多邊形' : 'Polygons'}</a>
    <div class="page-heading"><p class="eyebrow">${pgScopeNames[lesson.classification][lang]}</p>
    <h1>${escape(lesson.title[lang])}</h1><p class="lede">${escape(lesson.intro[lang])}</p></div>
    <nav class="lesson-roadmap" aria-label="${z ? '多邊形課節' : 'Polygon lessons'}">${polygonLessons.map(l => `<a href="#lesson/${l.id}" ${l === lesson ? 'aria-current="step"' : ''}>${escape(l.title[lang])}</a>`).join('')}</nav>
    <section class="panel"><h2>${z ? '先想一想' : 'Think first'}</h2><p>${escape(lesson.think[lang])}</p>
    <details><summary>${z ? '比較你的想法' : 'Compare your idea'}</summary><p>${escape(lesson.reveal[lang])}</p></details></section>
    <section class="panel"><h2>${z ? '逐步推理' : 'Work through the reasoning'}</h2>
    ${lesson.figure ? polygonDiagram(lesson.figure, lang, true) : ''}
    <ol class="step-list">${lesson.steps.map(pair => `<li>${escape(pair[lang])}</li>`).join('')}</ol></section>
    ${lesson.id === 'PG-L3' ? pgTurnExplorer(lang, turn) : ''}
    <section class="panel"><h2>${z ? '試做例題' : 'Try a worked example'}</h2>${polygonLessonExamples(lesson).map(q => pgWorkedExample(q, lang)).join('')}</section>
    <section class="panel">${pgActions(lang, lesson)}${nextLink}</section>`;
}

// src/app/lesson-actions.mjs
function topicLessonActions(route,lang,lesson) {
  const z=lang==='zh', target=lesson?` data-lesson="${lesson.id}"`:'';
  const actions=[
    ['practice',z?'開始練習':'Start practice'],['check',z?'獨立檢視':'Independent check'],['paper',z?'製作練習紙':'Make a worksheet']
  ];
  return `<div class="hero-actions">${actions.map(([name,label],i)=>`<button type="button" class="${i?'secondary':'primary'}" data-action="${route}-${name}"${target}>${label}</button>`).join('')}</div>`;
}

// src/app/coordinate-views.mjs



function coordinateHub(lang,studied=[]) {
  const z=lang==='zh';
  return `<a class="back-link" href="#year/S1">${z?'中一學習路線':'S1 learning route'}</a>
    <div class="page-heading"><h1>${z?'直角坐標':'Rectangular coordinates'}</h1><p class="lede">${z?'從地圖上的一個集合點開始。用方格量距離、求面積，再追蹤點在平移、反射和旋轉後的位置。':'Start with a meeting point on a map. Measure distances and areas on the grid, then follow a point through translations, reflections and rotations.'}</p>
    <a href="#signed">${z?'重溫有向數與方向':'Revisit directed numbers and direction'}</a></div>
    <section class="section"><h2>${z?'中一課節':'S1 lessons'}</h2><div class="lesson-grid">${coordinateLessons.map(l=>`<a class="panel lesson-card" href="#lesson/${l.id}"><h3>${escape(l.title[lang])}</h3><p>${escape(l.intro[lang])}</p><span class="text-link">${(studied.includes('lesson:'+l.id+':v1')||studied.includes('lesson:'+l.id+':v'+(l.studyVersion || 1)))?(z?'重溫課節':'Revisit lesson'):(z?'開啟課節':'Open lesson')} →</span></a>`).join('')}</div></section>
    <section class="panel"><h2>${z?'綜合練習':'Practise across the topic'}</h2>${topicLessonActions('coordinates',lang)}</section>
    <a href="#topic/js-26">${z?'查看第 26 單元的課程重點':'View the Unit 26 curriculum objectives'}</a>
    <p><a href="#organisation">${z?'下一個中一課題：整理數據':'Next S1 topic · Organisation of data'} →</a></p>`;
}

function coordinateMirrorResult(k,lang) {
  const example = coordinateMirrorExample(k), x = example.diagram.image[0], gap = Math.abs(k+2);
  const description = gap === 0
    ? (lang==='zh'?'P 位於反射軸上，故 P′ 與 P 重合。':'P lies on the mirror, so its image P′ coincides with it.')
    : (lang==='zh'?`P 與 P′ 分別在反射軸兩側，各距反射軸 ${gap} 格。`:`P and P′ are on opposite sides of the mirror, each ${gap} grid ${gap===1?'interval':'intervals'} from it.`);
  return `<p>${description} P′ = (${x}, 1).</p>${diagram(example,lang,true)}`;
}

function coordinateMirrorExplorer(k,lang) {
  const z = lang==='zh';
  return `<section class="panel"><h2>${z?'移動反射軸':'Move the mirror line'}</h2><p>${z?'固定點 P(−2, 1)。選擇反射軸，先預測 P′ 的位置，再展開解答。':'Keep P at (−2, 1). Choose a mirror line and predict where P′ will land before revealing it.'}</p>
    <label for="rc-mirror">${z?'反射軸':'Mirror line'}</label> <select id="rc-mirror">${coordinateMirrors.map(v=>`<option value="${v}" ${v===k?'selected':''}>x = ${v}</option>`).join('')}</select>
    <div id="rc-mirror-prompt">${diagram(coordinateMirrorExample(k),lang)}</div>
    <details><summary>${z?'查看反射後的點':'Reveal the reflected point'}</summary><div id="rc-mirror-result" aria-live="polite">${coordinateMirrorResult(k,lang)}</div></details></section>`;
}

function coordinateLessonView(lesson,lang,mirror=-1) {
  const z=lang==='zh', next=coordinateLessons[coordinateLessons.indexOf(lesson)+1];
  const examples=coordinateLessonExamples(lesson).map(q=>`<article class="lesson-model"><h3>${escape(q.prompt[lang])}</h3>
    ${diagram(q,lang)}<details><summary>${z?'查看解法':'Show the worked solution'}</summary><p>${escape(q.solution[lang])}</p>${q.diagram.kind==='length' || q.model.shape==='rectangle' ? '' : diagram(q,lang,true)}</details></article>`).join('');
  return `<a class="back-link" href="#coordinates">${z?'直角坐標':'Rectangular coordinates'}</a>
    <div class="page-heading"><h1>${escape(lesson.title[lang])}</h1><p class="lede">${escape(lesson.intro[lang])}</p></div>
    <nav class="lesson-roadmap" aria-label="${z?'直角坐標課節':'Coordinate lessons'}">${coordinateLessons.map(l=>`<a href="#lesson/${l.id}" ${l===lesson?'aria-current="step"':''}>${escape(l.title[lang])}</a>`).join('')}</nav>
    <section class="panel"><h2>${z?'先想一想':'Think first'}</h2><p>${escape(lesson.think[lang])}</p>
    <details><summary>${z?'比較你的想法':'Compare your idea'}</summary><p>${escape(lesson.reveal[lang])}</p></details></section>
    <section class="panel"><h2>${z?'跟着方格思考':'Reason with the grid'}</h2><ol class="step-list">${lesson.steps.map(step=>`<li>${escape(step[lang])}</li>`).join('')}</ol></section>
    ${lesson.id==='RC-L5'?coordinateMirrorExplorer(mirror,lang):''}
    <section class="panel"><h2>${z?'試做例題':'Try a worked example'}</h2>${examples}</section>
    <section class="panel">${topicLessonActions('coordinates',lang,lesson)}${next?`<a href="#lesson/${next.id}">${z?'下一課':'Next lesson'} · ${escape(next.title[lang])}</a>`:`<a href="#coordinates">${z?'返回直角坐標課題':'Return to Rectangular coordinates'}</a>`}</section>`;
}

// src/app/topic-views.mjs


function topicLessonHub(topic,lang,studied){
  const z=lang==='zh';
  const core=topic.lessons.filter(l=>l.classification!=='enrichment');
  const optional=topic.lessons.filter(l=>l.classification==='enrichment');
  const cards=(heading,lessons)=>`<section class="section"><h2>${heading}</h2><div class="lesson-grid">${lessons.map(l=>
    `<a class="panel lesson-card" href="#lesson/${l.id}"><h3>${escape(l.title[lang])}</h3><p>${escape(l.intro[lang])}</p><span class="text-link">${(studied.includes('lesson:'+l.id+':v1')||studied.includes('lesson:'+l.id+':v'+(l.studyVersion || 1)))?(z?'重溫課節':'Revisit lesson'):(z?'開啟課節':'Open lesson')} →</span></a>`).join('')}</div></section>`;
  return `<a class="back-link" href="#year/S1">${z?'中一學習路線':'S1 learning route'}</a>
    <div class="page-heading"><h1>${escape(topic.title[lang])}</h1><p class="lede">${escape(topic.intro[lang])}</p></div>
    ${cards(optional.length?(z?'中一基礎課節':'S1 Foundation lessons'):(z?'中一課節':'S1 lessons'),core)}
    <section class="panel"><h2>${optional.length?(z?'基礎綜合練習':'Practise the Foundation lessons'):(z?'綜合練習':'Practise across the topic')}</h2>${topicLessonActions(topic.route,lang)}</section>
    ${optional.length?cards(z?'選修增潤':'Optional enrichment',optional):''}
    <a href="#topic/js-${topic.unit}">${z?`查看第 ${topic.unit} 單元的課程重點`:`View the Unit ${topic.unit} curriculum objectives`}</a>`;
}

function topicWorkedExample(q,lang,worked){
  const options=q.options?`<ul>${q.options.map(o=>`<li>${escape(optionLabel(o,lang))}</li>`).join('')}</ul>`:'';
  return `<article class="lesson-model"><h3>${escape(q.prompt[lang])}</h3>${diagram(q,lang)}${options}
    <details><summary>${lang==='zh'?'查看解法':'Show the worked solution'}</summary><p>${escape(q.solution[lang])}</p>${worked(q,lang)}</details></article>`;
}

function topicLessonView(topic,lesson,lang,activity){
  const z=lang==='zh',next=topic.lessons[topic.lessons.indexOf(lesson)+1];
  const title=l=>escape(l.title[lang])+(l.classification==='enrichment'?(z?'（選修增潤）':' (optional enrichment)'):'');
  return `<a class="back-link" href="#${topic.route}">${escape(topic.title[lang])}</a>
    <div class="page-heading"><h1>${title(lesson)}</h1><p class="lede">${escape(lesson.intro[lang])}</p></div>
    <nav class="lesson-roadmap" aria-label="${escape(topic.title[lang])}">${topic.lessons.map(l=>`<a href="#lesson/${l.id}" ${l===lesson?'aria-current="step"':''}>${title(l)}</a>`).join('')}</nav>
    <section class="panel"><h2>${z?'先想一想':'Think first'}</h2><p>${escape(lesson.think[lang])}</p>
    <details><summary>${z?'比較你的想法':'Compare your idea'}</summary><p>${escape(lesson.reveal[lang])}</p></details></section>
    <section class="panel"><h2>${escape(topic.stepsTitle[lang])}</h2><ol class="step-list">${lesson.steps.map(s=>`<li>${escape(s[lang])}</li>`).join('')}</ol></section>
    ${activity}
    <section class="panel"><h2>${z?'試做例題':'Try a worked example'}</h2>${topic.examples(lesson).map(q=>topicWorkedExample(q,lang,topic.worked)).join('')}</section>
    <section class="panel">${topicLessonActions(topic.route,lang,lesson)}${next?`<a href="#lesson/${next.id}">${z?'下一課':'Next lesson'} · ${title(next)}</a>`:`<a href="#${topic.route}">${z?'返回'+topic.title.zh+'課題':'Return to '+topic.title.en}</a>`}</section>`;
}

// src/app/organisation-views.mjs




const organisationTopic={
  route:'organisation',unit:28,title:organisationUnitTitle,
  intro:dataText('How long was the canteen wait? How many books did pupils borrow? Turn everyday records into frequency tables and choose classes that answer your question.','飯堂輪候了多久？同學借了多少本書？把生活中的記錄整理成頻數分佈表，選擇適合問題的組別。'),
  stepsTitle:dataText('Work with the records','逐步整理數據'),lessons:organisationLessons,examples:organisationLessonExamples,worked:organisationSolution
};

function organisationHub(lang,studied=[]){
  return topicLessonHub(organisationTopic,lang,studied)+`<p><a href="#presentation">${lang==='zh'?'下一個中一課題：數據的表達':'Next S1 topic · Presentation of data'} →</a></p>`;
}

function organisationLessonView(lesson,lang,width=3){
  return topicLessonView(organisationTopic,lesson,lang,lesson.id==='OD-L4'?groupingExplorer(lang,width):'');
}

// src/app/central-views.mjs




const centralTopic={
  route:'central-tendency',unit:30,title:centralUnitTitle,
  intro:dataText('Five pupils wait for lunch. Which number gives the middle wait when the five waiting times are put in order? Which measures the average wait per pupil? Choose a measure that answers the question.','五名學生輪候午膳。把五人的輪候時間依次排列，哪個數值居中？哪個數值反映每人的平均輪候時間？按問題選擇合適的度量。'),
  stepsTitle:dataText('Work through the data','用數據逐步推算'),lessons:centralLessons,examples:centralLessonExamples,worked:centralWorked
};

function centralHub(lang,studied=[]){
  return topicLessonHub(centralTopic,lang,studied);
}

function centralLessonView(lesson,lang,lastWait=7,candidate=5){
  const activity=lesson.id==='CT-L2'?ctCandidateExplorer(lang,candidate):lesson.id==='CT-L4'?centralExplorer(lang,lastWait):'';
  return topicLessonView(centralTopic,lesson,lang,activity);
}

// src/app/measurement-views.mjs




const measurementTopic={
  route:'measurement',unit:15,title:dataText('Errors in measurement','量度的誤差'),
  intro:dataText('A ruler reads 30 cm. How long could the object really be? Read the scale, find the limits and decide whether the measurement is precise enough for your purpose.','一把尺量得 30 厘米。物件實際可以有多長？讀取刻度、找出界限，並按用途判斷量度是否夠準確。'),
  stepsTitle:dataText('Read the scale and reason from it','從刻度推算'),lessons:measurementLessons,examples:measurementExamples,worked:measurementWorked
};

function measurementHub(lang,studied=[]){
  return topicLessonHub(measurementTopic,lang,studied);
}

function measurementLessonView(lesson,lang,settings={step:1000,count:1}){
  return topicLessonView(measurementTopic,lesson,lang,measurementExplorer(lesson.id,lang,settings));
}

// src/app/presentation-views.mjs




const presentationTopic={
  route:'presentation',unit:29,title:presentationUnitTitle,
  intro:dataText('Draw a distribution, read two scales on a weather chart and decide whether a headline matches the numbers. Bring paper and a pencil for the drawing tasks.','繪畫數據分佈圖、讀取氣象圖上的兩組刻度，再用數值查證標題。繪圖活動請準備紙和鉛筆。'),
  stepsTitle:dataText('Work with the chart','逐步解讀與繪圖'),lessons:presentationLessons,examples:presentationExamples,worked:presentationWorked
};
function presentationHub(lang,studied=[]){
  return topicLessonHub(presentationTopic,lang,studied);
}
function presentationLessonView(lesson,lang,settings={votes:'bar',baseline:'0',weather:'rain'}){
  const activity=lesson.id==='PD-L3'?'weather':lesson.id==='PD-L4'?'votes':lesson.id==='PD-L5'?'baseline':null;
  return topicLessonView(presentationTopic,lesson,lang,activity?pdExplorer(activity,settings[activity],lang):'');
}

// src/app/inquiry-views.mjs




const inquiryTopic={
  route:'inquiry',unit:32,title:dataText('Inquiry and investigation','探索與研究'),
  intro:dataText('At a school fair, how should you arrange tables, fence a garden or compare queues? These S1 activities connect algebra, geometry and data within the shared S1–S3 unit. Keep your conjectures and evidence for a teacher to review.','校園同樂日應如何排桌、為花圃設圍欄或比較人龍？這些中一活動把代數、幾何和數據連繫起來，屬於中一至中三共用的探索與研究單元。請記下猜想和證據，交由教師評閱。'),
  stepsTitle:dataText('Plan and carry out your investigation','規劃及進行研究'),lessons:inquiryLessons,examples:inquiryExamples,worked:inquiryWorked
};
function inquiryHub(lang,studied=[]){
  return topicLessonHub(inquiryTopic,lang,studied);
}
function inquiryLessonView(lesson,lang,value){
  return topicLessonView(inquiryTopic,lesson,lang,inquiryExplorer(lesson,value??(lesson.id==='IQ-L3'?6:1),lang));
}
function linkedInquiryActivity(route,lang){
  const lesson=inquiryLessons.find(l=>l.connection===route);
  if(!lesson)return '';
  return `<section class="panel"><h2>${lang==='zh'?'把概念用於探究':'Use this idea in an investigation'}</h2><a href="#lesson/${lesson.id}">${lesson.title[lang]}</a></section>`;
}

// src/papers/paper.mjs

function canonical(v){if(Array.isArray(v))return '['+v.map(canonical).join(',')+']';if(v&&typeof v==='object')return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';return JSON.stringify(v);}
function questionSnapshotMatches(q){
 const expected=generate(q.id,q.seed,q.version);
 if(canonical(expected)===canonical(q))return true;
 // Pre-fix standalone builds consumed the doubled dollar sign in the EQ05/06
 // prompt templates. Accept exactly that historical text variant, preserving
 // all model, answer, contract, diagram and other snapshot fields unchanged.
 if(q.version!==1||!['EQ05','EQ06'].includes(q.id))return false;
 const legacy=structuredClone(expected);
 for(const lang of ['en','zh'])legacy.prompt[lang]=legacy.prompt[lang].replace(/\$(?=\d)/g,'');
 return canonical(legacy)===canonical(q);
}
async function identity(spec){const bytes=new TextEncoder().encode(canonical(spec));const hash=await crypto.subtle.digest('SHA-256',bytes);return [...new Uint8Array(hash)].map(b=>b.toString(16).padStart(2,'0')).join('');}
// A digest and its displayed/exported paper must come from the same immutable snapshot.
async function preparePaper(spec,compute=identity){const snapshot=structuredClone(spec);return {spec:snapshot,fingerprint:await compute(snapshot)};}
function previewCoordinator(compute=identity){let revision=0;return async spec=>{const ticket=++revision,result=await preparePaper(spec,compute);return ticket===revision?result:null;};}
function localizedPaperTitle(paper,lang,prefix,titles){
 if(!paper.items.every(item=>item.question.id.startsWith(prefix)))return paper.title;
 return titles.find(title=>title[paper.lang]===paper.title)?.[lang]??paper.title;
}
function createPaper(ids,seed,count=6,lang='en'){
 return {kind:'secondary-mathquiz-paper',schema:1,generatorVersion:FIXTURE_VERSION,title:'Secondary MathQuiz',seed,lang,layout:{format:'A4',perPage:3},items:makeItems(ids,seed,count).map(question=>({question,marks:question.marks,lines:question.lines}))};
}
function validatePaper(p){
 if(!p||p.kind!=='secondary-mathquiz-paper'||p.schema!==1||![1,FIXTURE_VERSION].includes(p.generatorVersion))throw new Error('This paper needs the original supported prototype version.');
 if(Object.keys(p).some(k=>!['kind','schema','generatorVersion','title','seed','lang','layout','items'].includes(k)))throw new Error('Unknown paper fields are not accepted.');
 if(typeof p.title!=='string'||p.title.length>100||typeof p.seed!=='string'||p.seed.length>60||!['en','zh'].includes(p.lang)||p.layout?.format!=='A4'||p.layout.perPage!==3||!Array.isArray(p.items)||!p.items.length||p.items.length>maxQuestionCount)throw new Error('Invalid paper specification.');
 if(Object.keys(p.layout).some(k=>!['format','perPage'].includes(k)))throw new Error('Unknown layout fields are not accepted.');
 for(const item of p.items){if(Object.keys(item).some(k=>!['question','marks','lines'].includes(k)))throw new Error('Unknown question fields are not accepted.');if(!Number.isInteger(item.marks)||item.marks<1||item.marks>20||!Number.isInteger(item.lines)||item.lines<1||item.lines>6)throw new Error('Marks/working space are out of range.');const q=item.question;if(!questionSnapshotMatches(q))throw new Error('The question snapshot does not match its version.');}
 return p;
}

// src/papers/render.mjs



const paperCSS=`.eq-rectangle{margin:.6rem 0;max-width:30rem}.eq-rectangle svg,.paper-question .eq-rectangle svg{width:100%;max-width:350px;height:auto;display:block;margin:0}.eq-rectangle text{font:15px 'Segoe UI','Microsoft JhengHei',sans-serif;fill:currentColor}.eq-rectangle figcaption{font-size:.9em}
.paper-reading-choices{margin:.5em 0 .75em;padding-inline-start:1.75em}.paper-reading-choices li{padding-inline-start:.2em;margin:.15em 0}
.rp-plan{display:block;width:100%;max-width:27rem;height:auto;margin:.4rem 0}:is(.pc-worktable,.rp-worktable){border-collapse:collapse;width:100%;max-width:30rem;margin:.75rem 0;font-variant-numeric:tabular-nums}:is(.pc-worktable,.rp-worktable) caption{text-align:left;font-weight:650;padding-bottom:.3em}:is(.pc-worktable,.rp-worktable) th,:is(.pc-worktable,.rp-worktable) td{padding:.35em .45em;text-align:left;border-bottom:1px solid #aebfbd}:is(.pc-worktable,.rp-worktable) thead{border-bottom:2px solid #45635f}:is(.pc-worktable,.rp-worktable) td:last-child,:is(.pc-worktable,.rp-worktable) th:last-child{text-align:right}.paper-question :is(.pc-worktable,.rp-worktable){font-size:13px}
.ap-receipt{margin:12px 0;width:100%;max-width:30rem;border-collapse:collapse;font-variant-numeric:tabular-nums}.ap-receipt caption{text-align:left;font-weight:650;margin-bottom:.35em}.ap-receipt th,.ap-receipt td{padding:.25em .4em;text-align:right;border-bottom:1px solid #bac8c7}.ap-receipt th:first-child{text-align:left}.ap-receipt tfoot{border-top:2px solid #40545d}.paper-question .ap-receipt{font-size:13px}
.bc-ladder{border-collapse:collapse;margin:12px 0;max-width:100%;width:26rem;table-layout:fixed;font-variant-numeric:tabular-nums}.bc-ladder caption{text-align:left;font-weight:650;padding-bottom:.35em}.bc-ladder th,.bc-ladder td{padding:5px 4px;text-align:center;overflow-wrap:anywhere}.bc-ladder thead{border-bottom:1px solid #40545d}.bc-ladder tbody th{border-right:2px solid #40545d}.bc-ladder tbody tr+tr{border-top:1px solid #aebfc1}.paper-question .bc-ladder{font-size:13px;width:24rem}.paper-question .bc-ladder th,.paper-question .bc-ladder td{padding:3px 4px}
.iq-grids{display:flex;align-items:flex-start;flex-wrap:wrap;gap:12px 22px;margin:8px 0}.iq-grid{max-width:100%;margin:4px 0}.iq-grid svg,.paper-question .iq-grid svg{display:block;max-width:100%;height:auto;margin:0}.iq-grid figcaption{font-size:.86em}.iq-table{width:100%;table-layout:auto}.iq-table th,.iq-table td{overflow-wrap:anywhere}.iq-material>p{margin:8px 0}.iq-explorer select{margin:.4rem 0;max-width:100%}.iq-explorer #iq-result{margin:.6rem 0 1rem}.paper-question .iq-material{font-size:13px}.paper-question .iq-table{max-width:30rem}
.pd-material,.pd-figure{margin:12px 0}.pd-figure figcaption,.pd-stems caption{font-weight:650;text-align:left}.pd-figure .pd-plot{display:block;width:100%;max-width:420px;height:auto;margin:4px auto}.pd-figure .pd-plot text{font:14px 'Segoe UI','Microsoft JhengHei',sans-serif;fill:#243e4a;stroke:none}.pd-note{margin:3px 0;font-size:.92em}.pd-alternative{margin:6px 0}.pd-alternative summary{cursor:pointer;color:#295d58}.pd-alternative .pd-table{margin-top:6px}.pd-stems{border-collapse:collapse;min-width:min(240px,100%);margin:6px 0;font-variant-numeric:tabular-nums}.pd-stems td,.pd-stems th{padding:3px 10px;text-align:left;height:1.65em}.pd-stems tr>*:first-child{border-right:2px solid #355665;text-align:right}.pd-stems thead{border-bottom:1px solid #8da5a8}.pd-stems tbody th{font-weight:500}.pd-explorer select{display:block;margin:6px 0 10px}.paper-question .pd-material{font-size:13px;line-height:1.35}.paper-question .pd-figure .pd-plot{max-width:335px;height:auto}.paper-question .pd-figure .pd-plot[data-chart="blank"]{max-width:420px}.paper-question .pd-alternative{display:none}.paper-question .pd-table td,.paper-question .pd-table th{padding:3px 8px}.paper-question .pd-figure{break-inside:avoid}
.me-material,.me-ruler,.me-rectangle,.me-stack{margin:10px 0}.me-material figure{break-inside:avoid}.me-material figcaption,.me-ruler figcaption{font-weight:600}.me-ruler svg,.me-rectangle svg,.me-stack svg{display:block;width:100%;max-width:320px;height:auto;margin:4px auto}.me-ruler svg path,.me-rectangle svg path,.me-stack svg path{stroke:#334d56;stroke-width:1.6;fill:none}.me-ruler svg text,.me-rectangle svg text,.me-stack svg text{fill:#193c46;font:14px 'Segoe UI','Microsoft JhengHei',sans-serif}.me-ruler svg .me-pointer,.me-ruler svg .me-filled{fill:#12675e;stroke:#12675e}.me-ruler svg .me-interval{stroke:#12675e;stroke-width:3}.me-ruler svg .me-open{fill:white;stroke:#12675e;stroke-width:2}.me-rectangle svg rect,.me-stack svg rect{fill:#e7f4ee;stroke:#335b55;stroke-width:1.6}.me-stack svg .me-layers{stroke:#78a399;stroke-width:0.7}.me-limits,.me-rectangle p{margin:3px 0}.me-material svg .me-side-label,.me-explorer svg .me-side-label{text-anchor:start}.me-explorer label{display:block;margin-bottom:5px}.me-table{width:100%;max-width:420px}.me-table td,.me-table th{overflow-wrap:anywhere}
.ct-records .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.ct-material,.ct-records{margin:10px 0}.ct-records figcaption{font-weight:600;margin-bottom:4px}.ct-middle,.ct-missing{background:#e4f1ee;color:#134c45}.ct-table small{font-weight:500}.ct-compare td,.ct-compare th{font-variant-numeric:tabular-nums}.ct-explorer select{display:block;margin:8px 0 14px}.paper-question .ct-material{font-size:13px;line-height:1.35}.paper-question .ct-table td,.paper-question .ct-table th{padding:4px 8px}
.od-material{margin:12px 0}.od-raw p,.od-quantity{margin:0 0 6px}.od-values{display:flex;flex-wrap:wrap;gap:4px;list-style:none;padding:0;margin:6px 0 14px}.od-values li{border:1px solid #c9d8d6;border-radius:4px;padding:2px 7px;font-variant-numeric:tabular-nums}.od-table{border-collapse:collapse;width:100%;max-width:30rem;margin:0 0 12px;font-variant-numeric:tabular-nums}.od-table caption{text-align:left;font-weight:700;padding:4px 0}.od-table th,.od-table td{text-align:left;border:1px solid #b5c6c6;padding:5px 9px}.od-table thead,.od-table tfoot{background:#edf4f2}.od-table tbody th{font-weight:500}.od-table td{text-align:center}.od-table-pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,205px),1fr));align-items:start;gap:12px}.od-proposal ol{margin:4px 0 10px;padding-left:1.6em}.od-blank{color:#627677}.paper-question .od-material{font-size:13px;line-height:1.35}.paper-question .od-table th,.paper-question .od-table td{padding:4px 8px}.paper-question .od-values li{padding:2px 5px}.paper-question .od-table-pair{grid-template-columns:1fr 1fr}
.coordinate-figure{margin:12px 0}.coordinate-figure svg{display:block;width:100%;height:auto;max-width:320px;margin:0 auto}.coordinate-figure figcaption{font-size:0.88rem;line-height:1.45;margin-top:6px}.paper-question .coordinate-figure svg{width:278px;max-width:100%;height:263px}.paper-question .coordinate-figure figcaption{font-size:12px}
.polygon-figure{margin:10px 0} .polygon-figure svg,.paper-question .polygon-figure svg{display:block;width:100%;max-width:310px;height:138px;margin:0 auto}.polygon-figure figcaption{font-size:12px;line-height:1.4}.polygon-drawing-space{box-sizing:border-box;height:72mm;padding:7px;border:1px solid #aab8bb;margin:10px 0;font-size:12px}
.inequality-sketch-space{height:100px;border:1px solid #bdceca;padding:7px;font-size:11px;margin:8px 0}.inequality-solution{margin:8px 0}.inequality-solution figcaption{font-size:11px}.inequality-option{display:block;width:100%;max-width:440px}.paper-question .inequality-line{width:100%;height:65px;margin:0}.inequality-line text{font-size:16px}.inequality-graph-description{display:block;font-size:11px;line-height:1.3}.paper-graph-option{margin:8px 0}.paper-graph-option>strong{float:left;margin-right:6px}.paper-graph-option>.inequality-option{margin-left:20px;width:calc(100% - 20px)}.construction-figure{margin:8px 0}.construction-figure svg{width:100%;height:120px!important}.construction-figure[data-phase="worked"] svg{height:150px!important}.construction-figure figcaption{font-size:11px;line-height:1.4}.construction-line{stroke:#176d65;stroke-width:2;fill:none}.construction-space{height:150px;border:1px solid #bdceca;margin:10px 0;padding:7px;font-size:11px}.rational-figure{margin:8px 0}.rational-figure svg{width:100%;height:115px!important}.rational-figure figcaption{font-size:11px;line-height:1.4}.basic-figure{margin:12px 0}.basic-cards{display:flex;flex-wrap:wrap;gap:8px}.basic-cards>span{border:1px solid #bdceca;border-radius:8px;padding:10px 14px;font-size:18px;max-width:100%;overflow-wrap:anywhere}.basic-figure figcaption{font-size:12px;margin-top:6px}.basic-lesson-tree svg{display:block;width:100%;max-height:210px}
body{font:15px/1.5 'Segoe UI','Microsoft JhengHei',sans-serif;color:#172b3d;background:#edf1f3;margin:0}*{box-sizing:border-box}.paper-page{background:#fff;width:210mm;min-height:297mm;padding:14mm 16mm 16mm;margin:18px auto;position:relative;page-break-after:always;break-after:page}.paper-page:last-child{page-break-after:auto;break-after:auto}.paper-header{border-bottom:2px solid #18374b;padding-bottom:8px;margin-bottom:15px}.paper-header h1{font-size:23px;margin:0 0 5px}.paper-header p{margin:4px 0;font-size:12px}.paper-meta{display:flex;justify-content:space-between;gap:20px}.paper-question{break-inside:avoid;page-break-inside:avoid;margin:18px 0 28px}.paper-question header{display:flex;justify-content:space-between;gap:15px}.paper-question h2{font-size:15px;font-weight:500;margin:0 0 10px}.paper-question math{font-size:23px;display:block;margin:10px 0}.paper-question svg{display:block;max-width:100%;height:80px;margin:5px auto}.ink{stroke:#173349;stroke-width:2;fill:none}svg text{font:15px 'Segoe UI',sans-serif;text-anchor:middle;fill:#173349}.paper-work{border-bottom:1px solid #c3cbd0;height:24px}.paper-answer{margin-top:8px}.paper-footer{position:absolute;bottom:8mm;left:16mm;right:16mm;font-size:11px;display:flex;justify-content:space-between}.solution{font-size:14px;padding:7px 12px;border-left:3px solid #176d65}.signed-line-figure{margin:8px 0}.signed-line-figure svg{height:130px!important;max-width:100%;width:100%}.signed-line-figure figcaption{font-size:11px;line-height:1.4;color:#334b5a}.signed-numberline text{font-size:18px;stroke:none}.expression-figure{margin:8px 0}.expression-figure svg{height:120px!important;width:100%;max-width:100%}.expression-figure figcaption{font-size:11px;line-height:1.4}.expression-table-wrap{margin:10px 0}.expression-table{border-collapse:collapse;width:100%;max-width:420px;font-size:13px}.expression-table caption{text-align:left;margin-bottom:5px}.expression-table th,.expression-table td{padding:6px 12px;border:1px solid #bdceca;text-align:center}.machine-flow{display:grid;grid-template-columns:1fr auto 2fr auto 1fr;align-items:center;gap:8px;margin:10px 0;font-size:12px}.machine-flow>div{border:1px solid #bdceca;border-radius:5px;padding:8px;text-align:center;min-width:0}.machine-flow small{display:block;margin-bottom:4px}.machine-flow strong{font-size:17px}.print-action{margin:20px;text-align:center}button{font:inherit;padding:10px 18px}.sample-label{font-weight:600;letter-spacing:.05em;text-transform:uppercase}.equation-panels{display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:12px}.equation-panels section{padding:8px;border:1px solid #bdceca;min-width:0}.equation-panels h3{font-size:12px}.equation-panels math{font-size:18px}.equation-steps{font-size:13px;padding-left:20px}.angle-figure{margin:1rem 0}.angle-figure svg{display:block;width:100%;max-height:360px}.angle-figure figcaption{font-size:.875rem;line-height:1.5;color:#526a77}.angle-geometry text{font:21px 'Segoe UI','Microsoft JhengHei',sans-serif;text-anchor:middle;fill:#173349}.geometry-line{stroke:#173349;stroke-width:2.4;fill:none}.geometry-arc{stroke:#176d65;stroke-width:1.8;fill:none}.geometry-parallel{stroke:#173349;stroke-width:2.2;fill:none}.angle-figure svg{height:200px!important;max-height:none;width:100%}.angle-figure figcaption{font-size:11px} @media print{@page{size:A4;margin:0}body{background:#fff}.paper-page{margin:0;width:210mm;height:297mm;min-height:0;box-shadow:none}.print-action{display:none}a{color:inherit;text-decoration:none}}`;
function paginate(spec,key=false){
 const pages=[];let current=[],height=0,start=0;
 for(let i=0;i<spec.items.length;i++){
  const item=spec.items[i],q=item.question;
  // Conservative block budget, with the original question kept together.
  const promptLines=Math.max(1,Math.ceil(q.prompt[spec.lang].length/(spec.lang==='zh'?36:80)));
  const solutionLines=Math.max(1,Math.ceil(q.solution[spec.lang].length/(spec.lang==='zh'?32:65)));
  const expressionTask=(q.id.startsWith('PD')||q.id.startsWith('ME')||q.id.startsWith('CT')||q.id.startsWith('OD')||q.id.startsWith('PG')||q.id.startsWith('IX')||q.id.startsWith('LI')||q.id.startsWith('RI')||q.id.startsWith('BC')||q.id.startsWith('EX')||q.id.startsWith('EQ')||q.id.startsWith('GE')),optionLines=q.options?q.options.reduce((n,o)=>n+Math.max(1,Math.ceil(optionLabel(o,spec.lang).length/(spec.lang==='zh'?28:60))),0):0;
  const placement=q.diagram?.type==='signed-placement';
  const graphCost=q.options?.some(o=>o.diagram)?q.options.length*110:0;
  const solving=q.contract.type==='linear-inequality';
  const polygonDrawing = q.id.startsWith('PG') && q.contract.type === 'manual';
  const type=q.diagram?.type;
  const diagramCost=type==='perimeter-length'?200:type==='signed-placement'?155:type==='ratio-plan-key'?245:type==='ratio-link'?170:type==='percentage-periods'?235:type==='percentage-offers'?170:type==='estimation-receipt'?220:type==='short-division'?(key?345:260):type==='inquiry'?(key?550:450):type==='presentation'?(key?520:365):type==='measurement'?(key?290:200):type==='central-data'?(q.model.kind!=='raw'||(key&&q.id==='CT05')?270:150):
    type==='organisation-data'?310:type==='coordinate-grid'?335:type==='angle-geometry'?280:type==='signed-line'?185:
    q.diagram?(expressionTask?165:90):0;
  const cost=(polygonDrawing && !key ? 310 : 0)+(q.id==='LI07'||q.id==='LI08'?200:0)+(solving?key?155:120:0)+graphCost+promptLines*23+50+diagramCost+(!placement&&q.options?expressionTask?optionLines*23:28:0)+(key?Math.max(115,solutionLines*23+100):item.lines*24+28)+28;
  if(current.length&&(current.length>=spec.layout.perPage||height+cost>810)){pages.push({items:current,start});current=[];height=0;start=i;}
  current.push(item);height+=cost;
 }
 if(current.length)pages.push({items:current,start});return pages;
}
function renderPaper(spec,fingerprint,key=false){
 const explainChoices=spec.items.some(({question})=>question.options&&question.manualReason);
 const zh=spec.lang==='zh',pages=paginate(spec,key),pilot=spec.items.some(i=>i.question.resourceState==='author-draft');
 return pages.map(({items,start},pi)=>`<section class="paper-page"><header class="paper-header"><p class="sample-label">${zh?'原型示例練習':'Prototype sample paper'}${key?zh?' · 答案及評閱指引':' · Solutions & review guide':''}</p><h1>${escape(spec.title)}</h1><div class="paper-meta"><span>${zh?'姓名：________________　班別：________':'Name: ____________________  Class: ________'}</span><span>${zh?'總分':'Total marks'}: ${spec.items.reduce((s,x)=>s+x.marks,0)}</span></div><p>${explainChoices?(zh?'課堂練習。請列出所需步驟。選擇題若要求說明，也須寫出理由。':'Classroom practice. Show your working. When a question asks for a reason, explain your choice.'):(zh?'非官方考試試卷。除選擇題外，請列出必要步驟。':'Not an official examination paper. Show necessary working except for selection questions.')}</p></header>${items.map((item,j)=>{const q=item.question;return `<article class="paper-question"><header><h2>${start+j+1}. ${escape(q.prompt[spec.lang])}</h2><span>(${item.marks})</span></header>${math(q.math,q.id,spec.lang)}${diagram(q.id==='RI09'&&key?{...q,diagram:{...q.diagram,phase:'worked'}}:q,spec.lang,key)}${q.options?.some(o=>o.diagram)?`<div class="paper-options">${q.options.map((o,oi)=>`<div class="paper-graph-option"><strong>${String.fromCharCode(65+oi)}.</strong>${optionContent(o,spec.lang)}</div>`).join('')}</div>`:q.options&&(q.id.startsWith('EX')||q.id.startsWith('EQ')||q.id.startsWith('GE')||q.id.startsWith('PG')||q.id.startsWith('OD')||q.id.startsWith('PD')||q.id.startsWith('CT'))?`<ol type="A" class="paper-reading-choices">${q.options.map(o=>`<li>${optionContent(o,spec.lang)}</li>`).join('')}</ol>`:q.options&&q.diagram?.type!=='signed-placement'?`<p>${q.options.map((o,oi)=>`${String.fromCharCode(65+oi)}. ${optionContent(o,spec.lang)}`).join('　　')}</p>`:''}${key?`<div class="solution">${escape(q.solution[spec.lang])}${inequalitySolutionDiagram(q,spec.lang)}${q.options?`<p>${zh?'正確選項':'Correct option'}: ${String.fromCharCode(65+q.options.findIndex(o=>o.id===q.answer))}</p>`:''}<p>${zh?'本機示例評分':'Local sample marking'}: ${escape(markingGuide(item,spec.lang))}</p></div>`:`${q.contract.type==='linear-inequality'?`<div class="inequality-sketch-space">${zh?'數線繪圖區（人手評閱）':'Number-line drawing space (manual review)'}</div>`:''}${q.id.startsWith('PG')&&q.contract.type==='manual'?`<div class="polygon-drawing-space">${zh?'繪圖區':'Drawing space'}</div>`:''}${q.id==='RI09'?`<div class="construction-space"><span>${zh?'繪圖區：標示各點並保留圓弧。':'Drawing space: label points and retain compass arcs.'}</span></div>`:''}${Array.from({length:item.lines},()=>'<div class="paper-work"></div>').join('')}<p class="paper-answer">${q.contract.type==='frequency-table'?(zh?'總頻數':'Total frequency'):(zh?'答案':'Answer')}: ____________________${q.manualReason?`　${zh?'理由：____________________':'Reason: ____________________'}`:''}</p>`}</article>`;}).join('')}<footer class="paper-footer"><span>${escape(fingerprint.slice(0,12))} · ${key?'KEY':'PAPER'} · ${escape(spec.lang.toUpperCase())}</span><span>${pi+1} / ${pages.length}</span></footer></section>`).join('');
}
function printableDocument(spec,fingerprint,key){return `<!doctype html><html lang="${spec.lang==='zh'?'zh-Hant':'en'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(spec.title)} - ${key?'Solutions':'Paper'}</title><style>${paperCSS}</style><div class="print-action"><button onclick="window.print()">Print / Save as PDF · 列印 / 儲存為 PDF</button></div>${renderPaper(spec,fingerprint,key)}</html>`;}

// src/app/storage.mjs


const PREFIX='secondary-mathquiz:qa:'+(()=>{const run=new URL(location.href).searchParams.get('run');if(!/^[a-zA-Z0-9-]{8,64}$/.test(run||''))throw new Error('Open this copy through the acceptance runner.');return run;})()+':';
function freshProfile(id='learner-1',name='Learner 1'){return {schema:1,id,name,revision:0,sessions:[],paper:null,studied:[]};}
function validRegistry(v){return v?.schema===1&&Array.isArray(v.profiles)&&v.profiles.length>=1&&v.profiles.length<=10&&v.profiles.every(p=>p&&typeof p.id==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,79}$/.test(p.id)&&typeof p.name==='string'&&p.name.trim()&&p.name.length<=40)&&new Set(v.profiles.map(p=>p.id)).size===v.profiles.length&&v.profiles.some(p=>p.id===v.active);}
function repository(storage){
 let volatile=false;
 const parse=(key)=>{try{const v=storage.getItem(key);return v?JSON.parse(v):null;}catch{volatile=true;return null;}};
 return {
  get volatile(){return volatile;},
  registry(){const v=parse(PREFIX+'profiles');if(v&&!validRegistry(v))volatile=true;return validRegistry(v)?v:{schema:1,active:'learner-1',profiles:[{id:'learner-1',name:'Learner 1'}]};},
  saveRegistry(value){
   try{
    if(!validRegistry(value))throw new Error('Invalid learner registry.');
    const raw=storage.getItem(PREFIX+'profiles'),remote=raw?JSON.parse(raw):null;
    if(remote&&!validRegistry(remote))throw new Error('The saved registry needs a supported version.');
    // Profiles can be added or selected here, never deleted: merge the latest known identities.
    const profiles=[...new Map([...(remote?.profiles||[]),...value.profiles].map(p=>[p.id,p])).values()],next={schema:1,active:value.active,profiles};
    if(!validRegistry(next))throw new Error('Use up to 10 learner profiles.');
    storage.setItem(PREFIX+'profiles',JSON.stringify(next));value.profiles=profiles;return true;
   }catch{volatile=true;return false;}
  },
  load(id,name){const v=parse(PREFIX+id);if(!v)return freshProfile(id,name);if(v.schema!==1||v.id!==id||typeof v.name!=='string'||!Number.isInteger(v.revision)||!Array.isArray(v.sessions)||v.sessions.length>100||!Array.isArray(v.studied))throw new Error('This saved profile needs a supported version. It has not been overwritten.');v.sessions.forEach(validateSession);if(v.paper)validatePaper(v.paper);return v;},
  save(profile){
   try{
    const key=PREFIX+profile.id,raw=storage.getItem(key),remote=raw?JSON.parse(raw):null;
    if(remote&&remote.revision!==profile.revision)return {ok:false,reason:'conflict'};
    const next={...profile,revision:profile.revision+1};storage.setItem(key,JSON.stringify(next));profile.revision=next.revision;return {ok:true};
   }catch{volatile=true;return {ok:false,reason:'unavailable'};}
  }
 };
}

// src/app/session.mjs




const sessionSeed=s=>typeof s==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9:_-]{0,59}$/.test(s);
function createSession(ids,seed,mode='practice',count=6){
 if(!['practice','check','learn'].includes(mode))throw new Error('Invalid session mode.');
 if(!sessionSeed(seed))throw new Error('Invalid session seed.');
 const session={schema:1,id:'session-'+seed,mode,seed,index:0,createdAt:new Date().toISOString(),completedAt:null,
  items:makeItems(ids,seed,count),responses:Array.from({length:count},()=>({input:'',reason:'',hint:false,solution:false,priorExposure:false,attempts:[],manualReview:null}))};
 if(mode==='learn')session.workedExample=generate(session.items[0].id,seed+':worked-example');
 return session;
}
function workedExample(session){return session.workedExample||generate(session.items[0].id,session.seed+':worked-example',session.items[0].version);}
function avoidExposedExamples(session,previous=[],extraExposed=[]){
 const signature=q=>q.exposureKey||q.id+':'+q.math,seen=new Set(extraExposed.map(signature));
 for(const old of previous){old.items.forEach((q,i)=>{const r=old.responses[i];if(r.attempts.length||r.hint||r.solution)seen.add(signature(q));});if(old.mode==='learn')seen.add(signature(workedExample(old)));}
 if(session.mode==='learn')seen.add(signature(workedExample(session)));
 for(let i=0;i<session.items.length;i++){
  let q=session.items[i],tries=0;while(seen.has(signature(q))&&tries<40)q=generate(q.id,`${session.seed}:${i}:retry-${++tries}`,q.version);
  session.items[i]=q;session.responses[i].priorExposure=seen.has(signature(q));seen.add(signature(q));
 }
 return session;
}
function setReason(session,index,value){
 const r=session.responses[index],text=String(value);if(text.length>2000)throw new Error('Use at most 2,000 characters for the reason.');
 if(text!==r.reason)r.manualReview=null;r.reason=text;
}
function setAnswerDraft(session,index,value){
 const r=session.responses[index],text=String(value);if(text.length>200)throw Error('Use at most 200 characters for the answer.');
 if(text!==r.input)r.manualReview=null;r.input=text;
}
function selfReviewReason(session,index){
 const q=session.items[index],r=session.responses[index];
 if(!q.manualReason||!r.solution||!r.attempts.length||!r.reason.trim()||r.input!==r.attempts.at(-1).input)throw new Error('Write a reason, record/check the current answer and compare the solution before self-reviewing.');
 r.manualReview='self';
}
function answer(session,index,input,lang='en'){
 const response=session.responses[index],q=session.items[index];
 setAnswerDraft(session,index,input);if(response.manualReview&&response.attempts.at(-1)?.input!==response.input)response.manualReview=null;
 const result=markAnswer(q.contract,input,lang);
 response.input=String(input);
 if(!['empty','invalid','unsupported'].includes(result.status)){
  if(response.attempts.length>=100)response.attempts.splice(1,1); // Keep the original first attempt.
  response.attempts.push({...result,input:String(input),assisted:response.hint||response.solution,at:new Date().toISOString()});
 }
 return result;
}
// Older backups may have counted raised or lowered digits as ordinary digits.
// Recheck the original entry when displaying it and keep the saved attempt intact.
function checkedAttempt(question,attempt,lang='en'){
  if(!attempt||!scriptNotation.test(attempt.input))return attempt;
  return {...attempt,...markAnswer(question.contract,attempt.input,lang)};
}
function evidenceSummary(session){
 const result={correct:0,attempted:0,independentCorrect:0,assisted:0,manualPending:0,selfReviewed:0,automaticTotal:session.items.filter(q=>q.contract.type!=='manual').length,manualSubmitted:0};
 session.responses.forEach((r,i)=>{
   const attempts=r.attempts||[],question=session.items[i],last=checkedAttempt(question,attempts.at(-1));if(last)result.attempted++;
  if(last?.status==='correct')result.correct++;
  if(last?.status==='manual')result.manualSubmitted++;
  if(r.hint||r.solution)result.assisted++;
  // Count only the first submitted, unrevealed answer as independent evidence.
   if(session.mode==='check'&&!r.priorExposure&&checkedAttempt(question,attempts[0])?.status==='correct'&&!attempts[0].assisted)result.independentCorrect++;
  if((session.items[i].manualReason||session.items[i].contract.type==='manual')&&last){if(r.manualReview==='self'&&r.reason.trim()&&r.input===last.input)result.selfReviewed++;else result.manualPending++;}
 });return result;
}
function validateSession(s){
 if(!s||s.schema!==1||!sessionSeed(s.seed)||s.id!=='session-'+s.seed||!['practice','check','learn'].includes(s.mode))throw new Error('Unsupported session.');
 if(!Array.isArray(s.items)||!s.items.length||s.items.length>maxQuestionCount||!Array.isArray(s.responses)||s.responses.length!==s.items.length)throw new Error('Invalid session size.');
 if(!Number.isInteger(s.index)||s.index<0||s.index>=s.items.length)throw new Error('Invalid saved question.');
 if(s.workedExample){const q=s.workedExample;if(s.mode!=='learn'||q.id!==s.items[0].id||q.seed!==s.seed+':worked-example'||!questionSnapshotMatches(q))throw new Error('The worked-example snapshot does not match its declared version.');}
 for(let i=0;i<s.items.length;i++){
  const q=s.items[i],r=s.responses[i];if(!questionSnapshotMatches(q))throw new Error('The question snapshot does not match its declared version.');
  if(!r||typeof r.input!=='string'||r.input.length>200||typeof r.reason!=='string'||r.reason.length>2000||typeof r.hint!=='boolean'||typeof r.solution!=='boolean'||typeof r.priorExposure!=='boolean'||!Array.isArray(r.attempts)||r.attempts.length>100)throw new Error('Invalid response record.');
  if(r.manualReview!==null&&r.manualReview!=='self')throw new Error('Unsupported manual review label.');
  for(const a of r.attempts)if(!['correct','incorrect','wrong-form','manual'].includes(a.status)||typeof a.input!=='string'||a.input.length>200||typeof a.assisted!=='boolean'||typeof a.at!=='string')throw new Error('Invalid attempt.');
 }
 return s;
}
function validateBackup(data){
 if(!data||data.kind!=='secondary-mathquiz-progress'||data.schema!==1||!data.profile)throw new Error('Choose a P1 progress backup (version 1).');
 const p=data.profile;
 if(typeof p.name!=='string'||p.name.length>40||!Array.isArray(p.sessions)||p.sessions.length>100||!Array.isArray(p.studied)||p.studied.length>100||p.studied.some(id=>typeof id!=='string'||id.length>100))throw new Error('Invalid profile backup.');
 p.sessions.forEach(validateSession);
 if(new Set(p.sessions.map(s=>s.id)).size!==p.sessions.length)throw new Error('Duplicate session identity.');
 return p;
}

// src/app/imports.mjs


// A confirmation applies only to the fully validated copy and learner that were reviewed.
function progressImportReview(){
 let pending=null,generation=0;
 function cancel(){pending=null;generation++;}
 function review(data,profileId){
  cancel();
  const candidate=validateBackup(structuredClone(data));
  if(candidate.paper)validatePaper(candidate.paper);
  pending={profileId,profile:candidate};
  return {sessions:candidate.sessions.length};
 }
 return {
  cancel,review,
  async reviewFile(file,profileId){
   cancel();
   const ticket=generation;
   let text;
   try{text=await file.text();}
   catch(error){if(ticket!==generation)return null;throw error;}
   if(ticket!==generation)return null;
   return review(JSON.parse(text),profileId);
  },
  apply(current){
   const reviewed=pending;pending=null;
   if(!reviewed||reviewed.profileId!==current.id)throw new Error('Review this backup for the selected learner before replacing any work.');
   const saved=reviewed.profile;
   return {...current,sessions:structuredClone(saved.sessions),studied:structuredClone(saved.studied),paper:saved.paper?structuredClone(saved.paper):null};
  }
 };
}

// src/app/app.mjs
const esc=escape;


















































































const allRationalLessons=[...rationalLessons,...surdLessons,...constructionLessons];
const lessonTopics=[
 {route:'basic',en:'Basic computation',zh:'基礎計算',lessons:basicLessons},
 {route:'percentages',en:'Percentages',zh:'百分法',lessons:percentageLessons},
 {route:'ratios',en:'Rates and ratios',zh:'率、比及比例',lessons:ratioLessons},
 {route:'rational',en:'Roots and number types',zh:'方根與數的分類',lessons:allRationalLessons},
 {route:'estimation',en:'Estimation',zh:'近似值與估算',lessons:estimationLessons},
 {route:'signed',en:'Directed numbers',zh:'有向數',lessons:signedLessons},
 {route:'indices',en:'Integral indices',zh:'整數指數',lessons:indicesLessons},
 {route:'expressions',en:'Expressions',zh:'代數式',lessons:expressionLessons},
 {route:'equations',en:'Equations',zh:'方程',lessons:equationLessons},
 {route:'inequalities',en:'Inequalities',zh:'不等式',lessons:inequalityLessons},
 {route:'inquiry',en:'Inquiry and investigation',zh:'探索與研究',lessons:inquiryLessons,families:inquiryFamilies},
 {route:'presentation',en:'Presentation of data',zh:'數據的表達',lessons:presentationLessons,families:presentationFamilies},
 {route:'measurement',en:'Errors in measurement',zh:'量度的誤差',lessons:measurementLessons,families:measurementFamilies},
 {route:'central-tendency',en:'Measures of central tendency',zh:'集中趨勢的度量',lessons:centralLessons,families:centralFamilies},
 {route:'organisation',en:'Organisation of data',zh:'數據的組織',lessons:organisationLessons,families:organisationFamilies},
 {route:'coordinates',en:'Rectangular coordinates',zh:'直角坐標',lessons:coordinateLessons,families:coordinateFamilies},
 {route:'polygons',en:'Polygons',zh:'多邊形',lessons:polygonLessons,families:polygonFamilies},
 {route:'angles',en:'Angles and parallel lines',zh:'角與平行線',lessons:angleLessons},
];
const authoredLessons=lessonTopics.flatMap(topic=>topic.lessons);
const authoredFamilies=families.filter(family=>!family.development);
const t=(en,zh)=>lang==='zh'?zh:en;
const L={en:'English',zh:'繁體中文'};
const root=document.querySelector('#app');
let lang=new URL(location.href).searchParams.get('lang')==='zh'?'zh':'en';
let polygonTurn=45;
let coordinateMirror=-1;
let groupingWidth=3;
let centralWait=7,centralCandidate=5;
let basicFirstDivisor=2;
let signedStudyPoint='';
const inquirySettings={'IQ-L1':1,'IQ-L2':1,'IQ-L3':6};
const presentationSettings={votes:'bar',baseline:'0',weather:'rain'};
const measurementSettings={step:1000,count:1};
let storage;try{storage=localStorage;}catch{storage={getItem(){throw Error();},setItem(){throw Error();}};}
const repo=repository(storage);
let registry=repo.registry(),profile,storageIssue='',catalogue=[],units=[],currentFeedback=null,menuOpen=false,paperKey=false;
const preparePreview=previewCoordinator();
const backupReview=progressImportReview();
function clearBackupReview(){
 backupReview.cancel();
 document.querySelector('#import-review').innerHTML='';
}
try{profile=repo.load(registry.active,registry.profiles.find(p=>p.id===registry.active)?.name);}catch{profile=freshProfile(registry.active);storageIssue='version';}
if(repo.volatile)storageIssue='unavailable';
const queryParams=new URL(location.href).searchParams;
let filters={year:/^S[1-6]$/.test(queryParams.get('year'))?queryParams.get('year'):'all',classification:['foundation','non-foundation','enrichment','integrated-statement'].includes(queryParams.get('scope'))?queryParams.get('scope'):'all',q:(queryParams.get('q')||'').slice(0,100)};
function saveFilters(){const url=new URL(location.href);for(const [key,value] of [['year',filters.year],['scope',filters.classification],['q',filters.q]]){if(!value||value==='all')url.searchParams.delete(key);else url.searchParams.set(key,value);}history.replaceState(null,'',url);}
const icon=(name)=>{
 const paths={learn:'M5 4h7c3 0 4 2 4 2s1-2 4-2h7v22h-7c-3 0-4 2-4 2s-1-2-4-2H5ZM16 6v22',practice:'M5 16h22M16 5v22M7 7l18 18M7 25L25 7',revise:'M25 11A11 11 0 1 0 27 20M25 4v8h-8',paper:'M8 3h13l6 6v20H8ZM21 3v7h6M12 16h10M12 21h10'};
 return `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${paths[name]||paths.practice}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
};
function save(){if(storageIssue==='version')return;const result=repo.save(profile);if(!result.ok)storageIssue=result.reason;updateStorageNotice();}
function notice(){return storageIssue?`<div class="notice warning" role="status">${storageIssue==='conflict'?t('Another tab changed this profile. This tab keeps your work in memory. Export a backup before reloading.','另一分頁已更新此學習者。本分頁保留目前資料；重新載入前請先匯出備份。'):storageIssue==='version'?t('This saved profile needs a supported version. It has not been overwritten.','已儲存的資料需要相容版本；原資料未被覆寫。'):t('Browser saving is unavailable. Work continues in memory; export a backup before closing.','瀏覽器暫時無法儲存。可繼續使用，但關閉前請匯出備份。')} <a href="#progress">${t('Backups','備份')}</a></div>`:'';}
function updateStorageNotice(){const el=document.querySelector('#storage-notice');if(el)el.innerHTML=notice();}
function seed(){return Date.now().toString(36)+'-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(36);}
function go(hash){currentFeedback=null;if(location.hash==='#'+hash)render();else location.hash=hash;}
function setMenu(open){
 menuOpen=open;
 const sidebar=document.querySelector('.sidebar'),column=document.querySelector('.main-column');
 sidebar?.classList.toggle('open',open);
 if(column)column.inert=open;
 if(open){sidebar?.setAttribute('role','dialog');sidebar?.setAttribute('aria-modal','true');}
 else {sidebar?.removeAttribute('role');sidebar?.removeAttribute('aria-modal');}
 document.querySelector('.mobile-menu')?.setAttribute('aria-expanded',String(open));
 document.querySelector(open?'.sidebar a':'.mobile-menu')?.focus();
}
function active(){const id=location.hash.split('/')[1];return profile.sessions.find(s=>s.id===id);}
function defaultFamily(f){return !f.optional&&!['non-foundation','enrichment'].includes(f.classification);}
function selected(ids){return families.filter(f=>ids.includes(f.id));}
function title(en,zh,description=''){return `<div class="page-heading"><p class="eyebrow">${t('YOUR MATHEMATICS WORKSPACE','你的數學學習空間')}</p><h1>${t(en,zh)}</h1>${description?`<p class="lede">${description}</p>`:''}</div>`;}
function button(text,action,extra='',secondary=false){return `<button ${/\btype=/.test(extra)?'':'type="button"'} class="${secondary?'secondary':'primary'}" data-action="${action}" ${extra}>${text}</button>`;}
function statusLabel(c){return {foundation:t('Foundation','基礎'), 'non-foundation':t('Non-foundation','非基礎'),mixed:t('Foundation + non-foundation','基礎及非基礎'),enrichment:t('Optional enrichment','選修增潤'),'integrated-statement':t('Integrated activity','綜合活動')}[c]||c;}
function shell(content,section){
 document.documentElement.lang=lang==='zh'?'zh-Hant':'en';document.title=t('Secondary MathQuiz','中學 MathQuiz');
 const route=location.hash.slice(1).split('/'),mode=route[0]==='session'?active()?.mode:route[0]==='learn'?'learn':route[1],navActive=section==='setup'?'setup/'+(mode==='check'?'check':'practice'):section;
 const nav=[['home',t('Overview','學習總覽'),'learn'],['indices',t('Learn integral indices','學習整數指數'),'learn'],['basic',t('Learn basic computation','學習基礎計算'),'learn'],['percentages',t('Learn percentages','學習百分法'),'learn'],['ratios',t('Learn rates and ratios','學習率、比及比例'),'learn'],['rational',t('Learn roots and number types','學習方根與數的分類'),'learn'],['estimation',t('Learn estimation','學習近似值與估算'),'learn'],['signed',t('Learn directed numbers','學習有向數'),'learn'],['expressions',t('Learn expressions','學習代數式'),'learn'],['equations',t('Learn equations','學習方程'),'learn'],['inequalities',t('Learn inequalities','學習不等式'),'learn'],['angles',t('Learn angles','學習角與平行線'),'learn'],['polygons',t('Learn polygons','學習多邊形'),'learn'],['coordinates',t('Learn coordinates','學習直角坐標'),'learn'],['organisation',t('Organise data','整理數據'),'learn'],['presentation',t('Present data','以統計圖表達數據'),'learn'],['measurement',t('Measure and bound errors','量度與誤差界限'),'learn'],['central-tendency',t('Compare averages','比較集中趨勢的度量'),'learn'],['inquiry',t('Investigate a question','探索數學問題'),'learn'],['catalogue',t('Curriculum','課程目錄'),'practice'],['setup/practice',t('Practise','練習'),'practice'],['setup/check',t('Revise & check','複習與檢視'),'revise'],['paper',t('Create a paper','製作練習紙'),'paper'],['progress',t('Your progress','學習紀錄'),'revise']];
 root.innerHTML=`<div class="workspace"><aside class="sidebar ${menuOpen?'open':''}" aria-label="${t('Main navigation','主導覽')}"><div class="brand-row"><a class="brand" href="#home"><span class="brand-mark">∠</span><span>MathQuiz<small>${t('SECONDARY','中學數學')}</small></span></a><button type="button" class="icon-button sidebar-close" data-action="menu" aria-label="${t('Close navigation','關閉導覽')}">×</button></div><nav>${nav.map(([href,label,ico])=>`<a href="#${href}" ${navActive===href?'aria-current="page"':''}>${icon(ico)}<span>${label}</span></a>`).join('')}</nav><div class="sidebar-route"><p>${t('YOUR YEAR','按年級探索')}</p><div>${[1,2,3,4,5,6].map(n=>`<a href="#year/S${n}">${t('S'+n,'中'+['一','二','三','四','五','六'][n-1])}</a>`).join('')}</div></div><div class="sidebar-bottom"><span class="pill">${t('PILOT DRAFT','試點初稿')}</span><p>${t('Draft pilot. Your work stays on this device.','試點初稿。學習資料儲存於此裝置。')}</p><a href="#about">${t('About & sources','關於及資料來源')}</a></div></aside><div class="main-column"><header class="topbar"><button class="icon-button mobile-menu" data-action="menu" aria-expanded="${menuOpen}" aria-label="${t('Toggle navigation','開關導覽')}">☰</button><span class="topbar-label">${t('Hong Kong · S1–S6','香港 · 中一至中六')}</span><div class="topbar-controls"><label class="sr-only" for="profile-select">${t('Learner profile','學習者')}</label><select id="profile-select">${registry.profiles.map(p=>`<option value="${esc(p.id)}" ${p.id===profile.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select><button class="language-button" data-action="language">${lang==='en'?'繁體中文':'English'}</button></div></header><div id="storage-notice">${notice()}</div><main id="main" tabindex="-1">${content}</main><footer class="site-footer">${t('Build understanding. Practise with purpose.','理解概念，有效練習。')}<span>${t(`${lessonTopics.length} draft topics. Independent content review pending.`,`${lessonTopics.length} 個主題的作者草稿，尚待獨立內容審閱。`)}</span></footer></div></div>`;
}
function home(){
 const unfinished=profile.sessions.filter(s=>!s.completedAt).at(-1);
 return `<section class="panel pilot-start"><div><p class="eyebrow">${t('YOUR PILOT LEARNING PATH','試點學習路線')}</p><h2>${t(`${lessonTopics.length} connected topics`,`${lessonTopics.length} 個主題，逐步連繫`)}</h2><p>${t(`Start with basic computation, connect percentages and proportions, use indices, solve equations and inequalities, and justify geometric deductions. ${authoredLessons.length} bilingual lessons are available as author drafts.`,`從基礎計算出發，連繫百分法與比例、運用指數、解方程和不等式，並學習幾何推論。現有 ${authoredLessons.length} 課雙語作者草稿。`)}</p><div class="hero-actions">${lessonTopics.map((topic,i)=>`<a class="${i===0?'primary':'secondary'}" href="#${topic.route}">${esc(topic[lang])}</a>`).join('')}</div></div></section><section class="home-hero"><div><p class="eyebrow">${t('A CLEAR PATH THROUGH MATHEMATICS','循序理解數學')}</p><h1>${t('A little clarity.<br>A lot of possibility.','每一步理解，<br>都是更多可能。')}</h1><p class="lede">${t('Explore your topics, work through a problem, and see what comes next.','探索課題、逐步解題，並找出下一個學習方向。')}</p><div class="hero-actions">${unfinished?`<a class="primary" href="#session/${unfinished.id}">${t('Continue your session','繼續上次練習')}</a>`:`<a class="primary" href="#setup/practice">${t('Try a practice session','試做練習')}</a>`}<a class="text-link" href="#catalogue">${t('Explore the curriculum','探索課程')}</a></div></div><div class="hero-art" aria-hidden="true"><svg viewBox="0 0 380 260"><defs><pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#cddfdf" stroke-width=".8"/></pattern></defs><rect x="22" y="18" width="325" height="220" rx="18" fill="url(#grid)"/><path d="M65 207L196 55L316 207Z" fill="#d9eee9" stroke="#196c65" stroke-width="2"/><path d="M65 207H196V55" fill="none" stroke="#196c65" stroke-width="1.5" stroke-dasharray="5 5"/><path d="M196 188h19v19" fill="none" stroke="#196c65" stroke-width="1.5"/><circle cx="196" cy="55" r="6" fill="#dd9659"/><circle cx="65" cy="207" r="5" fill="#196c65"/><circle cx="316" cy="207" r="5" fill="#196c65"/><rect x="235" y="65" width="108" height="54" rx="12" fill="white" stroke="#d4dfdf"/><text x="289" y="100" text-anchor="middle" fill="#173349" font-size="24" font-family="Georgia">a² + b²</text></svg></div></section><section class="section"><div class="section-heading"><h2>${t('What would you like to do?','今天想怎樣學習？')}</h2><span>${t('Choose your next step','選擇下一步')}</span></div><div class="activity-grid">${[
  ['learn','setup/learn',t('Understand an idea','理解概念'),t('A short guided example, then a fresh check.','先看引導例子，再獨立試做。')],
  ['practice','setup/practice',t('Build confidence','鞏固能力'),t('Work at your pace with hints when needed.','按自己的步伐練習，需要時查看提示。')],
  ['revise','setup/check',t('Check your understanding','檢視理解'),t('Try new questions and review your evidence.','獨立解答新題目，檢視學習證據。')],
  ['paper','paper',t('Make a practice paper','製作練習紙'),t('Arrange questions and print a matching key.','編排題目，列印練習紙及答案。')]
 ].map(([ico,href,name,desc])=>`<a class="activity-card" href="#${href}"><span class="activity-icon ${ico}">${icon(ico)}</span><h3>${name}</h3><p>${desc}</p><span class="card-cta">${t('Open','開始')}</span></a>`).join('')}</div></section><section class="route-strip"><div><p class="eyebrow">${t('FIND YOUR STARTING POINT','找出適合你的起點')}</p><h2>${t('Your year. Your route.','按年級，找方向。')}</h2><p>${t('Suggested routes, with every topic always accessible.','建議學習路線；你仍可自由查看所有課題。')}</p></div><div class="year-links">${[1,2,3,4,5,6].map(n=>`<a href="#year/S${n}"><strong>${t('S'+n,'中'+['一','二','三','四','五','六'][n-1])}</strong><span>${n<=3?t('Junior','初中'):t('Compulsory','必修部分')}</span></a>`).join('')}</div></section>`;
}
function catalogueView(year=null){
 if(year)filters.year=year;
 return title(year?year+' learning route':'Explore the curriculum',year?`中${{'S1':'一','S2':'二','S3':'三','S4':'四','S5':'五','S6':'六'}[year]}學習路線`:'探索課程',t('Find a topic by year, keyword or official objective. These routes are suggestions; schools can teach in a different order.','按年級、關鍵字或官方學習重點搜尋。路線只供參考，學校可按需要調整次序。'))+`<div class="filter-panel"><label class="search-field"><span>${t('Search topics and objectives','搜尋課題及學習重點')}</span><input id="catalogue-search" type="search" maxlength="100" value="${esc(filters.q)}" placeholder="${t('Try fractions, angles or JS8.1','例如：分數、角、JS8.1')}"></label><label>${t('Year','年級')}<select id="year-filter"><option value="all">${t('All years','所有年級')}</option>${[1,2,3,4,5,6].map(n=>`<option ${filters.year==='S'+n?'selected':''}>S${n}</option>`).join('')}</select></label><label>${t('Curriculum scope','課程範圍')}<select id="class-filter">${['all','foundation','non-foundation','enrichment','integrated-statement'].map(c=>`<option value="${c}" ${filters.classification===c?'selected':''}>${c==='all'?t('All topics','所有課題'):statusLabel(c)}</option>`).join('')}</select></label></div><div class="section-heading catalogue-summary"><p id="catalogue-count" class="muted" aria-live="polite"></p><button type="button" class="secondary" data-action="clear-filters">${t('Clear filters','清除篩選')}</button></div><div id="catalogue-grid" class="topic-grid"></div>`;
}
function filterCatalogue(){
 const normalize=s=>String(s).toLowerCase().replace(/[\s:._-]/g,'');const query=normalize(filters.q);
 const matching=catalogue.filter(r=>{
  const years=r.suggested_route;
  const yearOK=filters.year==='all'||years===filters.year||(years==='S1-S3'&&['S1','S2','S3'].includes(filters.year))||(years==='S4-S6'&&['S4','S5','S6'].includes(filters.year))||(filters.year==='S6'&&r.stage==='cp');
  const classOK=filters.classification==='all'||r.official_classification===filters.classification||
    (filters.classification==='foundation'&&r.official_classification==='integrated-statement')||(r.official_classification==='mixed'&&['foundation','non-foundation'].includes(filters.classification));
  const text=normalize(r.id+' '+r.stage+r.official_reference+' '+r.unit_title.en+' '+r.unit_title['zh-Hant']+' '+r.description.en+' '+r.description['zh-Hant']);
  return yearOK&&classOK&&text.includes(query);
 });
 const matchingIds=new Set(matching.map(r=>r.id));
 const available=families.filter(f=>matchingIds.has(f.objective));
 const found=new Set(matching.map(r=>r.stage+'-'+r.unit));
 const list=units.filter(u=>found.has(u.key));
 document.querySelector('#catalogue-count').textContent=t(`${list.length} topics · ${matching.length} mapped objectives and statements`,`${list.length} 個課題 · ${matching.length} 項學習重點及綜合陳述`);
 document.querySelector('#catalogue-grid').innerHTML=list.length?list.map(u=>`<a class="topic-card" href="#topic/${u.key}"><div class="topic-meta"><span>${u.stage==='js'?t('JUNIOR','初中'):t('SENIOR COMPULSORY','高中必修')}</span><span class="pill subtle">${u.key==='js-32'&&available.some(f=>f.topic===u.key&&!f.development)?t('S1 activities available','備有中一活動'):available.some(f=>f.topic===u.key&&!f.development)?t('Pilot draft','試點初稿'):available.some(f=>f.topic===u.key)?t('Sample practice','示例練習'):t('Planned','規劃中')}</span></div><h2>${esc(u.title[lang==='zh'?'zh-Hant':'en'])}</h2><p>${esc(matching.filter(r=>r.stage+'-'+r.unit===u.key)[0].description[lang==='zh'?'zh-Hant':'en'])}</p><div class="topic-bottom"><span>${u.records.filter(r=>matchingIds.has(r.id)).length} ${t('mapped records','項記錄')}</span><span>${t('View topic','查看課題')}</span></div></a>`).join(''):`<div class="empty-state"><h2>${t('No matching topics','沒有符合條件的課題')}</h2><p>${t('Try a shorter keyword or choose all years.','請嘗試較短的關鍵字或選擇所有年級。')}</p></div>`;
}
function topicView(key){
 const u=units.find(u=>u.key===key);if(!u)return notFound();
 const available=families.filter(f=>f.topic===key),fs=available.some(f=>!f.development)?available.filter(f=>!f.development):available;
 const hasS1Subset=['js-26','js-29','js-30'].includes(key);
 const readinessRecords=hasS1Subset?u.records.filter(r=>r.suggested_route==='S1'):u.records;
 const prereqs=[...new Set(readinessRecords.flatMap(r=>r.prerequisites.required))].slice(0,5).map(id=>catalogue.find(r=>r.id===id)).filter(Boolean);
 const inquiryLink=key==='js-32'?`<section class="panel pilot-start"><div><h2>${t('S1 investigations','中一探究活動')}</h2><p>${t('These S1 activities connect algebra, geometry and data within the shared S1–S3 unit. A teacher reviews each investigation record.','這些中一活動把代數、幾何和數據連繫起來，屬於中一至中三共用的單元。每份研究記錄由教師評閱。')}</p></div><a class="primary" href="#inquiry">${t('Open S1 investigations','開啟中一探究活動')}</a></section>`:'';
 const presentationLink=key==='js-29'?`<section class="panel pilot-start"><div><h2>${t('S1 presentation of data','中一數據的表達')}</h2><p>${t('Draw stem-and-leaf diagrams and histograms, read a weather chart and check a headline.','繪畫幹葉圖和直方圖、解讀氣象圖，並用圖中的數據查證標題。')}</p></div><a class="primary" href="#presentation">${t('Open S1 chart lessons','開啟中一統計圖課節')}</a></section>`:'';
 const measurementLink=key==='js-15'?`<section class="panel pilot-start"><div><h2>${t('S1 errors in measurement','中一量度的誤差')}</h2><p>${t('Read a scale, find error bounds and compare precision. An optional lesson explores measuring objects in batches.','讀取刻度、求誤差界限及比較量度的準確度。選修課節探討批量量度。')}</p></div><a class="primary" href="#measurement">${t('Open S1 measurement lessons','開啟中一量度課節')}</a></section>`:'';
 const centralLink=key==='js-30'?`<section class="panel pilot-start"><div><h2>${t('S1 measures of central tendency','中一集中趨勢的度量')}</h2><p>${t('Find a mean, median or mode, interpret a reported modal class and test a claim against the records.','求平均數、中位數和眾數，解讀已知的眾數組，並用數據查證說法。')}</p></div><a class="primary" href="#central-tendency">${t('Open S1 central tendency lessons','開啟中一集中趨勢的課節')}</a></section>`:'';
 const organisationLink = key === 'js-28' ? `<section class="panel pilot-start"><div><h2>${t('S1 organisation of data','中一數據的組織')}</h2><p>${t('Compare counts with measurements, correct a frequency table and choose class limits for a set of records.','比較點算和量度數據、修正頻數分佈表，並為一批記錄選擇組別界限。')}</p></div><a class="primary" href="#organisation">${t('Open data organisation lessons','開啟數據的組織課節')}</a></section>` : '';
 const coordinateLink = key === 'js-26' ? `<section class="panel pilot-start"><div><h2>${t('S1 rectangular coordinates', '中一直角坐標')}</h2><p>${t('Read and plot points, measure lengths and areas, and transform points on a grid.', '在方格上讀坐標、標點、量距離、求面積及進行點的變換。')}</p></div><a class="primary" href="#coordinates">${t('Open S1 coordinate lessons', '開啟中一直角坐標課節')}</a></section>` : '';
 const polygonLink = key === 'js-20' ? `<section class="panel pilot-start"><h2>${t('Polygons', '多邊形')}</h2><a class="primary" href="#polygons">${t('Open polygon lessons', '開啟多邊形課節')}</a></section>` : '';
 return inquiryLink+presentationLink+measurementLink+centralLink+organisationLink+coordinateLink+polygonLink+(key==='js-10'?'<section class="panel pilot-start"><div><h2>'+t('Learn integral indices','學習整數指數')+'</h2><p>'+t('Four Foundation lessons, a separate binary lesson and optional hexadecimal enrichment.','四課基礎教材，另設二進制換算及十六進制選修增潤。')+'</p></div><a class="primary" href="#indices">'+t('Open Unit 10 lessons','開啟第十單元課堂')+'</a></section>':'')+(key==='js-14'?`<section class="panel pilot-start"><div><h2>${t('Understand inequalities','理解不等式')}</h2><p>${t('Two bilingual concept lessons and four choice families; solving lessons follow later.','兩課雙語概念教材及四類選擇題；解不等式將在後續加入。')}</p></div><a class="primary" href="#inequalities">${t('Open the learning path','開啟學習路線')}</a></section>`:'')+(key==='js-4'?`<section class="panel pilot-start"><div><h2>${t('Learn roots and number types','學習方根與數的分類')}</h2><p>${t('Two foundation lessons, two additional surd lessons and one optional, manually reviewed construction investigation.','兩節基礎課、兩節額外根式課，以及一項須人手評閱的選修構作探究。')}</p></div><a class="primary" href="#rational">${t('Open the learning path','開啟學習路徑')}</a></section>`:'')+(key==='js-3'?`<section class="panel pilot-start"><div><h2>${t('Learn approximation and estimation','學習近似值與估算')}</h2><p>${t('Three core bilingual lessons and an optional, wholly manual investigation.','三課雙語核心教材，以及全題人工評閱的選修探究。')}</p></div><a class="primary" href="#estimation">${t('Open the learning path','開啟學習路徑')}</a></section>`:'')+(key==='js-6'?`<section class="panel pilot-start"><div><h2>${t('Learn rates, ratios and proportions','學習率、比及比例')}</h2><p>${t('Four lessons and eleven question sets cover linked ratios, direct and inverse proportion, and park plans.','四課雙語教材及十一類題目涵蓋合併比、正反比例及公園平面圖。')}</p></div><a class="primary" href="#ratios">${t('Open the learning path','開啟學習路徑')}</a></section>`:'')+(key==='js-5'?`<section class="panel pilot-start"><div><h2>${t('Learn percentages','學習百分法')}</h2><p>${t('Four bilingual lessons cover changes of base, shop offers, growth and depreciation.','四課雙語教材涵蓋基準量的改變、折扣優惠、增長及折舊。')}</p></div><a class="primary" href="#percentages">${t('Open the learning path','開啟學習路徑')}</a></section>`:'')+(key==='js-1'?`<section class="panel pilot-start"><div><h2>${t('Learn basic computation','學習基礎計算')}</h2><p>${t('Four bilingual lessons and eleven question sets cover divisibility, powers, prime factors, short division and exact arithmetic.','四課雙語教材及十一類題目涵蓋整除性、乘方、質因數分解、短除法及準確運算。')}</p></div><a class="primary" href="#basic">${t('Open the learning path','開啟學習路徑')}</a></section>`:'')+(key==='js-19'?`<section class="panel pilot-start"><div><h2>${t('Learn angles and parallel lines','學習角與平行線')}</h2><p>${t('Three bilingual lessons and nine question types include angle deductions, auxiliary parallels and a teacher-reviewed proof.','三節雙語課共九類題目，包括角的推論、輔助平行線及由教師評閱的證明。')}</p></div><a class="primary" href="#angles">${t('Open the learning path','開啟學習路線')}</a></section>`:'')+(key==='js-8'?`<section class="panel pilot-start"><div><h2>${t('Learn equations','學習方程')}</h2><p>${t('Solve and check equations, write a model for a book transfer and use a perimeter to find a length.','解方程並檢驗，為書本調動列方程，再由周界求長。')}</p></div><a class="primary" href="#equations">${t('Open the learning path','開啟學習路線')}</a></section>`:'')+(key==='js-7'?`<section class="panel pilot-start"><div><h2>${t('Learn expressions','學習代數式')}</h2><p>${t('Three lessons and nine question types cover words, formulas, growing patterns and input–output rules.','三節課及九類題目涵蓋文字、公式、增長圖案及輸入輸出規則。')}</p></div><a class="primary" href="#expressions">${t('Open the learning path','開啟學習路線')}</a></section>`:'')+(key==='js-2'?`<section class="panel pilot-start"><div><h2>${t('Learn directed numbers','學習有向數')}</h2><p>${t('Four bilingual lessons and nine question sets cover number-line placement, nested operations and signed changes.','四課雙語教材及九類題目涵蓋數線標點、多重括號運算和有向變化。')}</p></div><a class="primary" href="#signed">${t('Open the learning path','開啟學習路線')}</a></section>`:'')+`<a class="back-link" href="#catalogue">${t('Curriculum','課程目錄')}</a>`+title(u.title.en,u.title['zh-Hant'],t('See the goals, preparation and next connections for this topic.','查看學習目標、預備知識及相關課題。'))+`<div class="topic-layout"><div><section class="panel"><div class="section-heading"><h2>${t('What you will work towards','學習目標')}</h2><span class="pill">${t('Content planned','教材規劃中')}</span></div><ul class="objective-list">${u.records.map(r=>`<li><div><strong>${esc(r.description[lang==='zh'?'zh-Hant':'en'])}</strong><small>${esc(r.official_reference||t('Integrated statement','綜合陳述'))} · ${statusLabel(r.official_classification)}${hasS1Subset?' · '+esc(r.suggested_route):''}</small>${r.classification_components?.length?`<ul>${r.classification_components.map(c=>`<li>${esc(c.description[lang==='zh'?'zh-Hant':'en'])} <small>${statusLabel(c.classification)}</small></li>`).join('')}</ul>`:''}</div></li>`).join('')}</ul></section><details class="panel scope"><summary>${t('Scope and source notes','範圍及資料來源')}</summary><p>${esc(u.records[0].scope.site_unit_boundary_summary)}</p><p>${t('The scope summary is an English planning note. Official English and Chinese objective wording is paired in the catalogue.','以上範圍摘要為英文規劃筆記；目錄中的學習重點已配對官方中英文版本。')}</p><a href="../planning/source-register.md" target="_blank" rel="noopener">${t('Source register','資料來源記錄')}</a></details></div><aside><section class="panel topic-action"><span class="activity-icon">${icon('practice')}</span><h2>${fs.length?t('Try this topic','試做這個課題'):t('On the learning map','已加入學習地圖')}</h2><p>${fs.length?t('Use a sample session to try the practice workflow.','透過示例題目，體驗練習流程。'):t('Lessons and questions will be authored after the prototype is checked.','原型檢查後，將按規劃編寫教材及題目。')}</p>${fs.length?button(t('Start sample practice','開始示例練習'),'start-topic',`data-topic="${key}"`):`<a class="secondary" href="#setup/practice">${t('Explore sample practice','查看示例練習')}</a>`}</section><section class="panel"><h3>${key==='js-29'?t('Before S1 chart practice','中一統計圖練習的預備知識'):key==='js-30'?t('Before S1 central tendency practice','中一集中趨勢練習的預備知識'):key==='js-26'?t('Before S1 coordinate practice','中一直角坐標練習的預備知識'):t('Before this','預備知識')}</h3>${prereqs.length?`<ul class="link-list">${prereqs.map(r=>`<li><a href="#topic/${r.stage}-${r.unit}">${esc(r.unit_title[lang==='zh'?'zh-Hant':'en'])}</a></li>`).join('')}</ul>`:`<p>${t('Check arithmetic, measurement and vocabulary readiness as needed.','按需要重溫計算、度量及詞彙。')}</p>`}<p class="muted">${t('Preparation helps; it never locks a topic.','預備知識有助學習，但不會限制課題存取。')}</p></section></aside></div>`;
}
function setup(mode){
 const isLearn=mode==='learn',isCheck=mode==='check';
 return title(isLearn?'Understand, then try':isCheck?'A fresh look at your understanding':'Make room for practice',isLearn?'先理解，再試做':isCheck?'重新檢視你的理解':'給自己一些練習空間',t(`The ${lessonTopics.length} topic paths are author drafts. Development examples are labelled separately.`,`這 ${lessonTopics.length} 個主題均為作者草稿。開發示例另有標示。`))+`<div class="setup-layout"><form id="session-setup" class="panel"><fieldset><legend>${t('Choose your topics','選擇課題')}</legend><div class="set-list">${families.map(f=>`<label class="set-option"><input type="checkbox" name="family" value="${f.id}" ${f.development||!defaultFamily(f)?'':'checked'}><span><strong>${esc(f.title[lang])}${f.classification==='integrated-statement'?' · '+t('S1 investigation · manual review','中一探究活動 · 人工評閱'):f.classification==='non-foundation'?' · '+t('Non-foundation','非基礎'):f.classification==='enrichment'?' · '+t('Optional enrichment','選修增潤'):f.id==='RI09'?' · '+t('Optional · manual','選修 · 人手評閱'):''}</strong><small>${f.objective} · ${f.optional?t('Optional enrichment','選修增潤'):f.development?t('Development example','開發示例'):t('Pilot draft','試點初稿')}</small></span></label>`).join('')}</div></fieldset><div class="form-row"><label>${t('Questions','題數')}<select name="count">${[4,6,8,12].map(n=>`<option ${n===6?'selected':''}>${n}</option>`).join('')}</select></label><p class="muted">${isCheck?t('Fresh first answers are recorded separately from assisted work.','新題目的首次獨立作答與使用提示後的作答會分開記錄。'):t('Take your time. Hints and solutions are always labelled.','按自己的步伐作答；提示及答案均有清楚標示。')}</p></div><input type="hidden" name="mode" value="${mode}">${button(isLearn?t('Open guided example','開啟引導例子'):t('Start session','開始練習'),'submit-setup','type="submit"')}</form><aside class="panel quiet-panel"><h2>${t('A useful rhythm','一步一步來')}</h2><ol class="step-list"><li><strong>${t('Think it through','先思考')}</strong><span>${t('Read the question and choose a method.','讀題並選擇方法。')}</span></li><li><strong>${t('Try your answer','試作答案')}</strong><span>${t('Use the keyboard or the compact maths pad.','使用鍵盤或簡易數學鍵盤。')}</span></li><li><strong>${t('Learn from the result','從回饋中學習')}</strong><span>${t('Review the reason and decide what comes next.','查看理由，決定下一步。')}</span></li></ol><p>${t('No score predicts a school result or a DSE grade.','這些紀錄不會預測校內成績或文憑試等級。')}</p></aside></div>`;
}
function learnView(id){
 const s=profile.sessions.find(s=>s.id===id);if(!s)return notFound();
 const q=workedExample(s);
 return title('Notice the idea. Try it yourself.','留意概念，再自己試做。',t('Read the model, then try questions whose retained exposure is checked separately.','先看引導例子，再試做題目；系統會另外檢查已儲存的例子曝光紀錄。'))+`<div class="learn-layout"><section class="question-card"><p class="eyebrow">${t('WORKED EXAMPLE','引導例子')}</p><h2>${esc(q.prompt[lang])}</h2><div class="math-display">${math(q.math,q.id,lang)}</div>${diagram(q,lang)}<div class="explanation"><h3>${t('Choose the idea','選擇方法')}</h3><p>${esc(q.hint[lang])}</p><h3>${t('Follow the working','查看步驟')}</h3><p>${esc(q.solution[lang])}</p>${(['coordinate-grid','short-division','signed-placement','estimation-receipt','percentage-offers','percentage-periods','ratio-link','ratio-plan-key'].includes(q.diagram?.type)||['SN03','GE08','GE09'].includes(q.id))?diagram(q,lang,true):q.diagram?.type==='inquiry'?inquiryWorked(q,lang):q.id.startsWith('PD')?presentationWorked(q,lang):q.id.startsWith('ME')?measurementWorked(q,lang):q.id.startsWith('CT')?centralWorked(q,lang):organisationSolution(q,lang)}</div>${button(t('Try fresh questions','試做新題目'),'begin-after-learn',`data-session="${s.id}"`)}</section><aside class="panel"><h2>${t('What to carry forward','記住這個重點')}</h2><p>${esc(q.hint[lang])}</p><p>${t('Reading a solution is study. A fresh, unrevealed check provides different evidence.','閱讀答案屬於研習；未看提示的新題目能提供不同的學習證據。')}</p></aside></div>`;
}
function reasonReviewText(r){return r.manualReview==='self'&&r.reason.trim()?t('Reasoning: self-reviewed, not teacher-verified.','理由：已自行評閱，並未經教師核實。'):t('Your written reason still needs review.','書面理由仍需評閱。');}
function feedbackHTML(result,q,r){
 if(!result)return '';
 if(['linked-ratio','prime-product','mode-list','median-candidates','mean-counterexample','frequency-table','class-plan','ordered-pair','quadratic-surd','linear-inequality','index-monomial','scientific-notation','radix-integer'].includes(q.contract.type))result={...result,...markAnswer(q.contract,result.input??r.input,lang)};
 const words={correct:t('Correct answer','答案正確'),incorrect:t('Try another approach','再試一個方法'),'wrong-form':q.contract.type==='linked-ratio'?t('Reduce all three terms','請將三項一同約簡'):q.contract.type==='prime-product'?t('Complete the prime factorisation','完成質因數分解'):q.contract.type==='scientific-notation'?t('Right value; use the requested form','數值正確；請按要求改寫'):q.contract.type==='index-monomial'?t('Equivalent expression; use collected positive indices','算式等價；請合併因式並用正整數指數'):q.contract.type==='linear-inequality'?t('Equivalent values — isolate x','範圍相同，請把 x 獨立放在一邊'):q.contract.type==='quadratic-surd'?t('Equivalent value — simplify the form','數值相等，請化簡形式'):q.contract.type==='number'?t('Give a final number or fraction','請填寫最終數值或分數'):t('Equivalent value — expand the brackets','數值等價；請展開括號'),invalid:t('Check the input','檢查輸入'),unsupported:t('This input needs another form','請使用支援的輸入形式'),empty:t('Enter your answer','請輸入答案'),manual:t('Ready for review','待評閱')};
 const explanations={manual:t('Recorded for model/rubric review. This response has not been automatically judged correct or incorrect.','已記錄，待按參考例子及評準評閱；系統並未自動判定此作答正確或錯誤。'),correct:t('Your final answer matches.','你的最終答案相符。'),incorrect:t('Check the signs, operations and question conditions.','請檢查正負號、運算及題目條件。'),'wrong-form':q.contract.type==='linked-ratio'?t('Reduce all three terms','請將三項一同約簡'):q.contract.type==='prime-product'?t('Complete the prime factorisation','完成質因數分解'):q.contract.type==='scientific-notation'?t('Right value; use the requested form','數值正確；請按要求改寫'):q.contract.type==='index-monomial'?t('Equivalent expression; use collected positive indices','算式等價；請合併因式並用正整數指數'):q.contract.type==='linear-inequality'?t('Equivalent values — isolate x','範圍相同，請把 x 獨立放在一邊'):q.contract.type==='quadratic-surd'?t('Equivalent value — simplify the form','數值相等，請化簡形式'):q.contract.type==='number'?t('The calculation has the right value. Work it out and enter a final number or fraction.','此算式的值相符。請完成計算，並輸入最終數值或分數。'):t('Your expression is equivalent, but the question asks for an expanded expression.','你的代數式等價，但題目要求展開形式。'),invalid:t('Use a number, fraction or the supported expression notation.','請使用數、分數或支援的代數式格式。'),unsupported:t('Supported here: numbers, fractions, x, +, −, ×, /, brackets and powers 0–2. Variable denominators are not supported.','目前支援數、分數、x、+、−、×、/、括號及 0–2 次方；不支援含變量的分母。'),empty:t('Add an answer before checking.','請先輸入答案，再檢查。')};
 return `<div class="feedback ${result.status==='correct'?'success':'attention'}" role="status" tabindex="-1"><strong>${words[result.status]||words.invalid}</strong><p>${esc(['linked-ratio','prime-product','mode-list','median-candidates','mean-counterexample','frequency-table','class-plan','ordered-pair','quadratic-surd','linear-inequality','index-monomial','scientific-notation','radix-integer'].includes(q.contract.type)&&result.message?result.message:result.status==='wrong-form'&&Number.isInteger(q.contract.decimalPlaces)?estimationFeedback(q,r.input)?.[lang]:result.status==='incorrect'?(presentationFeedback(q,r.input)?.[lang]||measurementFeedback(q,r.input)?.[lang]||centralFeedback(q,r.input)?.[lang]||organisationFeedback(q,r.input)?.[lang]||coordinateFeedback(q,r.input)?.[lang]||polygonFeedback(q,r.input)?.[lang]||rationalFeedback(q,r.input)?.[lang]||estimationFeedback(q,r.input)?.[lang]||ratioFeedback(q,r.input)?.[lang]||percentageFeedback(q,r.input)?.[lang]||basicFeedback(q,r.input)?.[lang]||signedFeedback(q,r.input)?.[lang]||explanations.incorrect):(explanations[result.status]||''))}</p></div>`;
}
function scientificFields(raw,help){
 const parts=splitSciDraft(raw),[coeff,exp]=parts||['',''];
 return `<fieldset class="scientific-fields" aria-describedby="input-help"><legend>${t('Your answer','你的答案')}</legend><div class="scientific-pair"><label for="sci-coefficient">${t('Coefficient','系數')}<input class="answer-input" id="sci-coefficient" value="${esc(coeff)}" maxlength="52" inputmode="decimal" autocomplete="off" spellcheck="false"></label><span class="scientific-symbol" aria-hidden="true">× 10^</span><label for="sci-exponent">${t('Exponent of 10','10 的指數')}<input class="answer-input" id="sci-exponent" value="${esc(exp)}" maxlength="6" inputmode="text" autocomplete="off" spellcheck="false"></label></div><p class="muted" id="input-help">${help}</p></fieldset><details ${parts?'':'open'}><summary>${t('Type the whole expression instead','改用單一欄位輸入完整算式')}</summary><label class="answer-label" for="answer-input">${t('Complete expression','完整算式')}</label><input id="answer-input" class="answer-input" name="answer" value="${esc(raw)}" maxlength="160" autocomplete="off" spellcheck="false" aria-describedby="input-help"></details>`;
}
function radixPreview(raw,base){
 const digits=String(raw).trim();
 return (base===2?/^[01]{1,64}$/:base===16?/^[0-9A-Fa-f]{1,64}$/:/^[0-9]{1,64}$/).test(digits)?radixMath(digits+'_'+base,lang):esc(raw);
}
function sessionView(s){
 if(!s)return notFound();if(s.completedAt)return resultView(s);
 const q=s.items[s.index],r=s.responses[s.index],last=checkedAttempt(q,r.attempts.at(-1),lang);
 const result=currentFeedback||last;
 const manual=q.contract.type==='manual',surd=q.contract.type==='quadratic-surd',inequality=q.contract.type==='linear-inequality',indexEntry=q.contract.type==='index-monomial',scientific=q.contract.type==='scientific-notation',sciFields=scientific&&q.contract.form==='scientific';
 const radix=q.contract.type==='radix-integer';
 const pairEntry=q.contract.type==='ordered-pair', plotting=q.id==='RC02'||q.id==='RC09';
 const modeList=q.contract.type==='mode-list';
 const waitList=['median-candidates','mean-counterexample'].includes(q.contract.type);
 const investigation=q.diagram?.type==='inquiry';
 const primeProduct=q.contract.type==='prime-product';
 const linkedRatio=q.contract.type==='linked-ratio';
 const help=q.contract.type==='median-candidates'?t('Separate your candidate times with commas. List each candidate once.','用逗號分隔候選時間，每個候選值只填一次。'):
   q.contract.type==='mean-counterexample'?t('Enter one whole-minute wait per pupil, separated by commas. Waiting times may repeat.','每名學生填一個整數輪候時間，用逗號分隔。時間可以重複。'):linkedRatio?t('Enter three positive whole numbers separated by colons, for example 2:3:4.','請用冒號分隔三個正整數，例如 2:3:4。'):primeProduct?t('Use × or * between factors and ^ or raised digits for powers. Enter the product only.','用 × 或 * 分隔因數，以 ^ 或上標數字表示乘方。只須輸入乘積。'):investigation?t('Record your conjecture or conclusion here. In the investigation notes, describe your method, cases, reasoning and any limits. A teacher reviews the whole report.','在此寫下猜想或結論。在下方的研究記錄說明方法、例子、理據及限制，整份報告由教師評閱。'):q.contract.unit==='percent'?t('Enter the percentage as an exact number. The % sign is optional.','請以準確的數值輸入百分數，可加上 % 號。'):modeList?t('List every mode, separated by commas, or select No mode (∅).','列出所有眾數，以逗號分隔，或選「沒有眾數」（∅）。'):pairEntry?t('Enter the horizontal coordinate first, then the vertical coordinate, for example (−3, 2).','先輸入橫坐標，再輸入縱坐標，例如 (−3, 2)。'):radix?(q.contract.outputBase===16?t('Use 0–9 and A–F. Lowercase letters are accepted. Enter only the digits, without a prefix.','可用 0 至 9 及 A 至 F，大小寫皆可。只輸入數字與字母，不用加前綴。'):q.contract.outputBase===2?t('Use only 0 and 1. Enter the digits, without a base label.','只可用 0 和 1。只輸入數字，不用標示進制。'):t('Enter ordinary whole-number digits, without a base label.','只輸入十進數的數字，不用標示進制。')):sciFields?t('Use a coefficient from 1 up to, but not including, 10 and a whole-number exponent. In the single field, use 4.2 × 10^-3 or 4.2*10^-3. E notation is not used.','系數須大於或等於 1 而小於 10，指數須為整數。使用單一欄位時，可輸入 4.2 × 10^-3 或 4.2*10^-3；本課不使用 E 記法。'):scientific?t('Use ordinary decimal digits and a decimal point if needed. Do not round or use a power of 10.','請用普通十進數書寫，需要時加小數點。不要捨入，也不要用 10 的次方。'):indexEntry?t('Use a and b, ^ for integer indices, and brackets for a compound denominator. Give each variable once, using positive indices. For example, b^2/(2*a^3).','使用 a、b 及 ^ 表示整數指數；分母含多個因式時加上括號。合併同一變量，只用正整數指數，例如 b^2/(2*a^3)。'):inequality?t('Enter all real x as an inequality, for example x >= -3/2 or -3/2 <= x. Isolate x and use an exact number or fraction. Draw on paper and keep the sketch separately.','請輸入所有符合條件的實數 x，例如 x >= -3/2 或 -3/2 <= x。把 x 獨立放在一邊，使用準確數值或分數；繪圖請在紙上另行保存。'):(q.id==='RI09'||(manual&&q.id.startsWith('PG')))?t('Draw on paper and keep the drawing separately. Enter a short summary here and the construction steps/justification below. The whole activity requires manual review.','請在紙上繪圖並另行保存；在此填寫摘要，在下方記錄構作步驟及論證。整項活動均須人手評閱。'):surd?t('Use sqrt(2), 2*sqrt(3), sqrt(3)/2 or sqrt(2)+sqrt(3). Give a simplest exact answer; no variables or binomial denominators.','可輸入 sqrt(2)、2*sqrt(3)、sqrt(3)/2 或 sqrt(2)+sqrt(3)。須給出最簡的準確答案；不支援變量或二項式分母。'):manual&&q.id==='GE06'?t('Record a short proof outline here and explain each step below. The whole proof requires manual review.','先記錄簡短證明提綱，再在下方逐步解釋；全題均需人工評閱。'):q.id==='EQ08'?t('Enter your equation here. Explain the two book counts below. Your teacher reviews your model.','在這裏輸入方程，並在下方解釋兩個書本數量。方程由教師評閱。'):manual?t('Record your formula or proposed term here, then explain below. It is not automatically marked correct or incorrect.','先記錄公式或所提下一項，再在下方解釋；此題不會自動判定正確或錯誤。'):q.contract.type==='expression'?t('Use x, brackets and ordinary notation such as 3(x+2). Equivalent forms are accepted; expansion is not required unless stated.','可用 x、括號及一般格式，如 3(x+2)。接受等價式；除非題目要求，否則不必展開。'):t('Exact fractions such as 3/2 and exact decimals are accepted.','支援準確分數（如 3/2）及準確小數。');
 const tableEntry=q.contract.type==='frequency-table'||q.contract.type==='class-plan';
 const placement=q.diagram?.type==='signed-placement';
 const input=placement?signedPlacementControl(q,r.input,lang):tableEntry?frequencyEntry(q,r.input,lang):plotting?coordinatePlotControl(q,r.input,lang):sciFields?scientificFields(r.input,help):q.options?`<fieldset class="answer-options"><legend>${t('Your answer','你的答案')}</legend>${q.options.map(o=>`<label><input type="radio" name="answer" value="${o.id}" ${r.input===o.id?'checked':''}><span>${optionContent(o,lang)}</span></label>`).join('')}</fieldset>`:`<label class="answer-label" for="answer-input">${inequality?t('All real x satisfying your answer','你的答案：所有符合下列條件的實數 x'):investigation?t('My conjecture or conclusion','我的猜想或結論'):manual?t('Your response (manual review)','你的作答（人工評閱）'):waitList?t('Waiting times (minutes)','輪候時間（分鐘）'):t('Your answer','你的答案')}${q.answerUnit?' ('+esc(q.answerUnit[lang])+')':q.contract.unit==='degree'?t(' (degrees)','（度）'):''}</label><input id="answer-input" name="answer" class="answer-input" value="${esc(r.input)}" autocomplete="off" spellcheck="false" maxlength="${radix?64:manual?200:160}" inputmode="${radix&&q.contract.outputBase!==16?'numeric':'text'}" aria-describedby="input-help"><p id="input-help" class="muted">${help}</p>${modeList?button(t('No mode (∅)','沒有眾數（∅）'),'no-mode','',true):manual||radix||waitList?'':`<details class="math-pad"><summary>${t('Maths pad','數學鍵盤')}</summary><div>${(linkedRatio?[':']:primeProduct?['×','^']:pairEntry?['−','(', ',',')']:indexEntry?['a','b','^','-','/','*','(',')']:inequality?['x','<','<=','>','>=','-','/','(',')']:surd?['-','+','*','/','(',')','sqrt(']:['−','+','×','/','(',')','x','^2']).map(v=>`<button type="button" class="key" data-action="key" data-key="${v}">${v}</button>`).join('')}</div></details>`}`;

 return `${r.priorExposure?`<div class="notice">${t('You have seen this example before. It counts as practice, not a fresh independent answer.','你曾看過這個例子；此題會記錄為練習，不作新題的獨立作答證據。')}</div>`:''}<div class="session-top"><a class="back-link" href="#setup/${s.mode}">${t('Session choices','練習設定')}</a><span>${t('Question','第')} ${s.index+1} ${t('of','/')} ${s.items.length}</span></div><div class="session-track" aria-label="${t('Session progress','練習進度')}"><span style="width:${(s.index+1)/s.items.length*100}%"></span></div><div class="session-layout"><section class="question-card"><div class="question-meta"><span class="pill">${s.mode==='check'?t('Independent check','獨立檢視'):s.mode==='learn'?t('Guided practice','引導練習'):t('Practice','練習')}</span><span>${esc(families.find(f=>f.id===q.id).title[lang])}</span></div><h1>${esc(q.prompt[lang])}</h1><div class="math-display">${math(q.math,q.id,lang)}</div><div class="question-diagram">${plotting||tableEntry||placement?'':diagram(q,lang)}</div><form id="answer-form">${input}${radix?'<div id="radix-preview" class="surd-preview" aria-label="'+t('Answer notation preview','答案記法預覽')+'">'+radixPreview(r.input,q.contract.outputBase)+'</div>':''}${indexEntry||scientific?'<div id="index-preview" class="surd-preview" aria-label="'+t('Your entered index expression','輸入的指數算式')+'">'+indexMath(r.input)+'</div>':''}${inequality?`<div id="inequality-preview" class="surd-preview" aria-label="${t('Your entered inequality','輸入的不等式')}">${inequalityPreview(r.input,lang)}</div>`:''}${surd?`<div id="surd-preview" class="surd-preview" aria-label="${t('Interpreted answer','輸入算式預覽')}">${surdPreview(r.input,lang)}</div>`:''}${q.manualReason?`<label class="answer-label" for="reason-input">${investigation?t('Investigation notes','研究記錄'):t('Explain your reason','解釋理由')}</label><textarea id="reason-input" name="reason" maxlength="2000" rows="${investigation?6:3}">${esc(r.reason)}</textarea><p class="muted">${esc(reasonGuidance(q,lang)||t('This written explanation uses manual review.','書面解釋需要人工評閱。'))}</p><p id="reason-review-status" class="muted" role="status">${r.attempts.length?esc(reasonReviewText(r)):''}</p>`:''}${feedbackHTML(result,q,r)}<div class="question-actions">${button(manual?t('Record for review','記錄待評閱'):t('Check answer','檢查答案'),'check','type="submit"')}${last?button(s.index===s.items.length-1?t('Finish & review','完成並檢視'):t('Next question','下一題'),'next','type="button"',true):''}</div></form></section><aside class="session-support"><section class="panel"><h2>${t('Need a little help?','需要一些提示？')}</h2><p>${t('Use a hint when it helps you move forward. Assisted work is recorded separately.','需要時可使用提示；系統會分開記錄使用提示後的作答。')}</p>${button(t('Show a hint','查看提示'),'hint','',true)}${r.hint?`<div class="hint-content">${esc(q.hint[lang])}</div>`:''}<details class="solution-disclosure" ${r.solution?'open':''}><summary data-action="solution">${t('View solution','查看答案')}</summary>${r.solution?`<p>${esc(q.solution[lang])}</p>${q.id==='RI09'?constructionDiagram({phase:'worked'},lang):''}${(q.diagram?.type==='polygon-model'&&q.diagram.kind!=='properties')||(['coordinate-grid','short-division','signed-placement','estimation-receipt','percentage-offers','percentage-periods','ratio-link','ratio-plan-key'].includes(q.diagram?.type)||['SN03','GE08','GE09'].includes(q.id))?diagram(q,lang,true):q.diagram?.type==='inquiry'?inquiryWorked(q,lang):q.id.startsWith('PD')?presentationWorked(q,lang):q.id.startsWith('ME')?measurementWorked(q,lang):q.id.startsWith('CT')?centralWorked(q,lang):organisationSolution(q,lang)}${inequalitySolutionDiagram(q,lang)}`:''}</details>${q.manualReason&&r.solution&&r.attempts.length?button(manual?t('Mark response as self-reviewed','標示作答已自行評閱'):t('Mark reason as self-reviewed','標示理由已自行評閱'),'self-review',r.reason.trim()?'':'disabled',true):''}</section><section class="panel quiet-panel"><h3>${t('Saved as you work','隨時儲存進度')}</h3><p>${t('You can leave and resume this exact question. Switching language keeps your answer.','可離開後繼續同一道題目；切換語言亦會保留答案。')}</p><a href="#progress">${t('View session records','查看練習紀錄')}</a></section></aside></div>`;
}
function resultView(s){
 const summary=evidenceSummary(s);
 const inquiryReturn=s.items.every(q=>q.diagram?.type==='inquiry')?`<a class="back-link" href="#inquiry">${t('Return to Inquiry and investigation','返回探索與研究課題')}</a>`:'';
 const presentationReturn=s.items.every(q=>q.id.startsWith('PD'))?`<a class="back-link" href="#presentation">${t('Return to Presentation of data','返回數據的表達課題')}</a>`:'';
 const measurementReturn=s.items.every(q=>q.id.startsWith('ME'))?`<a class="back-link" href="#measurement">${t('Return to Errors in measurement','返回量度的誤差課題')}</a>`:'';
 const centralReturn=s.items.every(q=>q.id.startsWith('CT'))?`<a class="back-link" href="#central-tendency">${t('Return to Measures of central tendency','返回集中趨勢的度量課題')}</a>`:'';
 const organisationReturn = s.items.every(q => q.id.startsWith('OD')) ? `<a class="back-link" href="#organisation">${t('Return to Organisation of data','返回數據的組織課題')}</a>` : '';
 const coordinateReturn = s.items.every(q => q.id.startsWith('RC')) ? `<a class="back-link" href="#coordinates">${t('Return to Rectangular coordinates','返回直角坐標課題')}</a>` : '';
 const polygonReturn = s.items.every(q => q.id.startsWith('PG')) ? `<a class="back-link" href="#polygons">${t('Return to Polygons', '返回多邊形課題')}</a>` : '';
 return inquiryReturn+presentationReturn+measurementReturn+centralReturn+organisationReturn+coordinateReturn+polygonReturn+(s.items.every(q=>q.id.startsWith('AP'))?`<section class="panel"><h2>${t('Match the precision to the purpose','準確程度配合用途')}</h2><p>${t('State the rounding rule and keep meaningful zeros. Open estimation strategies remain wholly manual; a correct value does not verify a written argument.','說清捨入規則並保留有意義的零。開放估算策略全題人工評閱；數值正確並不核實書面論證。')}</p><a href="#estimation">${t('Return to approximation and estimation','返回近似值與估算')}</a></section>`:'')+(s.items.every(q=>q.id.startsWith('RP'))?`<section class="panel"><h2>${t('Keep the units and the fixed condition','保留單位及固定條件')}</h2><p>${t('Compare in common units; use the same ratio for direct proportion and its reciprocal for inverse proportion. Correct values do not verify written explanations.','統一單位再比較；正比例用相同比，反比例用倒數比。數值正確不代表理由已獲核實。')}</p><a href="#ratios">${t('Return to rates and ratios','返回率與比例')}</a></section>`:'')+(s.items.every(q=>q.id.startsWith('PC'))?`<section class="panel"><h2>${t('Name the base and track the changes','說清基準，追蹤變化')}</h2><p>${t('Multiply forwards, divide to recover, and keep each reference quantity explicit. Correct final values do not verify written explanations.','求新值用乘法，還原用除法，並清楚標明每個基準量。最終值正確不代表理由已獲核實。')}</p><a href="#percentages">${t('Return to percentages','返回百分法')}</a></section>`:'')+(s.items.every(q=>q.id.startsWith('GE'))?`<section class="panel"><h2>${t('A conclusion needs its givens and reasons','結論需要已知條件和理由')}</h2><p>${t('Name the pair, separate a premise from a conclusion and justify each step. A recorded proof remains manually reviewed, never automatically verified.','辨認角對、分清前提與結論，並逐步給理由。已記錄的證明仍須人工評閱，不會自動獲核實。')}</p><a href="#angles">${t('Return to the angles path','返回角的學習路線')}</a></section>`:'')+(s.items.every(q=>q.id.startsWith('EQ'))?`<section class="panel"><h2>${t('Preserve equality and interpret the result','保持等式成立並解釋結果')}</h2><p>${t('Test in the original equation, keep each operation equal on both sides, and check the situation’s units. Correct final answers do not verify written reasoning.','代入原方程、兩邊同作運算，並檢查情境單位。最終答案正確不代表書面推理已獲核實。')}</p><a href="#equations">${t('Return to the equations path','返回方程路線')}</a></section>`:'')+(s.items.every(q=>q.id.startsWith('EX'))?`<section class="panel"><h2>${t('Keep the meaning, not just the symbols','保留意思，不只記住符號')}</h2><p>${t('Read both ways, preserve grouping, and distinguish a proposed pattern from a supplied rule. Formula and pattern explanations remain manual evidence.','要能雙向理解、保留分組，並分清提出的規律與已知規則。公式和數列解釋仍屬人工評閱證據。')}</p><a href="#expressions">${t('Return to the expressions path','返回代數式路線')}</a></section>`:'')+(s.items.every(q=>q.id.startsWith('SN'))?`<section class="panel"><h2>${t('Carry the idea forward','把概念帶到下一步')}</h2><p>${t('Use a reference, read the operation, and distinguish a change from a final value. Correct numbers do not verify written explanations.','先定基準、讀清運算，並分清變化與最後數值。數值正確不代表書面解釋已獲核實。')}</p><a href="#signed">${t('Return to the three-session path','返回三節課路線')}</a></section>`:'')+title('Look at what you learned','看看這次的收穫',t('Review the answers, then choose one useful next step.','檢視答案，再選擇一個有幫助的下一步。'))+`<div class="result-grid"><div class="metric"><strong>${summary.automaticTotal?summary.correct+' / '+summary.automaticTotal:'—'}</strong><span>${t('Automatically checked answers correct','自動核對的答案正確')}</span></div><div class="metric"><strong>${s.mode==='check'&&summary.automaticTotal?summary.independentCorrect:'—'}</strong><span>${t('First independent answers correct','首次獨立作答正確')}</span></div><div class="metric"><strong>${summary.assisted}</strong><span>${t('Questions with help viewed','曾查看提示或答案')}</span></div><div class="metric"><strong>${summary.manualPending}</strong><span>${t('Manual responses/reasons awaiting review','待評閱的作答／理由')}</span></div></div>${summary.manualSubmitted?`<p class="notice">${t('Manual responses are excluded from the automatic-score denominator. A self-review is not an independent correctness judgement.','人工題目不計入自動分數的分母；自行評閱不代表已獲獨立核實。')}</p>`:''}<section class="panel"><h2>${t('Your question review','題目檢視')}</h2>${s.items.map((q,i)=>{const r=s.responses[i],last=checkedAttempt(q,r.attempts.at(-1),lang);return `<details class="review-row"><summary><span>${i+1}. ${esc(q.prompt[lang])}</span><span class="pill ${last?.status==='correct'?'success-pill':''}">${last?.status==='correct'?t('Correct','正確'):t('Review','待重溫')}</span></summary><div class="math-display">${math(q.math,q.id,lang)}</div><p>${t('Your answer','你的答案')}: ${esc((q.id.startsWith('BC')||q.id.startsWith('SN'))&&q.options?(optionLabel(q.options.find(o=>o.id===(last?.input??r.input))??{label:'—'},lang)):(q.id.startsWith('PD')||q.id.startsWith('ME'))&&q.options?(q.options.find(o=>o.id===(last?.input ?? r.input))?.label[lang]||'—'):q.id.startsWith('CT')?centralAnswerText(q,last?.input ?? r.input,lang):q.id.startsWith('OD')?organisationAnswerText(q,last?.input ?? r.input,lang):(last?.input ?? r.input))}</p><p>${esc(q.solution[lang])}</p>${(q.diagram?.type==='polygon-model'&&q.diagram.kind!=='properties')||(['coordinate-grid','short-division','signed-placement','estimation-receipt','percentage-offers','percentage-periods','ratio-link','ratio-plan-key'].includes(q.diagram?.type)||['SN03','GE08','GE09'].includes(q.id))?diagram(q,lang,true):q.diagram?.type==='inquiry'?inquiryWorked(q,lang):q.id.startsWith('PD')?presentationWorked(q,lang):q.id.startsWith('ME')?measurementWorked(q,lang):q.id.startsWith('CT')?centralWorked(q,lang):organisationSolution(q,lang)}${inequalitySolutionDiagram(q,lang)}${q.manualReason?`<p>${t('Your reason','你的理由')}: ${esc(r.reason)||t('No reason entered.','未填寫理由。')}</p><p>${r.manualReview==='self'&&r.reason.trim()?t('Self-reviewed; not independently verified.','已自行評閱，未經獨立核實。'):t('Manual review pending.','待人工評閱。')}</p>`:''}<p class="muted">${r.hint||r.solution?t('Help was viewed.','曾查看提示或答案。'):t('No help was viewed before submission.','作答前未查看提示或答案。')}</p></details>`;}).join('')}</section><div class="next-step panel"><div><h2>${t('Make the next step count','選擇下一步')}</h2><p>${t('Try fresh questions on the topics you want to strengthen.','以新題目鞏固想重溫的課題。')}</p></div>${button(t('New questions on these topics','同課題的新題目'),'retry-session',`data-session="${s.id}"`)}<a class="secondary" href="#progress">${t('View progress','查看紀錄')}</a></div>`;
}
function progressView(){
 const done=profile.sessions.filter(s=>s.completedAt),ind=done.filter(s=>s.mode==='check').reduce((n,s)=>n+evidenceSummary(s).independentCorrect,0);
 return title('Your progress, with context','有脈絡的學習紀錄',t('Study, assisted practice and independent answers tell you different things.','研習、使用提示的練習與獨立作答，各自提供不同的資訊。'))+`<div class="result-grid"><div class="metric"><strong>${profile.studied.length}</strong><span>${t('Guided examples studied','已研習引導例子')}</span></div><div class="metric"><strong>${done.filter(s=>s.mode!=='check').length}</strong><span>${t('Practice sessions completed','已完成練習')}</span></div><div class="metric"><strong>${done.filter(s=>s.mode==='check').length}</strong><span>${t('Independent checks completed','已完成獨立檢視')}</span></div><div class="metric"><strong>${ind}</strong><span>${t('Fresh first answers correct','新題首次作答正確')}</span></div></div><section class="panel"><h2>${t('Sessions','練習紀錄')}</h2>${profile.sessions.length?profile.sessions.slice().reverse().map(s=>`<a class="session-record" href="#session/${s.id}"><div><strong>${s.mode==='check'?t('Independent check','獨立檢視'):s.mode==='learn'?t('Guided practice','引導練習'):t('Practice','練習')}</strong><span>${new Date(s.createdAt).toLocaleDateString(lang==='zh'?'zh-HK':'en-GB')} · ${s.items.length} ${t('questions','題')}</span></div><span class="pill">${s.completedAt?t('Review','檢視'):t(`Resume ${s.index+1}/${s.items.length}`,`繼續 ${s.index+1}/${s.items.length}`)}</span></a>`).join(''):`<div class="empty-state"><h3>${t('A fresh start','由這裏開始')}</h3><p>${t('Your sessions will appear here when you begin.','開始練習後，紀錄便會顯示於此。')}</p><a class="primary" href="#setup/practice">${t('Start sample practice','開始示例練習')}</a></div>`}</section><div class="two-columns"><section class="panel"><h2>${t('Learners on this device','此裝置的學習者')}</h2><p>${t('Profiles separate local work; they are not password-protected accounts.','個人檔案可分開儲存本機紀錄，並非設有密碼的帳戶。')}</p><form id="profile-form"><label>${t('New learner name','新學習者名稱')}<input name="name" maxlength="40" required placeholder="${t('e.g. Learner 2','例如：學習者 2')}"></label>${button(t('Add learner','新增學習者'),'add-profile','type="submit"','true')}</form></section><section class="panel"><h2>${t('Keep a backup','保留備份')}</h2><p>${t('Export only this learner’s work. Import replaces this learner’s local work after a review step.','只匯出目前學習者的資料。匯入前可先檢視，確認後會取代目前學習者的本機紀錄。')}</p>${button(t('Export progress','匯出進度'),'export-progress','',true)}<details class="import-panel"><summary>${t('Import a backup','匯入備份')}</summary><label>${t('Choose a progress backup file','選擇學習進度備份檔')}<input id="progress-import-file" type="file" accept=".json,application/json"></label><label>${t('Or paste the backup file contents','或貼上備份檔內容')}<textarea id="progress-import" rows="5"></textarea></label>${button(t('Review import','檢視匯入資料'),'review-progress','',true)}<div id="import-review"></div></details><details><summary>${t('Reset this learner','重設目前學習者')}</summary><p>${t('Other learners and other websites are unaffected. Export a backup first if needed.','不會影響其他學習者或網站；如有需要，請先匯出備份。')}</p>${button(t('Clear this learner’s work','清除此學習者紀錄'),'reset-profile','',true)}</details></section></div>`;
}
function paperView(){
 const spec=profile.paper;
 return title('A paper, made your way','按需要製作練習紙',t('Choose sample questions, adjust the working space, and keep a reproducible copy.','選擇示例題目、調整作答空間，並保留可重現的副本。'))+`<div class="paper-builder"><section class="panel"><form id="paper-setup"><fieldset><legend>${t('Question sets','題組')}</legend><div class="paper-family-list">${families.map(f=>`<label><input name="family" type="checkbox" value="${f.id}" ${f.development||!defaultFamily(f)?'':'checked'}>${esc(f.title[lang])}${f.classification==='integrated-statement'?' · '+t('S1 investigation · manual review','中一探究活動 · 人工評閱'):f.classification==='non-foundation'?' · '+t('Non-foundation','非基礎'):f.classification==='enrichment'?' · '+t('Optional enrichment','選修增潤'):f.id==='RI09'?' · '+t('Optional · manual','選修 · 人手評閱'):''}${f.development?' · '+t('Development example','開發示例'):''}</label>`).join('')}</div></fieldset><div class="form-row"><label>${t('Questions','題數')}<select name="count">${[3,6,9,12].map(n=>`<option ${n===6?'selected':''}>${n}</option>`).join('')}</select></label>${button(t('Build a new paper','建立新練習紙'),'build-paper','type="submit"')}</div></form><details class="import-panel"><summary>${t('Reopen a saved paper','重新開啟已儲存的練習紙')}</summary><label>${t('Paste the saved specification','貼上已儲存的練習紙規格')}<textarea id="paper-import" rows="4" maxlength="1000000"></textarea></label>${button(t('Reopen paper','重新開啟練習紙'),'import-paper','',true)}<p class="muted">${t('A paper specification contains questions and layout, not learner answers.','練習紙規格包含題目及版面，不包含學習者答案。')}</p></details></section>${spec?`<section class="panel"><div class="form-row"><label class="grow">${t('Paper title','練習紙標題')}<input id="paper-title" value="${esc(spec.title)}" maxlength="100"></label><label>${t('Paper language','練習紙語言')}<select id="paper-lang"><option value="en" ${spec.lang==='en'?'selected':''}>English</option><option value="zh" ${spec.lang==='zh'?'selected':''}>繁體中文</option></select></label></div><h2>${t('Arrange & adjust','編排及調整')}</h2><div class="paper-edit-list">${spec.items.map((item,i)=>`<div class="paper-edit-row"><div><strong>${i+1}. ${esc(families.find(f=>f.id===item.question.id).title[lang])}</strong><small>${esc(item.question.math)}</small></div><label>${t('Marks','分數')}<input type="number" min="1" max="20" value="${item.marks}" data-paper-index="${i}" data-field="marks"></label><label>${t('Lines','行數')}<input type="number" min="1" max="6" value="${item.lines}" data-paper-index="${i}" data-field="lines"></label><button class="icon-button" data-action="paper-up" data-index="${i}" aria-label="${t(`Move question ${i+1} up`,`把第 ${i+1} 題上移`)}" ${i===0?'disabled':''}>↑</button><button class="icon-button" data-action="paper-down" data-index="${i}" aria-label="${t(`Move question ${i+1} down`,`把第 ${i+1} 題下移`)}" ${i===spec.items.length-1?'disabled':''}>↓</button></div>`).join('')}</div><div class="paper-actions">${button(t('Print / save PDF','列印／儲存 PDF'),'print-paper')}${button(t('Download student sheet','下載學生練習紙'),'download-paper','',true)}${button(t('Download solutions','下載答案'),'download-key','',true)}${button(t('Save paper specification','儲存練習紙規格'),'export-paper','',true)}</div><p class="muted">${t('Use the browser’s Save as PDF destination. Downloads are self-contained printable HTML.','可於瀏覽器列印選擇「儲存為 PDF」。下載檔為可獨立開啟及列印的 HTML。')}</p></section><section class="paper-preview"><div class="section-heading"><h2>${t('Print preview','列印預覽')}</h2><button class="secondary" data-action="toggle-key">${paperKey?t('Student sheet','學生練習紙'):t('Show solutions','顯示答案')}</button></div><p class="muted">${t('Paper ID','練習紙編號')}: <span id="paper-id">…</span> · A4</p><div class="paper-preview-scroll"><div id="paper-pages"></div></div></section>`:`<section class="empty-state paper-empty"><span class="activity-icon">${icon('paper')}</span><h2>${t('Start with a few good questions','由幾道好題目開始')}</h2><p>${t('Your paper and matching solutions will appear here.','練習紙及配對答案會顯示於此。')}</p></section>`}</div>`;
}
function aboutView(){return title('A bounded teaching pilot','逐步建立的教學試點',t(`${lessonTopics.length} topic paths are available as author drafts. The broader course remains planned.`,`現有 ${lessonTopics.length} 個主題路徑，均為作者草稿。其餘課程仍在規劃中。`))+`<div class="two-columns"><section class="panel"><h2>${t('Available in this draft','目前初稿內容')}</h2><ul><li>${t(`${authoredLessons.length} bilingual lessons and ${authoredFamilies.length} curriculum question families.`,`現有 ${authoredLessons.length} 課雙語教材及 ${authoredFamilies.length} 類課程題型。`)}</li><li>${t('Six retained development examples, labelled separately.','另外保留六種開發示例，並另作標示。')}</li><li>${t('237 mapped objectives across 52 topics; completed curriculum coverage is not claimed.','52 個課題、237 項學習重點記錄；尚未宣稱完成課程覆蓋。')}</li><li>${t('Local profiles, exact checking within declared contracts, and matching A4 student/key exports.','本機學習者記錄、有限格式內的準確核對，以及配對的 A4 學生紙和解答。')}</li></ul><a href="#signed">${t('Open the signed-number path','開啟有向數路線')}</a><h3>${t('Next','下一步')}</h3><p>${t('The topic drafts await independent review of the mathematics, language and classroom use. No score predicts a school or DSE grade.','各主題草稿尚待獨立評審其數學內容、語文及課堂應用。分數不能預測校內或文憑試成績。')}</p></section><section class="panel"><h2>${t('Sources and boundaries','資料來源與範圍')}</h2><p>${t('The map follows EDB 2017 learning content, junior 2020 notes and compulsory notes updated December 2021. All practice tasks are original project-authored work. M1/M2 and examination profiles are not included in this pilot.','課程地圖依據教育局 2017 年學習內容、2020 年初中補充說明，以及 2021 年 12 月更新的必修部分說明。有向數題目由本項目原創；本試點不包括 M1/M2 或考試藍圖。')}</p><a href="../planning/source-register.md" target="_blank" rel="noopener">${t('Source register','資料來源記錄')}</a><h3>${t('Your data','你的資料')}</h3><p>${t('Work stays in this browser, without sign-in or external progress storage. Export backups before moving devices. P2 uses a separate local namespace; a P1 backup can be reviewed and imported. Profiles are not password-protected accounts.','資料保留在此瀏覽器，不設登入或外部進度儲存。轉用裝置前請匯出備份。P2 使用獨立的本機儲存範圍，可評閱後匯入 P1 備份；學習者記錄並非受密碼保護的帳戶。')}</p></section></div>`;}
function notFound(){return title('Let’s find your place','找回你的學習位置')+`<div class="empty-state"><p>${t('This page or session is not available in the current profile.','目前的學習者檔案沒有此頁面或練習紀錄。')}</p><a class="primary" href="#home">${t('Back to overview','返回總覽')}</a></div>`;}
async function refreshPaper(){if(!profile.paper)return;const current=profile.paper,pages=document.querySelector('#paper-pages'),id=document.querySelector('#paper-id');if(pages)pages.innerHTML='';if(id)id.textContent='…';const result=await preparePreview(current);if(!result||profile.paper!==current)return;const target=document.querySelector('#paper-pages'),label=document.querySelector('#paper-id');if(target)target.innerHTML=renderPaper(result.spec,result.fingerprint,paperKey);if(label)label.textContent=result.fingerprint.slice(0,12);}
function render(){
 backupReview.cancel();
 const parts=(location.hash.slice(1)||'home').split('/'),page=parts[0];menuOpen=false;
 let content;
 if(page==='inquiry')content=inquiryHub(lang,profile.studied);else if(page==='presentation')content=presentationHub(lang,profile.studied);else if(page==='measurement')content=measurementHub(lang,profile.studied);else if(page==='central-tendency')content=centralHub(lang,profile.studied);else if(page==='organisation')content=organisationHub(lang,profile.studied);else if(page==='coordinates')content=coordinateHub(lang,profile.studied);else if(page==='polygons')content=polygonHub(lang,profile.studied);else if(page==='indices')content=indexHub(lang,profile.studied);else if(page==='inequalities')content=inequalityHub(lang,profile.studied);else if(page==='rational')content=rationalHub(lang,profile.studied);else if(page==='estimation')content=estimationHub(lang,profile.studied);else if(page==='ratios')content=ratioHub(lang,profile.studied);else if(page==='percentages')content=percentageHub(lang,profile.studied);else if(page==='basic')content=basicHub(lang,profile.studied);else if(page==='angles')content=angleHub(lang,profile.studied);else if(page==='equations')content=equationHub(lang,profile.studied);else if(page==='expressions')content=expressionHub(lang,profile.studied);else if(page==='signed')content=signedHub(lang,profile.studied);else if(page==='lesson'){const lesson=authoredLessons.find(l=>l.id===parts[1]);if(lesson){const key='lesson:'+lesson.id+':v'+(lesson.studyVersion||1);if(!profile.studied.includes(key)){profile.studied.push(key);profile.studied=profile.studied.slice(-100);save();}content=lesson.id.startsWith('IQ')?inquiryLessonView(lesson,lang,inquirySettings[lesson.id]):lesson.id.startsWith('PD')?presentationLessonView(lesson,lang,presentationSettings):lesson.id.startsWith('ME')?measurementLessonView(lesson,lang,measurementSettings):lesson.id.startsWith('CT')?centralLessonView(lesson,lang,centralWait,centralCandidate):lesson.id.startsWith('OD')?organisationLessonView(lesson,lang,groupingWidth):lesson.id.startsWith('RC')?coordinateLessonView(lesson,lang,coordinateMirror):lesson.id.startsWith('PG')?polygonLessonView(lesson,lang,polygonTurn):lesson.id.startsWith('IX')?indexLessonView(lesson.id,lang):lesson.id.startsWith('LI')?inequalityLessonView(lesson.id,lang):lesson.id.startsWith('RI')?rationalLessonView(lesson.id,lang):lesson.id.startsWith('AP')?estimationLessonView(lesson.id,lang):lesson.id.startsWith('RP')?ratioLessonView(lesson.id,lang):lesson.id.startsWith('PC')?percentageLessonView(lesson.id,lang):lesson.id.startsWith('BC')?basicLessonView(lesson.id,lang,basicFirstDivisor):lesson.id.startsWith('GE')?angleLessonView(lesson.id,lang):lesson.id.startsWith('EQ')?equationLessonView(lesson.id,lang):lesson.id.startsWith('EX')?expressionLessonView(lesson.id,lang):signedLessonView(lesson.id,lang,signedStudyPoint);}else content=notFound();}else if(page==='home')content=home();else if(page==='catalogue')content=catalogueView();else if(page==='year'&&/^S[1-6]$/.test(parts[1]))content=catalogueView(parts[1]);else if(page==='topic')content=topicView(parts[1]);else if(page==='setup')content=setup(['check','learn'].includes(parts[1])?parts[1]:'practice');else if(page==='learn')content=learnView(parts[1]);else if(page==='session')content=sessionView(active());else if(page==='progress')content=progressView();else if(page==='paper')content=paperView();else if(page==='about')content=aboutView();else content=notFound();
 content+=linkedInquiryActivity(page,lang);
 shell(content,['session','learn','setup'].includes(page)?'setup':page==='lesson'?(parts[1]?.startsWith('IQ')?'inquiry':parts[1]?.startsWith('PD')?'presentation':parts[1]?.startsWith('ME')?'measurement':parts[1]?.startsWith('CT')?'central-tendency':parts[1]?.startsWith('OD')?'organisation':parts[1]?.startsWith('RC')?'coordinates':parts[1]?.startsWith('PG')?'polygons':parts[1]?.startsWith('IX')?'indices':parts[1]?.startsWith('LI')?'inequalities':parts[1]?.startsWith('RI')?'rational':parts[1]?.startsWith('AP')?'estimation':parts[1]?.startsWith('RP')?'ratios':parts[1]?.startsWith('PC')?'percentages':parts[1]?.startsWith('BC')?'basic':parts[1]?.startsWith('GE')?'angles':parts[1]?.startsWith('EQ')?'equations':parts[1]?.startsWith('EX')?'expressions':'signed'):page==='year'?'catalogue':page);
 if(page==='catalogue'||page==='year')filterCatalogue();if(page==='paper'&&profile.paper)refreshPaper().catch(err=>error(err.message));
}
function download(filename,text,type='application/json'){
 const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function start(ids,mode,count){
 const s=avoidExposedExamples(createSession(ids,seed(),mode,count),profile.sessions,[...recordedInquiryExamples(profile.studied),...recordedPresentationExamples(profile.studied),...recordedMeasurementExamples(profile.studied),...recordedCentralExamples(profile.studied),...recordedOrganisationExamples(profile.studied),...recordedCoordinateExamples(profile.studied),...recordedPolygonExamples(profile.studied),...recordedIndexExamples(profile.studied),...recordedInequalityExamples(profile.studied),...recordedConstructionExamples(profile.studied),...recordedSurdExamples(profile.studied),...recordedRationalExamples(profile.studied),...recordedEstimationExamples(profile.studied),...recordedRatioExamples(profile.studied),...recordedPercentageExamples(profile.studied),...recordedBasicExamples(profile.studied),...recordedLessonExamples(profile.studied),...recordedExpressionExamples(profile.studied),...recordedEquationExamples(profile.studied),...recordedAngleExamples(profile.studied)]);
  profile.sessions.push(s);if(profile.sessions.length>100)profile.sessions.shift();save();go((mode==='learn'?'learn/':'session/')+s.id);
}
function error(message){let el=document.querySelector('#action-error');if(!el){el=document.createElement('div');el.id='action-error';el.className='notice warning';el.setAttribute('role','alert');document.querySelector('#main').prepend(el);}el.textContent=message;el.scrollIntoView({block:'nearest'});}
root.addEventListener('submit',e=>{
 e.preventDefault();try{
  if(e.target.id==='session-setup'){const data=new FormData(e.target);start(data.getAll('family'),data.get('mode'),Number(data.get('count')));}
  if(e.target.id==='answer-form'){
   const s=active(),r=s.responses[s.index],data=new FormData(e.target);setReason(s,s.index,String(data.get('reason')||''));currentFeedback=answer(s,s.index,String(data.get('answer')||''),lang);save();render();document.querySelector('.feedback')?.focus();
  }
  if(e.target.id==='profile-form'){
   if(registry.profiles.length>=10)throw new Error(t('Use up to 10 profiles on this device.','此裝置最多可建立 10 個學習者檔案。'));
   const name=String(new FormData(e.target).get('name')).trim();if(!name)throw new Error(t('Enter a name.','請輸入名稱。'));
   const id='learner-'+seed();registry.profiles.push({id,name});registry.active=id;repo.saveRegistry(registry);profile=freshProfile(id,name);storageIssue=repo.volatile?'unavailable':'';save();go('progress');render();
  }
  if(e.target.id==='paper-setup'){const data=new FormData(e.target);profile.paper=createPaper(data.getAll('family'),seed(),Number(data.get('count')),lang);save();render();}
 }catch(err){error(err.message);}
});
root.addEventListener('input',e=>{
 if(e.target.dataset?.odRow!==undefined||e.target.dataset?.odWidth!==undefined){updateFrequencyEntry(e.target);return;}
 if(e.target.id==='progress-import'){
  document.querySelector('#progress-import-file').value='';
  clearBackupReview();
 }
 const s=active();
 if(s&&['sci-coefficient','sci-exponent'].includes(e.target.id)){
  const field=document.querySelector('#answer-input'), c=document.querySelector('#sci-coefficient').value, x=document.querySelector('#sci-exponent').value;
  field.value=c.trim()||x.trim()?c+' × 10^'+x:'';
  field.dispatchEvent(new Event('input',{bubbles:true}));
 }
 if(s&&e.target.name==='answer'){
 const coeff=document.querySelector('#sci-coefficient'),expo=document.querySelector('#sci-exponent');
 if(coeff&&expo){const pair=splitSciDraft(e.target.value)||['','']; if(coeff.value.trim()!==pair[0])coeff.value=pair[0]; if(expo.value.trim()!==pair[1])expo.value=pair[1];}setAnswerDraft(s,s.index,e.target.value);const radixPreviewEl=document.querySelector('#radix-preview');if(radixPreviewEl)radixPreviewEl.innerHTML=radixPreview(e.target.value,s.items[s.index].contract.outputBase);const ixPreview=document.querySelector('#index-preview');if(ixPreview)ixPreview.innerHTML=indexMath(e.target.value);const preview=document.querySelector('#surd-preview');if(preview)preview.innerHTML=surdPreview(e.target.value,lang);const ineqPreview=document.querySelector('#inequality-preview');if(ineqPreview)ineqPreview.innerHTML=inequalityPreview(e.target.value,lang);save();const status=document.querySelector('#reason-review-status');if(status&&s.items[s.index].manualReason)status.textContent=reasonReviewText(s.responses[s.index]);}
 if(s&&e.target.name==='reason'){setReason(s,s.index,e.target.value);save();const review=document.querySelector('[data-action="self-review"]'),status=document.querySelector('#reason-review-status');if(review)review.disabled=!s.responses[s.index].reason.trim();if(status)status.textContent=s.responses[s.index].attempts.length?reasonReviewText(s.responses[s.index]):'';}
 if(e.target.id==='catalogue-search'){filters.q=e.target.value.slice(0,100);saveFilters();filterCatalogue();}
 if(e.target.id==='paper-title'&&profile.paper){profile.paper.title=e.target.value;save();refreshPaper().catch(err=>error(err.message));}
});
root.addEventListener('change',e=>{
 if(e.target.id==='progress-import-file'){
  document.querySelector('#progress-import').value='';
  clearBackupReview();
 }
 try{
  if(e.target.id==='me-graduation'){
   measurementSettings.step=Number(e.target.value);
   document.querySelector('#me-graduation-result').innerHTML=meGraduationResult(measurementSettings.step,lang);
  }
  if(e.target.id==='me-stack-count'){
   measurementSettings.count=Number(e.target.value);
   document.querySelector('#me-stack-result').innerHTML=meStackResult(measurementSettings.count,lang);
  }
  if(e.target.name==='sn-study-tick'){
   signedStudyPoint=e.target.value;
   document.querySelector('#sn-study-result').textContent=signedStudyMessage(signedStudyPoint,lang);
  }
  if(e.target.id==='bc-first'){
   basicFirstDivisor=Number(e.target.value);
   document.querySelector('#bc-ladder-result').innerHTML=basicLadderResult(basicFirstDivisor,lang);
  }
  if(e.target.dataset.iqLesson){
   const id=e.target.dataset.iqLesson,value=Number(e.target.value);
   document.querySelector('#iq-result').innerHTML=inquiryExploreResult(id,value,lang);
   inquirySettings[id]=value;
  }
  if(e.target.dataset.pdExplore){
   const activity=e.target.dataset.pdExplore,value=e.target.value;
   const html=pdExploreResult(activity,value,lang);
   presentationSettings[activity]=value;
   document.querySelector('#pd-'+activity+'-result').innerHTML=html;
  }
  if(e.target.id==='ct-candidate'){
   centralCandidate=Number(e.target.value);document.querySelector('#ct-candidate-result').innerHTML=ctCandidateResult(centralCandidate,lang);
  }
  if(e.target.id==='ct-last-wait'){
   centralWait=Number(e.target.value);document.querySelector('#ct-comparison').innerHTML=centralComparison(centralWait,lang);
  }
  if(e.target.id==='od-group-width'){
   groupingWidth=Number(e.target.value);
   document.querySelector('#od-group-result').innerHTML=groupingExplorerTable(groupingWidth,lang);
   document.querySelector('#od-group-reason').textContent=groupingExplorerReason(groupingWidth,lang);
  }
  if(e.target.id==='rc-mirror' && coordinateMirrors.includes(Number(e.target.value))){
   coordinateMirror=Number(e.target.value);
   document.querySelector('#rc-mirror-prompt').innerHTML=diagram(coordinateMirrorExample(coordinateMirror),lang);
   document.querySelector('#rc-mirror-result').innerHTML=coordinateMirrorResult(coordinateMirror,lang);
  }
  if(e.target.id==='pg-turn' && polygonLessonTurns.includes(Number(e.target.value))){
   polygonTurn=Number(e.target.value);
   document.querySelector('#pg-turn-result').textContent=polygonTurnResult(polygonTurn,lang);
  }
  if(e.target.id==='profile-select'){registry.active=e.target.value;repo.saveRegistry(registry);profile=repo.load(registry.active,registry.profiles.find(p=>p.id===registry.active).name);storageIssue=repo.volatile?'unavailable':'';currentFeedback=null;go('home');render();}
  if(e.target.id==='year-filter'){filters.year=e.target.value;saveFilters();if(location.hash.startsWith('#year/'))go(filters.year==='all'?'catalogue':'year/'+filters.year);else filterCatalogue();}
  if(e.target.id==='class-filter'){filters.classification=e.target.value;saveFilters();filterCatalogue();}
  if(e.target.id==='paper-lang'){
   const paper=profile.paper,titleInput=document.querySelector('#paper-title');
   paper.title=paper.items[0]?.question.id.startsWith('EQ')
    ?localizedPaperTitle(paper,e.target.value,'EQ',[equationUnitTitle,...equationLessons.map(lesson=>lesson.title)])
    :paper.items[0]?.question.id.startsWith('GE')
     ?localizedPaperTitle(paper,e.target.value,'GE',[angleUnitTitle,...angleLessons.map(lesson=>lesson.title)])
     :paper.items[0]?.question.id.startsWith('PG')
       ?localizedPaperTitle(paper,e.target.value,'PG',[...Object.values(polygonPaperTitles),...polygonLessons.map(lesson=>lesson.title)])
       :paper.items[0]?.question.id.startsWith('RC')
         ?localizedPaperTitle(paper,e.target.value,'RC',[coordinateUnitTitle,...coordinateLessons.map(lesson=>lesson.title)])
         :paper.items[0]?.question.id.startsWith('OD')
           ?localizedPaperTitle(paper,e.target.value,'OD',[organisationUnitTitle,...organisationLessons.map(lesson=>lesson.title)])
           :paper.items[0]?.question.id.startsWith('PD')
             ?localizedPaperTitle(paper,e.target.value,'PD',[presentationUnitTitle,...presentationLessons.map(lesson=>lesson.title)])
             :paper.items[0]?.question.id.startsWith('CT')
               ?localizedPaperTitle(paper,e.target.value,'CT',[centralUnitTitle,...centralLessons.map(lesson=>lesson.title)])
               :expressionPaperTitle(paper,e.target.value);
   if(titleInput)titleInput.value=paper.title;
   paper.lang=e.target.value;save();refreshPaper().catch(err=>error(err.message));
  }
  if(e.target.dataset.paperIndex!==undefined){const item=profile.paper.items[Number(e.target.dataset.paperIndex)],field=e.target.dataset.field,n=Number(e.target.value);if(!Number.isInteger(n)||n<1||n>(field==='marks'?20:6))throw new Error(t('Choose a value in the shown range.','請在顯示範圍內選擇數值。'));item[field]=n;save();refreshPaper().catch(err=>error(err.message));}
 }catch(err){error(err.message);}
});
root.addEventListener('keydown',handleCoordinatePlot);
root.addEventListener('click',handleCoordinatePlot);
root.addEventListener('click',async e=>{
 const control=e.target.closest('[data-action]');if(!control)return;const action=control.dataset.action;
 if(control.type==='submit'&&control.form)return;
 try{
  if(action==='no-mode'){
   const field=document.querySelector('#answer-input');field.value='∅';field.dispatchEvent(new Event('input',{bubbles:true}));field.focus();field.select();
  }
  if(action==='language'){lang=lang==='en'?'zh':'en';const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url);render();}
  if(action==='menu')setMenu(!menuOpen);
  if(action==='clear-filters'){filters={q:'',year:'all',classification:'all'};saveFilters();go('catalogue');render();}
  if(action==='start-topic'){
   const topic=control.dataset.topic;
   const available=families.filter(f=>f.topic===topic&&defaultFamily(f));
   const authored=available.filter(f=>!f.development);
   const ids=(authored.length?authored:available).map(f=>f.id);
   const fullTopic=['js-1','js-2','js-3','js-5','js-6','js-7','js-8','js-19','js-20','js-26','js-28','js-29','js-30','js-32'].includes(topic);
   const count=fullTopic?ids.length:['js-14','js-15'].includes(topic)?8:4;
   start(ids,'practice',count);
  }
  if(action==='indices-practice'||action==='indices-check')start([...indexFamilies,...scientificFamilies].map(f=>f.id),action==='indices-check'?'check':'practice',8);
  if(action==='indices-paper'){profile.paper=createPaper([...indexFamilies,...scientificFamilies].map(f=>f.id),seed(),8,lang);save();go('paper');}
  if(action==='hex-paper'){profile.paper=createPaper(['IX10'],seed(),6,lang);save();go('paper');}
  if(action==='binary-paper'){profile.paper=createPaper(['IX08','IX09'],seed(),6,lang);save();go('paper');}
  if(action==='indices-lesson-practice'||action==='indices-lesson-check'){const lesson=indicesLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');start(lesson.families,action==='indices-lesson-check'?'check':'learn',4);}
  if(action==='construction-paper'){profile.paper=createPaper(['RI09'],seed(),1,lang);save();go('paper');}
  if(action==='surds-practice'||action==='surds-check')start(surdFamilies.map(f=>f.id),action==='surds-check'?'check':'practice',4);
  if(action==='surds-paper'){profile.paper=createPaper(surdFamilies.map(f=>f.id),seed(),8,lang);save();go('paper');}
  if(action==='inequality-context-practice'||action==='inequality-context-check')start(inequalityContextFamilies.map(f=>f.id),action==='inequality-context-check'?'check':'practice',4);
  if(action==='inequality-context-paper'){profile.paper=createPaper(inequalityContextFamilies.map(f=>f.id),seed(),8,lang);save();go('paper');}
  if(action==='inequality-unit-check')start([...inequalityConceptFamilies,...inequalitySolvingFamilies,...inequalityContextFamilies].map(f=>f.id),'check',8);
  if(action==='inequality-solving-practice'||action==='inequality-solving-check')start(inequalitySolvingFamilies.map(f=>f.id),action==='inequality-solving-check'?'check':'practice',4);
  if(action==='inequality-solving-paper'){profile.paper=createPaper(inequalitySolvingFamilies.map(f=>f.id),seed(),8,lang);save();go('paper');}
  if(action==='inequalities-practice'||action==='inequalities-check')start(inequalityConceptFamilies.map(f=>f.id),action==='inequalities-check'?'check':'practice',4);
  if(action==='inequalities-paper'){profile.paper=createPaper(inequalityConceptFamilies.map(f=>f.id),seed(),8,lang);save();go('paper');}
  if(action==='inequalities-lesson-practice'||action==='inequalities-lesson-check'){const lesson=inequalityLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');start(lesson.families,action==='inequalities-lesson-check'?'check':'learn',4);}
  if(action==='rational-practice'||action==='rational-check')start(rationalFamilies.map(f=>f.id),action==='rational-check'?'check':'practice',4);
  if(action==='rational-paper'){profile.paper=createPaper(rationalFamilies.map(f=>f.id),seed(),4,lang);save();go('paper');}
  if(action==='rational-lesson-practice'||action==='rational-lesson-check'){const lesson=allRationalLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');start(lesson.families,action==='rational-lesson-check'?'check':lesson.optional?'practice':'learn',lesson.optional?1:4);}
  if(action==='estimation-practice'||action==='estimation-check')start(estimationCoreFamilies.map(f=>f.id),action==='estimation-check'?'check':'practice',estimationCoreFamilies.length);
  if(action==='estimation-paper'||action==='estimation-lesson-paper'){
   const lesson=estimationLessons.find(l=>l.id===control.dataset.lesson);
   const ids=action==='estimation-paper'?estimationCoreFamilies.map(f=>f.id):lesson?.families;
   if(!ids)throw Error('Unknown estimation lesson.');
   profile.paper=createPaper(ids,seed(),ids.length,lang);
   profile.paper.title=lesson?lesson.title[lang]:t('Approximate values and numerical estimation','近似值與數值估算');
   save();go('paper');
  }
  if(action==='estimation-lesson-practice'||action==='estimation-lesson-check'){const lesson=estimationLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');start(lesson.families,action==='estimation-lesson-check'?'check':'learn',lesson.optional?1:Math.max(4,lesson.families.length));}
  if(action==='ratios-practice'||action==='ratios-check')start(ratioFamilies.map(f=>f.id),action==='ratios-check'?'check':'practice',ratioFamilies.length);
  if(action==='ratios-paper'||action==='ratios-lesson-paper'){
   const lesson=ratioLessons.find(l=>l.id===control.dataset.lesson);
   const ids=action==='ratios-paper'?ratioFamilies.map(f=>f.id):lesson?.families;
   if(!ids)throw Error('Unknown ratio lesson.');
   profile.paper=createPaper(ids,seed(),ids.length,lang);
   profile.paper.title=lesson?lesson.title[lang]:t('Rates, ratios and proportions','率、比及比例');
   save();go('paper');
  }
  if(action==='ratios-lesson-practice'||action==='ratios-lesson-check'){const lesson=ratioLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');start(lesson.families,action==='ratios-lesson-check'?'check':'learn',4);}
  if(action==='percentages-practice'||action==='percentages-check')start(percentageFamilies.map(f=>f.id),action==='percentages-check'?'check':'practice',percentageFamilies.length);
  if(action==='percentages-paper'||action==='percentages-lesson-paper'){
   const lesson=percentageLessons.find(l=>l.id===control.dataset.lesson);
   const ids=action==='percentages-paper'?percentageFamilies.map(f=>f.id):lesson?.families;
   if(!ids)throw Error('Unknown percentages lesson.');
   profile.paper=createPaper(ids,seed(),ids.length,lang);
   profile.paper.title=lesson?lesson.title[lang]:t('Using percentages','百分法');
   save();go('paper');
  }
  if(action==='percentages-lesson-practice'||action==='percentages-lesson-check'){const lesson=percentageLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');start(lesson.families,action==='percentages-lesson-check'?'check':'learn',4);}
  if(action==='basic-practice'||action==='basic-check')start(basicFamilies.map(f=>f.id),action==='basic-check'?'check':'practice',basicFamilies.length);
  if(action==='basic-paper'){profile.paper=createPaper(basicFamilies.map(f=>f.id),seed(),basicFamilies.length,lang);save();go('paper');}
  if(action==='basic-lesson-paper'){const lesson=basicLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');profile.paper=createPaper(lesson.families,seed(),lesson.families.length,lang);save();go('paper');}
  if(action==='basic-lesson-practice'||action==='basic-lesson-check'){const lesson=basicLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');start(lesson.families,action==='basic-lesson-check'?'check':'learn',lesson.id==='BC-L4'?lesson.families.length:4);}
  if (action === 'polygons-mixed-paper') {
    const ids = polygonFamilies.map(f => f.id);
    profile.paper = createPaper(ids, seed(), ids.length, lang);
    profile.paper.title = polygonPaperTitles.all[lang];
    save(); go('paper');
  }
  const topicAction = /^(coordinates|polygons|organisation|central-tendency|measurement|presentation|inquiry)-(practice|check|paper)$/.exec(action);
  if (topicAction) {
    const topic = lessonTopics.find(t => t.route === topicAction[1]);
    const lesson = topic.lessons.find(l => l.id === control.dataset.lesson);
    if (control.dataset.lesson && !lesson) throw Error('Unknown lesson.');
    const ids = lesson ? lesson.families : topic.families.filter(defaultFamily).map(f => f.id);
    const count = lesson && (topic.route === 'coordinates' || lesson.classification === 'foundation') ? 4 : ids.length;
    if (topicAction[2] === 'paper') {
      profile.paper = createPaper(ids, seed(), ['coordinates','polygons','organisation','presentation','central-tendency'].includes(topic.route) ? ids.length : count, lang);
      if (topic.route === 'central-tendency') profile.paper.title = (lesson?.title || centralUnitTitle)[lang];
      if (topic.route === 'presentation') profile.paper.title = (lesson?.title || presentationUnitTitle)[lang];
      if (topic.route === 'organisation') profile.paper.title = (lesson?.title || organisationUnitTitle)[lang];
      if (topic.route === 'coordinates') profile.paper.title = (lesson?.title || coordinateUnitTitle)[lang];
      if (topic.route === 'polygons') profile.paper.title = (lesson?.title || polygonPaperTitles.foundation)[lang];
      save(); go('paper');
    } else {
      start(ids, topicAction[2], count);
    }
  }
  if(action==='angles-practice'||action==='angles-check')start(angleFamilies.map(f=>f.id),action==='angles-check'?'check':'practice',angleFamilies.length);
  if(action==='angles-paper'||action==='angle-lesson-paper'){
   const lesson=angleLessons.find(l=>l.id===control.dataset.lesson);
   const ids=action==='angles-paper'?angleFamilies.map(f=>f.id):lesson?.families;
   if(!ids)throw Error('Unknown angles lesson.');
   profile.paper=createPaper(ids,seed(),ids.length,lang);
   profile.paper.title=lesson?lesson.title[lang]:angleUnitTitle[lang];
   save();go('paper');
  }
  if(action==='angle-lesson-practice'||action==='angle-lesson-check'){const lesson=angleLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');start(lesson.families,action==='angle-lesson-check'?'check':'learn',4);}
  if(action==='equations-practice'||action==='equations-check')start(equationFamilies.map(f=>f.id),action==='equations-check'?'check':'practice',equationFamilies.length);
  if(action==='equations-paper'||action==='equation-lesson-paper'){
   const lesson=equationLessons.find(l=>l.id===control.dataset.lesson);
   const ids=action==='equations-paper'?equationFamilies.map(f=>f.id):lesson?.families;
   if(!ids)throw Error('Unknown equations lesson.');
   profile.paper=createPaper(ids,seed(),ids.length,lang);
   profile.paper.title=lesson?lesson.title[lang]:equationUnitTitle[lang];
   save();go('paper');
  }
  if(action==='equation-lesson-practice'||action==='equation-lesson-check'){const lesson=equationLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');start(lesson.families,action==='equation-lesson-check'?'check':'learn',4);}
  if(action==='expressions-practice'||action==='expressions-check')start(expressionFamilies.map(f=>f.id),action==='expressions-check'?'check':'practice',expressionFamilies.length);
  if(action==='expressions-paper'||action==='expression-lesson-paper'){
   const lesson=expressionLessons.find(l=>l.id===control.dataset.lesson);
   const ids=action==='expressions-paper'?expressionFamilies.map(f=>f.id):lesson?.families;
   if(!ids)throw Error('Unknown expressions lesson.');
   profile.paper=createPaper(ids,seed(),ids.length,lang);
   profile.paper.title=lesson?lesson.title[lang]:expressionUnitTitle[lang];
   save();go('paper');
  }
  if(action==='expression-lesson-practice'||action==='expression-lesson-check'){const lesson=expressionLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');start(lesson.families,action==='expression-lesson-check'?'check':'learn',4);}
  if(action==='signed-practice'||action==='signed-check')start(curriculumFamilies.map(f=>f.id),action==='signed-check'?'check':'practice',curriculumFamilies.length);
  if(action==='signed-paper'||action==='signed-lesson-paper'){
   const lesson=signedLessons.find(l=>l.id===control.dataset.lesson);
   const ids=action==='signed-paper'?curriculumFamilies.map(f=>f.id):lesson?.families;
   if(!ids)throw Error('Unknown Directed Numbers lesson.');
   profile.paper=createPaper(ids,seed(),ids.length,lang);
   profile.paper.title=lesson?lesson.title.en+' · '+lesson.title.zh:'Directed numbers · 有向數';
   save();go('paper');
  }
  if(action==='lesson-practice'||action==='lesson-check'){const lesson=signedLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');start(lesson.families,action==='lesson-check'?'check':'learn',lesson.id==='SN-L4'?lesson.families.length:4);}
  if(action==='begin-after-learn'){if(!profile.studied.includes(control.dataset.session)){profile.studied.push(control.dataset.session);profile.studied=profile.studied.slice(-100);}save();go('session/'+control.dataset.session);}
  if(['hint','solution','self-review','next'].includes(action)){
   const s=active(),r=s.responses[s.index];if(action==='hint')r.hint=true;if(action==='solution'){e.preventDefault();r.solution=!r.solution;if(!r.solution)r.solution=true;}
   if(action==='self-review')selfReviewReason(s,s.index);
   if(action==='next'){if(!r.attempts.length)return;if(r.input!==r.attempts.at(-1).input)throw new Error(t('Check your revised answer before continuing.','繼續前，請先檢查已修改的答案。'));if(s.index===s.items.length-1)s.completedAt=new Date().toISOString();else s.index++;currentFeedback=null;}
   save();render();if(action==='next')document.querySelector('#main')?.focus();
  }
  if(action==='key'){const input=document.querySelector('#answer-input');if(input){const a=input.selectionStart??input.value.length,b=input.selectionEnd??a;const inserted=control.dataset.key==='sqrt('?'sqrt()':control.dataset.key;input.value=input.value.slice(0,a)+inserted+input.value.slice(b);input.focus();const caret=a+(control.dataset.key==='sqrt('?5:inserted.length);input.setSelectionRange(caret,caret);input.dispatchEvent(new Event('input',{bubbles:true}));}}
  if(action==='retry-session'){const s=profile.sessions.find(s=>s.id===control.dataset.session);start([...new Set(s.items.map(q=>q.id))],'check',s.items.length);}
  if(action==='export-progress')download('secondary-mathquiz-progress.json',JSON.stringify({kind:'secondary-mathquiz-progress',schema:1,profile},null,2));
  if(action==='review-progress'){
   clearBackupReview();
   const file=document.querySelector('#progress-import-file').files?.[0];
   const reviewed=file ? await backupReview.reviewFile(file,profile.id)
     : backupReview.review(JSON.parse(document.querySelector('#progress-import').value),profile.id);
   if(!reviewed)return;
   document.querySelector('#import-review').innerHTML=`<div class="notice"><p>${esc(t(`Ready to import ${reviewed.sessions} sessions into ${profile.name}. This replaces this profile’s current work.`,`將把 ${reviewed.sessions} 個練習紀錄匯入 ${profile.name}，並取代目前檔案的紀錄。`))}</p>${button(t('Replace this profile’s work','取代此學習者的紀錄'),'confirm-progress','',true)} ${button(t('Cancel import','取消匯入'),'cancel-progress','',true)}</div>`;
  }
  if(action==='confirm-progress'){profile=backupReview.apply(profile);save();render();}
  if(action==='cancel-progress')clearBackupReview();
  if(action==='reset-profile'){profile={...freshProfile(profile.id,profile.name),revision:profile.revision};save();render();}
  if(action==='import-paper'){const text=document.querySelector('#paper-import').value;if(text.length>1000000)throw Error('Paper too large.');profile.paper=validatePaper(JSON.parse(text));save();render();}
  if(action==='export-paper')download('secondary-mathquiz-paper.json',JSON.stringify(profile.paper,null,2));
  if(action==='paper-up'||action==='paper-down'){const i=Number(control.dataset.index),j=i+(action==='paper-up'?-1:1);if(j>=0&&j<profile.paper.items.length){[profile.paper.items[i],profile.paper.items[j]]=[profile.paper.items[j],profile.paper.items[i]];save();render();}}
  if(action==='toggle-key'){paperKey=!paperKey;render();}
  if(['print-paper','download-paper','download-key'].includes(action)){
   const key=action==='download-key'||action==='print-paper'&&paperKey,{spec,fingerprint:hash}=await preparePaper(profile.paper);
   if(action==='print-paper'){
    const frame=document.createElement('iframe');frame.className='print-frame';frame.title=t('Print paper','列印練習紙');frame.srcdoc=printableDocument(spec,hash,key);document.body.append(frame);frame.onload=()=>{frame.contentWindow.focus();frame.contentWindow.print();setTimeout(()=>frame.remove(),60000);};
   }else download(key?'Secondary_MathQuiz_Solutions.html':'Secondary_MathQuiz_Student_Paper.html',printableDocument(spec,hash,key),'text/html;charset=utf-8');
  }
 }catch(err){error(t('Unable to complete that action: ','未能完成：')+err.message);}
});
window.addEventListener('hashchange',()=>{currentFeedback=null;render();document.querySelector('#main')?.focus();window.scrollTo(0,0);});
window.addEventListener('storage',e=>{if(e.key===PREFIX+profile.id){storageIssue='conflict';updateStorageNotice();}});
// The skip link is an in-page focus action, not an application route.
window.addEventListener('click',e=>{
 if(e.target.closest?.('a.skip[href="#main"]')){e.preventDefault();if(menuOpen)setMenu(false);document.querySelector('#main')?.focus();}
});
window.addEventListener('keydown',e=>{
 if(!menuOpen)return;
 if(e.key==='Escape'){e.preventDefault();setMenu(false);}
 if(e.key==='Tab'){
  const controls=[...document.querySelectorAll('.sidebar a[href], .sidebar button')].filter(el=>el.getClientRects().length&&!el.disabled);
  const first=controls[0],last=controls.at(-1);
  if(!first)return;
  const current=document.activeElement;
  if(e.shiftKey&&(current===first||!controls.includes(current))){e.preventDefault();last.focus();}
  else if(!e.shiftKey&&(current===last||!controls.includes(current))){e.preventDefault();first.focus();}
 }
});
window.addEventListener('resize',()=>{if(menuOpen&&window.innerWidth>900)setMenu(false);});
try{
 const embedded=document.querySelector('#embedded-curriculum');
 if(embedded)catalogue=JSON.parse(embedded.textContent).records;
 else {const response=await fetch(new URL('../../curriculum/catalogue.json',import.meta.url));if(!response.ok)throw Error('Curriculum catalogue unavailable.');catalogue=(await response.json()).records;}
 const map=new Map();for(const r of catalogue){const key=r.stage+'-'+r.unit;if(!map.has(key))map.set(key,{key,stage:r.stage,title:r.unit_title,records:[]});map.get(key).records.push(r);}units=[...map.values()];
 render();
}catch(err){root.innerHTML=`<main class="loading"><h1>${t('The workspace could not load','未能載入學習空間')}</h1><p>${t('Open the self-contained Secondary_MathQuiz_Prototype.html directly. For the modular index.html, start the included local server and open its HTTP address.','請直接開啟獨立版 Secondary_MathQuiz_Prototype.html；如使用模組版 index.html，請啟動隨附的本機伺服器並開啟其 HTTP 網址。')}</p><p>${esc(err.message)}</p><button onclick="location.reload()">${t('Retry','重試')}</button></main>`;}
