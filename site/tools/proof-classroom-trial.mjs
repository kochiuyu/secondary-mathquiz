import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import path from 'node:path';

export function compact(text) {
  return text.normalize('NFKC').replace(/\s+/gu, '');
}

export function requireText(page, phrases, context) {
  const text = compact(page);
  for (const phrase of phrases) assert.ok(text.includes(compact(phrase)), context + ' missing ' + phrase);
}

export function proofClassroomTrial({unit, folder, sourceRoot, profileDirectory, checkPages}, directory = process.argv[2]) {
  const chrome = process.env.MATHQUIZ_CHROME;
  if (!directory || !chrome) throw Error('Supply an output directory and set MATHQUIZ_CHROME to the print browser.');
  mkdirSync(directory, {recursive: true});
  for (const lang of ['en', 'zh']) {
    const zh = lang === 'zh';
    for (const kind of ['pupil', 'teacher']) {
      const name = lang + '-' + kind;
      const pdf = path.resolve(directory, name + '.pdf');
      const base = sourceRoot ?? new URL('../samples/' + folder + '/', import.meta.url);
      const source = new URL(name + '.html', base);
      execFileSync(chrome, [
        '--headless=new', '--no-first-run', '--disable-dev-shm-usage', '--no-pdf-header-footer',
        '--user-data-dir=' + (profileDirectory ?? path.resolve(directory, 'print-profile')), '--print-to-pdf=' + pdf, source.href
      ], {timeout: 45000});
      const info = execFileSync('pdfinfo', [pdf], {encoding: 'utf8'});
      assert.match(info, /^Pages:\s+2\s*$/m, name + ' page count');
      const size = info.match(/^Page size:\s+([\d.]+) x ([\d.]+) pts/m);
      assert.ok(size && Math.abs(size[1] - 595.28) < 2 && Math.abs(size[2] - 841.89) < 2, name + ' A4 size');
      const text = execFileSync('pdftotext', ['-layout', '-enc', 'UTF-8', pdf, '-'], {encoding: 'utf8'});
      const pages = text.trimEnd().split('\f');
      assert.equal(pages.length, 2, name);
      const footer = zh ? '第 ' + unit + ' 單元 · 試做 A · ' + (kind === 'pupil' ? '學生用' : '教師用')
                        : 'Unit ' + unit + ' · Trial A · ' + (kind === 'pupil' ? 'Pupil' : 'Teacher');
      pages.forEach((page, index) => requireText(page, [footer, (index + 1) + ' / 2'], name));
      checkPages({lang, zh, kind, name, pdf, pages, text});
      console.log(name + ' · 2 A4 pages checked');
    }
  }
}
