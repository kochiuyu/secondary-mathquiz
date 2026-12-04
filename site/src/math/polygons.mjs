import {mark} from './exact.mjs';
import {seededRandom} from './fixtures.mjs';

export const polygonText = (en, zh) => ({en, zh});

export const polygonFamilies = [
  ['PG01', 1, 'choice', 'Classify a polygon from its sides and angles', '從邊和角辨認正多邊形'],
  ['PG02', 2, 'number', 'Find a polygon’s interior angle sum', '求多邊形的內角和'],
  ['PG03', 2, 'number', 'Connect a regular polygon’s angle and side count', '連繫正多邊形的內角與邊數'],
  ['PG04', 3, 'number', 'Follow the exterior turns of a convex polygon', '沿凸多邊形走一圈，求外角'],
  ['PG05', 4, 'choice', 'Decide which regular tiles fit at a vertex', '判斷哪些正多邊形能在頂點拼合'],
  ['PG06', 4, 'manual', 'Build a tiling with one irregular tile', '用同一款不規則圖形密鋪平面'],
  ['PG07', 5, 'manual', 'Construct an equilateral triangle', '作等邊三角形'],
  ['PG08', 5, 'manual', 'Construct a regular hexagon', '作正六邊形'],
  ['PG09', 6, 'manual', 'Investigate a regular pentagon construction', '探究正五邊形的作圖方法'],
  ['PG10', 1, 'choice', 'Find a counterexample to a claim about regular polygons', '用反例檢驗有關正多邊形的說法'],
  ['PG11', 2, 'number', 'Find the interior angle at an inward corner', '求凹頂點處的內角'],
  ['PG12', 3, 'choice', 'Test whether equal turns can close a regular polygon', '檢驗相等的轉角能否構成正多邊形']
].map(([id, objective, contract, en, zh]) => ({
  id, topic: 'js-20', objective: 'JS-20-' + objective, title: polygonText(en, zh), contract,
  classification: objective <= 3 ? 'foundation' : objective <= 5 ? 'non-foundation' : 'enrichment',
  version: 1, state: 'implemented-author-draft'
}));

const pgRegularCounts = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20];
const pgProperties = [
  ['both', 'All sides equal and all angles equal', '各邊相等，各角也相等'],
  ['sides', 'All sides equal, with unequal angles', '各邊相等，角的大小有別'],
  ['angles', 'All angles equal, with unequal sides', '各角相等，邊的長度有別'],
  ['neither', 'The sides vary and the angles vary', '邊的長度和角的大小均有別']
];

function pgRegularity(pick) {
  const shape = pick(['square', 'rectangle', 'rhombus', 'parallelogram', 'regular-hexagon']);
  const a = pick([3, 4, 5, 6, 7, 8]), b = a + 2;
  const cases = {
    square: ['both', `Four sides are each ${a} cm and all four angles are right angles.`, `四條邊各長 ${a} cm，四個角都是直角。`],
    rectangle: ['angles', `The four angles are right angles. Consecutive sides measure ${a}, ${b}, ${a}, ${b} cm.`, `四個角都是直角，各邊順次長 ${a}、${b}、${a}、${b} cm。`],
    rhombus: ['sides', `Four sides are each ${a} cm. The angles are 60°, 120°, 60°, 120° in order.`, `四條邊各長 ${a} cm，各角順次為 60°、120°、60°、120°。`],
    parallelogram: ['neither', `Consecutive sides measure ${a}, ${b}, ${a}, ${b} cm. Two adjacent angles measure 60° and 120°.`, `各邊順次長 ${a}、${b}、${a}、${b} cm，兩個相鄰的角為 60° 和 120°。`],
    'regular-hexagon': ['both', `Six sides are each ${a} cm and each interior angle is 120°.`, `六條邊各長 ${a} cm，每個內角都是 120°。`]
  };
  const [answer, en, zh] = cases[shape];
  const correct = pgProperties.find(([id]) => id === answer);
  return {
    model: {shape, a}, diagram: {type: 'polygon-model', kind: 'properties', shape, a}, exposureKey: 'PG01:' + shape, answer,
    prompt: polygonText(`${en} Which statement fits? Explain whether the polygon is regular.`, `${zh} 選出符合條件的敘述，並說明這是否正多邊形。`),
    options: pgProperties.map(([id, enLabel, zhLabel]) => ({id, label: polygonText(enLabel, zhLabel)})),
    hint: polygonText('Check all the side lengths, then check all the interior angles.', '先比較所有邊長，再比較所有內角。'),
    solution: polygonText(`${correct[1]}. ${answer === 'both' ? 'It satisfies both conditions for a regular polygon.' : 'A regular polygon must satisfy both equality conditions, so this example is irregular.'}`, `${correct[2]}。${answer === 'both' ? '兩個條件均成立，所以是正多邊形。' : '正多邊形須同時符合兩個相等條件，故此圖形是不規則多邊形。'}`),
    reasonRubric: polygonText('Give evidence for the side condition and the angle condition.', '就邊和角兩個條件分別舉出已知資料。')
  };
}

function pgInteriorSum(pick) {
  const outline = pick(['convex', 'convex', 'notched-pentagon', 'l-hexagon']);
  const n = outline === 'convex' ? pick([4, 5, 6, 7, 8, 9, 10, 12]) : outline === 'notched-pentagon' ? 5 : 6;
  const triangles = n - 2, total = triangles * 180;
  return {
    model: {outline, n}, diagram: {type: 'polygon-model', kind: 'outline', outline, n},
    exposureKey: `PG02:${outline}:${n}`, answer: String(total), unit: 'degree',
    prompt: polygonText(`The outline has ${n} sides. Find the sum of its interior angles in degrees, including any inward corner. Sketch diagonals inside the outline to justify your answer.`, `這個多邊形有 ${n} 條邊。求所有內角的度數總和，包括向內凹的頂點處的內角。試在圖形內畫對角線說明。`),
    hint: polygonText('Divide the interior into triangles with no gaps or overlaps. Count each triangle once.', '把內部分成互不重疊、沒有空隙的三角形，再逐一點算。'),
    solution: polygonText(`${triangles} triangles fill the outline. Their angles together make all the interior angles, giving ${triangles} × 180° = ${total}°.`, `${triangles} 個三角形剛好拼成整個圖形，三角形的角合起來就是多邊形的所有內角，故內角和為 ${triangles} × 180° = ${total}°。`),
    reasonRubric: polygonText('Each drawn diagonal must stay inside. Include the full reflex angle at any inward corner.', '所畫對角線須留在圖形內；凹頂點的整個反角也要計算在內。')
  };
}

function pgRegularAngle(pick) {
  const n = pick(pgRegularCounts), angle = 180 - 360 / n;
  const inverse = pick([false, true]);
  return {
    model: {n, inverse}, exposureKey: `PG03:${n}:${inverse}`, answer: String(inverse ? n : angle),
    ...(inverse ? {} : {unit: 'degree'}),
    prompt: inverse
      ? polygonText(`Each interior angle of a regular polygon is ${angle}°. How many sides does it have?`, `一個正多邊形的每個內角都是 ${angle}°。它有多少條邊？`)
      : polygonText(`A regular polygon has ${n} sides. Find the size of one interior angle in degrees.`, `一個正多邊形有 ${n} 條邊。求其中一個內角的度數。`),
    hint: polygonText('The interior angle sum is shared equally among the vertices of a regular polygon.', '正多邊形的各內角相等。試把內角和平均分給每個頂點。'),
    solution: inverse
      ? polygonText(`If there are n sides, n × ${angle}° = (n − 2) × 180°. Hence n × ${180 - angle}° = 360° and n = ${n}.`, `設邊數為 n，則 n × ${angle}° = (n − 2) × 180°。整理得 n × ${180 - angle}° = 360°，所以 n = ${n}。`)
      : polygonText(`The total is (${n} − 2) × 180° = ${(n - 2) * 180}°. Divide by ${n} equal angles to get ${angle}°.`, `內角和為 (${n} − 2) × 180° = ${(n - 2) * 180}°。各角相等，除以 ${n} 得 ${angle}°。`),
    reasonRubric: polygonText('Connect the sum to the equal individual angles and show the division or equation.', '說明內角和與各個相等內角的關係，並列出除法或方程。')
  };
}

function pgExteriorTurn(pick) {
  const pentagon = pick([false, true]);
  const turns = pentagon
    ? [pick([45, 50, 55]), pick([60, 70, 80]), pick([55, 65, 75]), pick([43, 53, 63])]
    : [pick([55, 65, 75, 85]), pick([70, 80, 95, 105]), pick([68, 78, 88, 98])];
  const missing = 360 - turns.reduce((sum, turn) => sum + turn, 0);
  const angles = turns.map(turn => turn + '°');
  const deduction = '360° − ' + angles.join(' − ') + ' = ' + missing + '°';
  return {
    model: {turns}, exposureKey: `PG04:${[...turns].sort((x, y) => x - y).join('-')}`, answer: String(missing), unit: 'degree',
    prompt: polygonText(`Walk once around a convex ${pentagon ? 'pentagon' : 'quadrilateral'}, turning left at every corner. The turns before the last corner are ${angles.join(', ')}. How many degrees is the last turn?`, `沿凸${pentagon ? '五' : '四'}邊形走一圈，每到一個頂點便向左轉。最後一次轉向前，各次依次轉了 ${angles.join('、')}。最後一次轉多少度？`),
    hint: polygonText('Compare your direction at the end of the walk with your direction at the start.', '比較走完一圈時和出發時的朝向。'),
    solution: polygonText(`One exterior turn at each vertex in the same direction gives 360° in total. The last turn is ${deduction}.`, `在各頂點向同一方向轉一個外角，一圈合共轉 360°。最後的轉角為 ${deduction}。`),
    reasonRubric: polygonText('Explain why the route makes exactly one full turn.', '解釋為甚麼走完整個邊界恰好轉了一周。')
  };
}

function pgRegularTile(pick) {
  const n = pick([3, 4, 5, 6, 8, 9, 10, 12]), angle = 180 - 360 / n;
  const copies = 360 / angle, fits = Number.isInteger(copies);
  const options = [3, 4, 6].map(k => ({id: String(k), label: polygonText(`${k} tiles`, `${k} 塊`)}));
  options.push({id: 'no-fit', label: polygonText('No whole number fits exactly', '任何整數塊都不能剛好拼合')});
  return {
    model: {n}, exposureKey: 'PG05:' + n, answer: fits ? String(copies) : 'no-fit', options,
    prompt: polygonText(`Place identical regular ${n}-sided tiles edge to edge. How many meet at one vertex with no gap or overlap? Use only this tile shape.`, `把相同的正 ${n} 邊形磚塊逐邊相接，只用這一款磚。多少塊能在同一頂點剛好拼合，既無空隙又不重疊？`),
    hint: polygonText('Calculate one interior angle. Compare whole-number multiples of it with a full turn.', '先求一個內角，再把它的整數倍與一周角比較。'),
    solution: fits
      ? polygonText(`Each angle is ${angle}°. Exactly ${copies} × ${angle}° = 360°. These tiles can repeat edge to edge across the plane.`, `每個內角為 ${angle}°，而 ${copies} × ${angle}° = 360°。用這一款磚可以逐邊相接，重複密鋪整個平面。`)
      : polygonText(`Each angle is ${angle}°. ${Math.floor(copies)} tiles total ${Math.floor(copies) * angle}° and leave a gap. One more would overlap.`, `每個內角為 ${angle}°。${Math.floor(copies)} 塊合共 ${Math.floor(copies) * angle}°，留下空隙；再加一塊便會重疊。`),
    reasonRubric: polygonText('Use the interior angle of one tile and test a whole number of copies around a point.', '用一塊磚的內角檢驗整數塊能否圍滿一點。')
  };
}

const pgDrawingTasks = {
  triangleTile: {
    prompt: polygonText('Trace the scalene triangle. Use congruent copies to draw two adjoining rows of a tiling. Mark a repeating block and explain how the rows continue.', '描出圖中的不等邊三角形，用全等的複本拼出相鄰的兩行。標示重複的單元，解釋兩行如何延展。'),
    hint: polygonText('Turn a copy halfway around the midpoint of one side. Look at the outline of the pair.', '把一個複本繞一邊的中點旋轉半周，觀察兩塊合起來的輪廓。'),
    solution: polygonText('A half-turn about a side midpoint pairs the triangle with a congruent copy to make a parallelogram. Translate this block along its two side directions to tile the plane.', '把三角形繞其中一邊的中點旋轉半周，所得複本與原圖拼成一個平行四邊形。沿兩組邊的方向平移這個單元，便能密鋪平面。'),
    reasonRubric: polygonText('Check congruent copies, a common full edge, two repeat directions and gap-free joins.', '檢查複本是否全等、是否共用一條完整的邊、兩個重複方向及接縫有否空隙。')
  },
  quadTile: {
    prompt: polygonText('Trace the irregular quadrilateral. Draw congruent copies around one vertex and show how the patch repeats. Label its four different corners.', '描出圖中的不規則四邊形。在一個頂點四周畫出全等複本，標出原圖的四個角，並展示如何重複拼鋪。'),
    hint: polygonText('Rotate a neighbouring copy through 180° about the midpoint of the shared side.', '把相鄰的複本繞公共邊的中點旋轉 180°。'),
    solution: polygonText('Make a half-turn about a side midpoint to attach each neighbour along a whole edge. The four different corners meet at each interior vertex and sum to 360°. Continue the same half-turns along the exposed sides to repeat the patch.', '把每個相鄰複本繞公共邊的中點旋轉半周，使兩邊完全重合。每個內部頂點匯合了原來的四個角，其和為 360°。在外圍各邊繼續用同樣的方法拼鋪。'),
    reasonRubric: polygonText('Check the edge matches and the four original corners around a vertex. Look for a pattern that continues in two directions.', '檢查對應的邊能否吻合、一個頂點周圍是否集齊原圖四個角，以及圖案能否向兩個方向延展。')
  },
  equilateral: {
    prompt: polygonText('Choose two distinct points A and B on paper. With compasses and an unmarked straightedge, construct an equilateral triangle on AB. Keep your arcs and justify the three side lengths.', '在紙上選相異的 A、B 兩點。用圓規和無刻度直尺以 AB 為邊作等邊三角形。保留圓弧，並解釋三邊為何相等。'),
    hint: polygonText('Where could a point lie if its distance from A and from B must both equal AB?', '若一點與 A、B 的距離都須等於 AB，這一點可以在哪裏？'),
    solution: polygonText('Draw two circles of radius AB, centred at A and B. Choose either intersection C. Join AC and BC. Both new sides are radii equal to AB, so all three sides are equal.', '分別以 A、B 為圓心，以 AB 為半徑畫兩個圓。取任一交點 C，連接 AC 和 BC。兩條新邊均為半徑，長度同為 AB，故三邊相等。'),
    reasonRubric: polygonText('Check both centres, the common radius, the chosen intersection and the equal-radius argument.', '檢查兩個圓心、相同的半徑、所選交點及以半徑說明三邊相等的理由。')
  },
  hexagon: {
    prompt: polygonText('Draw a circle with centre O and mark A on it. Use compasses and an unmarked straightedge to construct an inscribed regular hexagon. Keep your arcs and explain why the sixth step closes.', '畫一個以 O 為圓心的圓，在圓周上取 A。用圓規和無刻度直尺作圓內接正六邊形。保留圓弧，解釋為何第六步恰好回到起點。'),
    hint: polygonText('Try the radius as a chord. Join the ends of this chord to O.', '試用圓的半徑作弦長，把弦的兩端分別連至 O。'),
    solution: polygonText('Set the compass to OA. Starting at A, step this chord around the circle in one direction and join consecutive points. Each chord and the two radii form an equilateral triangle. Each central angle is 60°, so six equal steps make 360°.', '把圓規張開至 OA。由 A 起沿同一方向在圓周上依次截取這個弦長，順次連接各點。每條弦與兩條半徑組成等邊三角形，圓心角均為 60°，六次恰好轉過 360°。'),
    reasonRubric: polygonText('Look for a fixed compass opening, six equal chords in order and the 60° central-angle justification.', '檢查圓規張幅是否固定、六條相等的弦是否依次排列，以及 60° 圓心角的論證。')
  },
  pentagon: {
    prompt: polygonText('Investigate an exact construction of a regular pentagon inside a circle. Use only compasses and an unmarked straightedge. Label how you obtain one side, then show how you transfer it around the circle.', '探究在圓內作正五邊形的準確方法。只用圓規和無刻度直尺，標示你如何取得一條邊，再展示如何沿圓周依次截取這個長度。'),
    hint: polygonText('Draw perpendicular radii OA (right) and OT (up). Construct the midpoint M of OA. Try the circle centred at M through T.', '作互相垂直的半徑 OA（向右）和 OT（向上），並作 OA 的中點 M。試以 M 為圓心畫一個通過 T 的圓。'),
    solution: polygonText('The circle centred at M through T meets the diameter on the opposite side of O from A at X. Set the compass to TX. Starting at T, mark five successive equal chords on the original circle in the same direction, then join the vertices. TX is the chord for 72°, so five steps complete a turn. The lesson shows how to check this length.', '以 M 為圓心、MT 為半徑的圓與直徑相交於 X，取位於 O 另一側、與 A 相反的一點。把圓規張開至 TX，從 T 起沿原圓同一方向依次截取五條等弦，順次連接各頂點。TX 是 72° 圓心角所對的弦，五步合成一周。課節中有弦長的驗算。'),
    reasonRubric: polygonText('Check the perpendicular radii, the midpoint, the intersection on the correct ray and transfer of TX as a chord. Accept another justified exact construction.', '檢查互相垂直的半徑、中點、交點所在的射線，以及是否以 TX 為弦長。其他有理據的準確作圖方法亦可接受。')
  }
};

function pgDrawing(kind) {
  return {
    ...pgDrawingTasks[kind], model: {kind}, diagram: {type: 'polygon-model', kind},
    exposureKey: 'PG-drawing:' + kind, answer: 'manual', marks: 4, lines: 3
  };
}

function pgCounterexample(pick) {
  const equalSides = pick([true, false]), counter = pick(['A', 'B']);
  const regular = counter === 'A' ? 'B' : 'A';
  const model = {equalSides, counter};
  const en = equalSides
    ? `Both pentagons have five equal sides. Tile ${regular} has five 108° angles. Tile ${counter} has angles of 90°, 90°, 150°, 60° and 150° in order.`
    : `Both hexagons have six 120° angles. Tile ${regular} has six 4 cm sides. The sides of tile ${counter} alternate between 3 cm and 5 cm.`;
  const zh = equalSides
    ? `兩塊五邊形磚各自的五條邊都等長。磚 ${regular} 的五個內角都是 108°。磚 ${counter} 的內角依次為 90°、90°、150°、60° 和 150°。`
    : `兩塊六邊形磚的內角都是 120°。磚 ${regular} 的六條邊各長 4 cm。磚 ${counter} 的邊長則為 3 cm 和 5 cm 交替排列。`;
  return {
    model, diagram: {type: 'polygon-model', kind: 'counterexample', ...model},
    exposureKey: 'PG10:' + (equalSides ? 'equal-sides' : 'equal-angles'), answer: counter,
    prompt: polygonText(`${en} Which tile disproves the claim that every polygon with equal ${equalSides ? 'sides' : 'angles'} is regular? Explain.`,
      `${zh} 有人認為凡是各${equalSides ? '邊' : '角'}相等的多邊形都是正多邊形。哪塊磚可以作為反例？試說明。`),
    options: [['A', 'Tile A only', '只有磚 A'], ['B', 'Tile B only', '只有磚 B'], ['both', 'Both tiles', '兩塊都是'], ['neither', 'Neither tile', '兩塊都不是']]
      .map(([id, enLabel, zhLabel]) => ({id, label: polygonText(enLabel, zhLabel)})),
    hint: polygonText('A counterexample must satisfy the given condition and break the claimed conclusion. Check each tile against both.', '反例須符合已給條件，卻不符合所聲稱的結論。逐塊檢驗這兩點。'),
    solution: equalSides
      ? polygonText(`Tile ${counter} has five equal sides and unequal angles, including 60° and 150°. It satisfies the claim’s condition and is irregular. Tile ${regular} has equal sides and equal angles.`,
        `磚 ${counter} 的五邊等長，但內角有 60° 和 150°，大小不一。它符合所給條件，卻是不規則多邊形。磚 ${regular} 則各邊相等，各角也相等。`)
      : polygonText(`Tile ${counter} has six equal angles and sides of two lengths, 3 cm and 5 cm. It satisfies the claim’s condition and is irregular. Tile ${regular} has equal angles and equal sides.`,
        `磚 ${counter} 的六個角相等，但邊長有 3 cm 和 5 cm 兩種。它符合所給條件，卻是不規則多邊形。磚 ${regular} 則各角相等，各邊也相等。`),
    reasonRubric: polygonText('Name the condition that holds and cite two unequal measurements that rule out regularity.', '指出成立的條件，並引用兩個不相等的量度值說明它是不規則多邊形。')
  };
}

function pgReflexCorner(pick) {
  const c = pick([45, 50, 55, 60, 65]), e = pick([42, 48, 52, 58, 62, 68]);
  const known = 180 + c + e, reflex = 540 - known;
  return {
    model: {c, e}, diagram: {type: 'polygon-model', kind: 'reflex', c, e},
    exposureKey: 'PG11:' + [c, e].sort((a, b) => a - b).join('-'), answer: String(reflex), unit: 'degree',
    prompt: polygonText(`The boundary of a garden follows A, B, C, D, E in order. The corner at D points inward. A and B are right angles. The interior angles at C and E measure ${c}° and ${e}° respectively. Find the interior angle at D. Show your working.`,
      `花園的邊界依次經過 A、B、C、D、E，D 是凹頂點。A 和 B 的內角都是直角，C 的內角是 ${c}°，E 的內角是 ${e}°。求 D 的內角，並列出算式。`),
    hint: polygonText('Count the triangles inside the five-sided garden. Subtract the four known angles from their angle sum.', '數一數這個五邊形花園可以分成多少個三角形，再從內角和減去四個已知角。'),
    solution: polygonText(`Draw DA and DB inside the garden. The three triangles give an interior sum of 3 × 180° = 540°. The four known angles total 90° + 90° + ${c}° + ${e}° = ${known}°. The interior angle at D is 540° − ${known}° = ${reflex}°, a reflex angle.`,
      `在花園內連接 DA 和 DB。三個三角形的內角和共為 3 × 180° = 540°。四個已知角合共 90° + 90° + ${c}° + ${e}° = ${known}°，因此 D 的內角為 540° − ${known}° = ${reflex}°，是一個反角。`),
    reasonRubric: polygonText('Use the five-sided interior sum and identify the angle inside the garden at D.', '運用五邊形的內角和，並辨認 D 處位於花園內的角。')
  };
}

function pgTurnTest(pick) {
  const turn = pick([20, 22, 24, 25, 30, 31, 35, 36, 40, 41, 44, 45, 46, 60, 61, 70, 72, 88, 90, 119, 120]);
  const given = pick(['interior', 'turn']), interior = 180 - turn;
  const count = Math.floor(360 / turn), total = count * turn, possible = total === 360;
  const conversion = given === 'interior'
    ? polygonText(`The turn is 180° − ${interior}° = ${turn}°. `, `轉角為 180° − ${interior}° = ${turn}°。`)
    : polygonText('', '');
  const result = possible
    ? polygonText(`${count} × ${turn}° = 360°. A regular polygon with ${count} sides makes exactly these turns in one circuit.`,
      `${count} × ${turn}° = 360°。正 ${count} 邊形走完一圈，恰好在每個頂點轉過這個角度。`)
    : polygonText(`${count} turns give ${total}°, leaving ${360 - total}°. One more gives ${total + turn}°. No whole number of these turns gives exactly 360° in one circuit.`,
      `轉 ${count} 次合共 ${total}°，還差 ${360 - total}°；再轉一次便達 ${total + turn}°。走完一圈時，整數個這樣的轉角無法剛好合計為 360°。`);
  const value = given === 'interior'
    ? polygonText(`an interior angle of ${interior}°`, `內角為 ${interior}°`)
    : polygonText(`an exterior turn of ${turn}°`, `向左轉 ${turn}°`);
  return {
    model: {turn, given}, exposureKey: 'PG12:' + turn, answer: possible ? 'possible' : 'impossible',
    prompt: polygonText(`An edging plan calls for ${value.en} at every vertex. Can equal-length edges form a regular convex polygon with this plan? Use one complete circuit to justify your decision.`,
      `花圃的設計要求每個頂點${value.zh}。能否用等長的邊按這個設計圍成一個凸正多邊形？沿邊界走一圈，說明理由。`),
    options: [{id: 'possible', label: polygonText('Yes, the plan can close', '可以，邊界能閉合')}, {id: 'impossible', label: polygonText('No, the plan cannot close in one circuit', '不可以，走一圈無法閉合')}],
    hint: polygonText('Find the turn at one vertex. How many copies of this angle make exactly one full turn?', '先求一個頂點的轉角。多少個這樣的角剛好合成一個周角？'),
    solution: polygonText(conversion.en + result.en, conversion.zh + result.zh),
    reasonRubric: polygonText('Check a whole number of equal turns against 360°. Give the side count or show where the turns fall short and exceed a full turn.', '檢驗整數個相等轉角能否剛好合成 360°。指出邊數，或算出何時不足一周、再轉一次又超過一周。')
  };
}

const pgTasks = {
  PG01: pgRegularity, PG02: pgInteriorSum, PG03: pgRegularAngle, PG04: pgExteriorTurn, PG05: pgRegularTile,
  PG06: pick => pgDrawing(pick(['triangleTile', 'quadTile'])),
  PG07: () => pgDrawing('equilateral'), PG08: () => pgDrawing('hexagon'), PG09: () => pgDrawing('pentagon'),
  PG10: pgCounterexample, PG11: pgReflexCorner, PG12: pgTurnTest
};

export function polygonFeedback(q, input) {
  if (!q.id.startsWith('PG')) return null;
  const matchesNumber = n => mark({type: 'number', answer: String(n), unit: q.contract.unit}, input).status === 'correct';
  if (q.id === 'PG02' && matchesNumber(q.model.n - 2)) {
    return polygonText('That is the number of triangles in a dissection. How many degrees does each triangle contribute?', '這是分割後的三角形數目。每個三角形的內角和是多少度？');
  }
  if (q.id === 'PG02' && q.model.n !== 4 && matchesNumber(360)) {
    return polygonText('One full turn describes the exterior turns. For the interior sum, count the triangles inside the outline.', '一周角描述沿邊界所轉的外角。求內角和時，請數圖形內可分成多少個三角形。');
  }
  if (q.id === 'PG03' && !q.model.inverse && matchesNumber(360 / q.model.n)) {
    return polygonText('You found the turn at one corner. Which angle pairs with it to make a straight angle?', '你算出了在一個頂點轉向的角度。它與哪一個角合成平角？');
  }
  if (q.id === 'PG04' && matchesNumber(180 - Number(q.answer))) {
    return polygonText('That is the interior angle at the last vertex. Follow the incoming side straight ahead and find the turn to the next side.', '這是最後一個頂點的內角。把剛走過的邊向前延長，再找出轉向下一條邊的角度。');
  }
  if (q.id === 'PG11' && matchesNumber(360 - Number(q.answer))) {
    return polygonText('That is the smaller angle in the notch. Trace the shaded garden around D. Its interior angle is larger than 180°.', '這是缺口中的較小角。沿 D 周圍觀察有陰影的花園，其內角大於 180°。');
  }
  return q.hint;
}

export function generatePolygon(id, seed, version = 1) {
  if (version !== 1) throw Error('This polygon family version is unavailable.');
  const family = polygonFamilies.find(f => f.id === id);
  if (!family || typeof seed !== 'string' || seed.length > 80) throw Error('Unknown polygon family or invalid seed.');
  const random = seededRandom(id + ':' + seed);
  const fields = pgTasks[id](values => values[Math.floor(random() * values.length)]);
  if (fields.options) {
    for (let i = fields.options.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [fields.options[i], fields.options[j]] = [fields.options[j], fields.options[i]];
    }
  }
  const contract = {type: family.contract};
  if (family.contract !== 'manual') contract.answer = fields.answer;
  if (family.contract === 'number') contract.form = 'number-literal';
  if (fields.unit) contract.unit = fields.unit;
  return {
    id, seed, version, objective: family.objective, classification: family.classification,
    marks: 2, lines: 3, manualReason: true, resourceState: 'author-draft', math: '', ...fields, contract
  };
}
