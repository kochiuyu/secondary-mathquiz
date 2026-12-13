import {dataText} from '../math/organisation.mjs';
import {generateSimilar,similarFamilies} from '../math/similar.mjs';

const stText=dataText;
export const similarTitles={
  foundation:stText('Similar triangles','相似三角形'),
  enrichment:stText('Exploring fractals','探究分形圖案')
};
const stLessons=[
  {
    title:stText("Which corners match?","哪幾個角互相對應？"),
    intro:stText("Read a similarity statement before using any measurements.","先讀懂相似關係，再用量度數據。"),
    think:stText("A badge is reflected and printed at half size. Does a 65° corner become 32.5°?","徽章反射後縮印至邊長的一半。65° 的角會變成 32.5° 嗎？"),
    reveal:stText("The corner still measures 65°. Fold the two rays over their mirror images to see why.","該角仍是 65°。把兩條射線沿反射軸摺過去，便可看見角度不變。"),
    steps:[
      stText("Similar triangles have equal corresponding angles and proportional corresponding sides. In △ABC ∼ △PQR, match A with P, B with Q and C with R, even after a flip.","相似三角形的對應角相等，對應邊成比例。若 △ABC ∼ △PQR，即使圖形反轉，A、B、C 仍依次對應 P、Q、R。"),
      stText("Keep the same direction throughout. PQ/AB = QR/BC = RP/CA. If 2/x = 4/3 then 4x = 6, so x = 1.5.","各比的方向須一致。PQ/AB = QR/BC = RP/CA。若 2/x = 4/3，則 4x = 6，故 x = 1.5。"),
      stText("A scale factor above 1 enlarges. A positive factor below 1 reduces. At 1 the triangles are congruent, a special case of similarity.","比例因子大於 1 表示放大，介乎 0 與 1 之間表示縮小。等於 1 時兩三角形全等，是相似的特例。")
    ]
  },
  {
    title:stText("Three ways to prove similarity","證明相似的三種方法"),
    intro:stText("Choose a test using only the given facts.","只用已知資料選擇判別條件。"),
    think:stText("Two angles are 42° and 71° in each triangle. Could the third angles differ?","兩個三角形各有 42° 和 71° 的角。第三個角可以不同嗎？"),
    reveal:stText("Both remaining angles are 67°. Two equal pairs force the third pair to match.","餘下的角都是 67°。兩組對應角相等，第三組也必相等。"),
    steps:[
      stText("AA (or AAA) works because the angle sum is 180°. State two equal pairs with reasons and write the vertices in matching order.","三角形內角和為 180°，所以兩角相等即可推出三角相等。寫出兩組相等的角及理由，再依對應次序寫出頂點。"),
      stText("Alternatively compare all three pairs of sides. For 3, 4, 5 and 6, 8, 10 each ratio is 2. Adding 3 to each side gives 6, 7, 8 and breaks the ratio.","也可比較全部三組對應邊。3、4、5 與 6、8、10 的對應邊長比均為 2。若每邊加 3，所得的 6、7、8 則不成比例。"),
      stText("With just two proportional sides, check the included angle between them. If those angles are equal too, the triangles are similar.","若只有兩邊成比例，便要檢查這兩邊的夾角。若夾角也相等，則兩三角形相似。")
    ]
  },
  {
    title:stText("From a proof to a length","由證明到求長度"),
    intro:stText("Measure a tower with shadows and find a full side in overlapping triangles.","利用影長求塔高，並在重疊三角形中找出全長。"),
    think:stText("A 2 m post casts a 3 m shadow. A tree casts a 12 m shadow. What must you check first?","一根 2 m 高的柱投下 3 m 長的影子。樹影長 12 m。要先檢查甚麼？"),
    reveal:stText("Both must stand upright on level ground with the same sunlight angle. Then the height is 2 × 12/3 = 8 m.","兩者須直立於水平地面，且陽光的照射角相同。這時樹高為 2 × 12/3 = 8 m。"),
    steps:[
      stText("Find two equal angle pairs. Give a reason for each, such as two right angles, a shared angle or corresponding angles between parallel lines.","找出兩組相等的角，分別說明理由，例如同為直角、公共角或平行線的同位角。"),
      stText("Write the similarity statement before the ratio. If a short shadow corresponds to a long one, use the same order for the heights.","先寫出相似關係，再列比例式。若影長按短、長排列，高度也要按相同次序排列。"),
      stText("When triangles share a corner, trace each outline separately. A remaining segment may have to be added to the short side to get the whole side.","若三角形共用一個頂點，分別沿着兩個輪廓描畫。可能要把餘下一段加到短邊上才得到全長。")
    ]
  },
  {
    title:stText("When a picture stretches","圖像拉長後還相似嗎？"),
    intro:stText("Test lengths and angles outside triangles.","檢查三角形以外的圖形的長度和角度。"),
    think:stText("A square photo is squeezed into a wide frame. All four angles stay right angles. Is the shape preserved?","把正方形照片拉闊以填滿橫向相框。四角仍是直角。形狀有保留嗎？"),
    reveal:stText("No. The width and height changed by different factors. A circle in the photo would become an oval.","沒有。闊度和高度改變的倍數不同，照片中的圓會變成橢圓。"),
    steps:[
      stText("A uniform enlargement or reduction preserves corresponding angles. Every corresponding length scales together, including diagonals, radii and circumferences.","按同一比例放大或縮小，對應角不變。所有對應長度均按相同比例改變，包括對角線、半徑和圓周。"),
      stText("A kite with a 74° angle and a 9 cm diagonal is enlarged by a factor of 2. Its corresponding angle remains 74° and the diagonal becomes 18 cm.","把有一角為 74°、一條對角線長 9 cm 的箏形放大至兩倍。對應角仍是 74°，對應對角線長 18 cm。"),
      stText("One mismatch rules out similarity. A square and a non-square rhombus have proportional sides but different angles. Equal angles alone also fail for rectangles.","一項不符便可否定相似。正方形與沒有直角的菱形對應邊成比例，但角度不同。長方形也不能只憑角度相等判別相似。")
    ]
  },
  {
    title:stText("Build a fractal one step at a time","逐步建立分形圖案"),
    intro:stText("Explore self-similarity by repeating a single rule.","重複同一規則，探究自相似性。"),
    think:stText("Join the midpoints of a filled triangle and remove the middle triangle. What happens if you repeat this in every filled part?","連接實心三角形三邊的中點，移去中央的三角形。若在每個實心部分重複，會怎樣？"),
    reveal:stText("Each corner becomes a half-scale copy of the previous stage. The middle hole stays empty.","每一角都變成上一階段的縮小副本，邊長減半，中央的空洞仍然留空。"),
    steps:[
      stText("Call the starting shape stage 0. Draw stages 1 and 2. Record the number of smallest filled triangles as 1, 3, 9 and their relative side lengths as 1, 1/2, 1/4.","把原圖稱為第 0 階段。畫出第 1 和第 2 階段。記錄最小實心三角形的數目 1、3、9 和相對邊長 1、1/2、1/4。"),
      stText("Each drawing is a finite stage. Continuing without end defines the Sierpiński triangle. In the limiting shape each corner repeats the whole at a smaller scale.","每幅圖只展示有限步驟。無限重複便得到謝爾賓斯基三角形。極限圖形的每一角都重現整體的縮小圖案。"),
      stText("Try a square grid with the centre removed. Make a report with two sketches, a prediction and a reason. Explain what changes when you keep eight copies instead of three.","試用移去中央一格的正方形方格圖。以兩幅草圖、一項預測及理由寫成報告。解釋保留八個而非三個副本時有甚麼改變。")
    ]
  }
];
export const similarLessons=stLessons.map((l,i)=>({...l,id:'ST-L'+(i+1),classification:i===4?'enrichment':'foundation',
  families:similarFamilies.slice(i*3,i===4?16:i*3+3).map(f=>f.id)}));
export const similarExamples=lesson=>lesson.families.map(id=>generateSimilar(id,'lesson-'+id));
export const recordedSimilarExamples=studied=>similarLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(similarExamples);
