import {coordinateText, generateCoordinate} from '../math/coordinates.mjs';

export const coordinateUnitTitle = coordinateText('Rectangular coordinates','直角坐標');
export const coordinateMirrors = [-2,-1,0,1];

export function coordinateMirrorExample(k) {
  if (!coordinateMirrors.includes(k)) throw Error('Unknown mirror line.');
  const original = [-2,1], image = [2*k-original[0],1];
  return {diagram:{type:'coordinate-grid',kind:'reflect',original,image,mirror:{axis:'x',k},inverse:false},
    exposureKey:`RC-transform:reflect:${original}:${image}:x${k}`};
}

export const coordinateLessons = [
  {
    id:'RC-L1', families:['RC01','RC02'],
    title:coordinateText('Find a meeting point on a map', '在地圖上找集合點'),
    intro:coordinateText('Use two crossing axes to give a place an address. Read a point from a grid, then place a point from its ordered pair.', '用兩條相交的坐標軸表示位置。先讀出格點的坐標，再按序偶在方格上標點。'),
    think:coordinateText('A friend gives you two numbers to find a seat. What else must you agree on before those numbers locate one seat?', '朋友給你兩個數字，要你找出一個座位。你們還要先約定甚麼，才可以確定位置？'),
    reveal:coordinateText('Agree on a starting point, the directions, the scale and the order. Switching the row and column usually takes you to a different seat.', '先約定起點、方向、刻度和次序。把行和列調換，通常會走到另一個座位。'),
    steps:[
      coordinateText('The horizontal x-axis and vertical y-axis meet at right angles at the origin O, with coordinates (0, 0). Check how much one grid interval represents.', '水平的 x 軸和鉛垂的 y 軸在原點 O 垂直相交。原點的坐標是 (0, 0)。先看相鄰兩條格線之間代表多少個單位。'),
      coordinateText('In (x, y), the first number measures horizontal displacement, positive to the right. The second measures vertical displacement, positive upwards. A zero means there is no move in that direction.', '序偶 (x, y) 的第一個數表示橫向位移，向右為正。第二個數表示鉛垂位移，向上為正。某個坐標是零，表示沿該方向沒有移動。'),
      coordinateText('To read a point, project it onto each axis and read the scales. To plot one, do the reverse. The signs in quadrants I, II, III and IV are (+,+), (−,+), (−,−) and (+,−). Points on the axes lie outside the four quadrants.', '要讀出坐標，從該點分別向兩軸作垂線，再讀刻度。標點時反過來做。第一至第四象限的坐標符號依次是 (+,+)、(−,+)、(−,−)、(+,−)。軸上的點不屬於任何象限。')
    ]
  },
  {
    id:'RC-L2', studyVersion:2, families:['RC03','RC09'],
    title:coordinateText('Measure along a row or column', '沿同一行或同一列量距離'),
    intro:coordinateText('Use the coordinate that changes to measure a horizontal or vertical segment.', '找出改變了的坐標，量度水平或鉛垂線段的長度。'),
    think:coordinateText('Walk from one grid point to another on the same row, then walk back. Which changes when you turn around, the direction or the distance?', '沿同一行從一個格點走到另一個，再沿原路折返。改變的是方向還是距離？'),
    reveal:coordinateText('The return walk has the opposite direction and covers the same number of intervals. Distance measures the length of the journey.', '折返的方向相反，經過的間隔數相同。距離量度的是路程的長度。'),
    steps:[
      coordinateText('On a horizontal line the y-coordinates agree. Read the two x-coordinates and subtract the smaller from the larger.', '在水平線上，兩點的 y 坐標相同。讀出兩個 x 坐標，用較大的減去較小的。'),
      coordinateText('On a vertical line the x-coordinates agree. Compare the y-coordinates in the same way. For a segment that crosses an axis, count the distance on both sides of it.', '在鉛垂線上，兩點的 x 坐標相同。用相同方法比較 y 坐標。線段若跨過一條軸，軸兩旁的距離都要計算。'),
      coordinateText('Check by counting intervals on the grid. Counting both endpoint dots gives one too many. Read the scale before converting intervals to units.', '數一數方格的間隔以核對答案。若把兩端的點都算入，會多算一個。把間隔數換算成長度前，先看刻度。'),
      coordinateText('To place a missing endpoint, start at the given point. Divide the distance by the units per interval, count that many intervals in the stated direction, and keep the other coordinate fixed.', '要標示另一個端點，先從已知的點出發。把距離除以每格的單位數，沿指定方向移動所得的格數，另一個坐標保持不變。')
    ]
  },
  {
    id:'RC-L3', studyVersion:2, families:['RC04','RC05','RC10'],
    title:coordinateText('Build an area from simpler shapes', '把圖形分拆或填補來求面積'),
    intro:coordinateText('Use horizontal and vertical distances to measure a base and its perpendicular height. Fill a missing corner to handle a more complex outline.', '利用水平與鉛垂距離量出底和相應的垂直高度。遇到較複雜的輪廓，可先補上缺角。'),
    think:coordinateText('A tent-shaped triangle sits on a horizontal base. If its top slides sideways along a horizontal line, what happens to its height and its area?', '一個帳篷形的三角形以水平線段為底。若頂點沿水平線向旁邊移動，高和面積有甚麼變化？'),
    reveal:coordinateText('The perpendicular gap from the top to the base line stays the same. With the same base and height, the area stays the same even though the sloping sides can change.', '頂點至底所在直線的垂直距離相同。底和高不變，面積也不變，即使斜邊的長度可能改變。'),
    steps:[
      coordinateText('For a rectangle, find its horizontal and vertical lengths from coordinate differences. Their product counts unit squares.', '對於長方形，利用坐標之差求水平及鉛垂長度。兩者相乘，就是單位正方形的數目。'),
      coordinateText('For a triangle on a horizontal base, take the vertical gap to the opposite vertex. For a vertical base, use the horizontal gap. The area is half the base times its perpendicular height.', '三角形的底若是水平的，便量度對頂點與底之間的鉛垂距離。底若是鉛垂的，就量度水平距離。面積等於底乘相應的高，再除以二。'),
      coordinateText('For a cut-out corner, complete an outer rectangle and subtract the missing rectangle or right triangle. Alternatively, split the shaded region into pieces that meet along their edges and add their areas.', '遇到缺角時，可先補成外接長方形，再減去缺角處的長方形或直角三角形面積。也可把陰影部分分成沿邊相接的小塊，將各塊面積相加。'),
      coordinateText('When all three sides of a triangle slope, draw the smallest rectangle around it with sides along grid lines. Label the outside pieces and subtract each of their areas once.', '若三角形的三條邊都是斜的，沿格線畫出剛好包圍它的最小長方形。標示外面的各塊，逐一減去它們的面積。')
    ]
  },
  {
    id:'RC-L4', studyVersion:2, families:['RC06','RC11'],
    title:coordinateText('Move a point and retrace its steps', '平移一點，再沿原路返回'),
    intro:coordinateText('Describe a translation by its horizontal and vertical moves. Use the image to work backwards to the original.', '以橫向和鉛垂位移描述平移，並由像逆推原來的點。'),
    think:coordinateText('A map marker slides west, then north. Which move changes its x-coordinate? How would you retrace the journey?', '地圖上的標記先向西、再向北移。哪一步改變 x 坐標？怎樣沿原路返回？'),
    reveal:coordinateText('West changes x and north changes y. To retrace exactly, go south the same distance and then east the same distance.', '向西移改變 x 坐標，向北移改變 y 坐標。要沿原路返回，先向南，再向東，兩段各走回相應的距離。'),
    steps:[
      coordinateText('Call the starting point P and its image P′. A right or upward move adds to the relevant coordinate. A left or downward move subtracts.', '把原來的點記為 P，像記為 P′。向右或向上移會增加相應坐標，向左或向下移會令它減少。'),
      coordinateText('Track the two moves separately. Moving only horizontally leaves y fixed, and moving only vertically leaves x fixed.', '分別記錄兩個方向的位移。只橫向移動時，y 坐標不變；只沿鉛垂方向移動時，x 坐標不變。'),
      coordinateText('When P′ is given, reverse each move before reading P. Check by applying the stated translation to your proposed original point.', '若已知 P′，把每段位移反向，找出 P，再把題目所述的平移施於所得的點來核對。'),
      coordinateText('If a pair A and A′ shows the translation, subtract each coordinate of A from the corresponding coordinate of A′. Apply both signed changes to any other original point, or reverse them from its image.', '若以 A 和 A′ 表示平移，把 A′ 的兩個坐標分別減去 A 的相應坐標。對其他原來的點施以這兩個有向位移，若由像出發，則反向還原。')
    ]
  },
  {
    id:'RC-L5', studyVersion:2, families:['RC07'],
    title:coordinateText('Reflect across a grid line', '對一條格線作反射'),
    intro:coordinateText('Use the mirror line as your reference. The image is the same perpendicular distance on the other side.', '以反射軸為基準，在另一側取相同的垂直距離，找出像。'),
    think:coordinateText('Fold graph paper along a vertical line away from the y-axis. How could you find the mirror image of a dot without folding?', '沿一條與 y 軸相隔幾格的鉛垂線對摺方格紙。若不摺紙，可以怎樣找出一點的像？'),
    reveal:coordinateText('Stay on the same row. Count across to the fold, then continue the same number of intervals beyond it. A dot on the fold stays in place.', '留在同一行，數出到摺線的格數，再越過摺線數相同的格數。摺線上的點留在原位。'),
    steps:[
      coordinateText('A line x = k is vertical. Reflecting in it keeps y fixed. A line y = k is horizontal. Reflecting in it keeps x fixed.', '直線 x = k 是鉛垂線，對它反射時 y 坐標不變。直線 y = k 是水平線，對它反射時 x 坐標不變。'),
      coordinateText('Measure from the specified mirror line, including when it is offset from an axis. When the mirror is the y-axis, x changes sign. When the mirror is the x-axis, y changes sign.', '從題目指定的反射軸開始量距離，尤其要留意它是否與坐標軸相隔數格。以 y 軸為反射軸時，x 坐標變號；以 x 軸為反射軸時，y 坐標變號。'),
      coordinateText('Reflecting the image in the same line returns the original. Check that the two points lie on a perpendicular to the mirror and are equally far from it.', '把像對同一直線再反射，便得到原來的點。核對兩點是否位於反射軸的同一條垂線上，並與反射軸等距。')
    ]
  },
  {
    id:'RC-L6', families:['RC08'],
    title:coordinateText('Make quarter-turns about the origin', '繞原點作四分之一周旋轉'),
    intro:coordinateText('Trace 90° turns about O in either direction, and reverse a rotation to recover the original point.', '沿順時針或逆時針方向繞 O 逐次轉 90°，也可逆轉找回原來的點。'),
    think:coordinateText('A point starts on the positive x-axis. Which axis does it reach after a quarter-turn anticlockwise? Where would a clockwise quarter-turn take it?', '一點從 x 軸的正半軸出發。逆時針轉四分之一周後到達哪條半軸？若順時針轉，又會到達哪裏？'),
    reveal:coordinateText('Anticlockwise takes the point to the positive y-axis. Clockwise takes it to the negative y-axis. The point stays the same distance from O throughout.', '逆時針轉會到達 y 軸的正半軸，順時針轉則到達 y 軸的負半軸。旋轉期間，點與 O 的距離一直不變。'),
    steps:[
      coordinateText('Trace the ray from O to P with your finger. An anticlockwise quarter-turn sends a rightward move upwards and an upward move leftwards. Thus (x, y) becomes (−y, x).', '用手指沿着由 O 指向 P 的射線。逆時針轉四分之一周，向右變成向上，向上變成向左。因此 (x, y) 變成 (−y, x)。'),
      coordinateText('A clockwise quarter-turn sends (x, y) to (y, −x). Two quarter-turns send both coordinates to their opposites, whichever direction you turn. Four quarter-turns complete one revolution.', '順時針轉四分之一周，(x, y) 變成 (y, −x)。無論向哪個方向，連轉兩個直角後，兩個坐標都變成各自的相反數。轉四個直角就是一周。'),
      coordinateText('For a larger multiple of 90°, remove any full turns and trace the rest. To find P from P′, keep the angle and reverse the direction of rotation.', '若角度是較大的 90° 倍數，先扣去完整的周數，再處理餘下的轉動。由 P′ 求 P 時，角度相同，旋轉方向相反。')
    ]
  }
];

export function coordinateLessonExamples(lesson, version = lesson.studyVersion || 1) {
  // Choose contrasting worked diagrams, including a forward and inverse case for each transformation.
  const seeds = {RC01:[2], RC02:[3], RC03:[3,4], RC04:[0,8], RC05:[1,2], RC06:[3,0], RC07:[3,7], RC08:[3,1]};
  if (version >= 2) Object.assign(seeds,{RC09:[1,2], RC10:[4], RC11:[0,5]});
  return lesson.families.flatMap(id=>(seeds[id] || []).map(n=>generateCoordinate(id,`${lesson.id}-example-${id}-${n}`)));
}

export function recordedCoordinateExamples(studied) {
  const visited = coordinateLessons.filter(l => studied.includes('lesson:'+l.id+':v1') || studied.includes('lesson:'+l.id+':v'+(l.studyVersion || 1)));
  const examples = visited.flatMap(l => coordinateLessonExamples(l, studied.includes('lesson:'+l.id+':v2') ? 2 : 1));
  if (studied.includes('lesson:RC-L5:v2')) examples.push(...coordinateMirrors.map(coordinateMirrorExample));
  if (visited.some(l=>l.id==='RC-L1')) {
    for (const tick of [1,2]) examples.push({exposureKey:`RC-location:${tick}:0,0`});
  }
  return examples;
}
