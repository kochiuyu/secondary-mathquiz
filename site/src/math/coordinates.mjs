import {InputError, normalize, scalar} from './exact.mjs';
import {seededRandom} from './fixtures.mjs';

export const coordinateText = (en, zh) => ({en, zh});
export const coordinatePair = ([x, y]) => `(${x}, ${y})`;

export const coordinateFamilies = [
  ['RC01', 1, 'ordered-pair', 'Read a point on a grid', '讀出格點的坐標'],
  ['RC02', 1, 'ordered-pair', 'Plot a given point', '標示給定坐標的點'],
  ['RC03', 2, 'number', 'Measure a horizontal or vertical segment', '量度水平或鉛垂線段'],
  ['RC04', 3, 'number', 'Find the area of a rectangle or triangle', '求長方形或三角形的面積'],
  ['RC05', 3, 'number', 'Find an area by filling a missing piece', '用填補法求面積'],
  ['RC06', 4, 'ordered-pair', 'Translate a point or trace it back', '平移一點或找回原來的點'],
  ['RC07', 4, 'ordered-pair', 'Reflect a point in a horizontal or vertical line', '把點對水平線或鉛垂線作反射'],
  ['RC08', 4, 'ordered-pair', 'Turn a point about the origin', '把點繞原點旋轉'],
  ['RC09', 2, 'ordered-pair', 'Plot the other end of a measured segment', '按已知長度和方向標示另一端點'],
  ['RC10', 3, 'number', 'Find the area of a triangle with three sloping sides', '求三邊均傾斜的三角形面積'],
  ['RC11', 4, 'ordered-pair', 'Infer a translation and apply it to another point', '由一對對應點推算另一點的平移']
].map(([id, objective, contract, en, zh]) => ({
  id, topic: 'js-26', objective: `JS-26-${objective}`, contract, title: coordinateText(en, zh),
  classification: 'foundation', version: 1, state: 'implemented-author-draft'
}));

export function markCoordinatePair(contract, raw, lang = 'en') {
  const invalid = {status: 'invalid', message: coordinateText('Enter two numbers in order, separated by a comma, for example (−3, 2).', '請依次輸入兩個數，中間加逗號，例如 (−3, 2)。')[lang]};
  if (!String(raw).trim()) return {status: 'empty'};
  if (String(raw).length > 160) return invalid;
  try {
    let text = normalize(raw);
    if (text.startsWith('(') && text.endsWith(')')) text = text.slice(1, -1);
    const parts = text.split(',').map(value => value.trim());
    const literal = /^[+-]?(?:(?:\d+(?:\.\d*)?|\.\d+)|\d+\s*\/\s*[+-]?\d+)$/;
    if (parts.length !== 2 || !parts.every(value => literal.test(value))) return invalid;
    const values = parts.map(scalar);
    return {status: values.every((v, i) => v.eq(scalar(String(contract.point[i])))) ? 'correct' : 'incorrect'};
  } catch (e) {
    if (e instanceof InputError) return invalid;
    throw e;
  }
}

function rcLocation(pick) {
  return [pick([-2, -1, 1, 2]), pick([-2, -1, 1, 2])];
}

function rcPointTask(id, pick) {
  const tick = pick([1, 1, 2]), xy = [pick([-4, -3, -2, -1, 0, 1, 2, 3, 4]), pick([-4, -3, -2, -1, 0, 1, 2, 3, 4])];
  const target = xy.map(n => n * tick), pair = coordinatePair(target), plotting = id === 'RC02';
  const move = (n, positive, negative, zhPositive, zhNegative, horizontal) => n === 0
    ? coordinateText(horizontal ? 'make no horizontal move' : 'make no vertical move', horizontal ? '不用橫移' : '不用上下移動')
    : coordinateText(`move ${Math.abs(n)} ${Math.abs(n) === 1 ? 'unit' : 'units'} ${n > 0 ? positive : negative}`, `向${n > 0 ? zhPositive : zhNegative}移 ${Math.abs(n)} 個單位`);
  const h = move(target[0], 'right', 'left', '右', '左', true), v = move(target[1], 'up', 'down', '上', '下', false);
  return {
    model: {point: target, tick},
    diagram: {type: 'coordinate-grid', kind: plotting ? 'plot' : 'read', tick, point: target},
    target, exposureKey: `RC-location:${tick}:${target}`,
    prompt: plotting ? coordinateText(`Plot P at ${pair} on the grid.`, `在方格上標示點 P ${pair}。`) :
      coordinateText('A map marks a meeting point P. What are its coordinates (x, y)?', '地圖用 P 標出集合點。它的坐標 (x, y) 是甚麼？'),
    hint: coordinateText('Check the scale. Start at the origin and read across first, then up or down.', '先看刻度，從原點開始，先橫向再向上或向下數。'),
    solution: coordinateText(`From the origin, ${h.en}, then ${v.en}. P is at ${pair}.`, `由原點開始，先${h.zh}，再${v.zh}。P 的坐標是 ${pair}。`),
    reasonRubric: coordinateText('Explain how the scale and the two directions locate the point.', '說明如何利用刻度和兩個方向確定點的位置。')
  };
}

function rcLengthTask(pick) {
  const vertical = pick([false, true]), fixed = pick([-3,-2,-1,0,1,2,3]);
  const a = pick([-4,-3,-2,-1,0,1,2,3,4]), b = pick([-4,-3,-2,-1,0,1,2,3,4].filter(n => n !== a));
  const points = [a,b].map(n => vertical ? [fixed,n] : [n,fixed]);
  const length = Math.abs(b - a), axis = vertical ? 'y' : 'x', common = vertical ? 'x' : 'y';
  return {
    model: {points, vertical}, diagram: {type: 'coordinate-grid', kind: 'length', points},
    answer: String(length), answerUnit: coordinateText('units', '單位'), exposureKey: `RC-length:${vertical}:${fixed}:${Math.min(a,b)},${Math.max(a,b)}`,
    prompt: coordinateText(`A${coordinatePair(points[0])} and B${coordinatePair(points[1])} lie on the same line. How long is AB in units?`, `A${coordinatePair(points[0])} 與 B${coordinatePair(points[1])} 在同一直線上。AB 長多少個單位？`),
    hint: coordinateText('Which coordinate stays constant? Count the intervals between the other two values.', '哪一個坐標不變？數出另外兩個坐標值之間的間隔。'),
    solution: coordinateText(`Both ${common}-coordinates are ${fixed}. On the ${axis}-axis the gap is ${Math.max(a,b)} − (${Math.min(a,b)}) = ${length} units. Reversing the endpoints gives the same distance.`, `兩點的 ${common} 坐標同為 ${fixed}。沿 ${axis} 方向的距離是 ${Math.max(a,b)} − (${Math.min(a,b)}) = ${length} 個單位。交換兩個端點，距離相同。`),
    reasonRubric: coordinateText('Identify the common coordinate and subtract the smaller changing value from the larger.', '指出相同的坐標，再用較大的另一坐標值減去較小的。')
  };
}

function rcAreaTask(id, pick) {
  const shape = id === 'RC04' ? pick(['rectangle','triangle']) : pick(['notch','cut-corner']);
  const w = pick([3,4,5,6]), h = pick([3,4,5,6]), a = pick([1,2]), b = pick([1,2]);
  const x = pick([-4,-3,-2]), y = pick([-4,-3,-2]);
  const swap = pick([false,true]);
  const position = ([i,j]) => swap ? [y+j,x+i] : [x+i,y+j];
  const outlines = {
    rectangle: [[0,0],[w,0],[w,h],[0,h]],
    triangle: [[0,0],[w,0],[a,h]],
    notch: [[0,0],[w,0],[w,h-b],[w-a,h-b],[w-a,h],[0,h]],
    'cut-corner': [[0,0],[w,0],[w,h-b],[w-a,h],[0,h]]
  };
  const points = outlines[shape].map(position), names = 'ABCDEF'.slice(0, points.length);
  const vertices = points.map((p,i) => names[i] + coordinatePair(p)).join(', ');
  const whole = w*h, area = shape === 'rectangle' ? whole : shape === 'triangle' ? whole/2 : whole - a*b/(shape === 'notch' ? 1 : 2);
  const reasoning = {
    rectangle: coordinateText(`The perpendicular sides AB and AD measure ${w} and ${h} units. Multiply ${w} × ${h} = ${area}.`, `互相垂直的 AB 和 AD 分別長 ${w} 和 ${h} 個單位。面積為 ${w} × ${h} = ${area}。`),
    triangle: coordinateText(`Use AB as the base. It measures ${w} units. C is ${h} units from the line AB, measured at right angles. Area = ${w} × ${h} ÷ 2 = ${area}.`, `以 AB 為底，底長 ${w} 個單位。C 至直線 AB 的垂直距離為 ${h} 個單位。面積為 ${w} × ${h} ÷ 2 = ${area}。`),
    notch: coordinateText(`Complete the ${w} by ${h} rectangle. The missing corner measures ${a} by ${b}, so the shaded area is ${whole} − ${a*b} = ${area}.`, `把圖形補成 ${w} 乘 ${h} 的長方形。缺角是 ${a} 乘 ${b} 的長方形，所以陰影面積為 ${whole} − ${a*b} = ${area}。`),
    'cut-corner': coordinateText(`Complete the ${w} by ${h} rectangle. The missing right triangle has perpendicular sides ${a} and ${b}. Subtract its area to get ${whole} − ${a} × ${b} ÷ 2 = ${area}.`, `把圖形補成 ${w} 乘 ${h} 的長方形。缺去的直角三角形兩直角邊分別長 ${a} 和 ${b}，所以面積為 ${whole} − ${a} × ${b} ÷ 2 = ${area}。`)
  };
  const guides = shape === 'triangle' ? [[position([a,h]),position([a,0])]] :
    ['notch','cut-corner'].includes(shape) ? [[position([w,h-b]),position([w,h]),position([w-a,h])]] : [];
  return {
    model: {shape, points}, diagram: {type: 'coordinate-grid', kind: 'area', points, guides}, answer: String(area),
    answerUnit: coordinateText('square units', '平方單位'), exposureKey: `RC-area:${points.join(';')}`,
    prompt: coordinateText(`The vertices of the shaded polygon, in order, are ${vertices}. Find its area in square units.`, `陰影多邊形的頂點依次為 ${vertices}。求它的面積，以平方單位作答。`),
    hint: id === 'RC04' ? coordinateText('Choose an axis-parallel base and measure the perpendicular height on the grid.', '選取平行於坐標軸的底，從方格上量出相應的垂直高度。') :
      coordinateText('Complete the outer rectangle. What shape would you need to add? What area must you take away again?', '補成外接長方形。要加上甚麼形狀？求原圖面積時，應減去哪一部分？'),
    solution: reasoning[shape], reasonRubric: coordinateText('Identify the perpendicular lengths used and show the area calculation in square units.', '指出所用的互相垂直的長度，列出面積計算，並寫上平方單位。')
  };
}

function rcTransformTask(id, pick) {
  const original = rcLocation(pick), [x,y] = original, inverse = pick([false,true]);
  let image, operation, reasoning, mirror, delta, turns;
  const kind = {RC06:'translate', RC07:'reflect', RC08:'rotate'}[id];
  if (kind === 'translate') {
    delta = pick([[2,0],[-2,0],[0,3],[0,-2],[2,-1],[-1,3],[1,2],[-2,-2]]);
    const [dx,dy] = delta;
    image = [x+dx,y+dy];
    const parts = [];
    if (dx) parts.push(coordinateText(`${Math.abs(dx)} ${Math.abs(dx) === 1 ? 'unit' : 'units'} ${dx > 0 ? 'right' : 'left'}`, `向${dx > 0 ? '右' : '左'} ${Math.abs(dx)} 個單位`));
    if (dy) parts.push(coordinateText(`${Math.abs(dy)} ${Math.abs(dy) === 1 ? 'unit' : 'units'} ${dy > 0 ? 'up' : 'down'}`, `向${dy > 0 ? '上' : '下'} ${Math.abs(dy)} 個單位`));
    operation = coordinateText('a translation of ' + parts.map(p=>p.en).join(' and '), '平移（' + parts.map(p=>p.zh).join('、') + '）');
    reasoning = inverse ? coordinateText(`Undo the two changes. Subtract ${dx} from the image’s x-coordinate and ${dy} from its y-coordinate.`, `把兩個位移還原，從像的 x 坐標減去 ${dx}，從 y 坐標減去 ${dy}。`) :
      coordinateText(`Add ${dx} to the x-coordinate and ${dy} to the y-coordinate.`, `把 x 坐標加上 ${dx}，把 y 坐標加上 ${dy}。`);
  } else if (kind === 'reflect') {
    const axis = pick(['x','y']), i = axis === 'x' ? 0 : 1;
    const k = pick([-2,-1,0,1,2].filter(n => Math.abs(2*n-original[i]) <= 5));
    mirror = {axis,k}; image = [...original]; image[i] = 2*k-original[i];
    const fixed = axis === 'x' ? 'y' : 'x', gap = Math.abs(original[i]-k);
    operation = coordinateText(`a reflection in the line ${axis} = ${k}`, `對直線 ${axis} = ${k} 作反射`);
    reasoning = gap === 0 ? coordinateText('The point lies on the mirror line, so its image coincides with it.', '點位於反射軸上，因此它的像與原來的點重合。') :
      coordinateText(`The ${fixed}-coordinate stays the same. Count ${gap} grid ${gap === 1 ? 'interval' : 'intervals'} from the mirror on each side. The mirror is halfway between the two points.`, `${fixed} 坐標保持不變。在反射軸兩旁各數 ${gap} 格，反射軸恰好在兩點正中間。`);
  } else {
    const n = pick([1,2,3,4,5]), clockwise = pick([false,true]);
    turns = clockwise ? -n : n;
    image = [...original];
    for (let step=0; step<n; step++) image = clockwise ? [image[1],-image[0]] : [-image[1],image[0]];
    const dir = coordinateText(clockwise ? 'clockwise' : 'anticlockwise', clockwise ? '順時針' : '逆時針');
    const undo = coordinateText(clockwise ? 'anticlockwise' : 'clockwise', clockwise ? '逆時針' : '順時針');
    operation = coordinateText(`a ${n*90}° ${dir.en} rotation about the origin`, `繞原點${dir.zh}旋轉 ${n*90}°`);
    const traceDir = inverse ? undo : dir, steps=n%4;
    reasoning = steps === 0 ? coordinateText('A complete turn brings the point back to its starting position.', '轉動一周後，點回到原來的位置。') :
      coordinateText(`${inverse ? 'Trace back' : 'Turn'} ${steps} quarter-turn${steps === 1 ? '' : 's'} ${traceDir.en} about O${n>4 ? ' after removing a full turn' : ''}. Each step keeps the point the same distance from O.`, `${n>4 ? '扣去完整的一周後，' : ''}${inverse ? '沿相反方向還原，' : ''}繞 O ${traceDir.zh}轉 ${steps} 個直角，每次轉動都保持點與 O 的距離。`);
  }
  const given = inverse ? image : original, target = inverse ? original : image;
  const model = {original,image,inverse};
  if (delta) model.delta = delta;
  if (mirror) model.mirror = mirror;
  if (turns) model.turns = turns;
  const known = inverse ? 'P′' : 'P', unknown = inverse ? 'P' : 'P′';
  return {
    model, diagram: {type:'coordinate-grid', kind, ...model}, target,
    exposureKey: `RC-transform:${kind}:${original}:${image}:${mirror ? mirror.axis+mirror.k : turns || ''}`,
    prompt: inverse ? coordinateText(`After ${operation.en}, the image is P′${coordinatePair(given)}. Find the original point P.`, `經${operation.zh}後，像為 P′${coordinatePair(given)}。求原來的點 P 的坐標。`) :
      coordinateText(`P${coordinatePair(given)} undergoes ${operation.en}. Find the coordinates of its image P′.`, `點 P${coordinatePair(given)} 經${operation.zh}後，求像 P′ 的坐標。`),
    hint: kind === 'reflect' ? coordinateText('Travel perpendicular to the mirror. The two points are equally far from it.', '沿垂直於反射軸的方向數格。兩點到反射軸的距離相同。') :
      kind === 'rotate' ? coordinateText('One quarter-turn is 90°. To recover the original, turn the image the same amount in the opposite direction.', '四分之一周是 90°。要找回原來的點，把像沿相反方向轉相同的角度。') :
      coordinateText('Track horizontal and vertical moves separately. To retrace the move, reverse both directions.', '分別追蹤橫向與鉛垂方向的移動。逆推時兩個位移方向都要反轉。'),
    solution: coordinateText(`Start at ${known}${coordinatePair(given)}. ${reasoning.en} This gives ${unknown}${coordinatePair(target)}.`, `從 ${known}${coordinatePair(given)} 出發。${reasoning.zh}因此 ${unknown} 的坐標是 ${coordinatePair(target)}。`),
    reasonRubric: coordinateText('Describe the move on the grid and how you know which point is the original and which is the image.', '描述方格上的移動，並說明如何分辨原來的點和它的像。')
  };
}

function rcEndpointTask(pick) {
  const tick = pick([0.5, 1, 2]), vertical = pick([false, true]), axis = vertical ? 1 : 0;
  const grid = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
  const start = pick(grid), finish = pick(grid.filter(n => Math.abs(n - start) >= 2)), fixed = pick(grid);
  const at = n => vertical ? [fixed * tick, n * tick] : [n * tick, fixed * tick];
  const a = at(start), b = at(finish), distance = Math.abs(finish - start) * tick;
  const direction = vertical ? (finish > start ? ['above','上方'] : ['below','下方'])
    : (finish > start ? ['to the right of','右方'] : ['to the left of','左方']);
  const moving = vertical ? 'y' : 'x', unchanged = vertical ? 'x' : 'y';
  const calculation = `${a[axis]} ${finish > start ? '+' : '−'} ${distance} = ${b[axis]}`;
  return {
    model: {a, b, tick, vertical, distance}, diagram: {type:'coordinate-grid', kind:'endpoint', tick, a, b},
    target: b, exposureKey: `RC09:${tick}:${a}:${b}`,
    prompt: coordinateText(`A is at ${coordinatePair(a)}. B is ${distance} ${distance === 1 ? 'unit' : 'units'} ${direction[0]} A on the same ${vertical ? 'column' : 'row'}. Plot B and explain how you used the grid scale.`,
      `A 的坐標是 ${coordinatePair(a)}。B 與 A 在同一${vertical ? '鉛垂線' : '水平線'}上，並在 A 的${direction[1]} ${distance} 個單位處。標示 B，並說明你怎樣運用方格的刻度。`),
    hint: coordinateText('Start at A. Divide the given distance by the units per grid interval, then move in the stated direction.', '從 A 出發。把已知距離除以每格代表的單位數，再沿指定方向數格。'),
    solution: coordinateText(`Each interval is ${tick} ${tick === 1 ? 'unit' : 'units'}, so move ${distance} ÷ ${tick} = ${Math.abs(finish-start)} intervals. The ${unchanged}-coordinate stays at ${a[1-axis]}. The new ${moving}-coordinate is ${calculation}, so B is at ${coordinatePair(b)}.`,
      `每格代表 ${tick} 個單位，因此要移動 ${distance} ÷ ${tick} = ${Math.abs(finish-start)} 格。${unchanged} 坐標維持 ${a[1-axis]}，新的 ${moving} 坐標為 ${calculation}，所以 B 的坐標是 ${coordinatePair(b)}。`),
    reasonRubric: coordinateText('Show the conversion from distance to intervals and keep the other coordinate fixed.', '列出把距離換算成格數的算式，並指出不變的坐標。')
  };
}

function rcEnclosedTriangle(pick) {
  const w = pick([4,5,6,7]), h = pick([4,5,6,7]);
  const inside = size => Array.from({length:size-3}, (_,i) => i+2);
  const i = pick(inside(w)), j = pick(inside(h));
  const x0 = pick(Array.from({length:9-w}, (_,k) => k-4)), y0 = pick(Array.from({length:9-h}, (_,k) => k-4));
  const flipX = pick([false,true]), flipY = pick([false,true]), swap = pick([false,true]);
  const at = ([x,y]) => {
    const a = x0 + (flipX ? w-x : x), b = y0 + (flipY ? h-y : y);
    return swap ? [b,a] : [a,b];
  };
  const points = [[0,0],[w,j],[i,h]].map(at), corners = [[w,0],[w,h],[0,h]].map(at);
  const [p,q,r] = [w*j/2,(w-i)*(h-j)/2,i*h/2], area = w*h - p - q - r;
  const vertices = points.map((point,k) => 'ABC'[k]+coordinatePair(point)).join(', ');
  const dimensions = [`${w},${h},${i},${j}`,`${h},${w},${j},${i}`].sort()[0];
  return {
    model:{points,corners}, diagram:{type:'coordinate-grid',kind:'enclosed-area',points,corners},
    answer:String(area), answerUnit:coordinateText('square units','平方單位'), exposureKey:'RC10:'+dimensions,
    prompt:coordinateText(`A triangular garden has vertices ${vertices}. All three sides are sloping. Find its area in square units using horizontal and vertical lengths. Show how you split or complete the diagram.`,
      `三角形花圃的頂點為 ${vertices}，三條邊均傾斜。利用水平和鉛垂長度求花圃的面積，以平方單位作答，並畫出分割或填補的方法。`),
    hint:coordinateText('Draw the smallest rectangle with horizontal and vertical sides that contains the triangle. Find the area outside the garden at each of its three unused corners.', '畫出剛好包圍三角形、各邊水平或鉛垂的最小長方形。求花圃外三個角落的面積。'),
    solution:coordinateText(`Complete rectangle AKLM. Its area is ${w} × ${h} = ${w*h}. The three right triangles outside the garden have areas AKB = ${w} × ${j} ÷ 2 = ${p}, BLC = ${w-i} × ${h-j} ÷ 2 = ${q}, and CMA = ${i} × ${h} ÷ 2 = ${r}. The garden covers ${w*h} − ${p} − ${q} − ${r} = ${area} square units.`,
      `把圖形補成長方形 AKLM，其面積為 ${w} × ${h} = ${w*h}。花圃外三個直角三角形的面積分別為：AKB 是 ${w} × ${j} ÷ 2 = ${p}，BLC 是 ${w-i} × ${h-j} ÷ 2 = ${q}，CMA 是 ${i} × ${h} ÷ 2 = ${r}。花圃的面積為 ${w*h} − ${p} − ${q} − ${r} = ${area} 平方單位。`),
    reasonRubric:coordinateText('Show the rectangle and all three corner areas, or a valid dissection. Use perpendicular lengths for each triangle.', '畫出外接長方形並計算三個角落的面積，或採用其他正確的分割法。各三角形的底和高須互相垂直。')
  };
}

function rcInferredTranslation(pick) {
  const delta = pick([[2,0],[-2,0],[0,2],[0,-3],[2,-1],[-1,3],[1,2],[-2,-2],[-3,1],[1,-2]]);
  const [dx,dy] = delta, possible = [];
  for (let x=-4; x<=4; x++) for (let y=-4; y<=4; y++) {
    if (Math.abs(x+dx)<=4 && Math.abs(y+dy)<=4) possible.push([x,y]);
  }
  const reference = pick(possible), [ax,ay] = reference;
  // Keep the parallel paths apart so every labelled point is legible on paper.
  const original = pick(possible.filter(([x,y]) => Math.abs(dx*(y-ay)-dy*(x-ax)) >= 2*Math.hypot(dx,dy)));
  const translate = ([x,y]) => [x+dx,y+dy], referenceImage = translate(reference), image = translate(original);
  const inverse = pick([false,true]), given = inverse ? image : original, target = inverse ? original : image;
  const known = inverse ? 'B′' : 'B', unknown = inverse ? 'B' : 'B′';
  const model = {reference,referenceImage,original,image,inverse,delta};
  const subtraction = (after,before) => `${after} − ${before < 0 ? '('+before+')' : before}`;
  const change = (before,amount) => `${before} ${amount < 0 ? '−' : '+'} ${Math.abs(amount)}`;
  const sign = inverse ? -1 : 1;
  return {
    model, diagram:{type:'coordinate-grid',kind:'infer-translation',...model}, target,
    exposureKey:`RC11:${delta}:${given}:${inverse}`,
    prompt:coordinateText(`A translation moves A${coordinatePair(reference)} to A′${coordinatePair(referenceImage)}. The same translation moves B to B′. Given ${known}${coordinatePair(given)}, find ${unknown} and explain your two coordinate changes.`,
      `平移把 A${coordinatePair(reference)} 移至 A′${coordinatePair(referenceImage)}，並把 B 移至 B′。已知 ${known}${coordinatePair(given)}，求 ${unknown} 的坐標，並說明兩個坐標的變化。`),
    hint:coordinateText('Compare the x-coordinates of A and A′, then their y-coordinates. Decide whether to apply those changes or reverse them.', '先比較 A 和 A′ 的 x 坐標，再比較 y 坐標。判斷應沿相同方向平移還是反向還原。'),
    solution:coordinateText(`From A to A′ the horizontal change is ${subtraction(referenceImage[0],ax)} = ${dx} and the vertical change is ${subtraction(referenceImage[1],ay)} = ${dy}. ${inverse ? 'Reverse both changes from B′' : 'Apply the same changes to B'}. This gives ${unknown} = (${change(given[0],sign*dx)}, ${change(given[1],sign*dy)}) = ${coordinatePair(target)}.`,
      `由 A 至 A′，橫向位移為 ${subtraction(referenceImage[0],ax)} = ${dx}，鉛垂位移為 ${subtraction(referenceImage[1],ay)} = ${dy}。${inverse ? '從 B′ 把兩個位移反向還原' : '從 B 作相同的平移'}，得到 ${unknown} = (${change(given[0],sign*dx)}, ${change(given[1],sign*dy)}) = ${coordinatePair(target)}。`),
    reasonRubric:coordinateText('Find both signed changes from the reference pair and apply them in the direction required.', '由一對已知對應點找出兩個有向位移，再按題目所需的方向運用。')
  };
}

export function generateCoordinate(id, seed, version = 1) {
  const family = coordinateFamilies.find(f => f.id === id);
  if (version !== 1 || !family || typeof seed !== 'string' || seed.length > 80) throw Error('Coordinate question or version unavailable.');
  const random = seededRandom(id + ':' + seed), pick = list => list[Math.floor(random() * list.length)];
  let fields;
  if (id === 'RC01' || id === 'RC02') fields = rcPointTask(id, pick);
  else if (id === 'RC03') fields = rcLengthTask(pick);
  else if (id === 'RC04' || id === 'RC05') fields = rcAreaTask(id, pick);
  else if (id === 'RC09') fields = rcEndpointTask(pick);
  else if (id === 'RC10') fields = rcEnclosedTriangle(pick);
  else if (id === 'RC11') fields = rcInferredTranslation(pick);
  else fields = rcTransformTask(id, pick);
  const {target, ...question} = fields;
  const contract = target ? {type:'ordered-pair', point:target} : {type:'number', answer:question.answer, form:'number-literal'};
  return {id, seed, version, objective:family.objective, classification:'foundation', resourceState:'author-draft',
    math:'', marks:2, lines:2, manualReason:true, ...question, answer:target ? coordinatePair(target) : question.answer, contract};
}

export function coordinateFeedback(q, input) {
  if (!q.id.startsWith('RC')) return null;
  if (q.id === 'RC09') {
    const {a,b} = q.model, opposite = a.map((n,i) => 2*n-b[i]);
    if (markCoordinatePair({point:opposite},input).status === 'correct') return coordinateText('That endpoint is the right distance from A on the other side. Check the direction given for B.', '這個端點與 A 的距離正確，但在 A 的另一側。再看 B 的指定方向。');
  }
  if (q.id === 'RC10') {
    const [a] = q.model.points, l = q.model.corners[1], whole = Math.abs((l[0]-a[0])*(l[1]-a[1]));
    if (Number(input) === whole) return coordinateText('That is the area of the enclosing rectangle. Which three corner regions lie outside ABC?', '這是整個外接長方形的面積。哪三個角落在三角形 ABC 外？');
  }
  if (q.id === 'RC11') {
    const m = q.model, wrong = (m.inverse ? m.image : m.original).map((n,i) => n + (m.inverse ? 1 : -1)*m.delta[i]);
    if (markCoordinatePair({point:wrong},input).status === 'correct') return coordinateText('You followed the translation in the opposite direction. Check whether the question gives B or its image B′.', '你的平移方向相反。先看已知的是 B 還是它的像 B′。');
  }
  if (q.contract.type === 'ordered-pair') {
    const [x,y] = q.contract.point;
    if (x !== y && markCoordinatePair({point:[y,x]},input).status === 'correct') return coordinateText('The coordinates are in reverse order. Read the horizontal position first, then the vertical position.', '兩個坐標的次序相反。先看橫向位置，再看鉛垂位置。');
  }
  if (q.id === 'RC03' && Number(input) < 0) return coordinateText('That sign can describe a direction. Distance counts intervals and is positive for two distinct points.', '正負號可表示方向。距離量度間隔，相異兩點之間的距離是正數。');
  if (q.model.shape === 'triangle' && Number(input) === Number(q.answer)*2) return coordinateText('That is the area of the full rectangle. What fraction does the triangle occupy?', '這是整個長方形的面積。三角形佔其中幾分之幾？');
  return q.hint;
}
