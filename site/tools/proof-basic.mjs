import {basicFamilies} from '../src/math/basic.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';
// Includes 28 = 2² × 7, a two-step GCD and a three-column LCM with carried entries.
await proofWorksheets({ids:basicFamilies.map(f=>f.id),seed:'basic-review-1604',
 titles:{en:'Basic computation',zh:'基礎計算'},tag:'BASIC'});
