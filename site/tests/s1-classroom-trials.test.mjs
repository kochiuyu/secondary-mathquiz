import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readTrials, sourceQuestion, renderTrial} from '../tools/s1-trial-documents.mjs';

const trials = readTrials();
const routes = JSON.parse(readFileSync(new URL('../curriculum/routes.json', import.meta.url), 'utf8'));
const trialByUnit = new Map(trials.map(trial => [trial.unit, trial]));

test('the two existing classroom packs and the new packs cover exactly the S1 route', () => {
  const curriculumUnits = [...new Set(routes.first_teaching.S1.map(id => Number(id.match(/\d+/u)[0])))].sort((a, b) => a - b);
  assert.deepEqual([1, 2, ...trials.map(trial => trial.unit)], curriculumUnits);
  for (const trial of trials) {
    const q = sourceQuestion(trial);
    assert.equal(trial.transfer.tasks.length, 2);
    assert.ok(trial.criteria.length >= 5);
    for (const lang of ['en', 'zh']) {
      const pupil = renderTrial(trial, lang, 'pupil');
      const teacher = renderTrial(trial, lang, 'teacher');
      for (const html of [pupil, teacher]) assert.equal((html.match(/<section class="sheet /gu) ?? []).length, 2);
      assert.ok(pupil.includes('class="source-material"'));
      assert.ok(q.prompt[lang] && q.solution[lang] && trial.sourceKey[lang] && trial.probe[lang]);
      for (const row of trial.criteria) {
        assert.ok(teacher.includes(row[lang] + '</th>' + '<td></td>'.repeat(4)), trial.slug + ' blank observation row');
      }
      assert.ok(!pupil.includes('class="tally"'));
    }
  }
});

const total = values => values.reduce((sum, n) => sum + n, 0);
const sumToMoney = cents => (total(cents) / 100).toFixed(2);
const tidy = s => s.normalize('NFKC').replaceAll('−', '-').replace(/[、，]/gu, ',')
  .replace(/(\d),?\s+and\s+(?=\d)/gu, '$1,').replace(/\s+/gu, '');

function checkKey(unit, index, values) {
  const task = trialByUnit.get(unit).transfer.tasks[index];
  for (const lang of ['en', 'zh']) {
    const key = tidy(task.key[lang]);
    for (const value of values) assert.ok(key.includes(tidy(String(value))), `Unit ${unit} ${lang}, task ${index + 1}: ${value}`);
  }
}

test('budget, percentage and linked-ratio trial keys agree in both languages', () => {
  const cents = [1280, 1870, 990];
  checkKey(3, 0, [total(cents.map(c => Math.floor(c / 100))), total(cents.map(c => Math.ceil(c / 100)))]);
  checkKey(3, 1, [sumToMoney(cents), sumToMoney([...cents, -4000])]);
  const reduced = 240 * 0.75;
  checkKey(5, 0, [reduced, reduced * 1.25]);
  assert.equal((240 - reduced) * 3, reduced);
  checkKey(5, 1, [240 - reduced, '1/3', '33⅓%']);
  const parts = [2 * 4, 3 * 4, 5 * 3];
  checkKey(6, 0, [parts.join(':')]);
  checkKey(6, 1, parts.map(p => 700 * p / total(parts)));
});

test('pattern, equation, error bound and angle trial keys agree in both languages', () => {
  const sticks = squares => 2 * squares + squares + 1;
  checkKey(7, 0, [[1, 2, 3].map(sticks).join(','), '3n + 1']);
  checkKey(7, 1, [sticks(5)]);
  const lower = 20 - 4, upper = 2 * lower;
  checkKey(8, 0, [lower, 'x + 4']);
  checkKey(8, 1, [upper - 4, upper, upper + lower]);
  const lengths = [8 - 0.5, 8 + 0.5], widths = [5 - 0.5, 5 + 0.5];
  checkKey(15, 0, [lengths[0] + ' ≤ L < ' + lengths[1], widths[0] + ' ≤ W < ' + widths[1]]);
  checkKey(15, 1, [lengths[0] * widths[0] + ' ≤ A < ' + lengths[1] * widths[1]]);
  checkKey(19, 0, [48 + '°', (180 - 48 - 68) + '°']);
  checkKey(19, 1, [(180 - 68) + '°']);
  const turns = [156, 155].map(a => 180 - a);
  checkKey(20, 0, [turns[0] + '°', 360 / turns[0], turns[1] + '°']);
  checkKey(20, 1, [14 * turns[1] + '°', 15 * turns[1] + '°']);
});

test('pupils work out the halfway values for a fresh measurement before seeing its key', () => {
  const trial = trialByUnit.get(15);
  // Calculate the two ties in hundredths of a centimetre so rounding is exact.
  const reading = 240, division = 10;
  const lower = reading - division / 2, upper = reading + division / 2;
  const centimetres = n => String(n / 100);
  const roundToMark = n => Math.floor((n + division / 2) / division) * division;
  assert.equal(roundToMark(lower), reading);
  assert.equal(roundToMark(upper), reading + division);

  for (const lang of ['en', 'zh']) {
    const pupil = renderTrial(trial, lang, 'pupil').split('<body>')[1];
    const key = trial.bridge.key[lang];
    assert.ok(trial.bridge.prompt[lang].includes(centimetres(reading)));
    for (const endpoint of [lower, upper]) {
      assert.ok(!pupil.includes(centimetres(endpoint)), 'pupil copy gives away a halfway value');
      assert.ok(key.includes(centimetres(roundToMark(endpoint))), 'missing rounded reading');
    }
    assert.ok(key.includes(centimetres(lower) + ' ≤ x < ' + centimetres(upper)));
  }
});

test('coordinates, frequency corrections and survey keys use the stated scales and denominators', () => {
  const delta = [0 - (-4), -2 - 2];
  const original = [4 - delta[0], 0 - delta[1]];
  checkKey(26, 0, ['+' + delta[0], delta[1], Math.abs(delta[0] / 2)]);
  checkKey(26, 1, ['(' + original.join(',') + ')', '(4,0)']);
  const waits = [0, 1, 2, 2, 3, 4, 4, 5];
  const counts = list => [0, 2, 4].map(lo => list.filter(t => t >= lo && t < lo + 2).length).join(',');
  checkKey(28, 0, [counts(waits)]);
  checkKey(28, 1, [counts(waits.map(t => t === 3 ? 4 : t)), waits.length]);
  const votes = [24, 21, 15];
  checkKey(29, 0, votes.map(v => (100 * v / 30) + '%'));
  checkKey(29, 1, [(100 * total(votes) / 30) + '%', ...votes.map(v => (100 * v / total(votes)) + '%')]);
});

test('the median counterexample and seating investigations have valid worked examples', () => {
  const first = [2, 4, 6, 8, 10], second = [2, 2, 4, 10, 12];
  assert.equal(total(first) / first.length, total(second) / second.length);
  assert.ok(second[2] < first[2]);
  checkKey(30, 0, [total(first), total(first) / first.length]);
  checkKey(30, 1, [second.join(','), total(second), second[2]]);
  const perimeter = (a, b) => 2 * (a + b);
  const edges = [perimeter(1, 6), perimeter(2, 3)];
  checkKey(32, 0, [...edges, ...edges.map(n => n * 2)]);
  const oldEdgesLost = 2, newEdgesAdded = 4 - oldEdgesLost;
  assert.equal((newEdgesAdded - oldEdgesLost) * 2, 0);
  const last = trialByUnit.get(32).transfer.tasks[1].key;
  assert.match(last.en, /zero seats/u);
  assert.match(last.zh, /座位數不變/u);
});
