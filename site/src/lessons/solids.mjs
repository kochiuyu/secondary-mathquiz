import {dataText} from '../math/organisation.mjs';
import {generateSolid} from '../math/solids.mjs';

export const solidPaperTitles={
  foundation:dataText('3-D figures (Foundation)','立體圖形（基礎）'),
  enrichment:dataText('3-D figures (optional enrichment)','立體圖形（選修增潤）')
};
export const solidLessons=[
  {
    id:'SF-L1',classification:'foundation',families:['SF01','SF02'],
    title:dataText('Identify solids by their bases and surfaces','從底面和表面辨認立體'),
    intro:dataText('Compare two boxes with the same base. Move the top of one sideways and decide which properties survive.','比較兩個底面相同的盒，把其中一個的上底橫移，看看哪些性質仍然成立。'),
    think:dataText('A pyramid has a square base. Can you tell from the base alone whether it is a regular pyramid?','一個角錐的底面是正方形。單憑底面能否判斷它是正角錐？'),
    reveal:dataText('Check the apex too. For a regular square pyramid it must lie on the perpendicular through the centre of the square. Sliding it sideways changes the classification.','還要看頂點。正四角錐的頂點須在通過底面中心、並垂直於底面的直線上。把頂點橫移，立體的分類也會改變。'),
    steps:[
      dataText('A prism has two congruent parallel polygonal bases. In a right prism the joining edges are perpendicular to the bases. For a right circular cylinder, check the line joining the two circular centres.','角柱有兩個互相平行且全等的多邊形底面。直立角柱的側棱垂直於底面。直立圓柱則可檢查連接兩底圓心的直線是否垂直於底面。'),
      dataText('A pyramid has one polygonal base and triangular faces meeting at an apex. In a right pyramid the apex is directly over the centroid of the horizontal base. In a rectangle this is where the diagonals cross. A right circular cone has its apex directly above the centre of its circular base.','角錐有一個多邊形底面，各三角形側面相交於頂點。直立角錐的底面水平時，頂點在底面形心的正上方。長方形的形心是對角線的交點。直立圓錐的頂點在水平底面圓心的正上方。'),
      dataText('A right prism or right pyramid with a regular polygon as its base is a regular prism or regular pyramid. A square qualifies. A rectangle with unequal adjacent sides does not.','當直立角柱或直立角錐的底面是正多邊形，它便是正角柱或正角錐。正方形符合底面條件，鄰邊不等長的長方形則不符合。'),
      dataText('A closed solid bounded by polygonal faces is a polyhedron. A regular triangular pyramid has an equilateral base and a centred apex. When all four faces are equilateral, it is a regular tetrahedron. On a sphere every surface point is equally far from its centre.','由多邊形的面圍成的封閉立體是多面體。正三角錐的底面是等邊三角形，頂點在底面形心的正上方。四個面都是等邊三角形時，它就是正四面體。球面上每一點與球心的距離都相等。')
    ]
  },
  {
    id:'SF-L2',classification:'foundation',families:['SF03','SF04'],
    title:dataText('What will the cut face look like?','切開後會見到甚麼形狀？'),
    intro:dataText('Slice a model with one flat plane. Change the height or direction of the cut and predict what changes.','用一個平面切開模型，改變切割的高度或方向，預測截面怎樣改變。'),
    think:dataText('A cylinder leans to one side. Its lower base is horizontal. Will a horizontal slice halfway up be smaller than the base?','一個圓柱向一側傾斜，底面水平。在一半高度水平切開，截面會比底面小嗎？'),
    reveal:dataText('The section is a translated copy of the base. Its centre shifts sideways, while its shape and size stay the same.','截面可由底面平移而得。圓心向側面移動，形狀和大小保持不變。'),
    steps:[
      dataText('Picture the cut face straight on. A section is the region where a plane cuts through the solid. A circle may look oval in a slanted sketch.','想像自己正對着切面。截面是平面切過立體所得的區域。斜畫時，圓形可以看起來像橢圓。'),
      dataText('Parallel-to-base sections of a prism or circular cylinder are uniform, even when the solid leans. In a pyramid or cone, cuts parallel to the base shrink towards the apex.','角柱或圓柱平行於底面的截面都是均勻截面，即使立體傾斜，截面的形狀和大小也相同。角錐或圓錐的平行截面越接近頂點就越小。'),
      dataText('Change the direction. A plane along the axis of a right circular cylinder gives a rectangle. In a right circular cone it passes through the apex and gives an isosceles triangle. A cut across three edges of a cube near one corner can give a triangle too.','改變切割方向。通過直立圓柱軸線的平面切出長方形。通過直立圓錐軸線的平面經過頂點，切出等腰三角形。切過正方體同一個頂角附近三條棱，也可以得到三角形。'),
      dataText('Every plane that cuts the interior of a solid sphere gives a circular section. The largest sections pass through the centre. Moving a parallel cut farther from the centre reduces its radius.','平面切過實心球的內部時，截面總是圓形。通過球心的截面最大。當平行切面離球心越遠，截面半徑便越小。')
    ]
  },
  {
    id:'SF-L3',classification:'foundation',families:['SF05','SF06'],
    title:dataText('Sketch depth and hidden edges','畫出深度和隱藏的棱'),
    intro:dataText('Use a flat sheet to show what is above, behind and beside a solid.','在平面紙上表達立體的上下、前後和左右位置。'),
    think:dataText('Sketch a tin viewed from just above its lid. Which parts of the two rims can you see?','從罐頂斜上方觀察一個圓罐並畫草圖。上、下兩個圓周的哪些部分看得見？'),
    reveal:dataText('You see the whole lid and the front part of the lower rim. Draw the lower back arc dashed to tell the reader that it is hidden.','可看見整個罐頂和下底圓周的前半部。用虛線畫出下底圓周的後半部，表示它被遮擋。'),
    steps:[
      dataText('Set the viewpoint. A rectangular base can look like a parallelogram. A horizontal circle viewed from an angle looks like an ellipse. Keep the front and back in the same places throughout the sketch.','先選視點。長方形底面可以畫成平行四邊形，斜看的水平圓形可畫成橢圓。整幅圖要保持前後方向一致。'),
      dataText('For a right prism or cylinder, put the second base directly above the first. Join corresponding corners of the prism or the two outer sides of the cylinder.','畫直立角柱或圓柱時，把另一底面畫在原底面正上方。連接角柱的對應頂點，或畫出圓柱兩側的輪廓線。'),
      dataText('For a right pyramid or cone, mark the centre of the base and place the apex directly above it. Mark the perpendicular height. Join the apex to each polygon corner, or draw the two outline tangents for a cone.','畫直立角錐或圓錐時，找出底面中心，在它的正上方標出頂點，並標示垂直高度。角錐要連接頂點與底面各角，圓錐則由頂點畫兩條與底面橢圓相切的輪廓線。'),
      dataText('Draw visible boundaries with solid lines and hidden ones with short dashes. Rotate your paper mentally and check that the base, height and hidden parts agree.','看得見的邊界用實線，隱藏的用短虛線。想像轉動圖畫，核對底面、高度及被遮擋部分的位置。')
    ]
  },
  {
    id:'SF-L4',classification:'enrichment',families:['SF07','SF08'],
    title:dataText('Read the top, front and right views','閱讀俯視圖、前視圖和右視圖'),
    intro:dataText('Build a stack of cubes mentally and look straight at it from three directions.','想像把積木堆起來，再分別從三個方向正對着觀察。'),
    think:dataText('Two stacks of one and three cubes stand behind each other. How high is their front silhouette?','一疊一層和一疊三層的積木前後排列，前視圖有多高？'),
    reveal:dataText('Three cubes high. The stacks overlap along the line of sight. Their maximum height determines the outline.','有三層高。兩疊積木沿視線重疊，外形由當中最大的層數決定。'),
    steps:[
      dataText('Fix the front edge before reading a view. From above, mark every occupied square once. A top view shows the footprint. A height plan adds numbers to tell you how many cubes are stacked there.','先定出前緣。從上方看，每個有積木的位置只佔一格。俯視圖顯示積木佔用的位置，堆疊圖則加上每格的層數。'),
      dataText('From the front, look along each column towards the back and take its largest height. From the right, look across each row. Read the right view from the front edge towards the back.','從前面看，每一直欄由前望向後，取最高層數。從右面看，沿每一橫行取最高層數。右視圖由前緣向後讀。'),
      dataText('Several stacks may share all three views. To test a possible plan, compare its occupied squares and both sets of maximum heights.','不同堆法可以有相同的三視圖。要檢查一個堆法，須同時比較佔用的方格及兩個方向的最大層數。')
    ]
  },
  {
    id:'SF-L5',classification:'enrichment',families:['SF09','SF10'],
    title:dataText('Why are there five Platonic solids?','為甚麼正多面體有五種？'),
    intro:dataText('Count vertices, edges and faces, then use the angles around a corner to find the possible regular polyhedra.','先數頂點、棱和面，再從頂點周圍各面的角度找出可能的正多面體。'),
    think:dataText('Three squares fold up to make a corner of a cube. What happens if you start with four squares around the same point?','三個正方形可以摺起形成正方體的一個頂角。如果在同一點拼接四個正方形，會怎樣？'),
    reveal:dataText('Four right angles total 360°. They fill a flat turn. To form the corner of a convex polyhedron, the face angles there must total less than 360°.','四個直角共 360°，剛好鋪平一周。要摺出凸多面體的頂角，各面在該頂點的角度總和須小於 360°。'),
    steps:[
      dataText('Count each edge only once even though two faces share it. For a convex polyhedron Euler’s formula is V − E + F = 2. A cube gives 8 − 12 + 6 = 2.','每條棱由兩個面共用，點算時只計一次。凸多面體的頂點數 V、棱數 E、面數 F 滿足歐拉公式 V − E + F = 2。正方體給出 8 − 12 + 6 = 2。'),
      dataText('In a convex regular polyhedron the faces are congruent regular polygons and the same number meet at every vertex. At least three are needed. Try as many as fit while their angles total less than 360°.','凸正多面體的各面都是全等的正多邊形，每個頂點相交的面數相同，且至少為三。逐一試拼，直到角度總和達到 360° 為止。'),
      dataText('Equilateral triangles allow three, four or five faces at a vertex. Squares allow three, and regular pentagons allow three. From the regular hexagon onwards each angle is at least 120°, so even three cannot make a convex corner.','等邊三角形可有三、四或五個面在頂點相交；正方形和正五邊形各只容許三個。由正六邊形起，每個內角至少 120°，三個面已不能摺出凸頂角。'),
      dataText('Each of these five arrangements occurs. Match each row of the table to its face polygon and vertex count, then test Euler’s formula.','五種組合都可構成立體。對照表中各行的面形及每個頂點的面數，再用歐拉公式驗算。')
    ]
  }
];

export function solidExamples(lesson) {
  return lesson.families.map(id=>generateSolid(id,'lesson-'+id));
}
export function recordedSolidExamples(studied) {
  return solidLessons.filter(l=>studied.includes('lesson:'+l.id+':v1')).flatMap(solidExamples);
}
