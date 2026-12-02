import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generate} from '../src/math/registry.mjs';
import {markAnswer} from '../src/math/marking.mjs';
import {polygonFamilies, polygonFeedback} from '../src/math/polygons.mjs';
import {polygonLessons, recordedPolygonExamples} from '../src/lessons/polygons.mjs';
import {polygonDiagram, polygonOutline} from '../src/renderers/polygons.mjs';
import {polygonHub, polygonLessonView} from '../src/app/polygon-views.mjs';
import {answer, avoidExposedExamples, createSession, evidenceSummary, validateBackup} from '../src/app/session.mjs';
import {createPaper, validatePaper} from '../src/papers/paper.mjs';
import {renderPaper} from '../src/papers/render.mjs';

const ids = polygonFamilies.map(f => f.id);
const records = JSON.parse(readFileSync(new URL('../curriculum/catalogue.json', import.meta.url)));

test('all six S1 polygon objectives have bilingual lessons and their recorded curriculum classification', () => {
  const objectives = records.records.filter(r => r.id.startsWith('JS-20-'));
  assert.equal(objectives.length, 6);
  assert.equal(polygonLessons.length, 6);
  assert.equal(new Set(ids).size, 9);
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
  assert.equal(result.automaticTotal, 5);
  assert.equal(result.correct, 5);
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
    assert.equal((key.match(/class="solution"/g) || []).length, 9);
  }
});
