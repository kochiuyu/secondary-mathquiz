import {radixFamilies,generateRadixFamily} from './radix-families.mjs';
import {scientificFamilies,generateScientificFamily} from './scientific-families.mjs';
import {indexFamilies,generateIndexFamily} from './index-families.mjs';
import {inequalityContextFamilies,generateInequalityContext} from './inequality-contexts.mjs';
import {inequalitySolvingFamilies,generateInequalitySolving} from './inequality-solving.mjs';
import {inequalityConceptFamilies,generateInequalityConcept} from './inequality-concepts.mjs';
import {constructionFamilies,generateConstruction} from './construction.mjs';
import {surdFamilies,generateSurd} from './surds.mjs';
import {rationalFamilies,generateRational} from './rational.mjs';
import {estimationFamilies,generateEstimation} from './estimation.mjs';
import {ratioFamilies,generateRatio} from './ratios.mjs';
import {percentageFamilies,generatePercentage} from './percentages.mjs';
import {families as fixtureFamilies,generate as generateFixture,FIXTURE_VERSION} from './fixtures.mjs';
import {curriculumFamilies,generateCurriculum} from './signed.mjs';
import {expressionFamilies,generateExpression} from './expressions.mjs';
import {equationFamilies,generateEquation} from './equations.mjs';
import {angleFamilies,generateAngle} from './angles.mjs';
import {basicFamilies,generateBasic} from './basic.mjs';
export {FIXTURE_VERSION};
export const families=[...inequalityConceptFamilies,...inequalitySolvingFamilies,...inequalityContextFamilies,...constructionFamilies,...surdFamilies,...rationalFamilies,...estimationFamilies,...ratioFamilies,...percentageFamilies,...basicFamilies,...curriculumFamilies,...expressionFamilies,...equationFamilies,...angleFamilies,...indexFamilies,...scientificFamilies,...radixFamilies,...fixtureFamilies.map(f=>({...f,development:true}))];
export function generate(id,seed,version){
 return radixFamilies.some(f=>f.id===id)?generateRadixFamily(id,seed,version??1):scientificFamilies.some(f=>f.id===id)?generateScientificFamily(id,seed,version??1):indexFamilies.some(f=>f.id===id)?generateIndexFamily(id,seed,version??1):inequalityContextFamilies.some(f=>f.id===id)?generateInequalityContext(id,seed,version??1):inequalitySolvingFamilies.some(f=>f.id===id)?generateInequalitySolving(id,seed,version??1):inequalityConceptFamilies.some(f=>f.id===id)?generateInequalityConcept(id,seed,version??1):constructionFamilies.some(f=>f.id===id)?generateConstruction(id,seed,version??1):surdFamilies.some(f=>f.id===id)?generateSurd(id,seed,version??1):rationalFamilies.some(f=>f.id===id)?generateRational(id,seed,version??1):estimationFamilies.some(f=>f.id===id)?generateEstimation(id,seed,version??1):ratioFamilies.some(f=>f.id===id)?generateRatio(id,seed,version??1):percentageFamilies.some(f=>f.id===id)?generatePercentage(id,seed,version??1):basicFamilies.some(f=>f.id===id)?generateBasic(id,seed,version??1):angleFamilies.some(f=>f.id===id)?generateAngle(id,seed,version??1):equationFamilies.some(f=>f.id===id)?generateEquation(id,seed,version??1):expressionFamilies.some(f=>f.id===id)?generateExpression(id,seed,version??1):curriculumFamilies.some(f=>f.id===id)?generateCurriculum(id,seed,version??1):generateFixture(id,seed,version??FIXTURE_VERSION);
}
export function makeItems(ids,seed,count=6){
 if(!Array.isArray(ids)||!ids.length||ids.some(id=>!families.some(f=>f.id===id))||!Number.isInteger(count)||count<1||count>12)throw Error('Choose 1–12 questions and at least one available set.');
 return Array.from({length:count},(_,i)=>generate(ids[i%ids.length],`${seed}:${i}`));
}
