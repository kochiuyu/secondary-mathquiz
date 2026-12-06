import {percentageFamilies} from '../src/math/percentages.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

await proofWorksheets({
 ids:percentageFamilies.map(f=>f.id),seed:'percentages-review-1222',
 titles:{en:'Using percentages',zh:'百分法'},tag:'PERCENTAGES'
});
