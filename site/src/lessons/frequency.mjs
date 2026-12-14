import {dataText} from '../math/organisation.mjs';
import {generateFrequency,frequencyFamilies} from '../math/frequency.mjs';

export const frequencyTitles={foundation:dataText('Drawing frequency charts','繪畫頻數圖'),applications:dataText('Reading frequency charts','解讀頻數圖')};
export const frequencyLessons=[
 [
 ['From a list to a frequency graph','從數據表到頻數圖'],
 ['Tally heights and compare a polygon with a smooth curve.','點算植物高度，比較多邊形和曲線。'],
 ['Should a height of 30 cm go in 20 ≤ h < 30 or 30 ≤ h < 40?','高度 30 cm 應歸入 20 ≤ h < 30 還是 30 ≤ h < 40？'],
 ['Use the second class. Each lower boundary is included and the upper one is excluded. Count repeated readings separately.','歸入第二組。每組包括下組界而不包括上組界。重複出現的數據須逐一點算。'],
 ['Try these fictional heights in cm. 22, 28, 31, 35, 35, 39, 42, 46. In 10 cm classes from 20 the counts are 2, 4, 2. Their sum must be 8.','試用以下模擬高度，單位為 cm。22、28、31、35、35、39、42、46。由 20 起，組距為 10 cm，各組頻數為 2、4、2，總和必須是 8。'],
 ['Label the axes and use equal intervals. Plot (25, 2), (35, 4), (45, 2) at class marks. Add (15, 0) and (55, 0) for the two neighbouring empty classes. Join consecutive points with a ruler to form the frequency polygon.','標明兩軸，選用均勻刻度。在組中值標出 (25, 2)、(35, 4)、(45, 2)，再為相鄰的兩個空組加上 (15, 0) 和 (55, 0)。用直尺順次連接各點，得到頻數多邊形。'],
 ['For a frequency curve draw a smooth, non-negative line through the plotted points. It shows the overall shape. A point between class marks need not be an observed count.','畫頻數曲線時，用不低於橫軸的平滑曲線穿過標記點，顯示整體形態。組中值之間的點未必代表實際頻數。']
 ],
 [
 ['Build a running total','逐組累加'],
 ['Construct both cumulative graphs and reverse the process.','繪畫兩種累積頻數圖，並逆向求出各組頻數。'],
 ['The first three frequencies are 2, 4 and 8. What is the third cumulative frequency?','首三組頻數是 2、4 和 8。第三組的累積頻數是多少？'],
 ['It is 14. A cumulative frequency counts everything below the upper boundary, including earlier classes.','答案是 14。累積頻數包括上組界以下各組的數據。'],
 ['Start at the first lower boundary with zero. For heights from 20 cm in groups of 10 cm, counts 2, 4, 8, 4, 2 give points (20, 0), (30, 2), (40, 6), (50, 14), (60, 18), (70, 20).','由第一組下組界的零開始。高度由 20 cm 起，組距為 10 cm，頻數 2、4、8、4、2 對應 (20, 0)、(30, 2)、(40, 6)、(50, 14)、(60, 18)、(70, 20)。'],
 ['Join with straight segments for a cumulative frequency polygon, or sketch a smooth cumulative frequency curve. Neither graph can fall. An empty class gives a flat stretch. Both finish at the total.','用直線段連接可得累積頻數多邊形，也可畫平滑的累積頻數曲線。兩種圖均不能下降。空組呈水平線段。終點的累積頻數是總數。'],
 ['To reverse, subtract adjacent totals. For 40 ≤ h < 50 the count is 14 − 6 = 8. Plot it at 45 on a frequency polygon. The zeros outside that polygon only close the shape.','反過來，把相鄰累積頻數相減。40 ≤ h < 50 的頻數為 14 − 6 = 8。在頻數多邊形上，應在 45 標出 8。兩端加上的零只用作封口。']
 ],
 [
 ['How many are shorter?','有多少株較矮？'],
 ['Read counts, interval differences and percentage positions.','讀取頻數、組距內的數量及百分比位置。'],
 ['Six of twenty plants are below 40 cm. Is a 40 cm plant included in the six?','20 株植物中有 6 株低於 40 cm。高度剛好 40 cm 的植物在這 6 株之內嗎？'],
 ['No. The graph counts strictly shorter plants. Ties at 40 cm are excluded.','不包括。圖中只計嚴格低於此高度的植物，等於 40 cm 的不計在內。'],
 ['On a frequency polygon or curve use the marked point above the class midpoint. The highest marked frequency identifies a modal class. Several classes can tie.','在頻數多邊形或頻數曲線上，讀取組中值上方的標記點。頻數最高的組是眾數組，可有多組並列。'],
 ['On a cumulative graph go up from the given height, then left to the count. Divide by the final total. Below 40 cm the share is 6/20 = 30%. This describes position within this group.','在累積頻數圖上，從指定高度向上，再向左讀取累積頻數。除以總數，低於 40 cm 的比例為 6/20 = 30%。這表示在該組數據中的位置。'],
 ['Between two boundaries use the increase. If 18 are below 60 cm and 6 below 40 cm, then 12 are at least 40 cm but below 60 cm.','兩個組界之間的數量等於累積頻數的增幅。若 18 株低於 60 cm，6 株低於 40 cm，則有 12 株不低於 40 cm 而低於 60 cm。']
 ],
 [
 ['Read from a percentage to a height','由百分比找高度'],
 ['Estimate quartiles, the median and percentiles from both cumulative graphs.','從兩種累積頻數圖估計四分位數、中位數和百分位數。'],
 ['To find the 80th percentile among 20 plants, should you start at 80 on the vertical axis?','要找 20 株植物高度的第 80 百分位數，應從縱軸的 80 開始嗎？'],
 ['Start at 0.8 × 20 = 16. Go across to the graph, then down to the height axis.','從 0.8 × 20 = 16 開始。水平移至圖線，再向下讀取高度。'],
 ['For N observations use N/4 for Q₁, N/2 for the median and 3N/4 for Q₃. For Pₚ use pN/100. These are vertical levels, not heights.','共有 N 個數據時，Q₁、中位數和 Q₃ 分別用 N/4、N/2 和 3N/4。第 p 百分位數用 pN/100。這些是縱軸的累積頻數，還要讀出高度。'],
 ['On a straight segment from (40, 6) to (50, 14), level 10 is halfway up. Move halfway across to 45 cm. For other levels use the same fraction of the rise and run.','在 (40, 6) 至 (50, 14) 的線段上，10 位於升幅的一半，故水平移動一半得 45 cm。其他水平也按相同的比例內插。'],
 ['On a curve follow its actual shape. Draw horizontal and vertical guides. Grouping loses the exact heights inside each class, so the two graphs can give slightly different estimates.','曲線讀數須跟隨曲線形狀。畫出水平及垂直輔助線。分組後無法得知各組內的確實高度，兩種圖的估計值可略有不同。']
 ]
].map(([title,intro,think,reveal,...steps],i)=>({
 id:'FC-L'+(i+1),classification:'foundation',families:frequencyFamilies.slice(4*i,4*i+4).map(f=>f.id),
 title:dataText(...title),intro:dataText(...intro),think:dataText(...think),reveal:dataText(...reveal),steps:steps.map(s=>dataText(...s))
}));
export const frequencyExamples=lesson=>lesson.families.map(id=>generateFrequency(id,'lesson-'+id));
export const recordedFrequencyExamples=studied=>frequencyLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(frequencyExamples);
