import {coordinateFamilies} from '../src/math/coordinates.mjs';
import {coordinateUnitTitle} from '../src/lessons/coordinates.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

await proofWorksheets({
  ids: coordinateFamilies.map(f => f.id), seed: 'coordinates-26-187', titles: coordinateUnitTitle, tag: 'COORDINATES'
});
