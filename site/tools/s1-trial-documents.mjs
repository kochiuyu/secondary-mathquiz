import {readFileSync, readdirSync} from 'node:fs';
import {generate} from '../src/math/registry.mjs';
import {paperCSS} from '../src/papers/render.mjs';
import {diagram, escape} from '../src/renderers/math.mjs';
import {transferFigure} from './s1-trial-figures.mjs';

const directory = new URL('../samples/s1-trials/', import.meta.url);
const css = [
  paperCSS,
  readFileSync(new URL('../samples/basic-trial/trial.css', import.meta.url), 'utf8'),
  readFileSync(new URL('trials.css', directory), 'utf8')
].join('\n');

export function readTrials() {
  return readdirSync(directory).filter(name => /^\d\d-.*\.json$/u.test(name)).sort().map(name => {
    const trial = JSON.parse(readFileSync(new URL(name, directory), 'utf8'));
    if (name !== unitFolder(trial) + '.json') throw Error('Unit and filename disagree: ' + name);
    return trial;
  });
}

export function unitFolder(trial) {
  return String(trial.unit).padStart(2, '0') + '-' + trial.slug;
}

export function sourceQuestion(trial) {
  const q = generate(trial.source.family, trial.source.seed, 1);
  if (q.answer !== trial.source.answer) throw Error('Source answer changed in Unit ' + trial.unit);
  return q;
}

const lines = count => '<div class="line" aria-hidden="true"></div>'.repeat(count);
const labelledLine = label => `<div class="answer">${escape(label)}</div>`;

function table(data, lang) {
  if (!data) return '';
  const head = data.head.map(cell => `<th scope="col">${escape(cell[lang])}</th>`).join('');
  const body = data.rows.map(([label, ...rest]) => `<tr><th scope="row">${escape(label)}</th>${rest.map(cell => `<td>${escape(cell)}</td>`).join('')}</tr>`).join('');
  return `<table class="trial-data"><caption>${escape(data.caption[lang])}</caption><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

function studentTask(label, prompt, workLines, material = '') {
  return `<section class="problem"><h2 class="student-prompt"><span class="task-no">${label}</span>${escape(prompt)}</h2>${material}${lines(workLines)}</section>`;
}

function footer(unit, lang, kind, page) {
  const zh = lang === 'zh';
  const role = kind === 'pupil' ? (zh ? '學生用' : 'Pupil') : (zh ? '教師用' : 'Teacher');
  const label = zh ? `第 ${unit} 單元 · 試做 A · ${role}` : `Unit ${unit} · Trial A · ${role}`;
  return `<footer><span>${label}</span><span>${page} / 2</span></footer>`;
}

function header(trial, lang, kind, page, title, instruction) {
  const zh = lang === 'zh';
  const code = page === 1 ? (zh ? '學生代號' : 'Pupil code') : (zh ? '同一學生代號' : 'Same pupil code');
  const role = kind === 'pupil' ? code + ' __________' : (zh ? '教師用' : 'Teacher copy');
  return `<header><div class="meta"><span>${zh ? '中一數學' : 'S1 Mathematics'} · ${escape(trial.topic[lang])}</span><span class="code">${role}</span></div><h1>${escape(title)}</h1>${instruction ? '<p>' + escape(instruction) + '</p>' : ''}</header>`;
}

function pupil(trial, q, lang) {
  const zh = lang === 'zh';
  const choices = q.options ? `<ol class="choices" type="A">${q.options.map(opt => '<li>' + escape(opt.label[lang]) + '</li>').join('')}</ol>` : '';
  const material = `<div class="source-material">${diagram(q, lang, false)}${choices}</div>`;
  const first = header(trial, lang, 'pupil', 1, trial.title[lang], zh
    ? '請獨立作答，保留最初的答案，並寫出或畫出你的思考過程。'
    : 'Work on your own. Keep your first answer and show your thinking in words, numbers or a diagram.')
    + studentTask('1', q.prompt[lang], 3, material) + studentTask('2', trial.bridge.prompt[lang], 4);
  const next = trial.transfer;
  const prediction = next.prediction ? labelledLine(next.prediction[lang]) : '';
  const tasks = next.tasks.map((task, i) => studentTask('3' + String.fromCharCode(97 + i), task.prompt[lang], 3)).join('');
  const feedback = zh ? '哪個字詞、符號或圖中哪一處需要再看一次？如有，寫下你怎樣理解。'
    : 'Which word, symbol or part of a diagram did you read twice? If any, say what you thought it meant.';
  const second = header(trial, lang, 'pupil', 2, next.title[lang], next.context[lang])
    + prediction + table(next.table, lang) + transferFigure(next.visual, lang) + tasks
    + `<section class="reflection"><h2>${zh ? '給老師的回饋' : 'Tell the teacher'}</h2><p>${feedback}</p>${lines(2)}</section>`;
  return [first, second];
}

function teacher(trial, lang) {
  const zh = lang === 'zh';
  const key = (label, text) => `<section class="key"><h2>${escape(label)}</h2><p>${escape(text)}</p></section>`;
  const instructions = zh ? [
    '準備（2 分鐘）。學生兩頁單面列印。先派第 1 頁，每位學生填寫代號。',
    '第一次作答（6 分鐘）。學生先獨立作答。保留原答，記下追問後的改變。',
    '新情境（5 分鐘）。收回第 1 頁才派第 2 頁，學生沿用同一代號。',
    '回饋（2 分鐘）。讓學生寫下需要再看的地方。收齊兩頁後才討論答案。'
  ] : [
    'Set up (2 min). Print the pupil pages single-sided. Give out page 1 and assign each pupil a code.',
    'First attempt (6 min). Let pupils work independently. Keep their first answers and note any change after a prompt.',
    'New situation (5 min). Collect page 1 before handing out page 2. Pupils use the same code.',
    'Feedback (2 min). Allow time for the last question. Collect both pages before discussing solutions.'
  ];
  const sessionTitle = zh ? '建議課堂試做 · 15 分鐘' : 'Suggested classroom trial · 15 minutes';
  const guide = header(trial, lang, 'teacher', 1, trial.title[lang])
    + `<h2>${sessionTitle}</h2><ol>${instructions.map(i => '<li>' + i + '</li>').join('')}</ol>`
    + `<p class="probe"><strong>${zh ? '可用的追問　' : 'Possible prompt　'}</strong>${escape(trial.probe[lang])}</p>`
    + `<h2>${zh ? '參考答案及理據' : 'Worked answers and reasoning'}</h2>`
    + key(zh ? '1 · 課題工作紙題目' : '1 · Worksheet question', trial.sourceKey[lang])
    + key(zh ? '2 · 延伸問題' : '2 · Follow-up', trial.bridge.key[lang])
    + trial.transfer.tasks.map((t, i) => key('3' + String.fromCharCode(97 + i) + ' · ' + trial.transfer.title[lang], t.key[lang])).join('');
  const columnLabels = zh ? ['作答表現', '獨立做到', '追問後做到', '嘗試後未做到', '未嘗試']
    : ['Evidence in the work', 'Unaided', 'After prompt', 'Tried, still unresolved', 'No attempt'];
  const reviewLabels = zh ? ['數學內容', '繁體中文', 'A4 實物列印'] : ['Mathematics', 'Traditional Chinese', 'Physical A4 copy'];
  const responseLines = zh ? ['學生代號及題號', '學生原話、算式或圖示', '追問內容及其後的改變', '建議修改或重試之處']
    : ['Pupil code and item', 'Exact words, calculation or drawing', 'Prompt and any change', 'Suggested edit or retest'];
  const th = value => `<th scope="col">${escape(value)}</th>`;
  const emptyRow = (label, cells) => `<tr><th scope="row">${escape(label)}</th>${'<td></td>'.repeat(cells)}</tr>`;
  const record = header(trial, lang, 'teacher', 2, zh ? '課堂觀察記錄' : 'Classroom observation record')
    + `<p class="fields">${zh ? '日期 __________　 作答語言 __________　 觀察人數 ______' : 'Date __________　 Language __________　 Pupils observed ______'}<br>${zh ? '實際所用時間　第 1 頁 ______ 分鐘　　 第 2 頁連回饋 ______ 分鐘' : 'Actual time　 Page 1 ______ min　　 Page 2 including feedback ______ min'}</p>`
    + `<h2>${zh ? '學生在作答中表現了甚麼？' : 'What did pupils show?'}</h2><p class="small">${zh ? '每組及每種語言各用一張。每名學生在每行只計一次，各行總數應等於觀察人數。按學生是否需要追問記錄，接受有理據的等價方法。' : 'Use one sheet per group and language. Count each pupil once per row. Each row should total the number observed. Accept equivalent reasoning and record whether a prompt was needed.'}</p>`
    + `<table class="tally"><thead><tr>${columnLabels.map(th).join('')}</tr></thead><tbody>${trial.criteria.map(row => emptyRow(row[lang], 4)).join('')}</tbody></table>`
    + `<h2>${zh ? '記下一項值得跟進的回應' : 'One response to follow up'}</h2><div class="notes">${responseLines.map(labelledLine).join('')}</div>`
    + `<h2>${zh ? '獨立審閱及實物列印' : 'Independent review and physical copy'}</h2><p class="small">${zh ? '數學審閱者先獨立試做，再對照答案。語文審閱者比較兩種語言的條件和數學用語。實際以 A4 列印，檢視符號、圖表及書寫空間。完成後才記錄結果、簡簽及日期。' : 'Ask a maths reviewer to solve the questions before reading the key. Ask a language reviewer to compare the conditions and terminology. On a physical A4 copy, check symbols, diagrams and writing room. Record the result, initials and date after each check.'}</p>`
    + `<table class="review"><thead><tr>${(zh ? ['審閱項目','觀察或修改建議','結果、簡簽及日期'] : ['Check','Finding or change','Result, initials, date']).map(th).join('')}</tr></thead><tbody>${reviewLabels.map(s => emptyRow(s, 2)).join('')}</tbody></table>`;
  return [guide, record];
}

export function renderTrial(trial, lang, kind) {
  const q = sourceQuestion(trial);
  const isPupil = kind === 'pupil';
  const sections = isPupil ? pupil(trial, q, lang) : teacher(trial, lang);
  const classes = isPupil ? ['start', 'exit'] : ['run', 'record'];
  const body = sections.map((s, index) => `<section class="sheet ${classes[index]}">${s}${footer(trial.unit, lang, kind, index + 1)}</section>`).join('');
  const title = (lang === 'zh' ? '中一課堂試做' : 'S1 classroom trial') + ' · ' + trial.topic[lang]
    + ' · ' + (isPupil ? (lang === 'zh' ? '學生用' : 'Pupil') : (lang === 'zh' ? '教師用' : 'Teacher'));
  return `<!doctype html><html lang="${lang === 'zh' ? 'zh-Hant' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)}</title><style>${css}</style></head><body><main>${body}</main></body></html>`;
}
