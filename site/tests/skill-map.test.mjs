import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {families} from '../src/math/registry.mjs';
import {basicLessons} from '../src/lessons/basic.mjs';
import {signedLessons} from '../src/lessons/signed.mjs';
import {inquiryLessons} from '../src/lessons/inquiry.mjs';
import {createSession, answer} from '../src/app/session.mjs';
import {buildSkillMap, findMapSkills, skillActivity} from '../src/app/skill-map.mjs';
import {skillNames} from '../src/app/skill-names.mjs';

const records = JSON.parse(readFileSync(new URL('../curriculum/catalogue.json', import.meta.url))).records;
const units = [[1,basicLessons],[2,signedLessons],[32,inquiryLessons]].map(([unit,lessons]) => {
  const record = records.find(r => r.stage === 'js' && r.unit === unit);
  return {unit, lessons, key: 'js-' + unit, year: 'S1', title: {en:record.unit_title.en, zh:record.unit_title['zh-Hant']}};
});
const model = buildSkillMap(records, units, families);

test('each authored objective has a pupil-facing name in both languages and no development question is linked', () => {
  const authored = families.filter(f => !f.development);
  assert.deepEqual(new Set(Object.keys(skillNames)), new Set(authored.map(f => f.objective)));
  assert.ok(Object.values(skillNames).every(title => title.en && title.zh));
  assert.deepEqual(model.skills.get('JS-1-2').families.map(f => f.id), ['BC02']);
  const node = model.skills.get('JS-2-1');
  assert.ok(node.before.includes('JS-1-6') && model.skills.get('JS-1-6').after.includes(node.id));
  assert.ok(node.lessons.some(l => l.id === 'SN-L1'));
  assert.deepEqual(findMapSkills(model,'S1','第２單元').map(s=>s.id), ['JS-2-1','JS-2-2','JS-2-3']);
  assert.ok(findMapSkills(model,'S1','質因數').some(s=>s.id==='JS-1-3'));
  assert.equal(findMapSkills(model,'S2','').length, 0);
  assert.equal(model.skills.get('JS-UNIT32-STATEMENT').manualOnly, true);
});

test('map evidence uses the active profile and keeps reading, assisted attempts, independent answers and written work distinct', () => {
  const make = (id, seed, mode) => createSession([id], seed, mode, 1);
  const solo=make('BC02','map-solo','check'), helped=make('BC02','map-help','check');
  const seen=make('BC02','map-seen','check'), practice=make('BC02','map-practice','practice');
  const retry=make('BC02','map-retry','check'), manual=make('IQ01','map-written','check');
  const demo=make('signed','map-fixture','check');
  helped.responses[0].hint=true;
  seen.responses[0].priorExposure=true;
  answer(retry,0,'-777');
  for(const session of [solo,helped,seen,practice,retry,demo]) answer(session,0,session.items[0].answer);
  answer(manual,0,'I compared two layouts and counted the shared edges.');
  const p={studied:['lesson:BC-L1:v1','lesson:BC-L1:v2'],sessions:[solo,helped,seen,practice,retry,manual,demo]};
  const summary=skillActivity(model,p), powers=summary.get('JS-1-2');
  assert.deepEqual(powers,{opened:1,attempted:5,independent:1,written:0});
  assert.deepEqual(summary.get('JS-UNIT32-STATEMENT'),{opened:0,attempted:1,independent:0,written:1});
  assert.equal(summary.get('JS-2-2').attempted,0);
  assert.deepEqual(skillActivity(model,{sessions:[],studied:[]}).get('JS-1-2'),{opened:0,attempted:0,independent:0,written:0});
});
