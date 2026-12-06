import {centralFamilies} from '../src/math/central-tendency.mjs';
import {centralUnitTitle} from '../src/lessons/central-tendency.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

await proofWorksheets({
  ids:centralFamilies.map(f=>f.id), seed:'central-30-30', titles:centralUnitTitle, tag:'CENTRAL'
});
