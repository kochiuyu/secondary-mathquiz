import {escape} from '../src/renderers/math.mjs';

function figure(text, svg, dimensions, className) {
  return `<figure class="trial-figure ${className}"><svg viewBox="${dimensions}" role="img" aria-label="${escape(text)}">${svg}</svg><figcaption>${escape(text)}</figcaption></figure>`;
}

function squares(x, y, columns, rows, size) {
  let drawing = `<rect x="${x}" y="${y}" width="${columns * size}" height="${rows * size}" fill="white"/>`;
  for (let i = 0; i <= columns; i++) {
    drawing += `<path d="M ${x + i * size} ${y} v ${rows * size}"/>`;
  }
  for (let i = 0; i <= rows; i++) {
    drawing += `<path d="M ${x} ${y + i * size} h ${columns * size}"/>`;
  }
  return drawing;
}

function coordinateGrid(zh) {
  const originX = 110, originY = 90, step = 22;
  let drawing = '';
  for (let i = -3; i <= 3; i++) {
    const x = originX + i * step, y = originY - i * step;
    drawing += `<path class="gridline" d="M ${x} 24 v 132 M 44 ${y} h 132"/>`;
    if (i !== 0) {
      drawing += `<text x="${x}" y="174">${2 * i}</text><text x="29" y="${y + 4}">${2 * i}</text>`;
    }
  }
  drawing += '<path d="M 37 90 H 188 m -5 -3 l 5 3 -5 3 M 110 161 V 12 m -3 5 l 3 -5 3 5"/>';
  drawing += '<text x="192" y="106">x</text><text x="124" y="14">y</text><text x="101" y="104">0</text>';
  return figure(zh ? '兩軸每格均代表 2 個單位。請在方格上標示兩個點及平移方向。'
    : 'Each interval on both axes is 2 units. Mark the two points and the direction of translation.',
    drawing, '0 0 210 184', 'trial-grid');
}

function surveyGrid(zh) {
  const names = zh ? ['足球', '舞蹈', '遠足'] : ['Football', 'Dance', 'Hiking'];
  let drawing = '';
  for (let value = 0; value <= 100; value += 10) {
    const y = 170 - 1.4 * value;
    drawing += `<path class="gridline" d="M 50 ${y} H 355"/>`;
    if (value % 20 === 0) drawing += `<text x="30" y="${y + 4}">${value}</text>`;
  }
  drawing += '<path d="M 50 29 V 170 H 355"/>';
  drawing += names.map((name, i) => `<text x="${108 + i * 96}" y="186">${name}</text>`).join('');
  drawing += `<text x="202" y="17">${zh ? '選擇該活動的學生百分比（%）' : 'Pupils choosing the activity (%)'}</text>`;
  return figure(zh ? '每條橫線相差 10 個百分點。' : 'Adjacent horizontal lines are 10 percentage points apart.',
    drawing, '0 0 382 194', 'trial-bars');
}

export function transferFigure(name, lang) {
  const zh = lang === 'zh';
  switch (name) {
    case undefined: return '';
    case 'square-row':
      return figure(zh ? '由左至右分別是一個、兩個及三個正方形。' : 'Rows of one, two and three squares, from left to right.',
        squares(10, 9, 1, 1, 27) + squares(75, 9, 2, 1, 27) + squares(167, 9, 3, 1, 27), '0 0 260 46', 'trial-squares');
    case 'parallel-triangle': {
      const drawing = '<path d="M 22 23 H 245 M 51 111 H 255 L 148 23 Z"/>' +
        '<path d="M 75 19 l 6 4 -6 4 M 162 107 l 6 4 -6 4"/>' +
        '<path class="arc" d="M 125 23 Q 126 32 132 38 M 230 111 Q 231 101 236 96"/>' +
        '<text x="24" y="17">D</text><text x="149" y="15">A</text><text x="48" y="126">B</text><text x="260" y="126">C</text>' +
        '<text x="108" y="38">48°</text><text x="215" y="101">68°</text>';
      return figure(zh ? '相同箭號表示 DA ∥ BC。圖不按比例。' : 'Matching arrow marks show DA ∥ BC. The sketch is not to scale.',
        drawing, '0 0 290 131', 'trial-triangle');
    }
    case 'coordinate-grid': return coordinateGrid(zh);
    case 'survey-grid': return surveyGrid(zh);
    case 'table-layouts':
      return figure(zh ? '甲為一行六張，乙為兩行各三張。圖中的線段表示桌邊。'
        : 'A is one row of six. B has two rows of three. Each segment is one table edge.',
        '<text x="13" y="35">A</text>' + squares(30, 16, 6, 1, 22) +
        '<text x="205" y="35">B</text>' + squares(223, 5, 3, 2, 22), '0 0 306 54', 'trial-layouts');
    default: throw Error('Unknown transfer figure: ' + name);
  }
}
