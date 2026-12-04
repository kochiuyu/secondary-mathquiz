import {equationFamilies} from '../src/math/equations.mjs';
import {equationUnitTitle} from '../src/lessons/equations.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

await proofWorksheets({
 ids:equationFamilies.map(f=>f.id),seed:'equations-review-47',titles:equationUnitTitle,tag:'EQUATIONS'
});
