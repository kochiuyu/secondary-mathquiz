import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import path from 'node:path';
import {generate} from '../src/math/registry.mjs';

const directory = process.argv[2];
const chrome = process.env.MATHQUIZ_CHROME;
if (!directory || !chrome) throw Error('Supply an output directory and set MATHQUIZ_CHROME to the print browser.');
mkdirSync(directory, {recursive: true});

// These are the fixed variants from Q9–11 of the full Unit 1 proof, in trial order.
const questions = [
  generate('BC09', 'basic-review-1604:8', 1),
  generate('BC10', 'basic-review-1604:9', 1),
  generate('BC11', 'basic-review-1604:10', 1)
];
assert.deepEqual(questions.map(q => q.answer), ['2² × 7', '21', '30']);
const products = [questions[0].answer, '3 × 7 = 21', '2 × 3 × 5 = 30', '2 × 5 × 3 × 1 × 7 = 210'];

function compact(text) {
  return text.normalize('NFKC').replace(/\s+/gu, '');
}

function requireText(page, phrases, context) {
  const text = compact(page);
  for (const phrase of phrases) assert.ok(text.includes(compact(phrase)), context + ' missing ' + phrase);
}

for (const lang of ['en', 'zh']) {
  const zh = lang === 'zh';
  for (const kind of ['pupil', 'teacher']) {
    const name = lang + '-' + kind;
    const pdf = path.resolve(directory, name + '.pdf');
    const source = new URL('../samples/basic-trial/' + name + '.html', import.meta.url);
    execFileSync(chrome, [
      '--headless=new', '--no-first-run', '--disable-dev-shm-usage', '--no-pdf-header-footer',
      '--user-data-dir=' + path.resolve(directory, 'print-profile'), '--print-to-pdf=' + pdf, source.href
    ], {timeout: 45000});
    const info = execFileSync('pdfinfo', [pdf], {encoding: 'utf8'});
    assert.match(info, /^Pages:\s+2\s*$/m, name + ' page count');
    const size = info.match(/^Page size:\s+([\d.]+) x ([\d.]+) pts/m);
    assert.ok(size && Math.abs(size[1] - 595.28) < 2 && Math.abs(size[2] - 841.89) < 2, name + ' A4 size');
    const text = execFileSync('pdftotext', ['-layout', '-enc', 'UTF-8', pdf, '-'], {encoding: 'utf8'});
    const pages = text.trimEnd().split('\f');
    assert.equal(pages.length, 2, name);
    const footer = zh ? '第 1 單元 · 試做 A · ' + (kind === 'pupil' ? '學生用' : '教師用')
                      : 'Unit 1 · Trial A · ' + (kind === 'pupil' ? 'Pupil' : 'Teacher');
    pages.forEach((page, index) => requireText(page, [footer, (index + 1) + ' / 2'], name));
    if (kind === 'pupil') {
      requireText(pages[0], questions.map((q, i) => (i + 1) + q.prompt[lang]), name + ' fixed prompts');
      requireText(pages[1], ['2 15 10 14', '5 15 5 7', (zh ? '目前這一行' : 'Current row') + ' 3 1 7',
        zh ? '寫出你判斷的理由' : 'Explain how you decided',
        zh ? '寫出你把哪些數相乘' : 'Show which numbers you multiply',
        zh ? '給老師的回饋' : 'Tell the teacher'], name + ' transfer task');
      assert.ok(!products.some(product => compact(text).includes(compact(product))), name + ' contains a worked product');
      assert.doesNotMatch(text, /\b210\b/u, name + ' contains the transfer answer');
    } else {
      requireText(pages[0], products, name + ' worked key');
      requireText(pages[0], [zh ? '沒有任何一個質數能整除其中兩個數' : 'no prime divides two entries'], name + ' stopping reason');
      requireText(pages[1], zh ? ['獨立做到', '追問後做到', '未嘗試', '學生原話', '數學內容', '繁體中文', 'A4 實物列印']
        : ['Unaided', 'After prompt', 'No attempt', 'Exact words', 'Mathematics', 'Traditional Chinese', 'Physical A4 copy'], name + ' review record');
    }
    console.log(name + ' · 2 A4 pages checked');
  }
}
