import {seededRandom} from './fixtures.mjs';
import {dataText} from './organisation.mjs';

const pyRows=[
  [1,'choice','Write the equation for a turned triangle','為轉向的三角形列式'],
  [1,'number','Find the area of a missing square','求正方形的未知面積'],
  [1,'manual','Prove the theorem by rearranging triangles','重排三角形證明畢氏定理'],
  [2,'choice','Test three sides and locate the right angle','用三邊長判別直角的位置'],
  [2,'choice','Check a claim based on rounding','檢驗捨入後的推論'],
  [3,'number','Compare a diagonal with a walk along two edges','比較對角線與沿兩邊走的路程'],
  [3,'number','Find the height of a display','求展板的高度'],
  [3,'number','Use the shared height in two triangles','運用兩個三角形的共同高'],
  [3,'choice','Check a corner using exact distances','用準確距離檢驗一個角'],
  [4,'number','Scale a triple','把畢氏三元數按比例放大'],
  [4,'number','Generate a triple from two integers','由兩個整數產生畢氏三元數'],
  [4,'manual','Investigate consecutive sides','探究相差 1 的兩邊']
];
export const pythagorasFamilies=pyRows.map(([n,contract,en,zh],i)=>({
  id:'PY'+String(i+1).padStart(2,'0'),topic:'js-25',objective:'JS-25-'+n,contract,title:dataText(en,zh),
  classification:n===4?'enrichment':'foundation',state:'implemented-author-draft',version:1
}));
const pyText=dataText;
const pyTriples=[[3,4,5],[5,12,13],[8,15,17],[7,24,25],[12,16,20],[9,12,15],[6,8,10]];
const pyChoice=(id,en,zh=en)=>({id,label:pyText(en,zh)});
const pyUnit=s=>pyText(s,s);
const pyScale=(pick,k)=>pick(pyTriples).map(side=>side*k);

function pyEquation(pick){
  const names=pick(['ABC','PQR','KLM','XYZ']),turn=pick([0,1,2,3]),index=pick([0,1,2]);
  const vertices=names.slice(index)+names.slice(0,index),[A,B,C]=vertices;
  const a=A+B,b=B+C,c=A+C,equation=`${a}² + ${b}² = ${c}²`;
  return {model:{kind:'equation',vertices,turn},answer:c,
    options:[pyChoice(c,equation),pyChoice(a,`${b}² + ${c}² = ${a}²`),pyChoice(b,`${a}² + ${c}² = ${b}²`),pyChoice('sum',`${a} + ${b} = ${c}`)],
    prompt:pyText(`In △${names}, ∠${B} = 90°. Which equation follows? Name the hypotenuse and explain how you found it.`,`在 △${names} 中，∠${B} = 90°。哪條等式成立？指出斜邊並解釋判別方法。`),
    hint:pyText('Cover the right-angle mark with your finger. Which side does not touch that corner?','用手指蓋着直角標記。哪一邊不經過這個頂點？'),
    solution:pyText(`${c} is opposite the right angle at ${B}, so it is the hypotenuse. By Pythagoras’ theorem, ${equation}.`,`${c} 是直角 ∠${B} 的對邊，所以是斜邊。由畢氏定理得 ${equation}。`),
    reasonRubric:pyText('Identify the side opposite the marked right angle.','指出所標直角的對邊。')};
}
function pySquares(pick){
  const a=pick([3,4,5,6,7]),b=a+pick([1,2,3]),areas=[a*a,b*b,a*a+b*b],missing=pick([0,1,2]);
  const [u,v,w]=areas,sum=missing===2,calculation=sum?`${u} + ${v}`:`${w} − ${areas[1-missing]}`;
  return {model:{kind:'squares',a,b,areas,missing},answer:String(areas[missing]),answerUnit:pyUnit('cm²'),
    prompt:sum?pyText(`The squares on the two legs of a right-angled triangle have areas ${u} cm² and ${v} cm². Find the area in cm² of the square on the hypotenuse.`,
      `直角三角形兩條直角邊上的正方形面積分別為 ${u} cm² 和 ${v} cm²。求斜邊上的正方形面積（cm²）。`):
      pyText(`The square on the hypotenuse has area ${w} cm². The square on one leg has area ${areas[1-missing]} cm². Find the area in cm² of the square on the other leg.`,
        `斜邊上的正方形面積為 ${w} cm²，其中一條直角邊上的正方形面積為 ${areas[1-missing]} cm²。求另一條直角邊上的正方形面積（cm²）。`),
    hint:pyText('Which square has area equal to the sum of the other two areas? The labels already give areas.','哪個正方形的面積等於另外兩個的面積之和？圖中的數值已是面積。'),
    solution:pyText(`The hypotenuse square has the combined area of the two leg squares. The missing area is ${calculation} = ${areas[missing]} cm². The area equation is ${u} + ${v} = ${w}.`,
      `斜邊上的正方形面積等於兩條直角邊上的正方形面積之和。所求面積為 ${calculation} = ${areas[missing]} cm²，面積關係為 ${u} + ${v} = ${w}。`),
    reasonRubric:pyText('Use the areas directly and keep square units.','直接使用面積，並寫出平方單位。')};
}
function pyProof(pick){
  const letters=pick(['abc','pqr','xyz','uvw']),[a,b,c]=letters;
  return {model:{kind:'proof',letters},
    prompt:pyText(`Each large square has side ${a} + ${b}. Each contains four copies of a right-angled triangle with legs ${a}, ${b} and hypotenuse ${c}. Explain why the central gap on the left is a square. Compare the uncovered areas to prove Pythagoras’ theorem.`,
      `兩個大正方形的邊長都是 ${a} + ${b}，各放了四個全等的直角三角形，直角邊長為 ${a}、${b}，斜邊長為 ${c}。解釋左圖中央的空白部分為何是正方形，再比較兩圖的空白面積，證明畢氏定理。`),
    hint:pyText('At each vertex of the gap, the two acute angles and one angle of the gap form a straight angle. What is left after removing the same four triangles?','在空白部分的每個頂點，兩個銳角與一個內角合成平角。兩邊各移走相同的四個三角形後，還餘下甚麼？'),
    solution:pyText(`The two acute angles of the triangle total 90°. At each vertex of the gap they leave 180° − 90° = 90°. All four edges of the gap are hypotenuses of length ${c}, so the gap is a square of area ${c}². Equal outer areas lose the same four triangle areas. The two gaps on the right have areas ${a}² and ${b}². Hence ${a}² + ${b}² = ${c}².`,
      `直角三角形的兩個銳角之和是 90°。中央空白部分的每個內角為 180° − 90° = 90°，四邊都是長 ${c} 的斜邊，所以這是面積為 ${c}² 的正方形。兩個大正方形面積相等，各減去四個相同的三角形面積，餘下面積必相等。右圖兩個空白正方形的面積為 ${a}² 及 ${b}²，故 ${a}² + ${b}² = ${c}²。`),
    reasonRubric:pyText('Award one mark each for the right angles, the four equal sides and a valid area comparison.','直角的理由、四邊相等的理由及正確比較面積各佔 1 分。')};
}
function pyLocate(pick){
  const [a,b,h]=pyScale(pick,pick([1,2,3])),c=h+pick([0,0,1,h-b>1?-1:1]);
  const vertices=pick(['ABC','BCA','CAB','ACB','BAC','CBA']),[A,B,C]=vertices,right=c===h;
  const sides={[A]:b,[B]:c,[C]:a};
  const work=`${a}² + ${b}² = ${a*a+b*b} ${right?'=':'≠'} ${c}²${right?'':' = '+c*c}`;
  return {model:{kind:'locate',a,b,c,vertices},answer:right?B:'none',
    options:[...['A','B','C'].map(v=>pyChoice(v,'∠'+v)),pyChoice('none','No right angle','沒有直角')],
    prompt:pyText(`In △ABC, AB = ${sides.C} cm, BC = ${sides.A} cm and AC = ${sides.B} cm. Which angle, if any, is 90°? Justify your answer using all three lengths.`,`在 △ABC 中，AB = ${sides.C} cm，BC = ${sides.A} cm，AC = ${sides.B} cm。哪個角是直角？也可能沒有直角。用三邊長說明理由。`),
    hint:pyText('Find the longest side. Its opposite angle is the only possible right angle.','先找出最長邊。只有它的對角才可能是直角。'),
    solution:pyText(`${A}${C} is longest. ${work}. `+(right?`By the converse of Pythagoras’ theorem, ∠${B} = 90° because it is opposite ${A}${C}.`:'A right-angled triangle would satisfy the equality, so none of the angles is 90°.'),
      `${A}${C} 最長。${work}。`+(right?`由畢氏定理的逆定理，${A}${C} 的對角 ∠${B} = 90°。`:'若是直角三角形，等式必成立，所以沒有直角。')),
    reasonRubric:pyText('Check the longest side against the other two and interpret the equality or mismatch.','比較最長邊的平方和另兩邊的平方和，並解釋結果。')};
}
function pyRounding(pick){
  const [a,b,h]=pyScale(pick,1),d=h*10+pick([-3,-2,-1,0,1,2,3]),c=d/10,right=d===10*h;
  const lhs=a*a+b*b,rhs=d*d/100;
  return {model:{kind:'rounding',a,b,c},answer:right?'exact':'miss',
    options:[pyChoice('rounded','Yes. Any match after rounding proves a right angle.','是。只要捨入後的數值符合等式，便能證明有直角。'),
      pyChoice('exact','Yes. The exact squared lengths satisfy the equality.','是。準確邊長的平方符合等式。'),
      pyChoice('miss','No. The exact squared lengths fail the test.','否。準確邊長的平方不符合等式。'),
      pyChoice('unknown','We must measure an angle first.','必須先量度一個角。')],
    prompt:pyText(`A triangle has exact side lengths ${a}, ${b} and ${c} cm. A pupil uses the nearest whole centimetre for the longest side and gets ${a}² + ${b}² = ${h}². Is the triangle right-angled? Choose the valid conclusion and show an exact check.`,
      `某三角形的準確邊長為 ${a}、${b} 和 ${c} cm。一名同學把最長邊捨入至最接近的整厘米，得 ${a}² + ${b}² = ${h}²。這是直角三角形嗎？選出正確的結論，並用準確值驗算。`),
    hint:pyText('Use the given lengths before any rounding. You can multiply all three lengths by 10 first.','使用捨入前的邊長。可先把三邊長同乘 10。'),
    solution:pyText(`${a}² + ${b}² = ${lhs} and ${c}² = ${rhs}. `+(right?'The exact values agree. The converse proves there is a right angle.':'The exact values differ. A right angle would require equality. Rounding hid the difference.'),
      `${a}² + ${b}² = ${lhs}，${c}² = ${rhs}。`+(right?'準確值相等，由畢氏定理的逆定理可知有直角。':'準確值不相等。若有直角，兩者必相等。捨入掩蓋了差異。')),
    reasonRubric:pyText('Show both exact results before deciding.','列出兩個準確結果才作判斷。')};
}
function pyShortcut(pick){
  const [a,b,c]=pyScale(pick,pick([2,3,4,5])),saved=a+b-c;
  return {model:{kind:'shortcut',a,b},answer:String(saved),answerUnit:pyUnit('m'),
    prompt:pyText(`A rectangular playground is ${b} m long and ${a*100} cm wide. From P to R you can walk along the edges via Q or straight across. How many metres does the diagonal save?`,
      `長方形操場長 ${b} m，闊 ${a*100} cm。從 P 到 R，可沿兩邊經 Q 步行，亦可沿對角線直走。沿對角線可少走多少米？`),
    hint:pyText('Convert the width to metres. Which length is the hypotenuse? Compare the two routes.','把闊度化為米。哪一段是斜邊？比較兩條路線。'),
    solution:pyText(`${a*100} cm = ${a} m. The rectangle gives ∠PQR = 90°. PR² = ${a}² + ${b}² = ${c*c}, so PR = √${c*c} = ${c} m. The two edges total ${a+b} m. The saving is ${a+b} − ${c} = ${saved} m.`,
      `${a*100} cm = ${a} m。長方形的 ∠PQR = 90°，PR² = ${a}² + ${b}² = ${c*c}，所以 PR = √${c*c} = ${c} m。沿兩邊要走 ${a+b} m，因此可少走 ${a+b} − ${c} = ${saved} m。`),
    reasonRubric:pyText('Check the common unit, right angle and subtraction of the diagonal from the edge route.','核對單位和直角，並用沿兩邊的路程減去對角線長度。')};
}
function pyDisplay(pick){
  const [a,b,c]=pyScale(pick,pick([5,6,8,10]));
  return {model:{kind:'display',a,c},answer:String(b),answerUnit:pyUnit('cm'),
    prompt:pyText(`A display stands perpendicular to a shelf at B. A straight support joins its top A to C on the shelf. AC = ${c} cm and BC = ${a} cm. Find the height AB in cm and explain your choice of square root.`,
      `展板在 B 處垂直於層板。一支直撐桿由頂端 A 連至層板上的 C。已知 AC = ${c} cm，BC = ${a} cm。求高度 AB（cm），並解釋如何選取平方根。`),
    hint:pyText('The support is opposite the right angle. Start with AC² = AB² + BC².','撐桿是直角的對邊。先寫 AC² = AB² + BC²。'),
    solution:pyText(`Since ∠ABC = 90°, AC is the hypotenuse. AB² = ${c}² − ${a}² = ${c*c} − ${a*a} = ${b*b}. A height is positive, so AB = √${b*b} = ${b} cm. This is shorter than the support.`,
      `因 ∠ABC = 90°，AC 是斜邊。AB² = ${c}² − ${a}² = ${c*c} − ${a*a} = ${b*b}。高度取正值，所以 AB = √${b*b} = ${b} cm，比撐桿短。`),
    reasonRubric:pyText('Subtract the known leg square from the hypotenuse square and justify the positive length.','以斜邊長的平方減去已知直角邊長的平方，並解釋為何取正值。')};
}
function pyTruss(pick){
  const [h,u,v]=pick([[12,5,9],[8,6,15],[15,8,20],[20,15,21],[24,7,10],[12,9,16],[24,10,18]]);
  const k=pick([1,2,3]),bd=u*k,dc=v*k,ad=h*k,ab=Math.sqrt(bd*bd+ad*ad),ac=Math.sqrt(dc*dc+ad*ad);
  return {model:{kind:'truss',bd,dc,ab},answer:String(ac),answerUnit:pyUnit('cm'),marks:4,
    prompt:pyText(`On a model roof, D lies between B and C, and AD is perpendicular to BC. AB = ${ab} cm, BD = ${bd} cm and DC = ${dc} cm. Find AC in cm. Show how both right-angled triangles help.`,
      `在屋頂模型中，D 在 B、C 之間，AD 垂直於 BC。已知 AB = ${ab} cm，BD = ${bd} cm，DC = ${dc} cm。求 AC（cm），並展示如何運用兩個直角三角形。`),
    hint:pyText('Which side is shared? Find its square in △ABD before using △ACD.','哪一邊是公用邊？先在 △ABD 求它的長度的平方，再考慮 △ACD。'),
    solution:pyText(`Both triangles are right-angled at D. In △ABD, AD² = ${ab}² − ${bd}² = ${ad*ad}. In △ACD, AC² = AD² + ${dc}² = ${ad*ad} + ${dc*dc} = ${ac*ac}. Thus AC = √${ac*ac} = ${ac} cm.`,
      `兩個三角形在 D 處都有直角。在 △ABD 中，AD² = ${ab}² − ${bd}² = ${ad*ad}。在 △ACD 中，AC² = AD² + ${dc}² = ${ad*ad} + ${dc*dc} = ${ac*ac}。所以 AC = √${ac*ac} = ${ac} cm。`),
    reasonRubric:pyText('Look for a correct equation in each triangle. Carrying AD² straight into the second equation is valid.','檢查兩個三角形的等式。可以直接把 AD² 代入第二條等式。')};
}
function pyCorner(pick){
  const [a,b,h]=pyScale(pick,pick([1,2,3])),d=100*h+pick([0,0,-5,10]),right=d===100*h;
  const u=100*a,v=100*b;
  return {model:{kind:'corner',a,b,d},answer:right?'yes':'no',
    options:[pyChoice('yes','Yes, the edges are perpendicular.','是，兩邊互相垂直。'),pyChoice('no','No, the edges are not perpendicular.','否，兩邊不互相垂直。'),pyChoice('unknown','There is too little information.','資料不足。')],
    prompt:pyText(`Two straight garden edges meet at O. Marks P and Q lie on the two edges. OP = ${a} m, OQ = ${b} m and PQ = ${d} cm. Treat all distances as exact. Are the edges perpendicular? Show a check in centimetres.`,
      `花園的兩條直邊相交於 O。P 和 Q 分別在兩邊上。OP = ${a} m，OQ = ${b} m，PQ = ${d} cm。各距離均為準確值。兩邊是否互相垂直？以厘米為單位驗算。`),
    hint:pyText('Convert OP and OQ to centimetres. If ∠POQ were a right angle, which length would be the hypotenuse?','把 OP 和 OQ 化為厘米。若 ∠POQ 是直角，哪一邊是斜邊？'),
    solution:pyText(`OP = ${u} cm and OQ = ${v} cm. OP² + OQ² = ${u*u+v*v} cm². PQ² = ${d*d} cm². `+(right?'The values agree, so the converse gives ∠POQ = 90°. The edges are perpendicular.':'The values differ. A right angle at O would give equality, so the edges are not perpendicular.'),
      `OP = ${u} cm，OQ = ${v} cm。OP² + OQ² = ${u*u+v*v} cm²，PQ² = ${d*d} cm²。`+(right?'兩者相等，由畢氏定理的逆定理得 ∠POQ = 90°，兩邊互相垂直。':'兩者不相等。若 ∠POQ 是直角，等式必成立，所以兩邊不互相垂直。')),
    reasonRubric:pyText('Use the same unit throughout and link the square comparison to the angle at O.','統一單位，並根據平方的比較判斷 O 處的角。')};
}
function pyMultiple(pick){
  const [a,b,c]=pick(pyTriples),k=pick([2,3,4,5,6,7]);
  return {model:{kind:'multiple',a,b,c,k},answer:String(b*k),
    prompt:pyText(`Multiply each member of (${a}, ${b}, ${c}) by the same positive integer to get (${a*k}, x, ${c*k}). Find x. Explain why scaling every member of a Pythagorean triple always works.`,
      `把 (${a}, ${b}, ${c}) 的每個數同乘一個正整數，得到 (${a*k}, x, ${c*k})。求 x。解釋為何任何畢氏三元數同乘一個正整數後仍是畢氏三元數。`),
    hint:pyText('Find the scale factor. If each length is multiplied by k, what happens to its square?','先求放大倍數。若每個長度都乘 k，它的平方會怎樣改變？'),
    solution:pyText(`The factor is ${c*k} ÷ ${c} = ${k}, so x = ${b} × ${k} = ${b*k}. If a² + b² = c², multiplying both sides by k² gives (ka)² + (kb)² = (kc)². All three numbers remain positive integers.`,
      `倍數是 ${c*k} ÷ ${c} = ${k}，故 x = ${b} × ${k} = ${b*k}。若 a² + b² = c²，兩邊同乘 k² 得 (ka)² + (kb)² = (kc)²，三個數仍是正整數。`),
    reasonRubric:pyText('Explain why all three squares change by the factor k².','解釋三個平方數如何同時變為原來的 k² 倍。')};
}
export function pyTriple(m,n){
  return [m*m-n*n,2*m*n,m*m+n*n];
}
function pyGenerate(pick){
  const m=pick([3,4,5,6,7,8]),n=pick(Array.from({length:m-1},(_,i)=>i+1));
  const [a,b,c]=pyTriple(m,n);
  return {model:{kind:'generate',m,n},answer:String(c),
    prompt:pyText(`For integers m > n > 0, use a = m² − n², b = 2mn and c = m² + n². Take m = ${m} and n = ${n}. Enter c and show that the three numbers form a Pythagorean triple.`,
      `整數 m、n 滿足 m > n > 0。設 a = m² − n²，b = 2mn，c = m² + n²。取 m = ${m}，n = ${n}。填寫 c，並驗證這三個數是畢氏三元數。`),
    hint:pyText('Square m and n separately. Compare a² + b² with c² after substitution.','分別求 m 和 n 的平方。代入後比較 a² + b² 和 c²。'),
    solution:pyText(`a = ${m*m} − ${n*n} = ${a}, b = 2 × ${m} × ${n} = ${b}, c = ${m*m} + ${n*n} = ${c}. Check ${a}² + ${b}² = ${a*a} + ${b*b} = ${c*c} = ${c}². All three are positive integers.`,
      `a = ${m*m} − ${n*n} = ${a}，b = 2 × ${m} × ${n} = ${b}，c = ${m*m} + ${n*n} = ${c}。驗算得 ${a}² + ${b}² = ${a*a} + ${b*b} = ${c*c} = ${c}²，三者均為正整數。`),
    reasonRubric:pyText('Require values for a and b and a numerical check of the equality.','須列出 a、b 的值，並用數值驗證等式。')};
}
function pyConsecutive(pick){
  const a=pick([7,9,11,13,15,17]),b=(a*a-1)/2,c=b+1;
  return {model:{kind:'consecutive',a},
    prompt:pyText(`Study (3, 4, 5) and (5, 12, 13). Find a Pythagorean triple (${a}, b, b + 1). Check it. Give a rule for b that works for any odd first number a ≥ 3, and explain why it gives an integer.`,
      `觀察 (3, 4, 5) 和 (5, 12, 13)。找出形如 (${a}, b, b + 1) 的畢氏三元數並驗算。當第一個數 a 是任何不小於 3 的奇數時，寫出求 b 的規律，並解釋為何 b 是整數。`),
    hint:pyText('Extend a square of side b to side b + 1. Count two strips of b squares and one corner.','把邊長 b 的正方形擴大至邊長 b + 1。數一數新增的兩排各 b 個小正方形和角落的一格。'),
    solution:pyText(`The extra area is (b + 1)² − b² = 2b + 1. Set it equal to a², so b = (a² − 1) ÷ 2. For odd a ≥ 3, a² − 1 is positive and even. Here b = (${a*a} − 1) ÷ 2 = ${b}. Check (${a}, ${b}, ${c}) using ${a*a} + ${b*b} = ${c*c} = ${c}².`,
      `新增面積為 (b + 1)² − b² = 2b + 1。令它等於 a²，得 b = (a² − 1) ÷ 2。當 a 為不小於 3 的奇數時，a² − 1 是正偶數。本題 b = (${a*a} − 1) ÷ 2 = ${b}。驗算 (${a}, ${b}, ${c}) 得 ${a*a} + ${b*b} = ${c*c} = ${c}²。`),
    reasonRubric:pyText('Award one mark each for a checked triple, a rule with a reason and an explanation of why b is an integer.','三元數及驗算、有理據的規律、說明結果是整數各佔 1 分。')};
}
const pyTasks=[pyEquation,pySquares,pyProof,pyLocate,pyRounding,pyShortcut,pyDisplay,pyTruss,pyCorner,pyMultiple,pyGenerate,pyConsecutive];
export function generatePythagoras(id,seed,version=1){
  const i=pythagorasFamilies.findIndex(f=>f.id===id),family=pythagorasFamilies[i];
  if(!family||version!==1||typeof seed!=='string'||seed.length>80)throw Error('Pythagoras question version unavailable.');
  const rand=seededRandom(id+':'+seed),pick=values=>values[Math.floor(rand()*values.length)];
  const q=pyTasks[i](pick),contract={type:family.contract};
  if(q.options)for(let j=q.options.length-1;j>0;j--){
    const k=Math.floor(rand()*(j+1));
    [q.options[j],q.options[k]]=[q.options[k],q.options[j]];
  }
  if(family.contract!=='manual')contract.answer=q.answer;
  if(family.contract==='number')contract.form='number-literal';
  return {id,seed,version,objective:family.objective,classification:family.classification,resourceState:'author-draft',contract,
    manualReason:true,marks:family.contract==='manual'?3:2,lines:family.contract==='manual'?6:4,math:'',
    diagram:{type:'pythagoras'},exposureKey:id+':'+JSON.stringify(q.model),...q};
}
