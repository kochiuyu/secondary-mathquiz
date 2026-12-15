import {dataText} from './organisation.mjs';
export function slopeProblem(kind,pick){
 const t=dataText,a=pick([-6,-5,-3,-1,0,1,2,4,5]),b=pick([-5,-4,-2,0,2,3,4,6]);
 const h=pick([2,3,4]),k=pick([-3,-2,-1,1,2,3]),dx=kind===14?0:kind===16?h*k:h,dy=kind===16?-h:h*k;
 const x=a+dx,y=b+dy,A='A('+a+', '+b+')',B='B('+x+', '+y+')',ends=A+', '+B+'. ';
 const model={kind,a,b,x,y},why=t('Show the horizontal and vertical changes and justify the result.','寫出水平及鉛垂變化量，並解釋結果。');
 const make=(prompt,hint,solution,answer,reasonRubric=why)=>({model,prompt,hint,solution,reasonRubric,...(answer===undefined?{}:{answer:String(answer)})});
 const hint=t('Subtract in the same order on both axes.','兩軸的坐標要按相同次序相減。');
 if(kind===13){
  const calc='m = ('+y+' − ('+b+')) / ('+x+' − ('+a+')) = '+dy+' / '+dx+' = '+k+'.';
  return make(t(ends+'Find the slope of AB.',ends+'求 AB 的斜率。'),hint,t(calc,calc),k);
 }
 if(kind===14)return make(t(ends+'A pupil gives slope zero. Explain the error and give the slope of a horizontal line.',ends+'同學說斜率是零。解釋錯處，並寫出水平線的斜率。'),hint,
 t('The run is zero. Division by zero is undefined, so vertical AB has no defined slope. A horizontal line has zero rise and nonzero run, so its slope is 0.','水平變化量為零，不能除以零，所以鉛垂線 AB 的斜率沒有定義。水平線的鉛垂變化量為零，水平變化量不為零，故斜率為 0。'));
 if(kind<=16){
  const par=kind===15,c=a,d=b+3,r=a+2,s=d+2*k;
  Object.assign(model,{c,d,r,s});
  const given=ends+'C('+c+', '+d+'), D('+r+', t). AB '+(par?'∥':'⟂')+' CD. ';
  const calc='m(AB) = '+dy+'/('+dx+'). m(CD) = '+k+'. t = '+d+' + 2 × ('+k+') = '+s+'.';
  return make(t(given+'Find t.',given+'求 t。'),par?t('Distinct parallel lines have equal slopes here.','這兩條平行直線的斜率相等。'):t('The two slopes multiply to −1.','兩斜率的積為 −1。'),
   t((par?'Equal slopes. ':'Use the negative reciprocal. ')+calc,(par?'兩斜率相等。':'取負倒數。')+calc),s);
 }
 const c=a-dy,d=b+dx;
 const proof=t('Show both calculations, state the relationship and give the conclusion.','列出兩項計算，指出關係，並寫出結論。');
 if(kind===17){
  Object.assign(model,{c,d});
  const given=ends+'C('+c+', '+d+'). ';
  const calc='m(AB) = '+k+', m(AC) = '+dx+'/('+(-dy)+'). ';
  return make(t(given+'Prove that ∠BAC is a right angle.',given+'證明 ∠BAC 是直角。'),t('Compare slopes through A.','比較經過 A 的兩條直線的斜率。'),
   t(calc+'Their product is −1. Thus AB ⟂ AC and ∠BAC = 90°.',calc+'兩斜率的積為 −1，故 AB ⟂ AC，∠BAC = 90°。'),undefined,proof);
 }
 const r=a+4,s=b+1;
 Object.assign(model,{c:x+4,d:y+1,r,s});
 const given=ends+'C('+(x+4)+', '+(y+1)+'), D('+r+', '+s+'). ';
 const calc='M(AC) = (('+a+' + ('+(x+4)+'))/2, ('+b+' + ('+(y+1)+'))/2), M(BD) = (('+x+' + ('+r+'))/2, ('+y+' + ('+s+'))/2). ';
 const mid='('+((a+x+4)/2)+', '+((b+y+1)/2)+')';
 return make(t(given+'Prove ABCD is a parallelogram.',given+'證明 ABCD 是平行四邊形。'),t('Compare the diagonal midpoints.','比較兩條對角線的中點。'),
 t(calc+'Both equal '+mid+'. The diagonals bisect each other, so ABCD is a parallelogram.',calc+'兩者均為 '+mid+'。對角線互相平分，故 ABCD 是平行四邊形。'),undefined,proof);
}
