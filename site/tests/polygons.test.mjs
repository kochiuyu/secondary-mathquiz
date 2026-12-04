import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generate} from '../src/math/registry.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {polygonFamilies, polygonFeedback} from '../src/math/polygons.mjs';
import {polygonLessons, polygonLessonExamples, polygonPaperTitles, recordedPolygonExamples} from '../src/lessons/polygons.mjs';
import {polygonDiagram, polygonOutline} from '../src/renderers/polygons.mjs';
import {polygonHub, polygonLessonView, polygonTurnResult} from '../src/app/polygon-views.mjs';
import {answer, avoidExposedExamples, createSession, evidenceSummary, validateBackup} from '../src/app/session.mjs';
import {createPaper, identity, validatePaper, localizedPaperTitle} from '../src/papers/paper.mjs';
import {renderPaper} from '../src/papers/render.mjs';

const ids = polygonFamilies.map(f => f.id);
const records = JSON.parse(readFileSync(new URL('../curriculum/catalogue.json', import.meta.url)));

test('all six S1 polygon objectives have bilingual lessons and their recorded curriculum classification', () => {
  const objectives = records.records.filter(r => r.id.startsWith('JS-20-'));
  assert.equal(objectives.length, 6);
  assert.equal(polygonLessons.length, 6);
  assert.equal(new Set(ids).size, 12);
  assert.deepEqual(new Set(polygonFamilies.map(f => f.objective)), new Set(objectives.map(r => r.id)));
  assert.deepEqual(new Set(polygonLessons.flatMap(l => l.families)), new Set(ids));
  for (const f of polygonFamilies) {
    const record = objectives.find(r => r.id === f.objective);
    assert.equal(record.suggested_route, 'S1');
    assert.equal(f.classification, record.official_classification);
    assert.equal(polygonLessons.find(l => l.families.includes(f.id)).classification, f.classification);
  }
  for (const lang of ['en', 'zh']) {
    const hub = polygonHub(lang);
    for (const lesson of polygonLessons) {
      const html = polygonLessonView(lesson, lang);
      assert.ok(hub.includes(`href="#lesson/${lesson.id}"`));
      assert.ok(html.includes(lesson.title[lang]) && html.includes(lesson.reveal[lang]));
      assert.ok(html.includes('data-action="polygons-check"') && html.includes('data-action="polygons-paper"'));
      assert.doesNotMatch(html, /undefined|\[object Object\]|NaN/);
    }
  }
  assert.throws(() => generate('PG01', 'case', 2), /unavailable/);
});

test('independent angle, regularity and tiling checks across 400 generator seeds', () => {
  const properties = {square: 'both', rectangle: 'angles', rhombus: 'sides', parallelogram: 'neither', 'regular-hexagon': 'both'};
  const seenShapes = new Set(), turns = new Set(), fitCases = new Set(), directions = new Set();
  for (let seed = 0; seed < 400; seed++) {
    const make = id => generate(id, 'polygon-case-' + seed);
    const regularity = make('PG01'), sum = make('PG02'), one = make('PG03'), exterior = make('PG04'), tile = make('PG05');
    assert.equal(regularity.answer, properties[regularity.model.shape]);
    seenShapes.add(regularity.model.shape);
    assert.equal(Number(sum.answer), 180 * sum.model.n - 360);
    assert.match(polygonFeedback(sum, String(sum.model.n - 2)).zh, /三角形數目/);
    if (sum.model.n !== 4) assert.match(polygonFeedback(sum, '360°').en, /exterior turns/);
    const n = one.model.n;
    const angle = (n - 2) * 180 / n;
    assert.equal(Number(one.answer), one.model.inverse ? n : angle);
    assert.ok(one.prompt.en.includes(one.model.inverse ? angle + '°' : n + ' sides'));
    directions.add(one.model.inverse);
    const allTurns = [...exterior.model.turns, Number(exterior.answer)];
    assert.ok(allTurns.every(t => t > 0 && t < 180));
    assert.equal(allTurns.reduce((total, t) => total + (180 - t), 0), (allTurns.length - 2) * 180);
    turns.add(allTurns.length);
    if (Number(exterior.answer) !== 90) assert.match(polygonFeedback(exterior, String(180 - Number(exterior.answer))).en, /interior angle/);
    const allowed = {3: '6', 4: '4', 6: '3'};
    assert.equal(tile.answer, allowed[tile.model.n] || 'no-fit');
    fitCases.add(tile.model.n);
    for (const q of [regularity, sum, one, exterior, tile]) {
      assert.equal(markAnswer(q.contract, q.answer).status, 'correct');
      const wrong = q.options ? q.options.find(o => o.id !== q.answer).id : String(Number(q.answer) + 1);
      assert.equal(markAnswer(q.contract, wrong, 'zh').status, 'incorrect');
      if (q.options) assert.equal(q.options.filter(o => o.id === q.answer).length, 1);
    }
  }
  assert.equal(seenShapes.size, 5);
  assert.equal(turns.size, 2);
  assert.equal(directions.size, 2);
  assert.equal(fitCases.size, 8);
});

function doubleArea(vertices) {
  return vertices.reduce((total, [x, y], i) => {
    const next = vertices[(i + 1) % vertices.length];
    return total + x * next[1] - next[0] * y;
  }, 0);
}

test('the printed concave and convex triangulations cover the interior without overlapping', () => {
  for (const [outline, n] of [['convex', 4], ['convex', 11], ['notched-pentagon', 5], ['l-hexagon', 6]]) {
    const {vertices, pivot} = polygonOutline(outline, n);
    const shapeArea = Math.abs(doubleArea(vertices));
    let total = 0;
    for (let j = 1; j <= n - 2; j++) {
      const area = doubleArea([vertices[pivot], vertices[(pivot + j) % n], vertices[(pivot + j + 1) % n]]);
      assert.equal(Math.sign(area), Math.sign(doubleArea(vertices)));
      total += Math.abs(area);
    }
    assert.ok(Math.abs(total - shapeArea) < 1e-8);
    const diagram = {kind: 'outline', outline, n};
    for (const lang of ['en', 'zh']) {
      assert.equal((polygonDiagram(diagram, lang, true).match(/stroke-dasharray/g) || []).length, n - 3);
      assert.doesNotMatch(polygonDiagram(diagram, lang), /stroke-dasharray/);
    }
  }
});

test('worked polygon construction points and chord transfers match the mathematical constructions', () => {
  const pent = polygonDiagram({kind: 'pentagon'}, 'en', true);
  const path = pent.match(/d="M([\d.]+),([\d.]+) L([\d.]+),([\d.]+)" stroke="#a34c1a"/);
  const r = 52;
  const [tx, ty, xx, xy] = path.slice(1).map(Number);
  const side = Math.hypot(tx - xx, ty - xy);
  assert.ok(Math.abs(side - 2 * r * Math.sin(Math.PI / 5)) < 0.01);
  assert.ok(Math.abs(Math.hypot(150 - xx, 75 - xy) - Math.hypot(150 - tx, 75 - ty)) < 0.01);
  for (const [kind, count] of [['hexagon', 6], ['pentagon', 5], ['equilateral', 3]]) {
    const markup = polygonDiagram({kind}, 'en', true);
    const points = markup.match(/<polygon points="([^"]+)"/)[1].split(' ').map(p => p.split(',').map(Number));
    assert.equal(points.length, count);
    const lengths = points.map(([x, y], i) => Math.hypot(points[(i + 1) % count][0] - x, points[(i + 1) % count][1] - y));
    assert.ok(Math.max(...lengths) - Math.min(...lengths) < 0.02);
    if (kind === 'hexagon') assert.ok(Math.abs(lengths[0] - r) < 0.01);
    assert.doesNotMatch(polygonDiagram({kind}), /<polygon /);
  }
});

test('drawing tasks retain manual evidence and exposed examples, backups and bilingual papers reopen', () => {
  const visits = polygonLessons.map(l => 'lesson:' + l.id + ':v1');
  const previous = recordedPolygonExamples(visits);
  const session = avoidExposedExamples(createSession(ids, 'polygons-check', 'check', ids.length), [], previous);
  for (const [i, q] of session.items.entries()) {
    const manual = q.contract.type === 'manual';
    assert.equal(answer(session, i, manual ? 'See my labelled diagram.' : q.answer).status, manual ? 'manual' : 'correct');
    if (manual) assert.ok(session.responses[i].priorExposure);
  }
  const result = evidenceSummary(session);
  assert.equal(result.automaticTotal, 8);
  assert.equal(result.correct, 8);
  assert.equal(result.manualSubmitted, 4);
  const backup = {kind: 'secondary-mathquiz-progress', schema: 1, profile: {name: 'Test', studied: visits, sessions: [session]}};
  assert.deepEqual(validateBackup(JSON.parse(JSON.stringify(backup))), backup.profile);
  for (const lang of ['en', 'zh']) {
    const paper = createPaper(ids, 'polygons-worksheet', ids.length, lang);
    assert.deepEqual(validatePaper(JSON.parse(JSON.stringify(paper))), paper);
    const student = renderPaper(paper, '0123456789abcdef'), key = renderPaper(paper, '0123456789abcdef', true);
    assert.equal((student.match(/class="polygon-drawing-space"/g) || []).length, 4);
    for (const {question: q} of paper.items) {
      assert.ok(student.includes(q.prompt[lang]) && key.includes(q.solution[lang]));
      assert.ok(!student.includes(q.solution[lang]));
    }
    assert.doesNotMatch(student, /class="solution"/);
    assert.equal((key.match(/class="solution"/g) || []).length, 12);
  }
});

const svgPolygons = html => [...html.matchAll(/<polygon points="([^"]+)"/g)]
  .map(match => match[1].split(' ').map(pair => pair.split(',').map(Number)));

function measuredCorners(points) {
  const orientation = Math.sign(doubleArea(points));
  return points.map(([x, y], i) => {
    const previous = points[(i + points.length - 1) % points.length], next = points[(i + 1) % points.length];
    const a = [x - previous[0], y - previous[1]], b = [next[0] - x, next[1] - y];
    const turn = Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]);
    return 180 - orientation * turn * 180 / Math.PI;
  });
}

test('the two regularity claims agree with actual side lengths and angles across positions and option orders', () => {
  const cases = new Set();
  for (let seed = 0; seed < 400; seed++) {
    const q = generate('PG10', 'counterexample-' + seed);
    const tiles = svgPolygons(polygonDiagram(q.diagram));
    const candidates = tiles.map((tile, index) => {
      const lengths = tile.map(([x, y], i) => Math.hypot(tile[(i + 1) % tile.length][0] - x, tile[(i + 1) % tile.length][1] - y));
      const angles = measuredCorners(tile);
      const equalSides = Math.max(...lengths) - Math.min(...lengths) < 0.03;
      const equalAngles = Math.max(...angles) - Math.min(...angles) < 0.04;
      if (q.model.equalSides) {
        assert.ok(equalSides && tile.length === 5);
        assert.deepEqual(angles.map(Math.round), equalAngles ? Array(5).fill(108) : [90, 90, 150, 60, 150]);
      } else {
        assert.ok(equalAngles && tile.length === 6);
        assert.deepEqual(lengths.map(x => Math.round(x / 8)), equalSides ? Array(6).fill(4) : [3, 5, 3, 5, 3, 5]);
      }
      return !(equalSides && equalAngles) ? ['A', 'B'][index] : null;
    }).filter(Boolean);
    assert.deepEqual(candidates, [q.answer]);
    assert.equal(q.options.filter(o => o.id === q.answer).length, 1);
    assert.equal(markAnswer(q.contract, q.answer).status, 'correct');
    cases.add([q.model.equalSides, q.answer, q.options.findIndex(o => o.id === q.answer)].join(':'));
    assert.equal(q.exposureKey, 'PG10:' + (q.model.equalSides ? 'equal-sides' : 'equal-angles'));
  }
  assert.equal(cases.size, 16);
});

test('garden interior angles, pupil arc and two worked diagonals match independent coordinate measurements', () => {
  const models = new Set();
  for (let seed = 0; seed < 400; seed++) {
    const q = generate('PG11', 'garden-' + seed), pupil = polygonDiagram(q.diagram), key = polygonDiagram(q.diagram, 'zh', true);
    const [garden] = svgPolygons(pupil), measured = measuredCorners(garden);
    assert.deepEqual(measured.map(Math.round), [90, 90, q.model.c, Number(q.answer), q.model.e]);
    assert.ok(measured[3] > 180 && measured[3] < 360);
    assert.match(pupil, /A12,12 0 1,0/);
    assert.doesNotMatch(pupil, /stroke-dasharray/);
    const diagonals = [...key.matchAll(/d="M([\d.,]+) L([\d.,]+)"[^>]+stroke-dasharray/g)]
      .map(match => [match[1], match[2]].map(value => value.split(',').map(Number)));
    assert.deepEqual(diagonals, [[garden[3], garden[0]], [garden[3], garden[1]]]);
    const triangles = [[0, 1, 3], [1, 2, 3], [0, 3, 4]].map(ids => doubleArea(ids.map(i => garden[i])));
    assert.ok(triangles.every(area => area > 0));
    assert.ok(Math.abs(triangles.reduce((a, b) => a + b) - doubleArea(garden)) < .01);
    const small = String(360 - Number(q.answer));
    assert.equal(markAnswer(q.contract, small).status, 'incorrect');
    assert.match(polygonFeedback(q, small).en, /smaller angle/);
    assert.equal(markAnswer(q.contract, q.answer + '°', 'zh').status, 'correct');
    models.add(q.exposureKey);
  }
  assert.equal(models.size, 30);
});

test('one-lap turn decisions agree with every integer side count and reject rounding', () => {
  const cases = new Set();
  for (let seed = 0; seed < 400; seed++) {
    const q = generate('PG12', 'edging-' + seed), {turn, given} = q.model;
    const interior = given === 'interior' ? Number(q.prompt.en.match(/interior angle of (\d+)°/)[1]) : 180 - Number(q.prompt.en.match(/exterior turn of (\d+)°/)[1]);
    const n = Array.from({length: 358}, (_, i) => i + 3).find(k => k * interior === (k - 2) * 180);
    assert.equal(180 - interior, turn);
    assert.equal(q.answer, n ? 'possible' : 'impossible');
    if (n) {
      assert.ok(q.solution.en.includes(n + ' sides') && q.solution.zh.includes(n + ' 邊形'));
    } else {
      const turns = Math.floor(360 / turn);
      for (const lang of ['en', 'zh']) for (const multiple of [turns, turns + 1]) assert.ok(q.solution[lang].includes(multiple * turn + '°'));
    }
    assert.equal(markAnswer(q.contract, q.answer).status, 'correct');
    assert.equal(q.exposureKey, 'PG12:' + turn);
    cases.add(turn + ':' + given);
  }
  assert.equal(cases.size, 42);
  for (const [turn, expected] of [[44, '352°'], [45, '8 × 45° = 360°'], [46, '368°']]) {
    for (const lang of ['en', 'zh']) assert.ok(polygonTurnResult(turn, lang).includes(expected));
  }
});

test('construction arcs use the actual centres and fixed compass openings in the worked figures', () => {
  for (const kind of ['hexagon', 'equilateral']) {
    const html = polygonDiagram({kind}, 'en', true);
    const [vertices] = svgPolygons(html);
    const arcs = [...html.matchAll(/class="compass-arc" d="M([\d.,]+) A([\d.,]+) 0 0,1 ([\d.,]+)"/g)];
    assert.equal(arcs.length, kind === 'hexagon' ? 6 : 2);
    assert.ok(!polygonDiagram({kind}, 'en', false).includes('compass-arc'));
    for (const [i, arc] of arcs.entries()) {
      const centre = vertices[i], through = kind === 'hexagon' ? vertices[(i + 1) % 6] : vertices[2];
      const distance = point => Math.hypot(point[0] - centre[0], point[1] - centre[1]);
      const [r, ry] = arc[2].split(',').map(Number);
      assert.ok(Math.abs(r - ry) < 1e-8 && Math.abs(r - distance(through)) < 0.02);
      const ends = [arc[1], arc[3]].map(pair => pair.split(',').map(Number));
      assert.ok(ends.every(point => Math.abs(distance(point) - r) < 0.02));
      const side = ([x, y]) => (through[0] - centre[0]) * (y - centre[1]) - (through[1] - centre[1]) * (x - centre[0]);
      assert.ok(side(ends[0]) * side(ends[1]) < 0);
    }
  }
});

test('the old nine-family papers and visits reopen while the revised lessons record only their own examples', async () => {
  const legacyIds = ids.slice(0, 9);
  const hashes = {en: '90143fd63a66a0bb8da9496ed9abb65772f852e1b8d0d63ce6a7d311cac0756d', zh: 'd469ae68d199d6ff65d4266a51148f0246fb1d6f02000051f802b62f883ce065'};
  for (const lang of ['en', 'zh']) {
    const old = createPaper(legacyIds, 'polygons-worksheet', 9, lang);
    assert.equal(await identity(validatePaper(old)), hashes[lang]);
  }
  for (const lesson of polygonLessons.slice(0, 3)) {
    const prefix = 'lesson:' + lesson.id + ':v';
    const old = recordedPolygonExamples([prefix + '1']), current = recordedPolygonExamples([prefix + '2']);
    assert.ok(old.every(q => !/^PG1[012]:/.test(q.exposureKey)));
    for (const q of polygonLessonExamples(lesson)) assert.ok(current.some(x => x.exposureKey === q.exposureKey));
    const paper = createPaper(lesson.families, 'lesson-review', lesson.families.length);
    paper.title = lesson.title.en;
    const titles = [...Object.values(polygonPaperTitles), ...polygonLessons.map(l => l.title)];
    assert.equal(localizedPaperTitle(paper, 'zh', 'PG', titles), lesson.title.zh);
    paper.title = 'Class 1D practice';
    assert.equal(localizedPaperTitle(paper, 'zh', 'PG', titles), paper.title);
  }
  const newL3 = recordedPolygonExamples(['lesson:PG-L3:v2']);
  for (const turn of [44, 45, 46]) assert.ok(newL3.some(x => x.exposureKey === 'PG12:' + turn));
});

test('the worked quadrilateral tiling names the source corner inside each corresponding copy', () => {
  const html = polygonDiagram({kind: 'quadTile'}, 'en', true), tiles = svgPolygons(html);
  const labels = [...html.matchAll(/<text x="([^"]+)" y="([^"]+)"[^>]*>([ABCD])<\/text>/g)];
  assert.equal(tiles.length, 4);
  assert.equal(new Set(labels.map(match => match[3])).size, 4);
  const common = tiles[0].find(p => tiles.every(tile => tile.some(point => point.join() === p.join())));
  assert.ok(common);
  for (const [i, tile] of tiles.entries()) {
    const label = labels[i], corner = tile.findIndex(point => point.join() === common.join());
    assert.equal(label[3], 'ABCD'[corner]);
    const p = [Number(label[1]), Number(label[2]) - 4];
    const sign = Math.sign(doubleArea(tile));
    assert.ok(tile.every((v, j) => sign * doubleArea([v, tile[(j + 1) % tile.length], p]) > 0));
  }
});
