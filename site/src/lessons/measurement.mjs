import {dataText} from '../math/organisation.mjs';
import {generateMeasurement} from '../math/measurement.mjs';

export const measurementFoundationTitle=dataText('Errors in measurement (Foundation)','量度的誤差（基礎）');

export const measurementLessons=[
  {
    id:'ME-L1',classification:'foundation',families:['ME01','ME02'],
    title:dataText('What does a reading tell you?','一個讀數能告訴你甚麼？'),
    intro:dataText('Read the marks on a ruler and find the lengths that could produce the same reading.','觀察尺上的刻度，找出哪些長度可能產生相同的讀數。'),
    think:dataText('A ribbon measures 18 cm to the nearest centimetre. Could it actually be 17.5 cm? What about 18.5 cm?','一條絲帶的長度取至最接近的厘米是 18 厘米。實際長度可以是 17.5 厘米嗎？18.5 厘米呢？'),
    reveal:dataText('With halfway values rounded up, 17.5 rounds to 18 while 18.5 rounds to 19. Every length from 17.5 cm up to, but excluding, 18.5 cm gives the same reading.','剛好在中點時向上取，17.5 取至 18，18.5 則取至 19。從 17.5 厘米起至小於 18.5 厘米的每個長度，都會得出同一讀數。'),
    steps:[
      dataText('Record the unit and the spacing between adjacent marks. A digital display that rounds to 1 g can show 24 g for several different masses, just as a marked scale can.','記下單位和相鄰刻度之間的間距。數碼磅若取至最接近的 1 克，幾個不同的質量都可以顯示為 24 克。有刻度的工具也有同樣的情況。'),
      dataText('Here all positive measurements round to the nearest graduation, with exact ties rounded up. The midpoint below the reading is included. The midpoint above it belongs to the next reading.','各題的正數量度值均取至最接近的刻度，剛好在中點時向上取。讀數下方的中點包括在其範圍內，上方的中點則屬於下一個讀數。'),
      dataText('The actual error depends on the unknown actual value. In a simulation we can reveal it. If the actual length is 17.8 cm and the reading is 18 cm, their distance is 0.2 cm. That distance is the absolute error.','實際誤差取決於未知的實際值。模擬器可以顯示實際值。例如實際長度為 17.8 厘米，讀數為 18 厘米，兩者相距 0.2 厘米，這個距離就是絕對誤差。')
    ],examples:[['ME01',0],['ME02',0]]
  },{
    id:'ME-L2',classification:'foundation',families:['ME03','ME04','ME05'],
    title:dataText('Three ways to describe precision','描述量度準確度的三種方法'),
    intro:dataText('Use half a graduation to put an error bound into units, a ratio and a percentage.','從半個刻度間距出發，用原來的單位、比值及百分數表示量度的準確度。'),
    think:dataText('A balance rounds to the nearest 2 g. It reads 40 g for one bag and 200 g for another. How much can each reading be off by? Which has the smaller percentage error?','一個磅把讀數取至最接近的 2 克。兩袋物件的讀數分別為 40 克和 200 克。各讀數最多可與實際值相差多少？哪一袋的百分誤差較小？'),
    reveal:dataText('Each reading has a maximum absolute error of 1 g. For 40 g, 1 ÷ 40 = 0.025, or 2.5%. For 200 g, 1 ÷ 200 = 0.005, or 0.5%. A gram is a smaller share of the heavier bag.','每個讀數的最大絕對誤差均為 1 克。40 克的相對誤差是 1 ÷ 40 = 0.025，即 2.5%。200 克的是 1 ÷ 200 = 0.005，即 0.5%。相對於較重的一袋，1 克所佔的份額較小。'),
    steps:[
      dataText('For rounding to the nearest graduation, the maximum absolute error is half the graduation spacing. It has the same unit as the reading. The actual error in a particular reading can be smaller or zero.','取至最接近的刻度時，最大絕對誤差是刻度間距的一半，單位與讀數相同。某一次讀數的實際絕對誤差可以較小，甚至為零。'),
      dataText('To describe measurement precision here, divide the maximum absolute error by the positive measured value. Use the same unit for both. This ratio is the relative error and has no unit.','本單元用最大絕對誤差除以正的量度值來描述量度的準確度。兩者須用相同單位。所得比值就是相對誤差，沒有單位。'),
      dataText('Write the relative error as a percentage by multiplying the ratio by 100%. For example, 1/40 = 2.5%. A smaller percentage error means a tighter bound relative to the measured quantity.','把相對誤差乘以 100%，便得百分誤差，例如 1/40 = 2.5%。百分誤差愈小，誤差界限佔量度值的比例就愈小。')
    ],examples:[['ME03',4],['ME04',0],['ME05',0]]
  },{
    id:'ME-L3',classification:'foundation',families:['ME06','ME07','ME08'],
    title:dataText('From readings to upper and lower limits','從讀數求取值界限'),
    intro:dataText('Compare two measurements, recover a length limit, then find how small or large a rectangular area could be.','比較兩個量度結果、還原長度的界限，再求長方形面積的上下限。'),
    think:dataText('A card measures 8 cm by 5 cm, with each side rounded to the nearest centimetre. Is 40 cm² the only possible area?','一張卡紙的長和闊分別量得 8 厘米和 5 厘米，兩者均取至最接近的厘米。面積是否一定為 40 平方厘米？'),
    reveal:dataText('The length can be 7.5 cm and the width 4.5 cm, giving 33.75 cm². At the other end the sides approach 8.5 cm and 5.5 cm. The upper area limit is 46.75 cm². The rounded readings exclude that endpoint.','長可以是 7.5 厘米，闊可以是 4.5 厘米，面積便是 33.75 平方厘米。另一端，長和闊可分別接近 8.5 厘米和 5.5 厘米，面積上限為 46.75 平方厘米。按此捨入方法，上限不包括在取值範圍內。'),
    steps:[
      dataText('To compare measurements of different sizes, calculate each relative error. For 20 cm to the nearest 1 cm and 80 cm to the nearest 2 cm, the ratios are 0.5/20 and 1/80. The second has the smaller relative error.','比較大小不同的量度值時，可分別計算相對誤差。20 厘米取至最接近的 1 厘米，80 厘米取至最接近的 2 厘米，兩者的相對誤差分別為 0.5/20 和 1/80，後者較小。'),
      dataText('If a 60 cm reading has a percentage error of 2.5%, its maximum absolute error is 60 × 0.025 = 1.5 cm. Subtract and add that amount. The actual length x satisfies 58.5 ≤ x < 61.5 in centimetres.','若讀數 60 厘米的百分誤差為 2.5%，則最大絕對誤差是 60 × 0.025 = 1.5 厘米。從讀數減去和加上此值，以厘米計，實際長度 x 滿足 58.5 ≤ x < 61.5。'),
      dataText('For a rectangle with positive side lengths, increasing either side increases the area. Multiply both lower side limits for the lower area limit. Multiply both upper side limits for the upper area limit.','長方形的長和闊均為正數，增大其中一邊會令面積增大。把兩邊的下限相乘得到面積下限，把兩邊的上限相乘得到面積上限。')
    ],examples:[['ME06',0],['ME07',0],['ME08',2]]
  },{
    id:'ME-L4',classification:'enrichment',families:['ME09','ME10'],
    title:dataText('Measuring identical objects together','整批量度相同物件'),
    paperTitle:dataText('Measuring identical objects together (optional investigation)','整批量度相同物件（選修探究）'),
    intro:dataText('Estimate the thickness of one sheet or the mass of one counter by measuring a batch. Use a reference range to decide whether your result is reasonable.','整批量度硬卡紙或棋子，估算一張紙的厚度或一個棋子的質量，再與參考範圍比較，判斷結果是否合理。'),
    think:dataText('Your ruler has millimetre marks. How could it help you estimate the thickness of one sheet of card more precisely than measuring a single sheet?','你的尺以毫米為刻度。怎樣用它估算一張硬卡紙的厚度，使結果比只量一張更準確？'),
    reveal:dataText('Count equal sheets, line them up without gaps or squeezing, measure the whole stack, then divide by the count. A 0.5 mm rounding allowance for a stack of 50 sheets gives 0.01 mm per sheet.','點算厚度相同的硬卡紙，疊齊並避免空隙或擠壓。量度整疊的厚度，再除以張數。若有 50 張，整疊的捨入誤差界限為 0.5 毫米，則每張分攤 0.01 毫米。'),
    steps:[
      dataText('Choose a batch large enough to give a clear reading and small enough for the instrument. Check its zero mark and count the objects. Explain why they can be treated as equal.','選取足夠多的物件，使總讀數清楚，同時不超出工具的量度範圍。檢查零刻度並點算物件，說明為何可視各件的量為相同。'),
      dataText('Divide the rounded total by the count to estimate one item. Divide the half-division allowance by the same count. This improvement assumes the main uncertainty comes from rounding one reading of the whole batch.','把總讀數除以件數，估算每一件的量，再把半個刻度間距除以相同件數。這個改善是假設主要的不確定性來自整批物件的一次讀數捨入。'),
      dataText('Compare the estimate with a separate reference range. If it looks unusual, recount, check units and repeat with another batch. Unequal items, trapped air or a balance with a zero offset can affect the result.','把估算與另一個參考範圍比較。若結果不尋常，重新點算、核對單位，並用另一批物件重做。物件大小不一、紙張間有空隙或磅的零點有偏差，都會影響結果。')
    ],examples:[['ME09',0],['ME10',0]]
  }
];

export function measurementExamples(lesson){
  return lesson.examples.map(([id,n])=>generateMeasurement(id,`lesson-${id}-${n}`));
}

export function recordedMeasurementExamples(studied){
  return measurementLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(measurementExamples);
}
