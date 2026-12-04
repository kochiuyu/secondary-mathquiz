import {generatePolygon, polygonText} from '../math/polygons.mjs';

export const polygonPaperTitles = {
  foundation: polygonText('Polygons (Foundation)', '多邊形（基礎）'),
  all: polygonText('Polygons', '多邊形')
};

export const polygonLessonTurns = [44, 45, 46];

export const polygonLessons = [
  {
    id: 'PG-L1', studyVersion: 2, classification: 'foundation', families: ['PG01', 'PG10'],
    title: polygonText('What makes a polygon regular?', '怎樣判斷正多邊形？'),
    intro: polygonText('Decide what you need to know about a tile before calling it regular.', '拿起一塊磚，要知道哪些資料，才能判斷它是否正多邊形？'),
    think: polygonText('A square frame has four hinged corners. Push one corner sideways without changing the lengths of the rods. Which property can change?', '正方形框架的四角裝有活動鉸鏈。保持四根桿的長度，把一個角推向一旁。甚麼性質會改變？'),
    reveal: polygonText('The four lengths stay equal, but the corners can open or close. The new rhombus is regular only when all its angles are equal too.', '四邊仍然等長，但角可以張開或收窄。所得菱形還須四角相等，才是正多邊形。'),
    steps: [
      polygonText('A regular polygon has equal side lengths and equal interior angles. Rotate it or change its size and both conditions still hold.', '正多邊形的各邊等長，各內角也相等。把它旋轉、放大或縮小，這兩項性質仍然成立。'),
      polygonText('A square passes both checks. A rectangle whose adjacent sides differ passes only the angle check. A rhombus with an acute corner passes only the side check.', '正方形符合兩個條件。長和闊不同的長方形只有各角相等。有銳角的菱形則只有各邊相等。'),
      polygonText('Join an equilateral triangle to the top edge of a square with the same side length. Trace the five sides of the outside boundary. All five sides are equal, yet the roof angle is 60° and the base angles are 90°. A hexagon can have six 120° angles while its sides alternate between 3 cm and 5 cm. Each shape gives a counterexample to a different claim about regularity.', '把等邊三角形的一邊與同邊長正方形的上邊拼合，沿兩個圖形的外圍描出五邊形。五邊等長，但屋頂角為 60°，底部兩角各為 90°。六邊形也可以有六個 120° 內角，而邊長 3 cm 和 5 cm 交替排列。這兩個圖形分別可用作反例，檢驗有關正多邊形的兩種說法。')
    ]
  },
  {
    id: 'PG-L2', studyVersion: 2, classification: 'foundation', families: ['PG02', 'PG03', 'PG11'],
    title: polygonText('Cut a polygon into triangles', '把多邊形分成三角形'),
    intro: polygonText('Use a triangle’s 180° to find a whole angle sum, then decide when you can find one angle.', '利用三角形的 180° 求出內角和，再判斷何時可以求其中一角。'),
    think: polygonText('Imagine a rectangle with a smaller rectangle cut out of one corner, leaving an L shape. Trace the outline. How many corners count, including the inward one?', '想像從長方形的一角剪去一個較小的長方形，留下 L 形。沿邊界數一圈，把凹角也算在內，共有多少個頂點？'),
    reveal: polygonText('The L has six corners. Draw diagonals from the inward corner to its three non-neighbouring vertices. The four triangles account for all the angles, including the reflex angle.', 'L 形有六個頂點。從凹頂點連到三個不相鄰的頂點，所得四個三角形的角剛好組成全部內角，包括該反角。'),
    figure: {type: 'polygon-model', kind: 'outline', outline: 'l-hexagon', n: 6},
    steps: [
      polygonText('In a convex n-sided polygon, draw the diagonals from one vertex. They split the interior into n − 2 triangles. Each triangle contributes 180°, so the interior angle sum is (n − 2) × 180°.', '在凸 n 邊形內，從一個頂點畫出所有對角線，便得到 n − 2 個三角形。每個三角形的內角和是 180°，所以多邊形內角和是 (n − 2) × 180°。'),
      polygonText('For an inward corner, choose cuts that lie inside the outline. A simple concave polygon has the same sum as a convex polygon with the same number of sides. The inward corner contributes its full interior angle, which exceeds 180°.', '圖形有凹頂點時，選取完全在圖內的對角線。沒有自相交的凹多邊形與邊數相同的凸多邊形有相同的內角和，凹頂點要計入整個大於 180° 的內角。'),
      polygonText('You can divide the sum by n to find the size of each angle when all the angles are equal. A regular polygon meets this condition. If the angles differ, that division gives their mean.', '若各內角相等，把總和除以 n 便得到每個內角的度數。正多邊形符合這個條件。若各角大小不同，同樣的除法只會得到平均角度。'),
      polygonText('At an inward corner, the interior is on the filled side of the boundary. Find that angle by subtracting the other interior angles from the total. Check that your result is between 180° and 360°.', '凹頂點的內角在圖形有陰影的一側。從內角和減去其餘內角，再檢查答案是否介乎 180° 與 360° 之間。')
    ]
  },
  {
    id: 'PG-L3', studyVersion: 2, classification: 'foundation', families: ['PG04', 'PG12'],
    title: polygonText('Walk the exterior angles', '沿邊界走一圈看外角'),
    intro: polygonText('Think of an exterior angle as the change of direction when you reach a corner.', '走到頂點時，轉向下一條邊所轉的角度，就是外角。'),
    think: polygonText('Walk anticlockwise around a convex polygon and stop facing your starting direction. How far have you turned altogether?', '沿凸多邊形逆時針走一圈，最後再次面向出發時的方向。合共轉了多少度？'),
    reveal: polygonText('The boundary makes you turn left at every vertex. One complete circuit gives one complete turn, 360°.', '每到一個頂點，你都向左轉。沿邊界走完一圈，剛好轉了一周，即 360°。'),
    figure: {type: 'polygon-model', kind: 'exterior'},
    steps: [
      polygonText('Extend the side you arrived on straight ahead. The angle between that extension and the next side is the exterior turn. It adds to the adjacent interior angle to give 180°.', '把剛走過的邊沿前進方向延長。延長線與下一條邊之間的夾角就是轉向的外角。這個角與相鄰的內角合共為 180°。'),
      polygonText('Take one such exterior angle at each vertex of a convex n-sided polygon. All n pairs add to n × 180°. Subtract the interior angle sum (n − 2) × 180°. The difference is 360° for every n.', '在凸 n 邊形每個頂點各取一個這樣的外角，n 對內、外角合共 n × 180°。減去內角和 (n − 2) × 180°，無論邊數多少，餘下都是 360°。'),
      polygonText('A regular polygon shares that turn equally, giving 360° ÷ n at each corner. On an irregular route, subtract the known turns from 360° to find a missing turn.', '正多邊形的各外角相等，每次轉向 360° ÷ n。在各轉角大小不同的路線上，可用 360° 減去已知轉角，求出餘下的一角。')
    ]
  },
  {
    id: 'PG-L4', classification: 'non-foundation', families: ['PG05', 'PG06'],
    title: polygonText('Which tiles fit together?', '哪些磚塊能密鋪平面？'),
    intro: polygonText('Look for a patch that meets at a point and repeats in two directions.', '先看磚塊能否在一點拼合，再看拼好的圖案能否向兩個方向延展。'),
    think: polygonText('Three regular pentagons meet at a point. Each contributes 108°. How much of a turn is left?', '把三個正五邊形的頂點拼在一起，每個內角是 108°。還剩多少度的空隙？'),
    reveal: polygonText('Three corners fill 324°, leaving 36°. A fourth corner would overlap. A regular pentagon cannot tile the plane edge to edge by itself.', '三個內角佔 324°，留下 36° 空隙。再加一塊就會重疊，所以單用正五邊形不能逐邊相接密鋪平面。'),
    steps: [
      polygonText('Identical regular tiles meeting edge to edge must fit a whole number of their interior angles around a point. Six equilateral triangles, four squares or three regular hexagons fill a turn. Rows of these tiles extend across the plane.', '用同一款正多邊形逐邊相接密鋪，必須能以整數個內角圍滿一點。六個等邊三角形、四個正方形或三個正六邊形各可圍成一周，且可排列成行，密鋪平面。'),
      polygonText('A regular polygon with seven or more sides has each angle greater than 120° and less than 180°. Two leave space and three overlap. The remaining case, the regular pentagon, also leaves a gap.', '正七邊形或邊數更多的正多邊形，每個內角都大於 120° 而小於 180°。兩塊會留空隙，三塊則重疊。餘下的正五邊形也不能剛好拼合。'),
      polygonText('Every triangle tiles in congruent pairs that form parallelograms. Copies of any simple quadrilateral also tile. Half-turns about side midpoints fit whole edges together and bring its four different corners around a point.', '任何三角形都能用兩個全等複本拼成平行四邊形，再密鋪平面。任何沒有自相交的四邊形也可密鋪：繞邊的中點旋轉半周，複本的整條邊便能重合，原圖的四個角正好拼在一點周圍。')
    ]
  },
  {
    id: 'PG-L5', classification: 'non-foundation', families: ['PG07', 'PG08'],
    title: polygonText('One compass opening, two constructions', '同一圓規張幅，兩種作圖'),
    intro: polygonText('Use equal radii to construct an equilateral triangle and a regular hexagon.', '利用相等的半徑作等邊三角形和正六邊形。'),
    think: polygonText('A chord of a circle has the same length as its radius. Join the two ends to the centre. What can you say about all three sides?', '圓內有一條弦與半徑等長。把弦的兩端連至圓心，所得三角形的三邊有甚麼關係？'),
    reveal: polygonText('The two radii and the chord have the same length. The triangle is equilateral, so the angle at the centre is 60°.', '兩條半徑和弦的長度相等，所得的是等邊三角形，所以圓心角為 60°。'),
    steps: [
      polygonText('To build on a segment AB, put the compass point at A, open it to B and draw an arc. Keep the opening, switch centres to B and draw a second arc. Join either intersection to A and B.', '以線段 AB 為邊作圖時，把圓規尖端放在 A，張開至 B 畫弧。保持張幅，改以 B 為圓心再畫弧。把任一交點分別連至 A 及 B。'),
      polygonText('To build in a circle, transfer its radius as a chord. After marking the first chord, each new compass arc meets the original circle at the previous point and the next point. Always choose the next point, moving in the same direction.', '在圓內作圖時，以半徑為弦長。截取第一條弦後，每次所畫圓弧與原來的圓有兩個交點：上一點和下一點。每次選下一點，沿同一方向前進。'),
      polygonText('Use the unmarked straightedge to join points. Keep your arcs on the page so a reader can follow how you made each new point.', '用無刻度直尺連接所取各點。保留圖上的圓弧，讓別人看得出各點是如何作成的。')
    ]
  },
  {
    id: 'PG-L6', classification: 'enrichment', families: ['PG09'],
    title: polygonText('Find the chord of a regular pentagon', '找出正五邊形的弦長'),
    intro: polygonText('Explore how a midpoint and two circles give an exact side for five equal steps.', '探究如何利用一個中點和兩個圓，作出正五邊形的準確邊長。'),
    think: polygonText('A hexagon uses a radius-length chord. An inscribed regular pentagon has fewer sides. Should its chord be longer or shorter?', '正六邊形的弦長等於半徑。正五邊形的邊數較少，在同一個圓上，它的弦應較長還是較短？'),
    reveal: polygonText('Longer. Each pentagon chord spans 72° at the centre, compared with 60° for a hexagon chord.', '較長。每條正五邊形的邊在圓心所對的角是 72°，正六邊形的則是 60°。'),
    steps: [
      polygonText('Draw a horizontal diameter through O with right endpoint A. Construct its perpendicular bisector to get the upper point T of the circle. To bisect a segment, draw equal arcs from its endpoints above and below it, using a radius greater than half the segment. Join the two arc intersections.', '過圓心 O 作水平直徑，右端點為 A。作這條直徑的垂直平分線，與圓周上方交於 T。作垂直平分線時，以線段兩端為圓心、用大於線段一半的相同半徑，分別在兩側畫弧，連接兩個弧的交點。'),
      polygonText('Use that same bisector construction on OA to locate its midpoint M. Draw an arc centred at M through T. Where it crosses the horizontal diameter to the left of O, mark X. Transfer TX as a chord on the original circle, taking five steps from T in the same direction.', '用同一作圖方法找出 OA 的中點 M。以 M 為圓心、MT 為半徑畫弧，與水平直徑在 O 左方交於 X。以 TX 為原圓的弦長，從 T 起沿同一方向依次截取五次。'),
      polygonText('For an optional length check, take the radius as 1. Pythagoras gives MT = √5/2, so OX = (√5 − 1)/2. In right triangle TOX, TX² = (5 − √5)/2. This equals the squared chord for a 72° central angle, since that chord has square 2 − 2 cos 72° and cos 72° = (√5 − 1)/4.', '可選做弦長驗算：取半徑為 1。由畢氏定理，MT = √5/2，所以 OX = (√5 − 1)/2。在直角三角形 TOX 中，TX² = (5 − √5)/2。72° 圓心角所對弦長的平方是 2 − 2 cos 72°。代入 cos 72° = (√5 − 1)/4，正好得到同一結果。')
    ]
  }
];

export function polygonLessonExamples(lesson, version = lesson.studyVersion || 1) {
  const families = version === 1 ? lesson.families.filter(id => !['PG10', 'PG11', 'PG12'].includes(id)) : lesson.families;
  return families.map(id => generatePolygon(id, lesson.id + '-example-' + id));
}

export function recordedPolygonExamples(studied) {
  const examples = [];
  for (const lesson of polygonLessons) {
    const prefix = 'lesson:' + lesson.id + ':v';
    const version = lesson.studyVersion && studied.includes(prefix + lesson.studyVersion) ? lesson.studyVersion : 1;
    if (!studied.includes(prefix + version)) continue;
    examples.push(...polygonLessonExamples(lesson, version));
    if (lesson.id === 'PG-L1') {
      for (const shape of ['square', 'rectangle', 'rhombus']) examples.push({exposureKey: 'PG01:' + shape});
      if (version === 2) examples.push({exposureKey: 'PG10:equal-sides'}, {exposureKey: 'PG10:equal-angles'});
    }
    if (lesson.id === 'PG-L2') examples.push({exposureKey: 'PG02:l-hexagon:6'});
    if (lesson.id === 'PG-L3' && version === 2) {
      for (const turn of polygonLessonTurns) examples.push({exposureKey: 'PG12:' + turn});
    }
    if (lesson.id === 'PG-L4') {
      for (const n of [3, 4, 5, 6]) examples.push({exposureKey: 'PG05:' + n});
      examples.push({exposureKey: 'PG-drawing:triangleTile'}, {exposureKey: 'PG-drawing:quadTile'});
    }
  }
  return examples;
}
