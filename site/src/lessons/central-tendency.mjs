import {dataText} from '../math/organisation.mjs';
import {generateCentral} from '../math/central-tendency.mjs';

export const centralUnitTitle=dataText('Measures of central tendency','集中趨勢的度量');

export const centralLessons=[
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

export function centralLessonExamples(lesson,version=lesson.studyVersion || 1){
  const examples=version===1?lesson.examples:lesson.examples.concat(lesson.addedExamples || []);
  return examples.map(([id,n])=>generateCentral(id,`lesson-${id}-${n}`));
}

export function recordedCentralExamples(studied){
  return centralLessons.flatMap(lesson=>{
    const prefix='lesson:'+lesson.id+':v';
    if(lesson.studyVersion&&studied.includes(prefix+lesson.studyVersion))return centralLessonExamples(lesson);
    return studied.includes(prefix+'1')?centralLessonExamples(lesson,1):[];
  });
}
