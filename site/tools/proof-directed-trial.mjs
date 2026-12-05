import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {generate} from '../src/math/registry.mjs';
import {compact, proofClassroomTrial, requireText} from './proof-classroom-trial.mjs';

// Q7, Q6 and Q9 of the fixed Unit 2 worksheet, reordered for the classroom trial.
const questions = [
  generate('SN07', 'signed-review-393:6', 1),
  generate('SN06', 'signed-review-393:5', 1),
  generate('SN09', 'signed-review-393:8', 1)
];
assert.deepEqual(questions.map(q => q.answer), ['B', '11', '1']);
const worked = ['15 − 4 = +11 °C', '+1 → −2 → +2', '3 + (−7) = −4', '−2 − (−4) = 2', '+2 → +5 → −2', '3 + 7 = 10'];

function checkPrintedScale(pdf) {
  const boundingBoxes = execFileSync('pdftotext', ['-f', '1', '-l', '1', '-bbox', '-enc', 'UTF-8', pdf, '-'], {encoding: 'utf8'});
  const pattern = /<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="[\d.]+">([^<]+)<\/word>/gu;
  const words = [...boundingBoxes.matchAll(pattern)].map(([, left, top, right, label]) =>
    ({x: (Number(left) + Number(right)) / 2, y: Number(top), label}));
  const tickB = words.find(word => word.label === 'B');
  assert.ok(tickB, 'missing printed tick B');
  const ticks = words.filter(word => /^[A-I]$/u.test(word.label) && Math.abs(word.y - tickB.y) < 2).sort((a, b) => a.x - b.x);
  assert.equal(ticks.map(tick => tick.label).join(''), 'ABCDEFGHI', 'nine tick letters in order');
  const interval = (ticks[8].x - ticks[0].x) / 8;
  assert.ok(interval > 18, 'space to mark the printed ticks');
  for (const [i, tick] of ticks.entries()) assert.ok(Math.abs(tick.x - ticks[0].x - i * interval) < 2, 'equal spacing at ' + tick.label);
  for (const [i, label] of [[0, '−1'], [4, '0'], [8, '+1']]) {
    const tick = ticks[i];
    assert.ok(words.some(w => w.label === label && Math.abs(w.x - tick.x) < 2 && tick.y - w.y > 8 && tick.y - w.y < 50),
      'scale anchor ' + label + ' over ' + tick.label);
  }
}

proofClassroomTrial({
  unit: 2,
  folder: 'directed-trial',
  checkPages({lang, zh, kind, name, pdf, pages, text}) {
    if (kind === 'pupil') {
      const prompts = questions.map((q, i) => (i + 1) + q.prompt[lang].replace(/-/gu, '−'));
      requireText(pages[0], prompts, name + ' fixed prompts');
      requireText(pages[1], zh ? ['上升 3 層', '下降 7 層', '最後到達 −2 樓', '從哪一層出發', '有向變化', '總層數', '給老師的回饋']
        : ['up 3 floors', 'down 7 floors', 'finishes at floor −2', 'Which floor did the lift start on', 'overall directed change', 'travel altogether', 'Tell the teacher'], name + ' second journey');
      assert.ok(!worked.some(line => compact(text).includes(compact(line))), name + ' contains a worked answer');
      checkPrintedScale(pdf);
    } else {
      requireText(pages[0], [...worked, zh ? 'B，其數值為 −3/4' : '−3/4 at B'], name + ' answer key');
      requireText(pages[1], zh ? ['獨立做到', '追問後做到', '未嘗試', '起始樓層', '整段行程的有向變化', '全程走過的總層數', '繁體中文', 'A4 實物列印']
        : ['Unaided', 'After prompt', 'No attempt', 'Starting floor', 'Signed overall change', 'Total floors travelled', 'Traditional Chinese', 'Physical A4 copy'], name + ' observation record');
    }
  }
});
