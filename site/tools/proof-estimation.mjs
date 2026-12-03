import path from 'node:path';
import {estimationCoreFamilies} from '../src/math/estimation.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

const out=process.argv[2];
if(!out)throw Error('Supply the Unit 3 proof output directory.');
await proofWorksheets({
 ids:estimationCoreFamilies.map(f=>f.id),seed:'estimation-review-1',
 titles:{en:'Approximate values and numerical estimation',zh:'近似值與數值估算'},tag:'ESTIMATION_CORE'
},path.join(out,'core'));
await proofWorksheets({
 ids:['AP08'],seed:'estimation-investigation',
 titles:{en:'Optional investigation in estimation',zh:'數值估算選修探究'},tag:'ESTIMATION_OPTIONAL'
},path.join(out,'optional'));
