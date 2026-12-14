import {dataText} from '../math/organisation.mjs';
import {generateGrouped,groupedFamilies} from '../math/grouped.mjs';

const gmLessonText=dataText;
export const groupedTitles={
  foundation:gmLessonText('Grouped data and weighted means','分組數據與加權平均數'),
  grouped:gmLessonText('Estimating the centre of grouped data','分組數據的集中趨勢'),
  weighted:gmLessonText('Weighted means in everyday decisions','生活中的加權平均數')
};
const gmLessons=[
  {
    title:gmLessonText('Estimate a mean and find the modal class','估計平均數與找出眾數組'),
    intro:gmLessonText('Group the same ten waits in different ways. Compare their exact mean with the estimates from class marks.','用不同方法把相同的十個輪候時間分組。比較準確平均數與用組中點計出的估計值。'),
    think:gmLessonText('Three passengers each waited at least 4 but less than 8 minutes. Must they have waited 18 minutes in total?','三名乘客每人等了最少 4 分鐘，但不足 8 分鐘。他們的總輪候時間一定是 18 分鐘嗎？'),
    reveal:gmLessonText('They could all have waited 5 minutes, giving 15 in total. Using the midpoint 6 for each person gives a useful estimate of 18 minutes.','三人可能各等了 5 分鐘，合共 15 分鐘。若用中點 6 代表每人的輪候時間，便可估計總時間為 18 分鐘。'),
    steps:[
      gmLessonText('Read 4 ≤ t < 8 as including 4 and excluding 8. The class mark is the midpoint, (4 + 8) ÷ 2 = 6. A wait of 8 minutes starts the next class.','4 ≤ t < 8 包括 4，但不包括 8。組中點是 (4 + 8) ÷ 2 = 6。等了 8 分鐘的乘客屬於下一組。'),
      gmLessonText('Estimate each class total by multiplying its class mark by its frequency. Add these products, then divide by the number of observations. An empty class contributes zero.','把每個組中點乘以該組的頻數，估計該組的總和。把乘積相加，再除以總頻數。頻數為零的組別對總和的貢獻是零。'),
      gmLessonText('For these equal-width classes, the modal class has the greatest frequency. Give all classes tied for the greatest frequency. An interval alone cannot tell us the most common exact wait.','這些組別的組距相同，頻數最高的一組是眾數組。若有多組並列最高，便須全部列出。單憑組別不能確定哪個輪候時間最常出現。')
    ]
  },
  {
    title:gmLessonText('Estimate a median on a cumulative frequency polygon','用累積頻數多邊形估計中位數'),
    intro:gmLessonText('Follow the halfway level across a graph. Test what happens when the halfway point lands on a class boundary.','沿總頻數一半的水平線讀圖，看看交點剛好在組界上時會怎樣。'),
    think:gmLessonText('Twenty waits are grouped. Four are below 5 minutes and twelve are below 9 minutes. Which interval contains the halfway point on the graph?','把 20 個輪候時間分組。當中 4 個少於 5 分鐘，12 個少於 9 分鐘。圖上總頻數一半的位置落在哪一組？'),
    reveal:gmLessonText('The halfway level is 20 ÷ 2 = 10. Since 4 < 10 < 12, read between 5 and 9 minutes.','總頻數的一半是 20 ÷ 2 = 10。由於 4 < 10 < 12，應在 5 分鐘和 9 分鐘之間讀數。'),
    steps:[
      gmLessonText('Start at zero on the first lower boundary. At each upper boundary, plot the running total below it. Join consecutive points with straight lines.','在第一組的下界標出累積頻數 0。在每組上界標出小於該值的累積頻數，再用直線段順次連接各點。'),
      gmLessonText('For N observations, go across from N ÷ 2 on the vertical axis to the polygon, then down to the time axis. If you meet a corner, read its boundary value directly.','若共有 N 項數據，從縱軸的 N ÷ 2 處水平移至多邊形，再垂直向下讀取時間。若交點剛好是折點，便直接讀出該組界。'),
      gmLessonText('In the example, the count rises from 4 to 12. To reach 10, move (10 − 4) ÷ (12 − 4) = 3/4 of the way across. The estimate is 5 + (3/4) × 4 = 8 minutes.','上例的累積頻數由 4 增至 12。要達到 10，便需走過組距的 (10 − 4) ÷ (12 − 4) = 3/4。估計中位數是 5 + (3/4) × 4 = 8 分鐘。'),
      gmLessonText('The straight segment assumes an even spread within that class. The exact middle waits are hidden. With the original list you can instead order the values and find the actual median.','直線段假設組內的數值均勻分佈。分組後看不到中間各項的準確值。若有原始記錄，便可把數據排序，求出實際中位數。')
    ]
  },
  {
    title:gmLessonText('What does a weight count?','權數代表甚麼？'),
    intro:gmLessonText('Build a weighted mean by repeating marks. Test which changes in the weights affect the result.','重複列出分數來計算加權平均數，探究權數怎樣改變才會影響結果。'),
    think:gmLessonText('A quiz mark is 60 and a project mark is 84. The project counts three times as much as the quiz. Is the overall mark halfway between them?','小測得 60 分，專題研習得 84 分。專題研習的權數是小測的三倍。總評分數會在兩者正中間嗎？'),
    reveal:gmLessonText('List 60, 84, 84, 84. Their mean is 312 ÷ 4 = 78. Counting the project three times pulls the mean towards 84.','列出 60、84、84、84。平均數是 312 ÷ 4 = 78。專題研習計算三次，令平均數較接近 84。'),
    steps:[
      gmLessonText('A weight specifies a value’s share in an average. Multiply each value by its weight, add the products and divide by the sum of the weights.','權數決定各數值在平均數中所佔的比重。把各數值乘以相應權數，將乘積相加，再除以權數之和。'),
      gmLessonText('For marks x and y with positive weights a and b, the weighted mean is (ax + by) ÷ (a + b). Equal weights give the ordinary mean.','若分數 x 和 y 的正權數分別為 a 和 b，加權平均數便是 (ax + by) ÷ (a + b)。權數相同時，所得的就是普通平均數。'),
      gmLessonText('Multiplying all the weights by the same positive number keeps the shares unchanged. For example, 1 to 3 and 2 to 6 both give the project three quarters of the total weight.','把所有權數乘以同一正數，各項所佔比例不變。例如權數比為 1 比 3 或 2 比 6，專題研習都佔總權數的四分之三。'),
      gmLessonText('A frequency is also a weight. Exact recorded values give an exact weighted mean. Using class marks in their place gives an estimate.','頻數也是權數。用準確的記錄值可計出準確的加權平均數。若用組中點代替記錄值，所得的便是估計值。')
    ]
  },
  {
    title:gmLessonText('Combine groups and meet a target score','合併兩組數據與達到目標分數'),
    intro:gmLessonText('Calculate a report mark, combine two passenger groups, then work backwards from a selection rule.','計算成績表分數，合併兩組乘客的數據，再從甄選規則反推所需分數。'),
    think:gmLessonText('Four pupils read for a mean of 10 minutes. Six others read for a mean of 20 minutes. Is the overall mean 15 minutes?','4 位學生平均閱讀 10 分鐘，另外 6 位平均閱讀 20 分鐘。全體的平均閱讀時間是 15 分鐘嗎？'),
    reveal:gmLessonText('The totals are 40 and 120 minutes. The ten pupils read for a mean of (40 + 120) ÷ 10 = 16 minutes, closer to the mean of the larger group.','兩組的總閱讀時間分別為 40 和 120 分鐘。10 位學生的平均閱讀時間為 (40 + 120) ÷ 10 = 16 分鐘，較接近人數較多那組的平均數。'),
    steps:[
      gmLessonText('For a report mark, put all components on the same scale first. If a quiz counts 40% and a project 60%, marks of 70 and 85 give 0.4 × 70 + 0.6 × 85 = 79. The weights already add to 1.','計算總評分數前，先把各項換算至相同的滿分。若小測佔 40%，專題研習佔 60%，分別得 70 和 85 分，則總評分數為 0.4 × 70 + 0.6 × 85 = 79。權數之和已是 1。'),
      gmLessonText('When combining separate groups, each person counts once. Multiply each exact mean by its group size, add the totals and divide by the total number of people.','合併兩組不同成員的數據時，每人只計一次。把各組的準確平均數乘以該組人數，將總和相加，再除以總人數。'),
      gmLessonText('For a minimum score, multiply the target mean by the total weight. Subtract the known contribution and divide by the remaining weight. If marks must be whole numbers, check the first integer that works and the one below it.','要求最低分數，先把目標平均分乘以總權數，扣除已知的加權分數，再除以餘下的權數。若分數須為整數，驗算達標的最小整數及少 1 分的情況。')
    ]
  }
];
export const groupedLessons=gmLessons.map((l,i)=>({...l,id:'GM-L'+(i+1),classification:'foundation',
  families:groupedFamilies.slice(i*3,i*3+3).map(f=>f.id)}));
export const groupedExamples=lesson=>lesson.families.map(id=>generateGrouped(id,'lesson-'+id));
export const recordedGroupedExamples=studied=>groupedLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(groupedExamples);
