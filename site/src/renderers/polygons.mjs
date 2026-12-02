const pgLabel = (en, zh, lang) => lang === 'zh' ? zh : en;
const pgPoint = ([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`;
const pgLine = (a, b, extra = '') => `<path d="M${pgPoint(a)} L${pgPoint(b)}" ${extra}/>`;
const pgShape = (points, extra = '') => `<polygon points="${points.map(pgPoint).join(' ')}" ${extra}/>`;
const pgCircle = ([x, y], r, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" ${extra}/>`;
const pgMark = ([x, y], text, dx = 0, dy = 0) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#173349"/><text fill="#173349" stroke="none" font-size="13" text-anchor="middle" x="${x + dx}" y="${y + dy}">${text}</text>`;

function pgCycle(n, r, cx = 124, cy = 74, start = -Math.PI / 2) {
  return Array.from({length: n}, (_, i) => {
    const angle = start + 2 * Math.PI * i / n;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  });
}

export function polygonOutline(outline, n) {
  if (outline === 'l-hexagon') return {vertices: [[55, 24], [192, 24], [192, 68], [119, 68], [119, 124], [55, 124]], pivot: 3};
  if (outline === 'notched-pentagon') return {vertices: [[51, 25], [193, 25], [193, 120], [122, 71], [51, 120]], pivot: 3};
  return {vertices: pgCycle(n, 54), pivot: 0};
}

function pgOutlineFigure(d, lang, worked) {
  const {vertices, pivot} = polygonOutline(d.outline, d.n);
  let ink = pgShape(vertices);
  if (worked) {
    for (let offset = 2; offset <= d.n - 2; offset++) {
      ink += pgLine(vertices[pivot], vertices[(pivot + offset) % d.n], 'stroke="#306a72" stroke-dasharray="4 3" fill="none"');
    }
  }
  const en = d.outline === 'convex' ? `Convex outline with ${d.n} sides.` : `A ${d.n}-sided outline with one inward corner.`;
  const zh = d.outline === 'convex' ? `${d.n} 邊的凸多邊形。` : `一個有 ${d.n} 條邊的多邊形，其中一個頂點向內凹。`;
  const caption = worked
    ? pgLabel(`${en} The dashed diagonals divide it into ${d.n - 2} triangles.`, `${zh} 虛線對角線把它分成 ${d.n - 2} 個三角形。`, lang)
    : pgLabel(en, zh, lang);
  return [ink, caption];
}

function pgRegularityFigure(d, lang) {
  const a = d.a, b = a + 2;
  let vertices;
  if (d.shape === 'regular-hexagon') vertices = pgCycle(6, 54);
  else {
    const allSidesEqual = ['square', 'rhombus'].includes(d.shape);
    const right = ['square', 'rectangle'].includes(d.shape);
    const base = allSidesEqual ? 79 : 99, side = base * (allSidesEqual ? 1 : a / b);
    const dx = right ? 0 : side / 2, dy = right ? side : side * Math.sqrt(3) / 2;
    const left = 124 - (base + dx) / 2, bottom = 75 + dy / 2;
    vertices = [[left, bottom], [left + dx, bottom - dy], [left + base + dx, bottom - dy], [left + base, bottom]];
  }
  return [pgShape(vertices), pgLabel('Use the side lengths and angles given in the question.', '請按題目所給的邊長與角度判斷。', lang)];
}

function pgTilingFigure(kind, lang, worked) {
  const triangle = kind === 'triangleTile';
  const vertices = triangle ? [[70, 107], [167, 107], [106, 43]] : [[68, 98], [149, 111], [167, 64], [97, 37]];
  if (!worked) return [pgShape(vertices), pgLabel(triangle ? 'A scalene triangular tile to copy.' : 'An irregular four-sided tile to copy.', triangle ? '供複製的不等邊三角形磚。' : '供複製的不規則四邊形磚。', lang)];
  const rotateAtEdge = (tile, edge) => {
    const from = tile[edge], to = tile[(edge + 1) % tile.length];
    return tile.map(([x, y]) => [from[0] + to[0] - x, from[1] + to[1] - y]);
  };
  let tiles;
  if (triangle) {
    const block = [vertices, rotateAtEdge(vertices, 1)];
    tiles = [0, 1].flatMap(row => [0, 1].flatMap(col => block.map(tile =>
      tile.map(([x, y]) => [x + col * 97 + row * 36, y - row * 64]))));
  } else {
    // Half-turns across the two edges incident to vertex A place B and D there.
    // The neighbour across the next edge fills the remaining sector with C.
    const acrossAB = rotateAtEdge(vertices, 0);
    tiles = [vertices, acrossAB, rotateAtEdge(vertices, 3), rotateAtEdge(acrossAB, 1)];
  }
  const pts = tiles.flat(), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const minX = Math.min(...xs), minY = Math.min(...ys);
  const width = Math.max(...xs) - minX, height = Math.max(...ys) - minY;
  const scale = Math.min(214 / width, 125 / height);
  const ink = tiles.map((tile, i) => pgShape(tile.map(([x, y]) => [124 + (x - minX - width / 2) * scale, 74 + (y - minY - height / 2) * scale]), i % 2 ? 'fill="#f0dac4"' : '')).join('');
  return [ink, pgLabel(triangle ? 'Pairs of triangles form repeating parallelograms in two rows.' : 'Four copies bring the four original corners to one vertex.', triangle ? '每兩個三角形拼成平行四邊形，兩行均可延展。' : '四個複本把原圖四個不同的角拼於同一頂點。', lang)];
}

function pgConstructionFigure(kind, lang, worked) {
  if (kind === 'equilateral') {
    const A = [89, 102], B = [158, 102], C = [123.5, 102 - 69 * Math.sqrt(3) / 2];
    let ink = pgLine(A, B);
    if (worked) {
      ink += `<path stroke="#306a72" stroke-dasharray="4 3" fill="none" d="M158,102 A69,69 0 0,0 99,33.7 M89,102 A69,69 0 0,1 148,33.7"/>`;
      ink += pgShape([A, B, C], 'fill="none"') + pgMark(C, 'C', 0, -8);
    }
    ink += pgMark(A, 'A', -7, 16) + pgMark(B, 'B', 8, 16);
    return [ink, pgLabel(worked ? 'C is the intersection of equal-radius arcs centred at A and B.' : 'Starting segment AB. Choose its length on your own paper.', worked ? '以 A、B 為圓心的等半徑圓弧交於 C。' : '起始線段 AB。可在自己的紙上選取長度。', lang)];
  }
  const O = [124, 75], r = 52, A = [176, 75], T = [124, 23];
  let ink = pgCircle(O, r, 'fill="none"') + pgLine(O, A);
  if (kind === 'hexagon' && worked) {
    const vertices = pgCycle(6, r, ...O, 0);
    ink += pgShape(vertices, 'fill="none"') + pgLine(O, vertices[1], 'stroke="#306a72" stroke-dasharray="4 3" fill="none"');
  }
  if (kind === 'pentagon' && worked) {
    const M = [150, 75], X = [M[0] - Math.hypot(r / 2, r), 75];
    ink += pgLine([72, 75], A, 'stroke="#306a72" stroke-dasharray="4 3" fill="none"') + pgLine(O, T, 'stroke="#306a72" stroke-dasharray="4 3" fill="none"');
    ink += `<path stroke="#306a72" stroke-dasharray="4 3" fill="none" d="M${pgPoint(T)} A${Math.hypot(r / 2, r)},${Math.hypot(r / 2, r)} 0 0,0 ${pgPoint(X)}"/>`;
    ink += pgLine(T, X, 'stroke="#a34c1a" stroke-width="2.8"') + pgShape(pgCycle(5, r, ...O), 'fill="none"');
    ink += pgMark(M, 'M', 0, 16) + pgMark(X, 'X', -8, 16) + pgMark(T, 'T', -7, -7);
  }
  ink += pgMark(O, 'O', 0, -6) + pgMark(A, 'A', 12, 4);
  const caption = !worked ? pgLabel('Starting circle, with centre O and point A on the circumference.', '起始圓的圓心為 O，A 在圓周上。', lang)
    : kind === 'hexagon' ? pgLabel('A radius-length chord and two radii form one of six equilateral triangles.', '一條等於半徑的弦與兩條半徑構成六個等邊三角形之中的一個。', lang)
    : pgLabel('M is the midpoint of OA. X lies between O and the left end of the diameter. Transfer chord length TX to the original circle.', 'M 是 OA 的中點。X 在 O 與直徑左端點之間，把 TX 的長度作為原圓的弦長。', lang);
  return [ink, caption];
}

export function polygonDiagram(d, lang = 'en', worked = false) {
  let figure;
  if (d.kind === 'properties') figure = pgRegularityFigure(d, lang);
  else if (d.kind === 'exterior') {
    const ink = pgLine([26, 107], [140, 107]) + pgLine([140, 107], [222, 107], 'stroke-dasharray="4 3"')
      + pgLine([140, 107], [174, 48]) + '<path d="M166,107 A26,26 0 0,0 153,84.5" stroke="#a34c1a" fill="none"/>'
      + '<path d="M92,103 l8,4 -8,4 M157,67 l6,-4 0,8" fill="none"/>'
      + pgMark([140, 107], 'B', 0, 17);
    figure = [ink, pgLabel('Approach B from the left. Turn to the rising side. The arc lies between that side and the dashed forward extension.', '由左方走到 B，沿斜向上的邊轉向。弧線所示的外角位於斜邊與向前延伸的虛線之間。', lang)];
  }
  else if (d.kind === 'outline') figure = pgOutlineFigure(d, lang, worked);
  else if (d.kind === 'triangleTile' || d.kind === 'quadTile') figure = pgTilingFigure(d.kind, lang, worked);
  else figure = pgConstructionFigure(d.kind, lang, worked);
  const [ink, caption] = figure;
  return `<figure class="polygon-figure"><svg viewBox="0 0 248 148" role="img" aria-label="${caption}"><g fill="#ddedeb" stroke="#244956" stroke-width="1.8" stroke-linejoin="round">${ink}</g></svg><figcaption>${caption}</figcaption></figure>`;
}
