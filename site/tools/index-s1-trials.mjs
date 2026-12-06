import {readFileSync, statSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {escape} from '../src/renderers/math.mjs';
import {readTrials, unitFolder} from './s1-trial-documents.mjs';

const directory = process.argv[2];
if (!directory) throw Error('Supply the directory containing the numbered S1 trial folders.');

const trials = [
  {unit: 1, slug: 'basic', topic: {en: 'Basic computation', zh: '基礎計算'}},
  {unit: 2, slug: 'signed', topic: {en: 'Directed numbers', zh: '有向數'}},
  ...readTrials()
];

function links(trial, language) {
  const labels = language === 'en' ? ['Pupil', 'Teacher'] : ['學生用', '教師用'];
  const lang = language === 'en' ? 'en' : 'zh-Hant';
  return ['pupil', 'teacher'].map((role, i) => {
    const href = unitFolder(trial) + '/' + language + '-' + role + '.pdf';
    const file = statSync(path.join(directory, href));
    if (!file.isFile() || !file.size) throw Error('Missing or empty trial PDF: ' + href);
    const name = escape(trial.topic[language] + ' · ' + labels[i]);
    return `<a href="${href}" lang="${lang}" hreflang="${lang}" aria-label="${name}">${labels[i]}</a>`;
  }).join(' ');
}

const rows = trials.map(trial => `<tr>
  <th scope="row"><div class="topic"><span class="unit">${trial.unit}</span>
    <span>${escape(trial.topic.en)}<span class="translation" lang="zh-Hant">${escape(trial.topic.zh)}</span></span></div></th>
  <td>${links(trial, 'en')}</td><td>${links(trial, 'zh')}</td>
</tr>`).join('\n');

const template = readFileSync(new URL('../samples/s1-trials/index-template.html', import.meta.url), 'utf8');
writeFileSync(path.join(directory, 'index.html'), template.replace('<!-- unit rows -->', () => rows));
console.log(`Indexed ${trials.length} units and ${trials.length * 4} classroom PDFs.`);
