import assert from 'node:assert/strict';
import {generate} from '../src/math/registry.mjs';
import {compact, proofClassroomTrial, requireText} from './proof-classroom-trial.mjs';

// These are the fixed variants from Q9–11 of the full Unit 1 proof, in trial order.
const questions = [
  generate('BC09', 'basic-review-1604:8', 1),
  generate('BC10', 'basic-review-1604:9', 1),
  generate('BC11', 'basic-review-1604:10', 1)
];
assert.deepEqual(questions.map(q => q.answer), ['2² × 7', '21', '30']);
const products = [questions[0].answer, '3 × 7 = 21', '2 × 3 × 5 = 30', '2 × 5 × 3 × 1 × 7 = 210'];

proofClassroomTrial({
  unit: 1,
  folder: 'basic-trial',
  checkPages({lang, zh, kind, name, pages, text}) {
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
  }
});
