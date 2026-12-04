import {expressionFamilies} from '../src/math/expressions.mjs';
import {expressionUnitTitle} from '../src/lessons/expressions.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

await proofWorksheets({
 ids:expressionFamilies.map(f=>f.id),seed:'expressions-review-2480',
 titles:expressionUnitTitle,tag:'EXPRESSIONS'
});
