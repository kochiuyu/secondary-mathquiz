import {dataText} from '../math/organisation.mjs';
import {generateFieldwork} from '../math/fieldwork.mjs';

const fwText=dataText;
export const fieldworkTitles={integrated:fwText('S3 inquiry and investigation','中三探索與研究')};
export const fieldworkLessons=[
 {link:'mensuration',linkTitle:fwText('Mensuration','求積法'),
 title:fwText('Which design uses less material?','哪款設計較省材料？'),
 intro:fwText('Compare designs under a fixed constraint. Test how a change in the brief affects the answer.','在固定條件下比較設計，研究要求改變後答案有何不同。'),
 think:fwText('Two rectangles have perimeter 20 m. Must their areas agree?','兩個長方形的周界都是 20 米，面積必定相同嗎？'),
 reveal:fwText('A 4 by 6 rectangle covers 24 m². A 5 by 5 square covers 25 m². The same fence gives two different areas.','4 米乘 6 米的面積為 24 平方米，5 米乘 5 米則為 25 平方米。同一段圍欄可以圍出不同面積。'),
 steps:[
 fwText('Sketch the designs. Name the quantity that stays fixed, the one you vary and what you want to maximise or minimise.','畫出設計草圖。指出固定量、改變的量及要取得最大或最小值的量。'),
 fwText('Make a prediction before filling the table. Check units. Compare lengths in metres, areas in square metres and capacities in cubic units.','填表前先作預測。核對單位，長度用米，面積用平方米，容量用立方單位。'),
 fwText('Distinguish the best listed design from the best possible design. Offer an algebraic argument or tell a partner exactly which cases you checked.','區分表中最佳及所有可能設計中最佳的情況。用代數論證，或向同伴交代測試了哪些情況。')]},
 {link:'section',linkTitle:fwText('Coordinate formulas','坐標公式'),
 title:fwText('Trace a moving point','追蹤動點'),
 intro:fwText('Use coordinates to turn a pattern into a claim about an entire line.','用坐標把規律化為關於整條直線的猜想。'),
 think:fwText('Three tested points on a line are equally far from two gates. Is the whole line justified by that observation alone?','直線上三個測試點到兩閘等距。單靠觀察便足以證明整條直線都符合嗎？'),
 reveal:fwText('The measurements suggest a path. To justify it, test a general point and show that the condition rules out points elsewhere.','量度結果提示了一條軌跡。要證明它，須驗證一般點，並排除其他位置。'),
 steps:[
 fwText('Plot at least three cases on axes with equal scales. Include a negative coordinate. Label your proposed path.','在兩軸比例相同的坐標平面上標出最少三個例子，包括一個負坐標，並標明猜想的軌跡。'),
 fwText('Replace the numerical coordinates by letters. Use squared distances for equal lengths or average the coordinates for a midpoint.','以字母代替坐標數值。等距時比較距離平方，求中點時取相應坐標的平均值。'),
 fwText('Check both directions. Explain why every solution lies on the path and why every point on the path works.','作雙向驗證。解釋為何每個解都在軌跡上，以及軌跡上每一點為何都適合。')]},
 {link:'expectation',linkTitle:fwText('Expected value','期望值'),
 title:fwText('What should a reward scheme promise?','獎分計劃能保證甚麼？'),
 intro:fwText('Separate a long-run mean from the chance of meeting a target today.','區分長期平均值與今天達標的概率。'),
 think:fwText('A card gives either zero or ten points with equal chances. Is the expected score a possible prize?','一張卡等可能地獲零分或十分。期望值是可能獲得的獎分嗎？'),
 reveal:fwText('The mean is five points. Neither card gives five. A guaranteed five would have the same mean but a different chance of reaching six.','平均為五分，兩張卡都不會給五分。保證獲五分的平均值相同，但達到六分的概率不同。'),
 steps:[
 fwText('List every equally likely card, including repeats and zero prizes. Divide the total by the number of cards.','列出每張等可能的卡，包括重複及零分的卡。用總分除以卡數。'),
 fwText('Choose a target before comparing designs. Count the cards that meet or exceed it. Tell a partner how you treated equality.','先定目標再比較設計。點算達到或超過目標的卡，向同伴解釋如何處理剛好達標的情況。'),
 fwText('Change the target or the number of winning cards. State which part of your recommendation changes and support it with the new probabilities.','改變目標或獲獎卡數。指出建議有何改變，並用新概率支持結論。')]}
].map((l,i)=>({...l,id:'FW-L'+(i+1),families:['FW0'+(2*i+1),'FW0'+(2*i+2)],classification:'integrated-statement'}));
export const fieldworkExamples=l=>l.families.map(id=>generateFieldwork(id,'lesson-'+id));
export const recordedFieldworkExamples=studied=>fieldworkLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(fieldworkExamples);
