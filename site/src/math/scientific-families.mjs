import {sciDecimalValue,compareSci} from './scientific-notation.mjs';
const sciLang=(en,zh=en)=>({en,zh});
export const scientificFamilies=[
 ['IX05','Write scientific notation','寫成科學記數法','scientific-notation'],
 ['IX06','Write an ordinary decimal','寫成普通十進數','scientific-notation'],
 ['IX07','Compare measurements in the same unit','比較同一單位的量度結果','choice'],
].map(([id,en,zh,contract])=>({id,title:sciLang(en,zh),objective:'JS-10-4',contract,topic:'js-10',version:1,classification:'foundation',state:'implemented-author-draft',source:'EDB JS 2017 and explanatory notes 2020, Unit 10; examples are author drafts'}));
const sciModes={
 IX05:['large','small','zero-index','internal-zero'],
 IX06:['large','small','zero-index','internal-zero'],
 IX07:['unlike-positive','unlike-negative','same-index','equal'],
};
export function generateScientificFamily(id,seed,version=1){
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
