import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {matchesUnitSearch} from '../src/app/unit-search.mjs';
import {readTrials, unitFolder} from '../tools/s1-trial-documents.mjs';

test('unit lookup distinguishes 1 from 15 and searches either language', () => {
  const title = 'Errors in measurement 量度的誤差';
  for (const query of ['15', 'Unit 15', '第 １５ 單元', 'MEASure error', '誤差']) {
    assert.equal(matchesUnitSearch(query, 15, title), true);
  }
  for (const query of ['1', 'Unit 5', 'measurement algebra']) {
    assert.equal(matchesUnitSearch(query, 15, title), false);
  }
});

test('the offline classroom index contains a real link for each unit, role and language even before scripts run', t => {
  const directory = mkdtempSync(path.join(tmpdir(), 'mathquiz-unit-index-'));
  t.after(() => rmSync(directory, {recursive: true, force: true}));
  const topics = [{unit: 1, slug: 'basic'}, {unit: 2, slug: 'signed'}, ...readTrials()];
  const expected = [];
  for (const topic of topics) {
    const folder = unitFolder(topic);
    mkdirSync(path.join(directory, folder));
    for (const language of ['en', 'zh']) {
      for (const role of ['pupil', 'teacher']) {
        const href = folder + '/' + language + '-' + role + '.pdf';
        expected.push(href);
        writeFileSync(path.join(directory, href), 'index test fixture');
      }
    }
  }
  const generator = fileURLToPath(new URL('../tools/index-s1-trials.mjs', import.meta.url));
  execFileSync(process.execPath, [generator, directory]);
  const html = readFileSync(path.join(directory, 'index.html'), 'utf8');
  const table = html.match(/<table>[\s\S]*?<\/table>/)[0];
  assert.deepEqual([...table.matchAll(/<a [^>]*href="([^"]+)"/g)].map(a => a[1]).sort(), expected.sort());
  assert.equal((table.match(/<tr data-unit=/g) || []).length, 15);
  assert.doesNotMatch(table, /\bhidden\b/);
  assert.match(html, /function matchesUnitSearch\(/);
  assert.doesNotMatch(html, /<script[^>]*\bsrc=/);
});
