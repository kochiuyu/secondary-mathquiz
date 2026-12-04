import {inquiryFamilies} from '../src/math/inquiry.mjs';
import {inquiryUnitTitle} from '../src/lessons/inquiry.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

await proofWorksheets({
  ids:inquiryFamilies.map(f=>f.id), seed:'inquiry-32-70', titles:inquiryUnitTitle, tag:'INQUIRY'
});
