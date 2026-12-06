import {dataText, generateOrganisation} from '../math/organisation.mjs';

export const organisationUnitTitle=dataText('Organisation of data','數據的組織');

export const organisationLessons = [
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

export function organisationLessonExamples(lesson,version=lesson.studyVersion || 1) {
  const examples=version===1?lesson.examples:lesson.examples.concat(lesson.addedExamples || []);
  return examples.map(([id,n])=>generateOrganisation(id,`lesson-${id}-${n}`));
}

export function recordedOrganisationExamples(studied) {
  return organisationLessons.flatMap(lesson=>{
    const prefix='lesson:'+lesson.id+':v';
    if(lesson.studyVersion && studied.includes(prefix+lesson.studyVersion))return organisationLessonExamples(lesson);
    return studied.includes(prefix+'1')?organisationLessonExamples(lesson,1):[];
  });
}
