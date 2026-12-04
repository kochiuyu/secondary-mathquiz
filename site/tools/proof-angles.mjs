import {angleFamilies} from '../src/math/angles.mjs';
import {angleUnitTitle} from '../src/lessons/angles.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

await proofWorksheets({
 ids:angleFamilies.map(f=>f.id),seed:'angles-review-19',titles:angleUnitTitle,tag:'ANGLES'
});
