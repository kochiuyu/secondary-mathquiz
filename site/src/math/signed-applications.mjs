import {Q,scalar} from './exact.mjs';

const snWords=(en,zh)=>({en,zh});
export const snTickNames='ABCDEFGHI';

export function directedExposureKey(id,model){
 if(id==='SN09')return id+':'+JSON.stringify([model.initial,model.first,model.second]);
 if(id==='SN08')return id+':'+JSON.stringify([model.form,scalar(model.a).toString(),model.b,scalar(model.c).toString(),scalar(model.d).toString()]);
 return id+':'+JSON.stringify(model);
}

export function directedMethodQuestion(id,int,pick){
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
