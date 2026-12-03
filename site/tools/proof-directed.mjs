import {curriculumFamilies} from '../src/math/signed.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';
// Includes a negative quarter-unit point, nested signed decimals and an inverse lift problem.
await proofWorksheets({ids:curriculumFamilies.map(f=>f.id),seed:'signed-review-393',
 titles:{en:'Directed numbers',zh:'有向數'},tag:'DIRECTED'});
