import {presentationFamilies} from '../src/math/presentation.mjs';
import {presentationUnitTitle} from '../src/lessons/presentation.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

await proofWorksheets({
  ids:presentationFamilies.map(f=>f.id), seed:'presentation-29-19', titles:presentationUnitTitle, tag:'PRESENTATION'
});
