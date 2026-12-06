import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {compact, proofClassroomTrial, requireText} from './proof-classroom-trial.mjs';
import {readTrials, renderTrial, sourceQuestion, unitFolder} from './s1-trial-documents.mjs';

const [output, unit] = process.argv.slice(2);
if (!output) throw Error('Supply the output directory and optionally a unit number.');
const root = path.resolve(output);
const trials = readTrials().filter(trial => !unit || trial.unit === Number(unit));
assert.ok(trials.length, 'No such S1 trial');
const published = [];

for (const trial of trials) {
  const folder = unitFolder(trial);
  const dir = path.join(root, folder);
  mkdirSync(dir, {recursive: true});
  const q = sourceQuestion(trial);
  for (const lang of ['en', 'zh']) {
    for (const kind of ['pupil', 'teacher']) {
      writeFileSync(path.join(dir, lang + '-' + kind + '.html'), renderTrial(trial, lang, kind));
    }
  }
  proofClassroomTrial({
    unit: trial.unit,
    sourceRoot: pathToFileURL(dir + path.sep),
    profileDirectory: path.join(root, 'print-profile'),
    checkPages({lang, zh, kind, name, pdf, pages, text}) {
      const where = folder + '/' + name;
      if (kind === 'pupil') {
        requireText(pages[0], [trial.title[lang], q.prompt[lang], trial.bridge.prompt[lang]], where);
        requireText(pages[1], [trial.transfer.title[lang], trial.transfer.context[lang],
          ...trial.transfer.tasks.map(t => t.prompt[lang]), zh ? '給老師的回饋' : 'Tell the teacher'], where);
        if (q.rule) requireText(pages[0], [q.rule[lang]], where);
        for (const opt of q.options ?? []) requireText(pages[0], [opt.label[lang]], where);
        if (trial.transfer.table) requireText(pages[1], [
          trial.transfer.table.caption[lang], ...trial.transfer.table.head.map(h => h[lang]),
          ...trial.transfer.table.rows.map(row => row[0])], where);
        for (const worked of [trial.sourceKey, trial.bridge.key, ...trial.transfer.tasks.map(t => t.key)]) {
          assert.ok(!compact(text).includes(compact(worked[lang])), where + ' includes a worked answer');
        }
      } else {
        requireText(pages[0], [trial.probe[lang], trial.sourceKey[lang], trial.bridge.key[lang],
          ...trial.transfer.tasks.map(t => t.key[lang])], where);
        requireText(pages[1], [zh ? '追問後做到' : 'After prompt', zh ? '未嘗試' : 'No attempt',
          ...trial.criteria.map(t => t[lang]), zh ? '繁體中文' : 'Traditional Chinese',
          zh ? 'A4 實物列印' : 'Physical A4 copy'], where);
      }
      // A two-page file can still have words printed into the trim margin.
      const bbox = execFileSync('pdftotext', ['-bbox', '-enc', 'UTF-8', pdf, '-'], {encoding: 'utf8'});
      const words = [...bbox.matchAll(/<word xMin="([\d.-]+)" yMin="([\d.-]+)" xMax="([\d.-]+)" yMax="([\d.-]+)"/gu)];
      assert.ok(words.length > 0, where + ' contains no text bounding boxes');
      for (const [, left, top, right, bottom] of words) {
        assert.ok(+left >= 15 && +top >= 15 && +right <= 581 && +bottom <= 830, where + ' content outside margins');
      }
    }
  }, dir);
  published.push(folder);
  console.log('Verified classroom trial · ' + folder);
}
console.log(published.length + ' units · ' + published.length * 4 + ' PDFs · ' + published.length * 8 + ' A4 pages');
