import {generateExpression,expressionExposureKey} from '../math/expressions.mjs';
export const expressionLessons=[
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
export function expressionLessonExamples(lesson,studyVersion=lesson.studyVersion){
 const ids=studyVersion===1?lesson.families.filter(id=>id<='EX06'):lesson.families;
 return ids.map((id,i)=>generateExpression(id,lesson.id+':model-'+i,studyVersion===1?1:undefined));
}
const expressionStaticModels={
 'EX-L1':[['EX01',{kind:'words',a:3,b:2,mode:'scale-sum'}],['EX01',{kind:'words',a:3,b:5,mode:'less-than'}],['EX01',{kind:'words',a:3,b:5,mode:'subtract-from'}],['EX02',{kind:'reading',mode:'grouped',a:3,b:2}],['EX02',{kind:'reading',mode:'two-variables'}],['EX03',{kind:'area-formula',shape:'triangle'}],['EX03',{kind:'area-formula',shape:'rectangle'}]],
 'EX-L2':[['EX04',{kind:'open-sequence',rule:'triangular',start:1,terms:[1,3,6,10]}],['EX04',{kind:'open-sequence',rule:'square',start:1,terms:[1,4,9,16]}],['EX05',{kind:'general-term',rule:'triangular',n:6}]],
 'EX-L3':[['EX06',{kind:'machine',rule:'square-plus',b:1,input:-2}],['EX06',{kind:'machine',rule:'affine',a:3,b:2,input:4}],['EX05',{kind:'general-term',rule:'square',n:3}]]
};
export const expressionUnitTitle={en:'Algebraic expressions',zh:'代數式'};
export function expressionPaperTitle(paper,lang){
 if(!paper.items.every(item=>item.question.id.startsWith('EX')))return paper.title;
 const titles=[expressionUnitTitle,...expressionLessons.map(lesson=>lesson.title)];
 return titles.find(title=>title[paper.lang]===paper.title)?.[lang]??paper.title;
}
export const squareStudyInputs=[6,3,0,-4];
const expressionReviewModels={
 'EX-L1':[['EX07',{kind:'grouped-reading',reading:'whole-square'}],['EX07',{kind:'grouped-reading',reading:'two-squares'}],['EX07',{kind:'grouped-reading',reading:'divisor',k:4}]],
 'EX-L2':[['EX08',{kind:'bead-pattern',perColumn:3,perEnd:2}]],
 'EX-L3':squareStudyInputs.map(halves=>['EX09',{kind:'square-contexts',halves}])
};
export function recordedExpressionExamples(studied){
 return expressionLessons.flatMap(lesson=>{
  const prefix='lesson:'+lesson.id+':v';
  const version=studied.includes(prefix+lesson.studyVersion)?lesson.studyVersion:1;
  if(!studied.includes(prefix+version))return [];
  const authored=version===1?expressionStaticModels[lesson.id]:[...expressionStaticModels[lesson.id],...expressionReviewModels[lesson.id]];
  return [...expressionLessonExamples(lesson,version),...authored.map(([id,model])=>({id,exposureKey:expressionExposureKey(id,model)}))];
 });
}
