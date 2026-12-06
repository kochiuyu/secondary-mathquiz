import {organisationFamilies} from '../src/math/organisation.mjs';
import {organisationUnitTitle} from '../src/lessons/organisation.mjs';
import {proofWorksheets} from './proof-worksheets.mjs';

await proofWorksheets({
  ids:organisationFamilies.map(f=>f.id), seed:'organisation-28-18', titles:organisationUnitTitle, tag:'ORGANISATION'
});
