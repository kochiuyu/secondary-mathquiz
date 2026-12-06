import {polygonFamilies} from '../src/math/polygons.mjs';
import {polygonPaperTitles} from '../src/lessons/polygons.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

await proofWorksheets({
  ids: polygonFamilies.map(f => f.id), seed: 'polygons-review-20-50', titles: polygonPaperTitles.all, tag: 'POLYGONS'
});
