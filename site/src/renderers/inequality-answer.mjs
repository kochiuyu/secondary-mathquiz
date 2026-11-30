import {parseLinearInequality,markInequality} from '../math/inequalities.mjs';
import {math,escape} from './math.mjs';
import {inequalityLine} from './inequality-diagrams.mjs';
export function inequalityPreview(input,lang='en'){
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
export function inequalitySolutionDiagram(q,lang='en'){
 if(q.contract?.type!=='linear-inequality')return '';
 return `<figure class="inequality-solution">${inequalityLine({type:'inequality-line',boundary:q.contract.boundary,relation:q.contract.relation.replace('<=','≤').replace('>=','≥')},lang)}<figcaption>${lang==='zh'?'參考數線；你的繪圖仍須人手評閱。':'Reference number line; your drawing still requires manual review.'}</figcaption></figure>`;
}
