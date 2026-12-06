import {readFileSync, statSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {escape} from '../src/renderers/math.mjs';
import {matchesUnitSearch} from '../src/app/unit-search.mjs';
import {readTrials, unitFolder} from './s1-trial-documents.mjs';

const directory = process.argv[2];
if (!directory) throw Error('Supply the directory containing the numbered S1 trial folders.');

const trials = [
  {unit: 1, slug: 'basic', topic: {en: 'Basic computation', zh: '基礎計算'}},
  {unit: 2, slug: 'signed', topic: {en: 'Directed numbers', zh: '有向數'}},
  ...readTrials()
];

function links(trial, language) {
  const labels = language === 'en' ? ['Pupil worksheet', 'Teacher guide'] : ['學生練習紙', '教師指引'];
  const lang = language === 'en' ? 'en' : 'zh-Hant';
  return ['pupil', 'teacher'].map((role, i) => {
    const href = unitFolder(trial) + '/' + language + '-' + role + '.pdf';
    const file = statSync(path.join(directory, href));
    if (!file.isFile() || !file.size) throw Error('Missing or empty trial PDF: ' + href);
    const name = escape(trial.topic[language] + ' · ' + labels[i]);
    return `<a class="${role}" href="${href}" lang="${lang}" hreflang="${lang}" aria-label="${name}">${labels[i]}</a>`;
  }).join(' ');
}

const rows = trials.map(trial => `<tr data-unit="${trial.unit}">
  <th scope="row"><div class="topic"><span class="unit">${trial.unit}</span>
    <span><span data-ui="en" lang="en">${escape(trial.topic.en)}</span> <span data-ui="zh" lang="zh-Hant">${escape(trial.topic.zh)}</span></span></div></th>
  <td data-edition="en"><div class="files">${links(trial, 'en')}</div></td>
  <td data-edition="zh"><div class="files">${links(trial, 'zh')}</div></td>
</tr>`).join('\n');

const template = readFileSync(new URL('../samples/s1-trials/index-template.html', import.meta.url), 'utf8');
const html = template.replace('<!-- unit rows -->', () => rows)
  .replace('/* unit matcher */', () => matchesUnitSearch.toString());
writeFileSync(path.join(directory, 'index.html'), html);
console.log(`Indexed ${trials.length} units and ${trials.length * 4} classroom PDFs.`);
