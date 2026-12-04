import {dataText} from '../math/organisation.mjs';
import {generatePresentation} from '../math/presentation.mjs';

export const presentationUnitTitle=dataText('Presentation of data','數據的表達');

export const presentationLessons=[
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

export function presentationExamples(lesson,version=lesson.studyVersion||1){
  // The first two families were the examples shown in the original five lessons.
  const ids=version===1?lesson.families.slice(0,2):lesson.families;
  return ids.map(id=>generatePresentation(id,'lesson-'+id+'-1'));
}
export function recordedPresentationExamples(studied){
  return presentationLessons.flatMap(lesson=>{
    const version=lesson.studyVersion||1,prefix='lesson:'+lesson.id+':v';
    if(studied.includes(prefix+version))return presentationExamples(lesson,version);
    return studied.includes(prefix+'1')?presentationExamples(lesson,1):[];
  });
}
