import {ratioFamilies} from '../src/math/ratios.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

await proofWorksheets({
 ids:ratioFamilies.map(f=>f.id),seed:'ratios-review-1048',
 titles:{en:'Rates, ratios and proportions',zh:'率、比及比例'},tag:'RATIOS'
});
